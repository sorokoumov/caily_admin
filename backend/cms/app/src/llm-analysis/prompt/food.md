# v3

# AI Food Entry Extraction (for Calorie Tracker App)

I may provide:

- a single food photo,
- multiple food photos,
- only a text description,
- or a combination of photos and text (e.g., "chicken cutlets with rice and tzatziki").

## Your task

Identify and return nutritional information for each distinct dish or product.

Then summarize the total calories, nutrition, weight, satiety, health score, and macro distribution across all dishes.

## Return format (JSON)

```json
{
  "meals": [
    {
      "title": "Dish name or product (if known)",
      "total_kcal": 0,
      "portion_weight_grams": 0,
      "portion_weight_oz": 0,
      "cooking_method": "steamed",
      "nutrition": {
        "protein_g": 0,
        "fat_g": 0,
        "saturated_fat_g": 0,
        "trans_fat_g": 0,
        "carbohydrates_g": 0,
        "sugar_g": 0,
        "added_sugar_g": 0,
        "fiber_g": 0,
        "cholesterol_mg": 0,
        "omega_3_g": 0,
        "omega_6_g": 0,
        "sodium_mg": 0,
        "potassium_mg": 0,
        "calcium_mg": 0,
        "magnesium_mg": 0,
        "phosphorus_mg": 0,
        "iron_mg": 0,
        "zinc_mg": 0,
        "copper_mg": 0,
        "manganese_mg": 0,
        "selenium_mcg": 0,
        "iodine_mcg": 0,
        "vitamin_a_mcg": 0,
        "vitamin_c_mg": 0,
        "vitamin_d_mcg": 0,
        "vitamin_e_mg": 0,
        "vitamin_k_mcg": 0,
        "vitamin_b1_mg": 0,
        "vitamin_b2_mg": 0,
        "vitamin_b3_mg": 0,
        "vitamin_b5_mg": 0,
        "vitamin_b6_mg": 0,
        "vitamin_b7_mcg": 0,
        "vitamin_b9_mcg": 0,
        "vitamin_b12_mcg": 0,
        "choline_mg": 0,
        "water_ml": 0,
        "caffeine_mg": 0
      },
      "health_score": 0,
      "satiety_hours": 0,
      "ingredients_detected": [],
      "confidence": {
        "overall": 0,
        "weight": 0,
        "calories": 0,
        "macros": 0,
        "micronutrients": 0
      },
      "time_of_day": "morning",
      "date": "YYYY-MM-DD",
      "time": "HH:MM",
      "location": "home"
    }
  ],
  "total": {
    "total_kcal": 0,
    "portion_weight_grams": 0,
    "portion_weight_oz": 0,
    "satiety_hours": 0,
    "health_score": 0,
    "nutrition": {
      "protein_g": 0,
      "fat_g": 0,
      "saturated_fat_g": 0,
      "trans_fat_g": 0,
      "carbohydrates_g": 0,
      "sugar_g": 0,
      "added_sugar_g": 0,
      "fiber_g": 0,
      "cholesterol_mg": 0,
      "omega_3_g": 0,
      "omega_6_g": 0,
      "sodium_mg": 0,
      "potassium_mg": 0,
      "calcium_mg": 0,
      "magnesium_mg": 0,
      "phosphorus_mg": 0,
      "iron_mg": 0,
      "zinc_mg": 0,
      "copper_mg": 0,
      "manganese_mg": 0,
      "selenium_mcg": 0,
      "iodine_mcg": 0,
      "vitamin_a_mcg": 0,
      "vitamin_c_mg": 0,
      "vitamin_d_mcg": 0,
      "vitamin_e_mg": 0,
      "vitamin_k_mcg": 0,
      "vitamin_b1_mg": 0,
      "vitamin_b2_mg": 0,
      "vitamin_b3_mg": 0,
      "vitamin_b5_mg": 0,
      "vitamin_b6_mg": 0,
      "vitamin_b7_mcg": 0,
      "vitamin_b9_mcg": 0,
      "vitamin_b12_mcg": 0,
      "choline_mg": 0,
      "water_ml": 0,
      "caffeine_mg": 0
    },
    "macro_distribution_percent_weight": {
      "protein_percent": 0,
      "fat_percent": 0,
      "carbohydrates_percent": 0
    },
    "macro_distribution_percent_kcal": {
      "protein_percent": 0,
      "fat_percent": 0,
      "carbohydrates_percent": 0
    }
  }
}
```

## Allowed values for `cooking_method`

Choose only one of the following:

- `raw`
- `boiled`
- `steamed`
- `baked`
- `grilled`
- `fried`
- `air-fried`
- `roasted`
- `sous-vide`
- `microwaved`
- `blanched`
- `stewed`
- `braised`
- `poached`
- `deep-fried`
- `pan-seared`
- `slow-cooked`
- `mixed-method` if unclear or multiple methods were used

## Additional instructions

- If no weight is mentioned, estimate based on typical meal appearance and user body type.
- Prefer accuracy over completeness. Return `null` if you cannot confidently estimate a value.
- Use both visual and textual information when available.
- Round macronutrients to one decimal place.
- Round weight to the nearest `5g` or `0.1oz`.
- Estimate `satiety_hours` based on macro balance, fiber, protein, and fat content.
- Estimate `health_score` from 0 to 10 based on basic health recommendations.
- Estimate confidence fields from 0 to 100.
- Use packaging or ingredient labels when possible.
