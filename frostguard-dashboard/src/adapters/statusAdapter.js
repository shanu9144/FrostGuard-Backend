import { fromUnixSeconds } from '../utils/dateTime.js'
import { normalizeSeverity } from '../utils/severity.js'

export function parseStatusMessage(payload, receivedAt = new Date()) {
  try {
    const envelope = typeof payload === 'string' ? JSON.parse(payload) : payload
    const raw = envelope?.status
    if (!raw || typeof raw !== 'object') return { ok: false, error: 'Missing status envelope' }
    return { ok: true, value: { schemaVersion: envelope.schema_version ?? null, eventId: raw.event_id ?? null, vehicleId: raw.vehicle_id ?? null, shipmentId: raw.shipment_id ?? null, containerId: raw.container_id ?? null, sequence: Number.isFinite(raw.sequence) ? raw.sequence : null, eventTime: fromUnixSeconds(raw.timestamp), receivedAt: new Date(receivedAt), kafkaTopic: raw.kafka_topic ?? null, kafkaPartition: Number.isInteger(raw.partition) ? raw.partition : null, kafkaOffset: Number.isInteger(raw.offset) ? raw.offset : null, kafkaTimestampMs: Number.isFinite(raw.kafka_timestamp_ms) ? raw.kafka_timestamp_ms : null, riskLevel: normalizeSeverity(raw.risk_level), temperatureC: Number.isFinite(raw.temperature_c) ? raw.temperature_c : null, doorOpen: typeof raw.door_open === 'boolean' ? raw.door_open : null, moving: typeof raw.movement === 'boolean' ? raw.movement : null, movementAuthorized: typeof raw.movement_authorized === 'boolean' ? raw.movement_authorized : null, geofenceId: raw.geofence_id ?? null, healthy: typeof raw.healthy === 'boolean' ? raw.healthy : null, duplicate: raw.duplicate === true, outOfOrder: raw.out_of_order === true, openIncidentCount: Number.isFinite(raw.open_incident_count) ? raw.open_incident_count : null, openIncidentTypes: Array.isArray(raw.open_incident_types) ? raw.open_incident_types : [], incidentTypes: Array.isArray(raw.incident_types) ? raw.incident_types : [], latitude: null, longitude: null, speed: null } }
  } catch (error) { return { ok: false, error: error.message } }
}
