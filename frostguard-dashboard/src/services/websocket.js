export function connectWebSocket({ url = import.meta.env.VITE_WS_URL, onMessage, onStatus } = {}) {
  if (!url) return { close() {}, status: 'unconfigured' }
  const socket = new WebSocket(url)
  socket.addEventListener('open', () => onStatus?.('connected'))
  socket.addEventListener('close', () => onStatus?.('disconnected'))
  socket.addEventListener('error', () => onStatus?.('error'))
  socket.addEventListener('message', (event) => {
    try { onMessage?.(JSON.parse(event.data)) } catch { onStatus?.('invalid-message') }
  })
  return { close: () => socket.close(), get status() { return socket.readyState } }
}
