import { parseIncidentMessage } from '../adapters/incidentAdapter.js'
import { parseStatusMessage } from '../adapters/statusAdapter.js'

const receivedAt = new Date()
const status = (vehicle, shipment, time, extra = {}) => parseStatusMessage({ schema_version: '1.0', status: { vehicle_id: vehicle, shipment_id: shipment, container_id: shipment, event_id: `sim-${vehicle}-${time}`, timestamp: time, sequence: 1, risk_level: 'LOW', temperature_c: 4.2, door_open: false, movement: true, movement_authorized: true, healthy: true, duplicate: false, out_of_order: false, open_incident_count: 0, ...extra } }, receivedAt).value
const incident = (id, type, severity, vehicle, shipment) => parseIncidentMessage({ schema_version: '1.0', incident: { incident_id: id, incident_type: type, vehicle_id: vehicle, shipment_id: shipment, risk_level: severity, status: 'OPEN', first_seen: 1700001000, last_seen: 1702594500, evidence: ['fixture_evidence'], event_ids: ['fixture-event-1'] } }, receivedAt).value

export const demoFixtures = {
  mode: 'demo',
  label: 'DEMO DATA — simulator event times are historical and are not current wall-clock times.',
  statuses: [status('VEH-9000', 'CNT-F06', 1702455300), status('VEH-9001', 'CNT-A01', 1702594500, { risk_level: 'HIGH', healthy: false, temperature_c: 9.1, open_incident_count: 1 }), status('VEH-9002', 'CNT-B02', 1702594501, { risk_level: 'CRITICAL', healthy: false, door_open: true, movement_authorized: false, out_of_order: true, temperature_c: 14.4, open_incident_count: 3 })],
  incidents: [incident('SECURITY:VEH-9002:CNT-B02', 'SUSPICIOUS_CARGO_ACCESS', 'MEDIUM', 'VEH-9002', 'CNT-B02'), incident('THERMAL:VEH-9001:CNT-A01', 'REFRIGERATION_FAILURE', 'HIGH', 'VEH-9001', 'CNT-A01'), incident('COMBINED:VEH-9002:CNT-B02', 'COMBINED_CARGO_SECURITY_AND_THERMAL_INCIDENT', 'CRITICAL', 'VEH-9002', 'CNT-B02')],
}
