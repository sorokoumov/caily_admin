export const graphqlTypeDefs = `
  enum AIAnalysisType {
    ACTIVITY
    FOOD
  }

  type AIActivityAnalysisActivity {
    title: String
    description: String
    duration_minutes: Float
    distance_km: Float
    intensity: String
    calories_burned_kcal: Float
    water_loss_ml: Float
  }

  input AIAnalysisImageInput {
    base64: String
    dataUrl: String
    detail: String
    mimeType: String
    url: String
  }

  input AIAnalysisInput {
    images: [AIAnalysisImageInput!]
    profileDocumentId: ID!
    text: String
    type: AIAnalysisType!
  }

  type AIActivityAnalysisResult {
    activity: AIActivityAnalysisActivity!
  }

  type AIFoodAnalysisNutrition {
    protein_g: Float
    fat_g: Float
    saturated_fat_g: Float
    trans_fat_g: Float
    carbohydrates_g: Float
    sugar_g: Float
    added_sugar_g: Float
    fiber_g: Float
    cholesterol_mg: Float
    omega_3_g: Float
    omega_6_g: Float
    sodium_mg: Float
    potassium_mg: Float
    calcium_mg: Float
    magnesium_mg: Float
    phosphorus_mg: Float
    iron_mg: Float
    zinc_mg: Float
    copper_mg: Float
    manganese_mg: Float
    selenium_mcg: Float
    iodine_mcg: Float
    vitamin_a_mcg: Float
    vitamin_c_mg: Float
    vitamin_d_mcg: Float
    vitamin_e_mg: Float
    vitamin_k_mcg: Float
    vitamin_b1_mg: Float
    vitamin_b2_mg: Float
    vitamin_b3_mg: Float
    vitamin_b5_mg: Float
    vitamin_b6_mg: Float
    vitamin_b7_mcg: Float
    vitamin_b9_mcg: Float
    vitamin_b12_mcg: Float
    choline_mg: Float
    water_ml: Float
    caffeine_mg: Float
  }

  type AIFoodAnalysisConfidence {
    overall: Float
    weight: Float
    calories: Float
    macros: Float
    micronutrients: Float
  }

  type AIFoodAnalysisMacroDistribution {
    protein_percent: Float
    fat_percent: Float
    carbohydrates_percent: Float
  }

  type AIFoodAnalysisEntry {
    title: String
    total_kcal: Float
    portion_weight_grams: Float
    portion_weight_oz: Float
    cooking_method: String
    nutrition: AIFoodAnalysisNutrition!
    health_score: Float
    satiety_hours: Float
    ingredients_detected: [String!]
    confidence: AIFoodAnalysisConfidence!
    time_of_day: String
    date: String
    time: String
    location: String
  }

  type AIFoodAnalysisTotal {
    total_kcal: Float
    portion_weight_grams: Float
    portion_weight_oz: Float
    satiety_hours: Float
    health_score: Float
    macros: AIFoodAnalysisNutrition! @deprecated(reason: "Use nutrition instead.")
    nutrition: AIFoodAnalysisNutrition!
    macro_distribution_percent_weight: AIFoodAnalysisMacroDistribution!
    macro_distribution_percent_kcal: AIFoodAnalysisMacroDistribution!
  }

  type AIFoodAnalysisResult {
    meals: [AIFoodAnalysisEntry!]!
    total: AIFoodAnalysisTotal!
  }

  type AIAnalyzePayload {
    type: AIAnalysisType!
    activity: AIActivityAnalysisResult
    food: AIFoodAnalysisResult
  }

  type Mutation {
    analyze(input: AIAnalysisInput!): AIAnalyzePayload!
  }
`
