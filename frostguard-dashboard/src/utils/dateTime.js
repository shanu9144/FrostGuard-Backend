export function fromUnixSeconds(value) {
  const seconds = Number(value)
  return Number.isFinite(seconds) ? new Date(seconds * 1000) : null
}

export function toValidDate(value) {
  if (typeof value === 'number') return fromUnixSeconds(value)
  const date = value ? new Date(value) : null
  return date && Number.isFinite(date.getTime()) ? date : null
}

export function formatDateTime(value) {
  const date = value instanceof Date ? value : toValidDate(value)
  let useUtc = false
  try { useUtc = typeof localStorage !== 'undefined' && localStorage.getItem('frostguard.timezone') === 'UTC' } catch { /* Fall back to browser locale when storage is unavailable. */ }
  return date ? new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short', ...(useUtc ? { timeZone: 'UTC', timeZoneName: 'short' } : {}) }).format(date) : 'Unavailable'
}
