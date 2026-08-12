import type { Core } from '@strapi/strapi'

/**
 * Thin, authorization-only data access for the expert web app.
 *
 * The report itself is computed on the frontend with the same calculation
 * module the mobile app uses for its PDF export
 * (client/src/food/features/analytics-pdf-report/lib) — the numbers an expert
 * sees must match the numbers a client exports. The backend only guarantees
 * the expert may read this profile's records; it does not aggregate.
 */

export interface ClientRawDataRange {
  from: string
  to: string
}

export interface ClientRawData {
  activityRecords: unknown[]
  meals: unknown[]
  nutritionPlan: unknown
  profile: unknown
  waterRecords: unknown[]
  weightRecords: unknown[]
}

const dateRangeFilter = ({ from, to }: ClientRawDataRange) => ({
  date: {
    $gte: from,
    $lte: to,
  },
})

export const fetchClientRawData = async (
  strapi: Core.Strapi,
  profileDocumentId: string,
  range: ClientRawDataRange
): Promise<ClientRawData> => {
  const profile = await strapi.documents('api::profile.profile').findFirst({
    filters: {
      documentId: profileDocumentId,
    },
    populate: {
      nutrition_plan: true,
    },
  })

  const profileRelationFilter = {
    profile: {
      documentId: profileDocumentId,
    },
  }

  const [meals, waterRecords, weightRecords, activityRecords] = await Promise.all([
    strapi.documents('api::meal.meal').findMany({
      filters: {
        ...profileRelationFilter,
        ...dateRangeFilter(range),
      },
      populate: {
        macro: true,
      },
      sort: { date: 'asc' },
    }),
    strapi.documents('api::water-record.water-record').findMany({
      filters: {
        ...profileRelationFilter,
        ...dateRangeFilter(range),
      },
      sort: { date: 'asc' },
    }),
    strapi.documents('api::weight-record.weight-record').findMany({
      filters: {
        ...profileRelationFilter,
        ...dateRangeFilter(range),
      },
      sort: { date: 'asc' },
    }),
    strapi.documents('api::activity-record.activity-record').findMany({
      filters: {
        ...profileRelationFilter,
        ...dateRangeFilter(range),
      },
      sort: { date: 'asc' },
    }),
  ])

  const { nutrition_plan: nutritionPlan, ...profileFields } = (profile ?? {}) as Record<
    string,
    unknown
  >

  return {
    activityRecords,
    meals,
    nutritionPlan: nutritionPlan ?? null,
    profile: profileFields,
    waterRecords,
    weightRecords,
  }
}

export interface OwnedProfileSummary {
  documentId: string
  goal?: string | null
  name?: string | null
}

export const fetchOwnedProfiles = async (
  strapi: Core.Strapi,
  expertDocumentId: string
): Promise<OwnedProfileSummary[]> => {
  const profiles = await strapi.documents('api::profile.profile').findMany({
    filters: {
      expert: {
        documentId: expertDocumentId,
      },
    },
    sort: { name: 'asc' },
  })

  return profiles as unknown as OwnedProfileSummary[]
}
