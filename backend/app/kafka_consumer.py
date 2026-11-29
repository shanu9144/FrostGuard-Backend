import json, logging, threading
from datetime import datetime, timezone
from confluent_kafka import Consumer, KafkaError
from .config import settings
from .state import state
from .websocket_manager import manager

log=logging.getLogger(__name__)
class KafkaWorker:
    def __init__(self): self.stop_event=threading.Event(); self.thread=None; self.consumer=None
    def start(self):
        settings.validate()
        if not settings.bootstrap_servers: state.kafka={'state':'unconfigured','error':'KAFKA_BOOTSTRAP_SERVERS is not set'}; return
        self.thread=threading.Thread(target=self.run,name='kafka-monitor',daemon=True); self.thread.start()
    def run(self):
        while not self.stop_event.is_set():
            try:
                cfg={'bootstrap.servers':settings.bootstrap_servers,'group.id':settings.group_id,'auto.offset.reset':settings.auto_offset_reset,'enable.auto.commit':True,'security.protocol':settings.security_protocol,'sasl.mechanisms':settings.mechanism,'sasl.username':settings.username,'sasl.password':settings.password}
                self.consumer=Consumer(cfg)
                metadata=self.consumer.list_topics(timeout=10)
                required={settings.status_topic,settings.incident_topic,settings.dlq_topic}
                missing=required-set(metadata.topics)
                if missing: raise RuntimeError('Kafka topics unavailable: '+', '.join(sorted(missing)))
                self.consumer.subscribe(sorted(required))
                state.kafka={'state':'connected','error':None}
                log.info('Kafka connected; configured output topics are accessible (consumer group: %s)',settings.group_id)
                while not self.stop_event.is_set():
                    msg=self.consumer.poll(1.0)
                    if msg is None: continue
                    if msg.error():
                        if msg.error().code()!=KafkaError._PARTITION_EOF: state.kafka={'state':'error','error':str(msg.error())[:240]}
                        continue
                    received=datetime.now(timezone.utc).isoformat()
                    try: payload=json.loads(msg.value().decode('utf-8'))
                    except Exception: payload={'_invalid':True}
                    meta={'kafka_topic':msg.topic(),'partition':msg.partition(),'offset':msg.offset(),'kafka_timestamp_ms':(msg.timestamp()[1] if msg.timestamp() and msg.timestamp()[1]>=0 else None)}
                    if not payload.get('_invalid'):
                        state.apply(msg.topic(),payload,{'received_at':received,**meta})
                        topic_type='vehicle_status' if msg.topic()==settings.status_topic else 'incident_update' if msg.topic()==settings.incident_topic else 'dlq_event'
                        manager.publish_from_thread(manager.envelope(topic_type, state.events[-1]['data'] if state.events else {'topic':msg.topic()}))
                self.consumer.close()
            except Exception as exc:
                state.kafka={'state':'error','error':str(exc)[:240]}; log.warning('Kafka connection failed: %s',type(exc).__name__); self.stop_event.wait(5)
    def stop(self):
        self.stop_event.set()
        if self.thread: self.thread.join(timeout=8)
        if self.consumer:
            try:self.consumer.close()
            except Exception:pass
