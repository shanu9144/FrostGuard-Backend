const apiBaseUrl = import.meta.env.VITE_API_BASE_URL ?? ''
export async function request(path, options = {}) {
  const response = await fetch(`${apiBaseUrl}${path}`, { ...options, headers: { Accept: 'application/json', ...options.headers } })
  if (!response.ok) throw new Error(`API request failed (${response.status})`)
  return response.json()
}
export const api = { getSnapshot: () => request('/api/v1/snapshot'), getVehicles: () => request('/api/v1/vehicles'), getIncidents: () => request('/api/v1/incidents'), getPipeline: () => request('/api/v1/pipeline'), getDlq: () => request('/api/v1/dlq') }
