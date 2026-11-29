/**
 * Minimal transport contract for the next integration phase.
 * Implementations should expose status, subscribe, and disconnect. The default
 * source is intentionally disconnected and never claims to be live.
 */
export function createDataSource({ transport = 'unconfigured' } = {}) {
  return {
    transport,
    getStatus() {
      return { state: 'unconfigured', isLive: false }
    },
    subscribe() {
      return () => {}
    },
    async disconnect() {},
  }
}

export const dataSource = createDataSource()
