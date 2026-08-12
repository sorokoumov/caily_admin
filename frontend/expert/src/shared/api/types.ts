export interface ExpertMe {
  clientsCount: number
  displayName: string | null
  documentId: string
  inviteCode: string
  partnerBalanceMinor: number
  referralCode: string | null
}

export interface MacroValues {
  calories?: number | null
  carbohydrates?: number | null
  fats?: number | null
  fiber?: number | null
  proteins?: number | null
  sugar?: number | null
  // Detailed micronutrients (populated on meal.macro; optional).
  protein_g?: number | null
  fat_g?: number | null
  carbohydrates_g?: number | null
  sugar_g?: number | null
  fiber_g?: number | null
  water_ml?: number | null
  potassium_mg?: number | null
  calcium_mg?: number | null
  iron_mg?: number | null
  magnesium_mg?: number | null
  phosphorus_mg?: number | null
  omega_3_g?: number | null
}

export interface RawMeal {
  date?: string | null
  macro?: MacroValues | null
  text?: string | null
}

export interface RawWaterRecord {
  createdAt?: string | null
  date?: string | null
  volume?: number | null
}

export interface RawWeightRecord {
  date?: string | null
  unit?: string | null
  value?: number | null
}

export interface RawActivityRecord {
  calories?: number | null
  date?: string | null
  distance?: number | null
  duration?: number | null
  text?: string | null
  water_loss_ml?: number | null
}

export interface RawProfile {
  documentId?: string
  goal?: string | null
  name?: string | null
  startWeightKg?: number | null
  waterGoalMl?: number | null
  weightUnit?: string | null
}

export interface ClientRawData {
  activityRecords: RawActivityRecord[]
  meals: RawMeal[]
  nutritionPlan: MacroValues | null
  profile: RawProfile
  waterRecords: RawWaterRecord[]
  weightRecords: RawWeightRecord[]
}

export interface ClientListItem {
  goal: string | null
  name: string | null
  profileDocumentId: string
  rawData: ClientRawData
}

export interface PayoutRequest {
  amountMinor: number
  createdAt?: string | null
  details: string
  documentId: string
  status: string
}
