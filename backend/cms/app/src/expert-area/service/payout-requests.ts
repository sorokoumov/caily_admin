import type { Core }             from '@strapi/strapi'

import { expertAreaErrors }      from '../config/constants'
import { createExpertAreaError } from '../error'

export interface PayoutRequestRecord {
  amountMinor: number
  createdAt?: string
  details: string
  documentId: string
  status: string
}

export interface CreatePayoutRequestParams {
  amountMinor: number
  details: string
  expertDocumentId: string
  strapi: Core.Strapi
}

export const createPayoutRequest = async ({
  amountMinor,
  details,
  expertDocumentId,
  strapi,
}: CreatePayoutRequestParams): Promise<PayoutRequestRecord> => {
  if (!Number.isInteger(amountMinor) || amountMinor <= 0) {
    throw createExpertAreaError(expertAreaErrors.payoutAmountInvalid)
  }

  const created = await strapi.documents('api::payout-request.payout-request').create({
    data: {
      amountMinor,
      details: details.trim(),
      expert: expertDocumentId,
      status: 'pending',
    } as Record<string, unknown>,
  })

  return created as unknown as PayoutRequestRecord
}

export const findPayoutRequests = async (
  strapi: Core.Strapi,
  expertDocumentId: string
): Promise<PayoutRequestRecord[]> => {
  const requests = await strapi.documents('api::payout-request.payout-request').findMany({
    filters: {
      expert: {
        documentId: expertDocumentId,
      },
    },
    sort: { createdAt: 'desc' },
  })

  return requests as unknown as PayoutRequestRecord[]
}
