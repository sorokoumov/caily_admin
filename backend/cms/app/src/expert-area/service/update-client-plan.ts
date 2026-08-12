import type { Core } from '@strapi/strapi'

export interface ClientPlanInput {
  calories?: number | null
  carbohydrates?: number | null
  fats?: number | null
  fiber?: number | null
  proteins?: number | null
  sugar?: number | null
  waterGoalMl?: number | null
}

const pickMacroFields = (plan: ClientPlanInput): Record<string, number> => {
  const macroKeys = ['calories', 'proteins', 'fats', 'carbohydrates', 'sugar', 'fiber'] as const
  const data: Record<string, number> = {}

  for (const key of macroKeys) {
    const value = plan[key]

    if (typeof value === 'number' && Number.isFinite(value) && value >= 0) {
      data[key] = value
    }
  }

  return data
}

/**
 * EX-04: the expert adjusts the client's nutrition plan. Updates the
 * profile's nutrition_plan macro (creating one when the profile has no plan
 * yet) and the profile-level water goal.
 */
export const updateClientPlan = async (
  strapi: Core.Strapi,
  profileDocumentId: string,
  plan: ClientPlanInput
): Promise<void> => {
  const profile = await strapi.documents('api::profile.profile').findFirst({
    filters: {
      documentId: profileDocumentId,
    },
    populate: {
      nutrition_plan: true,
    },
  })

  const macroData = pickMacroFields(plan)
  const existingPlan = (profile as { nutrition_plan?: { documentId?: string } | null } | null)
    ?.nutrition_plan

  if (Object.keys(macroData).length > 0) {
    if (existingPlan?.documentId) {
      await strapi.documents('api::macro.macro').update({
        data: macroData,
        documentId: existingPlan.documentId,
      })
    } else {
      const createdPlan = await strapi.documents('api::macro.macro').create({
        data: macroData,
      })

      await strapi.documents('api::profile.profile').update({
        data: {
          nutrition_plan: createdPlan.documentId,
        } as Record<string, unknown>,
        documentId: profileDocumentId,
      })
    }
  }

  if (
    typeof plan.waterGoalMl === 'number' &&
    Number.isFinite(plan.waterGoalMl) &&
    plan.waterGoalMl >= 0
  ) {
    await strapi.documents('api::profile.profile').update({
      data: {
        waterGoalMl: plan.waterGoalMl,
      } as Record<string, unknown>,
      documentId: profileDocumentId,
    })
  }
}
