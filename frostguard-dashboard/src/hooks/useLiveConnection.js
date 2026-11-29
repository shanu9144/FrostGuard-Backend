import { useEffect, useState } from 'react'
import { api } from '../services/api.js'
import { parseStatusMessage } from '../adapters/statusAdapter.js'
import { parseIncidentMessage } from '../adapters/incidentAdapter.js'

export function useLiveConnection(store) {
  const [connection, setConnection] = useState({ api: 'unknown', browser: 'connecting', kafka: 'unknown', loading: true, error: null, lastReceivedAt: null, pipeline: null, dlq: [], dlqAvailable: null })

  useEffect(() => {
    let closed = false
    let socket
    let retry = 1000
    let timer

    const snapshot = async () => {
      try {
        const data = await api.getSnapshot()
        store.loadTemperatureHistory(data.temperature_history ?? {})
        for (const raw of data.vehicles ?? []) {
          const parsed = parseStatusMessage({ schema_version: '1.0', status: raw }, raw.received_at)
          if (parsed.ok) store.addStatus(parsed.value)
        }
        for (const raw of data.incidents ?? []) {
          const parsed = parseIncidentMessage({ schema_version: '1.0', incident: raw }, raw.received_at)
          if (parsed.ok) store.mergeIncident(parsed.value)
        }
        const [pipeline, dlq] = await Promise.allSettled([api.getPipeline(), api.getDlq()])
        setConnection((current) => ({
          ...current,
          api: 'connected',
          kafka: data.kafka?.state ?? 'unknown',
          loading: false,
          error: null,
          lastReceivedAt: data.last_received_at ?? current.lastReceivedAt,
          pipeline: pipeline.status === 'fulfilled' ? pipeline.value : null,
          dlq: dlq.status === 'fulfilled' && Array.isArray(dlq.value) ? dlq.value : [],
          dlqAvailable: dlq.status === 'fulfilled' && Array.isArray(dlq.value),
        }))
      } catch (error) {
        setConnection((current) => ({ ...current, api: 'disconnected', loading: false, error: error.message }))
      }
    }

    const connect = () => {
      if (closed) return
      const url = import.meta.env.VITE_WS_URL
      if (!url) {
        setConnection((current) => ({ ...current, browser: 'unconfigured' }))
        return
      }
      socket = new WebSocket(url)
      socket.onopen = () => {
        retry = 1000
        setConnection((current) => ({ ...current, browser: 'connected' }))
        snapshot()
      }
      socket.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data)
          const received = message.received_at ?? new Date().toISOString()
          if (message.type === 'vehicle_status') {
            const parsed = parseStatusMessage({ status: message.data }, received)
            if (parsed.ok) store.addStatus(parsed.value)
          }
          if (message.type === 'incident_update') {
            const parsed = parseIncidentMessage({ incident: message.data }, received)
            if (parsed.ok) store.mergeIncident(parsed.value)
          }
          if (['vehicle_status', 'incident_update', 'dlq_event'].includes(message.type)) {
            setConnection((current) => {
              const data = message.data ?? {}
              const topic = data.kafka_topic ?? data.topic
              if (!topic) return { ...current, lastReceivedAt: received }
              const counts = current.pipeline?.message_counts
              if (!current.pipeline || !counts) return { ...current, lastReceivedAt: received }
              return {
                ...current,
                lastReceivedAt: received,
                pipeline: {
                  ...current.pipeline,
                  message_counts: { ...counts, [topic]: (counts[topic] ?? 0) + 1 },
                  last_received_at: received,
                },
                dlq: message.type === 'dlq_event'
                  ? [{ ...data, received_at: data.received_at ?? received }, ...current.dlq].slice(0, 100)
                  : current.dlq,
                dlqAvailable: message.type === 'dlq_event' ? true : current.dlqAvailable,
              }
            })
          }
          if (message.type === 'snapshot') {
            setConnection((current) => ({
              ...current,
              kafka: message.data?.kafka?.state ?? current.kafka,
              lastReceivedAt: message.data?.last_received_at ?? current.lastReceivedAt,
            }))
          }
        } catch {
          // Ignore malformed transport frames; the next snapshot can resync.
        }
      }
      socket.onclose = () => {
        if (closed) return
        setConnection((current) => ({ ...current, browser: 'disconnected' }))
        timer = setTimeout(connect, retry)
        retry = Math.min(retry * 2, 30000)
      }
      socket.onerror = () => socket.close()
    }

    const forceReconnect = () => {
      clearTimeout(timer)
      setConnection((current) => ({ ...current, browser: 'connecting', error: null }))
      if (socket && socket.readyState < 2) {
        socket.onclose = null
        socket.close()
      }
      connect()
      snapshot()
    }

    window.addEventListener('frostguard:reconnect', forceReconnect)
    snapshot()
    connect()
    return () => {
      closed = true
      clearTimeout(timer)
      window.removeEventListener('frostguard:reconnect', forceReconnect)
      socket?.close()
    }
  }, [store])

  return connection
}
