import type { ClientListItem } from './types'
import type { ClientRawData }  from './types'
import type { ExpertMe }       from './types'
import type { MacroValues }    from './types'
import type { PayoutRequest }  from './types'

import { executeCmsGraphQL }   from './cms'

const EXPERT_ME_FIELDS = `
  documentId
  displayName
  inviteCode
  referralCode
  partnerBalanceMinor
  clientsCount
`

const RAW_DATA_FIELDS = `
  profile
  nutritionPlan
  meals
  waterRecords
  weightRecords
  activityRecords
`

export const fetchExpertMe = async (): Promise<ExpertMe | null> => {
  const data = await executeCmsGraphQL<{ expertMe: ExpertMe | null }>(
    `query ExpertMe { expertMe { ${EXPERT_ME_FIELDS} } }`
  )

  return data.expertMe
}

export const registerExpertSelf = async (displayName?: string): Promise<ExpertMe> => {
  const data = await executeCmsGraphQL<{ expertRegisterSelf: ExpertMe }>(
    `mutation ExpertRegisterSelf($displayName: String) {
      expertRegisterSelf(displayName: $displayName) { ${EXPERT_ME_FIELDS} }
    }`,
    { displayName }
  )

  return data.expertRegisterSelf
}

export const regenerateInviteCode = async (): Promise<ExpertMe> => {
  const data = await executeCmsGraphQL<{ expertRegenerateInviteCode: ExpertMe }>(
    `mutation ExpertRegenerateInviteCode {
      expertRegenerateInviteCode { ${EXPERT_ME_FIELDS} }
    }`
  )

  return data.expertRegenerateInviteCode
}

export const setInviteCode = async (code: string): Promise<ExpertMe> => {
  const data = await executeCmsGraphQL<{ expertSetInviteCode: ExpertMe }>(
    `mutation ExpertSetInviteCode($code: String!) {
      expertSetInviteCode(code: $code) { ${EXPERT_ME_FIELDS} }
    }`,
    { code }
  )

  return data.expertSetInviteCode
}

export const fetchClientsRawData = async (
  from: string,
  to: string
): Promise<ClientListItem[]> => {
  const data = await executeCmsGraphQL<{ expertClientsRawData: ClientListItem[] }>(
    `query ExpertClientsRawData($from: DateTime!, $to: DateTime!) {
      expertClientsRawData(from: $from, to: $to) {
        profileDocumentId
        name
        goal
        rawData { ${RAW_DATA_FIELDS} }
      }
    }`,
    { from, to }
  )

  return data.expertClientsRawData
}

export const fetchClientRawData = async (
  profileDocumentId: string,
  from: string,
  to: string
): Promise<ClientRawData> => {
  const data = await executeCmsGraphQL<{ expertClientRawData: ClientRawData }>(
    `query ExpertClientRawData($profileDocumentId: ID!, $from: DateTime!, $to: DateTime!) {
      expertClientRawData(profileDocumentId: $profileDocumentId, from: $from, to: $to) {
        ${RAW_DATA_FIELDS}
      }
    }`,
    { from, profileDocumentId, to }
  )

  return data.expertClientRawData
}

export const updateClientPlan = async (
  profileDocumentId: string,
  plan: MacroValues & { waterGoalMl?: number | null }
): Promise<ClientRawData> => {
  const data = await executeCmsGraphQL<{ updateClientPlan: ClientRawData }>(
    `mutation UpdateClientPlan($profileDocumentId: ID!, $plan: ExpertClientPlanInput!) {
      updateClientPlan(profileDocumentId: $profileDocumentId, plan: $plan) {
        ${RAW_DATA_FIELDS}
      }
    }`,
    { plan, profileDocumentId }
  )

  return data.updateClientPlan
}

export const fetchPayoutRequests = async (): Promise<PayoutRequest[]> => {
  const data = await executeCmsGraphQL<{ myPayoutRequests: PayoutRequest[] }>(
    `query MyPayoutRequests {
      myPayoutRequests { documentId amountMinor details status createdAt }
    }`
  )

  return data.myPayoutRequests
}

export const createPayoutRequest = async (
  amountMinor: number,
  details: string
): Promise<PayoutRequest> => {
  const data = await executeCmsGraphQL<{ createPayoutRequest: PayoutRequest }>(
    `mutation CreatePayoutRequest($amountMinor: Int!, $details: String!) {
      createPayoutRequest(amountMinor: $amountMinor, details: $details) {
        documentId amountMinor details status createdAt
      }
    }`,
    { amountMinor, details }
  )

  return data.createPayoutRequest
}
