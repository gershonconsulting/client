// Lead counts -> the weekly board's format. Pure, so it is tested without Streak.
type Row = { name: string; week?: number; prev_week?: number; last30?: number; avg_per_month?: number; error?: string }

export function leadsWeekly(rows: Row[]) {
  const ok = rows.filter(r => !r.error), failed = rows.length - ok.length
  // Nothing readable is "no data", never 0 leads.
  if (!ok.length) return { metrics: [], sourceNote: 'Streak pipelines could not be read' }
  const sum = (k: 'week' | 'prev_week') => ok.reduce((n, r) => n + (r[k] || 0), 0)
  const week = sum('week'), prev = sum('prev_week'), quiet = ok.filter(r => !r.last30).length
  return {
    metrics: [
      { label: 'New leads', value: week, tone: week >= prev ? 'green' : 'amber', hint: `${prev} the week before` },
      { label: 'Active clients', value: rows.length, tone: 'grey' },
      { label: 'Clients with no lead in 30 days', value: quiet, tone: quiet ? 'amber' : 'green' },
      ...(failed ? [{ label: 'Pipelines not readable', value: failed, tone: 'red', hint: 'Left out of the totals' }] : []),
    ],
    table: {
      columns: ['Client', 'This week', 'Week before', 'Last 30 days', 'Average / month'],
      rows: [...rows].sort((a, b) => (b.week || 0) - (a.week || 0) || a.name.localeCompare(b.name)).map(r => r.error
        ? [r.name, '—', '—', '—', '—']
        : [r.name, r.week, r.prev_week, { v: r.last30, tone: r.last30 ? 'green' : 'amber' }, r.avg_per_month]),
    },
    sourceNote: 'leads in each client\'s Streak pipeline',
  }
}
