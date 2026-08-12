export const kratosPublicUrlEnvName = 'KRATOS_PUBLIC_URL'
export const kratosPublicUrlDefault = 'http://localhost:4433'

export const sessionTokenHeaderName = 'x-session-token'

export const whoamiCacheTtlMs = 30_000
export const whoamiRequestTimeoutMs = 5_000

export const inviteCodeLength = 8
export const inviteCodeAlphabet = 'ABCDEFGHJKMNPQRSTVWXYZ23456789'
export const inviteCodeMaxGenerationAttempts = 5

// Custom invite codes an expert may set for themselves. Wider than generated
// codes (which are fixed-length from a curated alphabet): a friendly personal
// code such as "ORLOVPASHA" only needs to be uppercase alphanumeric.
export const inviteCodeCustomMinLength = 4
export const inviteCodeCustomMaxLength = 16
export const inviteCodeCustomPattern = /^[A-Z0-9]+$/

export const expertAreaErrors = {
  authRequired: {
    code: 'EXPERT_AUTH_REQUIRED',
    message: 'Expert authentication required',
    statusCode: 401,
  },
  expertNotRegistered: {
    code: 'EXPERT_NOT_REGISTERED',
    message: 'Expert account is not registered',
    statusCode: 403,
  },
  profileNotOwned: {
    code: 'PROFILE_NOT_OWNED',
    message: 'Profile is not linked to this expert',
    statusCode: 403,
  },
  inviteCodeInvalid: {
    code: 'INVITE_CODE_INVALID',
    message: 'Invite code is invalid',
    statusCode: 404,
  },
  inviteCodeFormatInvalid: {
    code: 'INVITE_CODE_FORMAT_INVALID',
    message: 'Invite code must be 4–16 uppercase letters or digits',
    statusCode: 400,
  },
  inviteCodeTaken: {
    code: 'INVITE_CODE_TAKEN',
    message: 'This invite code is already in use',
    statusCode: 409,
  },
  profileNotFound: {
    code: 'PROFILE_NOT_FOUND',
    message: 'Profile not found',
    statusCode: 404,
  },
  apiTokenRequired: {
    code: 'API_TOKEN_REQUIRED',
    message: 'This operation is available to the mobile application only',
    statusCode: 401,
  },
  inviteCodeGenerationFailed: {
    code: 'INVITE_CODE_GENERATION_FAILED',
    message: 'Failed to generate a unique invite code',
    statusCode: 500,
  },
  payoutAmountInvalid: {
    code: 'PAYOUT_AMOUNT_INVALID',
    message: 'Payout amount must be positive',
    statusCode: 400,
  },
} as const
