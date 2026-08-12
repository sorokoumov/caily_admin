export const graphqlTypeDefs = `
  type ExpertMe {
    documentId: ID!
    displayName: String
    inviteCode: String!
    referralCode: String
    partnerBalanceMinor: Int!
    clientsCount: Int!
  }

  type ExpertPayoutRequest {
    documentId: ID!
    amountMinor: Int!
    details: String!
    status: String!
    createdAt: String
  }

  """
  Raw records passthrough: the report is computed on the frontend with the
  same module the mobile app uses for its PDF export, so payloads stay
  schemaless JSON on purpose.
  """
  type ExpertClientRawData {
    profile: JSON!
    nutritionPlan: JSON
    meals: JSON!
    waterRecords: JSON!
    weightRecords: JSON!
    activityRecords: JSON!
  }

  type ExpertClientListItem {
    profileDocumentId: ID!
    name: String
    goal: String
    rawData: ExpertClientRawData!
  }

  type Query {
    expertMe: ExpertMe
    myPayoutRequests: [ExpertPayoutRequest!]!
    expertClientRawData(profileDocumentId: ID!, from: DateTime!, to: DateTime!): ExpertClientRawData!
    expertClientsRawData(from: DateTime!, to: DateTime!): [ExpertClientListItem!]!
  }

  type Mutation {
    expertRegisterSelf(displayName: String): ExpertMe!
    expertRegenerateInviteCode: ExpertMe!
    expertSetInviteCode(code: String!): ExpertMe!
    joinExpertByCode(profileDocumentId: ID!, code: String!): Boolean!
    createPayoutRequest(amountMinor: Int!, details: String!): ExpertPayoutRequest!
    updateClientPlan(profileDocumentId: ID!, plan: ExpertClientPlanInput!): ExpertClientRawData!
  }

  input ExpertClientPlanInput {
    calories: Int
    proteins: Int
    fats: Int
    carbohydrates: Int
    sugar: Int
    fiber: Int
    waterGoalMl: Int
  }
`
