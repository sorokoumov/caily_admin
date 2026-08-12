// Status thresholds as % of the goal. Mirrors the three-state design
// (Done / Incomplete / Exceeded). Confirm exact bands with product.
export const doneCompletionMinPct = 80
export const doneCompletionMaxPct = 110

export const defaultWaterGoalMl = 2000

export const lbToKg = 0.45359237

export const macroDefinitions = [
  { color: 'var(--macro-protein)', goalKey: 'proteins', key: 'proteins', label: 'Белки' },
  { color: 'var(--macro-fat)', goalKey: 'fats', key: 'fats', label: 'Жиры' },
  { color: 'var(--macro-carb)', goalKey: 'carbohydrates', key: 'carbohydrates', label: 'Углеводы' },
  { color: 'var(--macro-sugar)', goalKey: 'sugar', key: 'sugar', label: 'Сахар' },
  { color: 'var(--macro-fiber)', goalKey: 'fiber', key: 'fiber', label: 'Клетчатка' },
] as const

// Macro share used for the per-meal / per-day mini bar (protein / fat / carb).
export const macroShareDefinitions = [
  { color: 'var(--macro-protein)', gramsKey: 'protein_g', intKey: 'proteins', label: 'Белки' },
  { color: 'var(--macro-fat)', gramsKey: 'fat_g', intKey: 'fats', label: 'Жиры' },
  { color: 'var(--macro-carb)', gramsKey: 'carbohydrates_g', intKey: 'carbohydrates', label: 'Углеводы' },
] as const

// Micronutrient grid shown under each logged meal.
export const micronutrientDefinitions = [
  { key: 'protein_g', label: 'Белки', unit: 'г' },
  { key: 'fat_g', label: 'Жиры', unit: 'г' },
  { key: 'carbohydrates_g', label: 'Углев', unit: 'г' },
  { key: 'sugar_g', label: 'Сахар', unit: 'г' },
  { key: 'fiber_g', label: 'Клетч', unit: 'г' },
  { key: 'water_ml', label: 'Вода', unit: 'мл' },
  { key: 'potassium_mg', label: 'Калий', unit: 'мг' },
  { key: 'calcium_mg', label: 'Кальц', unit: 'мг' },
  { key: 'iron_mg', label: 'Железо', unit: 'мг' },
  { key: 'magnesium_mg', label: 'Магн', unit: 'мг' },
  { key: 'phosphorus_mg', label: 'Фосф', unit: 'мг' },
  { key: 'omega_3_g', label: 'Омега-3', unit: 'г' },
] as const

export const clientAttentionMinCompletionPct = 60
export const clientAttentionMinLoggedRatio = 0.5
