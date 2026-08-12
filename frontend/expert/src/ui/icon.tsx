import { icons } from './icons'

export const Icon = ({
  color,
  name,
  size = 20,
}: {
  color?: string
  name: string
  size?: number
}) => {
  const def = icons[name]

  if (!def) return null

  return (
    <svg
      aria-hidden
      dangerouslySetInnerHTML={{ __html: def.body }}
      height={size}
      style={{ color: color ?? 'currentColor' }}
      viewBox={def.viewBox}
      width={size}
    />
  )
}
