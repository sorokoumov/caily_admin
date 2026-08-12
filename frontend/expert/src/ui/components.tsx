import type { ButtonHTMLAttributes } from 'react'
import type { ReactNode }            from 'react'

import './ui.css'

type ButtonVariant = 'primary' | 'secondary' | 'ghost'

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  block?: boolean
  variant?: ButtonVariant
}

export const Button = ({
  block,
  children,
  className = '',
  variant = 'primary',
  ...rest
}: ButtonProps) => (
  <button
    className={`btn btn--${variant} ${block ? 'btn--block' : ''} ${className}`}
    {...rest}
  >
    {children}
  </button>
)

export const Card = ({
  children,
  flush,
  style,
}: {
  children: ReactNode
  flush?: boolean
  style?: React.CSSProperties
}) => <div className={`card ${flush ? 'card--flush' : ''}`} style={style}>{children}</div>

type BadgeTone = 'good' | 'attention' | 'neutral' | 'done' | 'incomplete' | 'exceeded'

export const Badge = ({ children, tone }: { children: ReactNode; tone: BadgeTone }) => {
  const withDot: BadgeTone[] = ['good', 'attention', 'neutral']

  return (
    <span className={`badge badge--${tone}`}>
      {withDot.includes(tone) ? <span className="badge__dot" /> : null}
      {children}
    </span>
  )
}

export const Spinner = () => (
  <div style={{ alignItems: 'center', display: 'flex', justifyContent: 'center', padding: 48 }}>
    <div className="spinner" />
  </div>
)

export interface SegmentedOption<TValue extends string> {
  label: string
  value: TValue
}

export const SegmentedControl = <TValue extends string>({
  onChange,
  options,
  value,
}: {
  onChange: (value: TValue) => void
  options: SegmentedOption<TValue>[]
  value: TValue
}) => (
  <div className="segmented">
    {options.map((option) => (
      <button
        className={`segmented__item ${
          option.value === value ? 'segmented__item--active' : ''
        }`}
        key={option.value}
        onClick={() => onChange(option.value)}
        type="button"
      >
        {option.label}
      </button>
    ))}
  </div>
)

export const Field = ({
  children,
  label,
}: {
  children: ReactNode
  label: string
}) => (
  <label className="field">
    <span className="field__label">{label}</span>
    {children}
  </label>
)

export interface MacroBarSegment {
  color: string
  value: number
}

export const MacroBar = ({ segments }: { segments: MacroBarSegment[] }) => {
  const total = segments.reduce((sum, segment) => sum + segment.value, 0) || 1

  return (
    <div className="macrobar">
      {segments.map((segment, index) => (
        <div
          className="macrobar__seg"
          key={index}
          style={{
            background: segment.color,
            width: `${(segment.value / total) * 100}%`,
          }}
        />
      ))}
    </div>
  )
}
