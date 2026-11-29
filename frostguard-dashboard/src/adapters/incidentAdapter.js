import { fromUnixSeconds } from '../utils/dateTime.js'
import { normalizeSeverity } from '../utils/severity.js'

export function parseIncidentMessage(payload, receivedAt = new Date()) {
  try {
    const envelope = typeof payload === 'string' ? JSON.parse(payload) : payload
    const raw = envelope?.incident
    if (!raw || typeof raw !== 'object' || !raw.incident_id) return { ok: false, error: 'Missing incident envelope or incident_id' }
    const eventIds = Array.isArray(raw.event_ids) ? raw.event_ids : Array.isArray(raw.event_ids_preview) ? raw.event_ids_preview : []
    const eventReferenceCount = Number.isFinite(raw.event_reference_count) ? raw.event_reference_count : eventIds.length
    return { ok: true, value: { schemaVersion: envelope.schema_version ?? null, incidentId: raw.incident_id, incidentType: raw.incident_type ?? null, vehicleId: raw.vehicle_id ?? null, shipmentId: raw.shipment_id ?? raw.details?.shipment_id ?? null, containerId: raw.container_id ?? raw.details?.container_id ?? raw.shipment_id ?? null, riskLevel: normalizeSeverity(raw.risk_level), status: raw.status ?? 'UNKNOWN', firstSeen: fromUnixSeconds(raw.first_seen), lastSeen: fromUnixSeconds(raw.last_seen), receivedAt: new Date(receivedAt), kafkaTopic: raw.kafka_topic ?? null, kafkaPartition: Number.isInteger(raw.partition) ? raw.partition : null, kafkaOffset: Number.isInteger(raw.offset) ? raw.offset : null, kafkaTimestampMs: Number.isFinite(raw.kafka_timestamp_ms) ? raw.kafka_timestamp_ms : null, evidence: Array.isArray(raw.evidence) ? raw.evidence.slice(0, 20) : [], evidenceCount: Number.isFinite(raw.evidence_count) ? raw.evidence_count : Array.isArray(raw.evidence) ? raw.evidence.length : 0, eventReferenceCount, eventIdsPreview: eventIds.slice(0, 20), thermalExposure: Number.isFinite(raw.thermal_exposure) ? raw.thermal_exposure : null, thermalExposureUnit: raw.thermal_exposure_unit ?? null, details: raw.details && typeof raw.details === 'object' ? { ...raw.details } : {} } }
  } catch (error) { return { ok: false, error: error.message } }
}
