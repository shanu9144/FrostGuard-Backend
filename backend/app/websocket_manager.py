import asyncio
from datetime import datetime, timezone

class WebSocketManager:
    def __init__(self, queue_size=100): self.clients=set(); self.loop=None; self.queue_size=queue_size
    def bind_loop(self, loop): self.loop=loop
    async def add(self):
        queue=asyncio.Queue(maxsize=self.queue_size); self.clients.add(queue); return queue
    def remove(self, queue): self.clients.discard(queue)
    def publish_from_thread(self, event):
        if self.loop and not self.loop.is_closed(): self.loop.call_soon_threadsafe(self._publish, event)
    def _publish(self, event):
        for queue in tuple(self.clients):
            if queue.full():
                try: queue.get_nowait()
                except asyncio.QueueEmpty: pass
            try: queue.put_nowait(event)
            except asyncio.QueueFull: pass
    def envelope(self, kind, data):
        return {'type':kind,'received_at':datetime.now(timezone.utc).isoformat(),'data':data}

manager=WebSocketManager()
