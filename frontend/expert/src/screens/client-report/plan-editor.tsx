import { useState }        from 'react'

import type { MacroValues } from '@/shared/api/types'

import { updateClientPlan } from '@/shared/api/expert-api'
import { Button }           from '@/ui/components'
import { Field }            from '@/ui/components'

interface PlanFieldConfig {
  key: keyof MacroValues | 'waterGoalMl'
  label: string
}

const fields: PlanFieldConfig[] = [
  { key: 'calories', label: 'Калории, ккал' },
  { key: 'proteins', label: 'Белки, г' },
  { key: 'fats', label: 'Жиры, г' },
  { key: 'carbohydrates', label: 'Углеводы, г' },
  { key: 'sugar', label: 'Сахар, г' },
  { key: 'fiber', label: 'Клетчатка, г' },
  { key: 'waterGoalMl', label: 'Вода, мл' },
]

export const PlanEditor = ({
  nutritionPlan,
  onClose,
  onSaved,
  profileDocumentId,
  waterGoalMl,
}: {
  nutritionPlan: MacroValues | null
  onClose: () => void
  onSaved: () => void
  profileDocumentId: string
  waterGoalMl: number | null
}) => {
  const [values, setValues] = useState<Record<string, string>>(() => ({
    calories: String(nutritionPlan?.calories ?? ''),
    carbohydrates: String(nutritionPlan?.carbohydrates ?? ''),
    fats: String(nutritionPlan?.fats ?? ''),
    fiber: String(nutritionPlan?.fiber ?? ''),
    proteins: String(nutritionPlan?.proteins ?? ''),
    sugar: String(nutritionPlan?.sugar ?? ''),
    waterGoalMl: String(waterGoalMl ?? ''),
  }))
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const toNumber = (raw: string): number | undefined => {
    const trimmed = raw.trim()

    if (!trimmed) return undefined

    const parsed = Number(trimmed)

    return Number.isFinite(parsed) && parsed >= 0 ? Math.round(parsed) : undefined
  }

  const save = async () => {
    setSaving(true)
    setError(null)

    try {
      await updateClientPlan(profileDocumentId, {
        calories: toNumber(values.calories),
        carbohydrates: toNumber(values.carbohydrates),
        fats: toNumber(values.fats),
        fiber: toNumber(values.fiber),
        proteins: toNumber(values.proteins),
        sugar: toNumber(values.sugar),
        waterGoalMl: toNumber(values.waterGoalMl),
      })
      onSaved()
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Не удалось сохранить план')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal" onClick={onClose}>
      <div className="modal__card" onClick={(event) => event.stopPropagation()}>
        <h2 className="modal__title">Корректировка плана</h2>
        <p className="modal__hint">Новые нормы применятся к отчётам подопечного.</p>

        <div className="modal__grid">
          {fields.map((field) => (
            <Field key={field.key} label={field.label}>
              <input
                className="input"
                inputMode="numeric"
                onChange={(event) =>
                  setValues((prev) => ({ ...prev, [field.key]: event.target.value }))
                }
                value={values[field.key] ?? ''}
              />
            </Field>
          ))}
        </div>

        {error ? <div className="modal__error">{error}</div> : null}

        <div className="modal__actions">
          <Button variant="ghost" onClick={onClose}>
            Отмена
          </Button>
          <Button disabled={saving} onClick={save}>
            {saving ? 'Сохранение…' : 'Сохранить'}
          </Button>
        </div>
      </div>
    </div>
  )
}
