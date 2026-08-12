const goalLabels: Record<string, string> = {
  'establish-diet': 'Наладить питание',
  'gain-muscle-mass': 'Набор массы',
  'lose-weight': 'Похудеть',
  'maintain-weight': 'Поддержание',
}

// GraphQL enums cannot contain hyphens, so Strapi serialises `lose-weight`
// as `lose_weight`. Accept both spellings.
export const resolveGoalLabel = (goal: string | null): string => {
  if (!goal) return '—'

  const normalized = goal.replace(/_/g, '-')

  return goalLabels[normalized] ?? goal
}

const statusColors: Record<string, string> = {
  done: 'var(--green-500)',
  exceeded: 'var(--macro-protein)',
  incomplete: 'var(--red-500)',
  'no-data': 'var(--gray-200)',
}

export const resolveStatusColor = (status: string): string =>
  statusColors[status] ?? 'var(--gray-200)'
