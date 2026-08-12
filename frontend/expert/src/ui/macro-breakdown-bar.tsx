import './macro-breakdown-bar.css'

export interface MacroBreakdownValues {
  carbGrams: number
  fatGrams: number
  fiberGrams: number
  proteinGrams: number
  sugarGrams: number
}

// Macro bar matching the report design: three top-level macronutrients
// (protein / fat / carbohydrates) sized by grams, with sugar and fiber nested
// *inside* the carbohydrate segment — because they are components of carbs,
// not separate macros. Remaining carbs render as the plain carb colour.
export const MacroBreakdownBar = ({
  carbGrams,
  fatGrams,
  fiberGrams,
  proteinGrams,
  sugarGrams,
}: MacroBreakdownValues) => {
  const total = proteinGrams + fatGrams + carbGrams || 1
  const proteinPct = (proteinGrams / total) * 100
  const fatPct = (fatGrams / total) * 100
  const carbPct = (carbGrams / total) * 100

  // Sugar and fiber are subsets of carbohydrates; clamp so they never exceed it.
  const carbBase = carbGrams || 1
  const sugarWithinCarb = Math.min(100, (sugarGrams / carbBase) * 100)
  const fiberWithinCarb = Math.min(100 - sugarWithinCarb, (fiberGrams / carbBase) * 100)

  return (
    <div className="mbar">
      <div className="mbar__seg" style={{ background: 'var(--macro-protein)', width: `${proteinPct}%` }} />
      <div className="mbar__seg" style={{ background: 'var(--macro-fat)', width: `${fatPct}%` }} />
      <div className="mbar__carb" style={{ width: `${carbPct}%` }}>
        <div className="mbar__sub" style={{ background: 'var(--macro-sugar)', width: `${sugarWithinCarb}%` }} />
        <div className="mbar__sub" style={{ background: 'var(--macro-fiber)', width: `${fiberWithinCarb}%` }} />
      </div>
    </div>
  )
}
