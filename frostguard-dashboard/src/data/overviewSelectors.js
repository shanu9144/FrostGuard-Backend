import { normalizeSeverity } from '../utils/severity.js'

export function buildOverview(state) {
  const statuses = Object.values(state.trustedStatuses)
  const reported = Object.values(state.reportedStatuses)
  const incidents = Object.values(state.incidents)
  const open = incidents.filter((item) => item.status === 'OPEN')
  const vehicleRisk = new Map()
  const vehicleHealth = new Map()
  for (const item of statuses) {
    const level = normalizeSeverity(item.riskLevel)
    const current = vehicleRisk.get(item.vehicleId)
    const order = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL']
    if (!current || (level !== 'UNKNOWN' && (current === 'UNKNOWN' || order.indexOf(level) > order.indexOf(current)))) vehicleRisk.set(item.vehicleId, level)
    vehicleHealth.set(item.vehicleId, (vehicleHealth.get(item.vehicleId) ?? true) && item.healthy === true)
  }
  const riskCounts = Object.fromEntries(['LOW','MEDIUM','HIGH','CRITICAL','UNKNOWN'].map((level) => [level, [...vehicleRisk.values()].filter((risk) => risk === level).length]))
  return {
    vehicleCount: new Set(reported.map((x) => x.vehicleId)).size,
    healthyCount: [...vehicleHealth.values()].filter(Boolean).length,
    vehiclesWithIncidents: new Set(open.map((x) => x.vehicleId).filter(Boolean)).size,
    openIncidents: open.length,
    criticalIncidents: open.filter((x) => normalizeSeverity(x.riskLevel) === 'CRITICAL').length,
    riskCounts,
    incidents: [...incidents].sort((a,b) => (a.status === 'OPEN' ? 0 : 1) - (b.status === 'OPEN' ? 0 : 1) || ['CRITICAL','HIGH','MEDIUM','LOW'].indexOf(normalizeSeverity(a.riskLevel)) - ['CRITICAL','HIGH','MEDIUM','LOW'].indexOf(normalizeSeverity(b.riskLevel))),
    telemetry: { duplicates: state.events.filter((x) => x.data?.duplicate).length, outOfOrder: state.events.filter((x) => x.data?.outOfOrder).length, unknownRisk: reported.filter((x) => normalizeSeverity(x.riskLevel) === 'UNKNOWN').length },
    temperatures: state.temperatureHistory,
    reported,
    statuses,
    dlqCount: state.pipeline?.message_counts ? Object.entries(state.pipeline.message_counts).filter(([topic]) => topic.endsWith('.dlq')).reduce((sum, [, count]) => sum + count, 0) : null,
  }
}
