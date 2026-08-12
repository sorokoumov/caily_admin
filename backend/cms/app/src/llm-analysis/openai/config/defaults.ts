export const openAIDefaults = {
  maxRetries: 2,
  responseReminderText: 'Return JSON that matches the requested schema.',
  responseVerbosity: 'medium',
  timeoutMs: 20_000,
  userRole: 'user',
} as const
