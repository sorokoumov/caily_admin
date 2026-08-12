import type { Core }             from '@strapi/strapi'

import { expertAreaErrors }      from '../config/constants'
import { createExpertAreaError } from '../error'
import { normalizeInviteCode }   from './invite-code'

export interface JoinExpertByCodeParams {
  code: string
  profileDocumentId: string
  strapi: Core.Strapi
}

export const joinExpertByCode = async ({
  code,
  profileDocumentId,
  strapi,
}: JoinExpertByCodeParams): Promise<boolean> => {
  const inviteCode = normalizeInviteCode(code)

  if (!inviteCode) {
    throw createExpertAreaError(expertAreaErrors.inviteCodeInvalid)
  }

  const expert = await strapi.documents('api::expert.expert').findFirst({
    filters: {
      inviteCode,
    },
  })

  if (!expert) {
    throw createExpertAreaError(expertAreaErrors.inviteCodeInvalid)
  }

  const profile = await strapi.documents('api::profile.profile').findFirst({
    filters: {
      documentId: profileDocumentId,
    },
  })

  if (!profile) {
    throw createExpertAreaError(expertAreaErrors.profileNotFound)
  }

  await strapi.documents('api::profile.profile').update({
    data: {
      expert: expert.documentId,
    } as Record<string, unknown>,
    documentId: profileDocumentId,
  })

  return true
}
