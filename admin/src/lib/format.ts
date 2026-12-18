const n = new Intl.NumberFormat('en-US', { maximumFractionDigits: 0 })

export const iqd = (v: number | null | undefined) => (v == null ? '—' : `${n.format(v)} IQD`)
export const num = (v: number | null | undefined) => (v == null ? '—' : n.format(v))

export function date(v: string | null | undefined, withTime = false) {
  if (!v) return '—'
  // The API returns some dates without a zone ("2026-12-18 17:31:16"); treat those as UTC.
  const d = new Date(/[zZ]|[+-]\d\d:\d\d$/.test(v) ? v : v.replace(' ', 'T') + 'Z')
  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  }).format(d)
}

export const ORDER_STATUS: Record<number, string> = {
  1: 'Pending',
  2: 'Accepted',
  3: 'Picked up',
  4: 'On the way',
  5: 'Delivered',
  6: 'Canceled',
  7: 'Rejected',
}
