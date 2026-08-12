import type { Core }                     from '@strapi/strapi'

import type { ExpertRecord }             from '../controller/interfaces'

import { expertAreaErrors }              from '../config/constants'
import { inviteCodeCustomMaxLength }     from '../config/constants'
import { inviteCodeCustomMinLength }     from '../config/constants'
import { inviteCodeCustomPattern }       from '../config/constants'
import { createExpertAreaError }         from '../error'
import { normalizeInviteCode }           from './invite-code'

const isUniqueViolation = (error: unknown): boolean => {
  const message = error instanceof Error ? error.message : String(error)

  return /unique|duplicate/i.test(message)
}

/**
 * Lets an expert pick their own invite code. Validates the shape, guards
 * uniqueness across experts, and returns early (no write) when the code is
 * unchanged so re-saving the current value is a no-op.
 */
export const setInviteCode = async (
  strapi: Core.Strapi,
  expertDocumentId: string,
  rawCode: string
): Promise<ExpertRecord> => {
  const code = normalizeInviteCode(rawCode)

  if (
    code.length < inviteCodeCustomMinLength ||
    code.length > inviteCodeCustomMaxLength ||
    !inviteCodeCustomPattern.test(code)
  ) {
    throw createExpertAreaError(expertAreaErrors.inviteCodeFormatInvalid)
  }

  const clashing = await strapi.documents('api::expert.expert').findFirst({
    filters: {
      inviteCode: code,
    },
  })

  if (clashing) {
    if (clashing.documentId === expertDocumentId) {
      return clashing as unknown as ExpertRecord
    }

    throw createExpertAreaError(expertAreaErrors.inviteCodeTaken)
  }

  try {
    const updated = await strapi.documents('api::expert.expert').update({
      data: {
        inviteCode: code,
      } as Record<string, unknown>,
      documentId: expertDocumentId,
    })

    return updated as unknown as ExpertRecord
  } catch (error) {
    // A concurrent request may have claimed the same code between our check and
    // the write — surface it as "taken" rather than a 500.
    if (isUniqueViolation(error)) {
      throw createExpertAreaError(expertAreaErrors.inviteCodeTaken)
    }

    throw error
  }
}
