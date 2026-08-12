import { beforeEach }  from 'vitest'
import { describe }    from 'vitest'
import { expect }      from 'vitest'
import { it }          from 'vitest'
import { vi }          from 'vitest'

import { analyzeFood } from '../food'

const foodParserMock = vi.hoisted(() => vi.fn())
const runProviderRequestMock = vi.hoisted(() => vi.fn())
const resolveModelNameMock = vi.hoisted(() => vi.fn())
const getAnalysisPromptMock = vi.hoisted(() => vi.fn())
const profileDocumentId = 'profile-document-id'

vi.mock('../../../parser', () => ({
  food: foodParserMock,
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

describe('analyzeFood', () => {
  beforeEach(() => {
    foodParserMock.mockReset()
    runProviderRequestMock.mockReset()
    resolveModelNameMock.mockReset()
    getAnalysisPromptMock.mockReset()

    resolveModelNameMock.mockReturnValue('gpt-test')
    getAnalysisPromptMock.mockResolvedValue('food prompt')
    runProviderRequestMock.mockResolvedValue('provider raw response')
    foodParserMock.mockReturnValue({
      meals: [],
      total: {
        health_score: null,
        macro_distribution_percent_kcal: {
          carbohydrates_percent: null,
          fat_percent: null,
          protein_percent: null,
        },
        macro_distribution_percent_weight: {
          carbohydrates_percent: null,
          fat_percent: null,
          protein_percent: null,
        },
        nutrition: {
          added_sugar_g: null,
          caffeine_mg: null,
          calcium_mg: null,
          carbohydrates_g: null,
          cholesterol_mg: null,
          choline_mg: null,
          copper_mg: null,
          fat_g: null,
          fiber_g: null,
          iodine_mcg: null,
          iron_mg: null,
          magnesium_mg: null,
          manganese_mg: null,
          omega_3_g: null,
          omega_6_g: null,
          phosphorus_mg: null,
          potassium_mg: null,
          protein_g: null,
          saturated_fat_g: null,
          selenium_mcg: null,
          sodium_mg: null,
          sugar_g: null,
          trans_fat_g: null,
          vitamin_a_mcg: null,
          vitamin_b1_mg: null,
          vitamin_b2_mg: null,
          vitamin_b3_mg: null,
          vitamin_b5_mg: null,
          vitamin_b6_mg: null,
          vitamin_b7_mcg: null,
          vitamin_b9_mcg: null,
          vitamin_b12_mcg: null,
          vitamin_c_mg: null,
          vitamin_d_mcg: null,
          vitamin_e_mg: null,
          vitamin_k_mcg: null,
          water_ml: null,
          zinc_mg: null,
        },
        portion_weight_grams: null,
        portion_weight_oz: null,
        satiety_hours: null,
        total_kcal: null,
      },
    })
  })

  it('sends client transcript as food analysis text', async () => {
    await analyzeFood({
      images: [],
      profileDocumentId,
      text: 'Two eggs and toast',
      type: 'FOOD',
    })

    expect(runProviderRequestMock).toHaveBeenCalledWith(
      expect.objectContaining({
        text: 'Two eggs and toast',
      })
    )
  })
})
