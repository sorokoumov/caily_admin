export const foodCookingMethods = [
  'raw',
  'boiled',
  'steamed',
  'baked',
  'grilled',
  'fried',
  'air-fried',
  'roasted',
  'sous-vide',
  'microwaved',
  'blanched',
  'stewed',
  'braised',
  'poached',
  'deep-fried',
  'pan-seared',
  'slow-cooked',
  'mixed-method',
] as const

export const foodHealthScoreMin = 0
export const foodHealthScoreMax = 10

export const foodNutritionFieldNames = [
  'protein_g',
  'fat_g',
  'saturated_fat_g',
  'trans_fat_g',
  'carbohydrates_g',
  'sugar_g',
  'added_sugar_g',
  'fiber_g',
  'cholesterol_mg',
  'omega_3_g',
  'omega_6_g',
  'sodium_mg',
  'potassium_mg',
  'calcium_mg',
  'magnesium_mg',
  'phosphorus_mg',
  'iron_mg',
  'zinc_mg',
  'copper_mg',
  'manganese_mg',
  'selenium_mcg',
  'iodine_mcg',
  'vitamin_a_mcg',
  'vitamin_c_mg',
  'vitamin_d_mcg',
  'vitamin_e_mg',
  'vitamin_k_mcg',
  'vitamin_b1_mg',
  'vitamin_b2_mg',
  'vitamin_b3_mg',
  'vitamin_b5_mg',
  'vitamin_b6_mg',
  'vitamin_b7_mcg',
  'vitamin_b9_mcg',
  'vitamin_b12_mcg',
  'choline_mg',
  'water_ml',
  'caffeine_mg',
] as const

export const foodConfidenceFieldNames = [
  'overall',
  'weight',
  'calories',
  'macros',
  'micronutrients',
] as const

export type FoodNutritionFieldName = (typeof foodNutritionFieldNames)[number]
export type FoodConfidenceFieldName = (typeof foodConfidenceFieldNames)[number]
export type FoodNutritionResponseDto = Record<FoodNutritionFieldName, number | null>
export type FoodConfidenceResponseDto = Record<FoodConfidenceFieldName, number | null>

export interface FoodMacroDistributionResponseDto {
  carbohydrates_percent: number | null
  fat_percent: number | null
  protein_percent: number | null
}

export interface FoodEntryResponseDto {
  cooking_method: string | null
  date: string | null
  confidence: FoodConfidenceResponseDto
  health_score: number | null
  ingredients_detected: Array<string> | null
  location: string | null
  nutrition: FoodNutritionResponseDto
  portion_weight_grams: number | null
  portion_weight_oz: number | null
  satiety_hours: number | null
  time: string | null
  time_of_day: string | null
  title: string | null
  total_kcal: number | null
}

export interface FoodTotalResponseDto {
  health_score: number | null
  macros: FoodNutritionResponseDto
  macro_distribution_percent_kcal: FoodMacroDistributionResponseDto
  macro_distribution_percent_weight: FoodMacroDistributionResponseDto
  nutrition: FoodNutritionResponseDto
  portion_weight_grams: number | null
  portion_weight_oz: number | null
  satiety_hours: number | null
  total_kcal: number | null
}

export interface FoodResponseDto {
  meals: Array<FoodEntryResponseDto>
  total: FoodTotalResponseDto
}
