const LIMITS = { events: 500, temperatures: 300, incidents: 500 }

export function createFleetStore(limits = {}) {
  const caps = { ...LIMITS, ...limits }
  const state = { trustedStatuses: {}, reportedStatuses: {}, incidents: {}, temperatureHistory: {}, events: [], connection: 'disconnected', lastReceivedAt: null, selectedVehicleId: null, selectedShipmentId: null }
  const seenEvents = new Set()
  const listeners = new Set()
  const emit = () => listeners.forEach((listener) => listener({ ...state }))
  return {
    getState: () => ({ ...state }),
    subscribe(listener) { listeners.add(listener); return () => listeners.delete(listener) },
    setConnection(connection) { state.connection = connection; emit() },
    loadTemperatureHistory(history = {}) {
      for (const [shipmentId, samples] of Object.entries(history)) {
        if (!Array.isArray(samples)) continue
        state.temperatureHistory[shipmentId] = samples.slice(-caps.temperatures).map((sample) => ({ eventTime: typeof sample.event_time === 'number' ? new Date(sample.event_time * 1000) : sample.event_time ? new Date(sample.event_time) : null, receivedAt: sample.received_at ? new Date(sample.received_at) : null, temperatureC: Number.isFinite(sample.temperature_c) ? sample.temperature_c : null }))
      }
      emit()
    },
    select(vehicleId, shipmentId) { state.selectedVehicleId = vehicleId ?? null; state.selectedShipmentId = shipmentId ?? null; emit() },
    addStatus(status) {
      if (!status?.vehicleId) return
      if (status.eventId && seenEvents.has(status.eventId)) return
      if (status.eventId) { seenEvents.add(status.eventId); if (seenEvents.size > caps.events * 2) seenEvents.delete(seenEvents.values().next().value) }
      const key = `${status.vehicleId}:${status.shipmentId ?? ''}`
      state.reportedStatuses[key] = status
      const previous = state.trustedStatuses[key]
      const isNewer = !previous || (status.eventTime && previous.eventTime && status.eventTime > previous.eventTime) || (!previous.eventTime && status.sequence > previous.sequence)
      if (!status.duplicate && !status.outOfOrder && isNewer) state.trustedStatuses[key] = status
      if (status.temperatureC !== null && !status.duplicate) {
        const samples = state.temperatureHistory[status.shipmentId] ?? []
        state.temperatureHistory[status.shipmentId] = [...samples, { eventTime: status.eventTime, receivedAt: status.receivedAt, temperatureC: status.temperatureC }].slice(-caps.temperatures)
      }
      state.events = [...state.events, { type: 'status', data: status }].slice(-caps.events)
      state.lastReceivedAt = status.receivedAt
      emit()
    },
    mergeIncident(incident) {
      if (!incident?.incidentId) return
      const previous = state.incidents[incident.incidentId]
      if (!previous || !previous.lastSeen || !incident.lastSeen || incident.lastSeen >= previous.lastSeen) state.incidents[incident.incidentId] = { ...previous, ...incident, eventIdsPreview: incident.eventIdsPreview?.slice(0, 20) ?? previous?.eventIdsPreview ?? [] }
      const entries = Object.entries(state.incidents).slice(-caps.incidents)
      state.incidents = Object.fromEntries(entries)
      state.events = [...state.events, { type: 'incident', data: state.incidents[incident.incidentId] }].slice(-caps.events)
      state.lastReceivedAt = incident.receivedAt
      emit()
    },
  }
}
