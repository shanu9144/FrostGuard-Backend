import { incidentCategory } from '../utils/incidentLabels.js'
import { normalizeSeverity } from '../utils/severity.js'

export function selectFleetMetrics(state) {
  const trusted = Object.values(state.trustedStatuses)
  const reported = Object.values(state.reportedStatuses)
  const incidents = Object.values(state.incidents)
  const open = incidents.filter((item) => item.status === 'OPEN')
  return { totalVehicles: new Set(reported.map((x) => x.vehicleId)).size, totalShipments: new Set(reported.map((x) => x.shipmentId).filter(Boolean)).size, vehiclesWithActiveIncidents: new Set(open.map((x) => x.vehicleId).filter(Boolean)).size, healthyVehicleStates: trusted.filter((x) => x.healthy === true).length, criticalOpenIncidents: open.filter((x) => normalizeSeverity(x.riskLevel) === 'CRITICAL').length, securityIncidents: open.filter((x) => incidentCategory(x.incidentType) === 'security').length, thermalIncidents: open.filter((x) => incidentCategory(x.incidentType) === 'thermal').length, combinedIncidents: open.filter((x) => incidentCategory(x.incidentType) === 'combined').length, outOfOrderEvents: state.events.filter((x) => x.data?.outOfOrder).length, latestReceivedEvent: state.events.at(-1) ?? null }
}
