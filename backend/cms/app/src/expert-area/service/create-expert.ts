import type { Core }                        from '@strapi/strapi'

import type { ExpertRecord }                from '../controller/interfaces'

import { expertAreaErrors }                 from '../config/constants'
import { inviteCodeMaxGenerationAttempts }  from '../config/constants'
import { createExpertAreaError }            from '../error'
import { findExpertByIdentityId }           from './authz'
import { generateInviteCode }               from './invite-code'

const isUniqueViolation = (error: unknown): boolean => {
  const message = error instanceof Error ? error.message : String(error)

  return /unique|duplicate/i.test(message)
}

export interface CreateExpertParams {
  displayName?: string | null
  kratosIdentityId: string
  strapi: Core.Strapi
}

export const createExpertIfMissing = async ({
  displayName,
  kratosIdentityId,
  strapi,
}: CreateExpertParams): Promise<ExpertRecord> => {
  const existing = await findExpertByIdentityId(strapi, kratosIdentityId)

  if (existing) {
    return existing
  }

  for (let attempt = 0; attempt < inviteCodeMaxGenerationAttempts; attempt++) {
    try {
      const created = await strapi.documents('api::expert.expert').create({
        data: {
          displayName: displayName?.trim() || null,
          inviteCode: generateInviteCode(),
          kratosIdentityId,
          partnerBalanceMinor: 0,
          referralCode: generateInviteCode(),
        },
      })

      return created as unknown as ExpertRecord
    } catch (error) {
      if (!isUniqueViolation(error)) {
        throw error
      }

      // Either the invite code collided (retry with a fresh one) or a parallel
      // request already registered this identity — return the existing row.
      const racedExpert = await findExpertByIdentityId(strapi, kratosIdentityId)

      if (racedExpert) {
        return racedExpert
      }
    }
  }

  throw createExpertAreaError(expertAreaErrors.inviteCodeGenerationFailed)
}

export const regenerateInviteCode = async (
  strapi: Core.Strapi,
  expertDocumentId: string
): Promise<ExpertRecord> => {
  for (let attempt = 0; attempt < inviteCodeMaxGenerationAttempts; attempt++) {
    try {
      const updated = await strapi.documents('api::expert.expert').update({
        data: {
          inviteCode: generateInviteCode(),
        } as Record<string, unknown>,
        documentId: expertDocumentId,
      })

      return updated as unknown as ExpertRecord
    } catch (error) {
      if (!isUniqueViolation(error)) {
        throw error
      }
    }
  }

  throw createExpertAreaError(expertAreaErrors.inviteCodeGenerationFailed)
}
