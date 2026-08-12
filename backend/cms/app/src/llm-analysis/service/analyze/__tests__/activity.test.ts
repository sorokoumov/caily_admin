import { beforeEach }      from 'vitest'
import { describe }        from 'vitest'
import { expect }          from 'vitest'
import { it }              from 'vitest'
import { vi }              from 'vitest'

import { analyzeActivity } from '../activity'

const parseActivityAnalysisResultMock = vi.hoisted(() => vi.fn())
const runProviderRequestMock = vi.hoisted(() => vi.fn())
const resolveModelNameMock = vi.hoisted(() => vi.fn())
const getAnalysisPromptMock = vi.hoisted(() => vi.fn())
const profileDocumentId = 'profile-document-id'

vi.mock('../../../parser', () => ({
  parseActivityAnalysisResult: parseActivityAnalysisResultMock,
}))

vi.mock('../../../provider', () => ({
  runProviderRequest: runProviderRequestMock,
}))

vi.mock('../../model/resolve-model-name', () => ({
  resolveModelName: resolveModelNameMock,
}))

vi.mock('../../prompt/get-analysis-prompt', () => ({
  getAnalysisPrompt: getAnalysisPromptMock,
}))

describe('analyzeActivity', () => {
  beforeEach(() => {
    parseActivityAnalysisResultMock.mockReset()
    runProviderRequestMock.mockReset()
    resolveModelNameMock.mockReset()
    getAnalysisPromptMock.mockReset()

    resolveModelNameMock.mockReturnValue('gpt-test')
    getAnalysisPromptMock.mockResolvedValue('activity prompt')
    runProviderRequestMock.mockResolvedValue('provider raw response')
    parseActivityAnalysisResultMock.mockReturnValue({
      activity: {
        calories_burned_kcal: null,
        description: null,
        distance_km: null,
        duration_minutes: null,
        intensity: null,
        title: null,
        water_loss_ml: null,
      },
    })
  })

  it('sends client transcript as analysis text', async () => {
    await analyzeActivity({
      profileDocumentId,
      text: 'Evening walk',
      type: 'ACTIVITY',
    })

    expect(runProviderRequestMock).toHaveBeenCalledWith(
      expect.objectContaining({
        text: 'Evening walk',
      })
    )
  })
})
