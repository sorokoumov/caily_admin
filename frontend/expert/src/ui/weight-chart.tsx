interface WeightChartPoint {
  label: string
  value: number
}

// Weight dynamics line with value labels above each point and date labels on
// the x-axis, matching the report design.
export const WeightChart = ({
  height = 150,
  points,
}: {
  height?: number
  points: WeightChartPoint[]
}) => {
  if (points.length === 0) {
    return (
      <div style={{ color: 'var(--text-tertiary)', fontSize: 'var(--fs-body-sm)', padding: 24 }}>
        Нет данных о весе за период
      </div>
    )
  }

  const width = 560
  const padX = 34
  const padTop = 26
  const padBottom = 26
  const values = points.map((point) => point.value)
  const min = Math.min(...values)
  const max = Math.max(...values)
  const range = max - min || 1
  const stepX = points.length > 1 ? (width - padX * 2) / (points.length - 1) : 0

  const coords = points.map((point, index) => ({
    x: padX + index * stepX,
    y: padTop + (1 - (point.value - min) / range) * (height - padTop - padBottom),
  }))

  const path = coords
    .map((coord, index) => `${index === 0 ? 'M' : 'L'} ${coord.x.toFixed(1)} ${coord.y.toFixed(1)}`)
    .join(' ')

  return (
    <svg height={height} viewBox={`0 0 ${width} ${height}`} width="100%">
      <path d={path} fill="none" stroke="var(--coral)" strokeWidth={2.5} strokeLinecap="round" />
      {coords.map((coord, index) => (
        <g key={index}>
          <text
            fill="var(--text-primary)"
            fontSize="13"
            fontWeight="700"
            textAnchor="middle"
            x={coord.x}
            y={coord.y - 10}
          >
            {points[index].value}
          </text>
          <rect
            fill="var(--white)"
            height={8}
            rx={2}
            stroke="var(--coral)"
            strokeWidth={2}
            width={8}
            x={coord.x - 4}
            y={coord.y - 4}
          />
          <text
            fill="var(--text-tertiary)"
            fontSize="12"
            textAnchor="middle"
            x={coord.x}
            y={height - 6}
          >
            {points[index].label}
          </text>
        </g>
      ))}
    </svg>
  )
}
