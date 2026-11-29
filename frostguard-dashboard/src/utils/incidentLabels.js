export function incidentLabel(type) {
  return String(type ?? 'UNKNOWN').toLowerCase().split('_').filter(Boolean).map((word) => word[0].toUpperCase() + word.slice(1)).join(' ')
}
export function incidentCategory(type) {
  const value = String(type ?? '').toUpperCase()
  if (value.includes('COMBINED')) return 'combined'
  if (/THERMAL|REFRIGERATION|TEMPERATURE/.test(value)) return 'thermal'
  if (/SECURITY|ACCESS|MOVEMENT/.test(value)) return 'security'
  return 'other'
}
