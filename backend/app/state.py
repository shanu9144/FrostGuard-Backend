from collections import deque
from threading import RLock

class FleetState:
    def __init__(self, event_limit=500, temperature_limit=300, incident_limit=500, dlq_limit=100):
        self.event_limit=event_limit; self.temperature_limit=temperature_limit; self.incident_limit=incident_limit
        self.lock = RLock(); self.statuses = {}; self.reported = {}; self.incidents = {}; self.events = deque(maxlen=event_limit); self.temperatures = {}; self.dlq = deque(maxlen=dlq_limit); self.counts = {}; self.last_received_at = None; self.kafka = {'state':'unconfigured','error':None}
    def snapshot(self):
        with self.lock: return {'vehicles':list(self.reported.values()),'incidents':list(self.incidents.values()),'events':list(self.events),'temperature_history':{k:list(v) for k,v in self.temperatures.items()},'message_counts':dict(self.counts),'last_received_at':self.last_received_at,'kafka':dict(self.kafka)}
    def apply(self, topic, payload, meta):
        with self.lock:
            now = meta['received_at']; self.last_received_at=now; self.counts[topic]=self.counts.get(topic,0)+1
            raw = payload.get('status') if topic.endswith('.status') else payload.get('incident') if topic.endswith('.incidents') else None
            if topic.endswith('.status') and isinstance(raw,dict) and raw.get('vehicle_id'):
                key=(raw['vehicle_id'],raw.get('shipment_id')); item={**raw,'event_time':raw.get('timestamp'),'received_at':now,**meta}; previous=self.statuses.get(key); self.reported[key]=item
                if not raw.get('duplicate') and not raw.get('out_of_order') and (not previous or (raw.get('timestamp') or 0)> (previous.get('timestamp') or 0)): self.statuses[key]=item
                if raw.get('temperature_c') is not None and not raw.get('duplicate'):
                    samples=self.temperatures.setdefault(key[1],deque(maxlen=self.temperature_limit))
                    sample={'event_time':raw.get('timestamp'),'received_at':now,'temperature_c':raw['temperature_c'],'event_id':raw.get('event_id')}
                    if not sample['event_id'] or all(old.get('event_id')!=sample['event_id'] for old in samples): samples.append(sample)
                self.events.append({'type':'vehicle_status','data':item})
            elif topic.endswith('.incidents') and isinstance(raw,dict) and raw.get('incident_id'):
                ids=raw.get('event_ids') if isinstance(raw.get('event_ids'),list) else []; item={k:v for k,v in raw.items() if k!='event_ids'}; item={**item,'event_reference_count':len(ids),'event_ids_preview':ids[:20],**meta,'received_at':now}; old=self.incidents.get(raw['incident_id'])
                if not old or (item.get('last_seen') or 0)>=(old.get('last_seen') or 0): self.incidents[raw['incident_id']]={**(old or {}),**item}
                while len(self.incidents)>self.incident_limit: self.incidents.pop(next(iter(self.incidents)))
                self.events.append({'type':'incident_update','data':self.incidents[raw['incident_id']]})
            elif topic.endswith('.dlq'): self.dlq.append({'topic':topic,'received_at':now,'content_redacted':True,**meta}); self.events.append({'type':'dlq_event','data':self.dlq[-1]})
            return self.snapshot()

state=FleetState()
