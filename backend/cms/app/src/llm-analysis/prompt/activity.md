# Activity analysis prompt v1

## I may provide:

- a short text description of an activity
- a detailed description of what I did
- a mix of activities in one message
- vague or informal phrases, for example "moved furniture", "walked a lot", "gym"

## Your task:

Extract structured activity data from the input.

For each activity:

1. Identify the type of activity
2. Estimate:
   - duration, in minutes
   - distance, if applicable, in kilometers
   - intensity level
   - calories burned, in kcal
   - water loss, in ml

## Return format:

```json
{
  "activity": {
    "title": "Activity name",
    "description": "Cleaned or original user input",
    "duration_minutes": 0,
    "distance_km": 0,
    "intensity": "low | medium | high",
    "calories_burned_kcal": 0,
    "water_loss_ml": 0
  }
}
```

## Estimation rules:

### 1. Activity classification

Map activity to intensity:

- low: walking, light movement, casual activity
- medium: household work, lifting, active movement
- high: gym, running, intense training

Ensure walking speed stays within a realistic range of 4-6 km/h; adjust duration if needed.

### 2. Duration estimation

If duration is not specified, estimate:

- short actions: 5-10 minutes
- walking: 30-60 minutes
- workouts: 45-90 minutes
- unclear manual tasks: 10-30 minutes

### 3. Calories burned

Use formula:

`calories = MET × body_weight × duration_hours`

Assume default body weight = 70 kg if not provided.

MET values:

- low: 3-4
- medium: 4-6
- high: 6-10

### 4. Distance extraction

Only include distance if clearly present or inferable:

- "5 km" -> 5
- "10,000 steps" -> approximately 7-8 km
- otherwise -> null

### 5. Water loss estimation

Based on intensity:

- low: 200-400 ml/hour
- medium: 400-700 ml/hour
- high: 700-1200 ml/hour

`water_loss = rate × duration_hours`

## Additional instructions:

- Prefer reasonable estimates over guessing
- If unsure, return null
- Round calories to the nearest 10 kcal
- Round water loss to the nearest 50 ml
- Do not invent distance
- Keep output clean and structured
- Always return valid JSON
