const supported = new Set(['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'])
export function normalizeSeverity(value) {
  const level = String(value ?? '').toUpperCase()
  return supported.has(level) ? level : 'UNKNOWN'
}
