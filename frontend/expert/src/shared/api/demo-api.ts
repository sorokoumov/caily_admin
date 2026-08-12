import type { ClientListItem } from './types'
import type { ClientRawData }  from './types'
import type { ExpertMe }       from './types'

import { executeGraphQL }      from './graphql'

// Demo mode talks to the deployed stage CMS through the Vite proxy (which
// injects a read-only token server-side). It uses the base content types
// directly — the expert-area resolvers are not deployed to stage — and shapes
// the result to look like the real expert API so the screens stay identical.
const STAGE_ENDPOINT = '/api/stage'

// Curated demo roster (real stage profiles) with friendly display names.
const DEMO_CLIENTS = [
  { documentId: 'qtzfodz4hm1gp0qr770wokw7', name: 'Комфортик' },
  { documentId: 'mi5vihtzxl2yjsoo1c52lphw', name: 'Сорокоумов Алексей' },
]

const PROFILE_QUERY = `
  query DemoProfile($id: ID!) {
    profile(documentId: $id) {
      name
      goal
      startWeightKg
      nutrition_plan { calories proteins fats carbohydrates sugar fiber }
      meals(pagination: { limit: 100 }) {
        date
        text
        macro { calories proteins fats carbohydrates sugar fiber }
      }
      water_records(pagination: { limit: 100 }) { date volume }
      weight_records(pagination: { limit: 100 }) { date value unit }
      activity_records(pagination: { limit: 100 }) {
        date
        text
        duration
        distance
        calories
        water_loss_ml
      }
    }
  }
`

interface StageProfile {
  activity_records: Array<{
    calories: number | null
    date: string | null
    distance: number | null
    duration: string | null
    text: string | null
    water_loss_ml: number | null
  }>
  goal: string | null
  meals: Array<{ date: string | null; macro: Record<string, number> | null; text: string | null }>
  name: string | null
  nutrition_plan: Record<string, number> | null
  startWeightKg: number | null
  water_records: Array<{ date: string | null; volume: number | null }>
  weight_records: Array<{ date: string | null; unit: string | null; value: number | null }>
}

// Stage still stores activity.duration as a `time` string ("00:15:00.000").
// Convert to integer minutes here, mirroring the pending migration, so demo
// activities show a real duration.
const durationStringToMinutes = (value: string | null): number | null => {
  if (!value || !value.includes(':')) return null

  const [hours, minutes] = value.split(':')

  return Number(hours) * 60 + Number(minutes)
}

const shapeRawData = (profile: StageProfile, documentId: string, displayName: string): ClientRawData => ({
  activityRecords: profile.activity_records.map((activity) => ({
    calories: activity.calories,
    date: activity.date,
    distance: activity.distance,
    duration: durationStringToMinutes(activity.duration),
    text: activity.text,
    water_loss_ml: activity.water_loss_ml,
  })),
  meals: profile.meals.map((meal) => ({ date: meal.date, macro: meal.macro, text: meal.text })),
  nutritionPlan: profile.nutrition_plan,
  profile: {
    documentId,
    goal: profile.goal,
    name: displayName,
    startWeightKg: profile.startWeightKg,
    waterGoalMl: 2000,
  },
  waterRecords: profile.water_records,
  weightRecords: profile.weight_records,
})

const fetchProfileRawData = async (documentId: string, displayName: string): Promise<ClientRawData> => {
  const data = await executeGraphQL<{ profile: StageProfile | null }>(STAGE_ENDPOINT, PROFILE_QUERY, {
    id: documentId,
  })

  if (!data.profile) {
    return shapeRawData(
      {
        activity_records: [],
        goal: null,
        meals: [],
        nutrition_plan: null,
        name: displayName,
        startWeightKg: null,
        water_records: [],
        weight_records: [],
      },
      documentId,
      displayName
    )
  }

  return shapeRawData(data.profile, documentId, displayName)
}

export const fetchDemoExpertMe = async (): Promise<ExpertMe> => ({
  clientsCount: DEMO_CLIENTS.length,
  displayName: 'Тренер (демо)',
  documentId: 'demo-expert',
  inviteCode: 'DEMO2026',
  partnerBalanceMinor: 0,
  referralCode: 'DEMOREF',
})

export const fetchDemoClients = async (): Promise<ClientListItem[]> =>
  Promise.all(
    DEMO_CLIENTS.map(async (client) => {
      const rawData = await fetchProfileRawData(client.documentId, client.name)

      return {
        goal: rawData.profile.goal ?? null,
        name: client.name,
        profileDocumentId: client.documentId,
        rawData,
      }
    })
  )

export const fetchDemoClientRawData = async (profileDocumentId: string): Promise<ClientRawData> => {
  const match = DEMO_CLIENTS.find((client) => client.documentId === profileDocumentId)

  return fetchProfileRawData(profileDocumentId, match?.name ?? 'Подопечный')
}
