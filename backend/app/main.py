from contextlib import asynccontextmanager
import logging
import os
import asyncio
import re
logging.basicConfig(level=getattr(logging, os.getenv('LOG_LEVEL','INFO').upper(), logging.INFO), format='%(asctime)s %(levelname)s %(name)s %(message)s')
from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from .config import settings
from .kafka_consumer import KafkaWorker
from .state import state
from .websocket_manager import manager

worker=KafkaWorker()
@asynccontextmanager
async def lifespan(app):
    settings.validate(); manager.bind_loop(asyncio.get_running_loop()); logging.getLogger(__name__).info('FrostGuard API configuration validated; secrets are not logged'); worker.start()
    try: yield
    finally:
        logging.getLogger(__name__).info('Stopping Kafka consumer and API')
        worker.stop()
app=FastAPI(title='FrostGuard Monitoring API',version='0.1.0',lifespan=lifespan)
app.add_middleware(
    CORSMiddleware,
    allow_origins=list(settings.cors_origins),
    allow_origin_regex=settings.cors_origin_regex,
    allow_credentials=False,
    allow_methods=['GET'],
    allow_headers=['*'],
)
@app.get('/health')
def health(): return {'status':'ok'}
@app.get('/ready')
def ready(): return {'ready':state.kafka['state']=='connected','kafka':state.kafka}
@app.get('/api/v1/snapshot')
def snapshot(): return state.snapshot()
@app.get('/api/v1/overview')
def overview():
    data=state.snapshot(); return {'observed_by':'this_backend','vehicle_count':len({x.get('vehicle_id') for x in data['vehicles']}),'shipment_count':len({x.get('shipment_id') for x in data['vehicles']}),'incident_count':len(data['incidents']),'kafka':data['kafka'],'message_counts':data['message_counts']}
@app.get('/api/v1/vehicles')
def vehicles(): return state.snapshot()['vehicles']
@app.get('/api/v1/vehicles/{vehicle_id}')
def vehicle(vehicle_id:str): return [x for x in state.snapshot()['vehicles'] if x.get('vehicle_id')==vehicle_id]
@app.get('/api/v1/vehicles/{vehicle_id}/history')
def history(vehicle_id:str,shipment_id:str|None=None): return [x for x in state.snapshot()['events'] if x['type']=='vehicle_status' and x['data'].get('vehicle_id')==vehicle_id and (not shipment_id or x['data'].get('shipment_id')==shipment_id)]
@app.get('/api/v1/incidents')
def incidents(severity:str|None=None,status_filter:str|None=None,vehicle_id:str|None=None): return [x for x in state.snapshot()['incidents'] if (not severity or x.get('risk_level','').upper()==severity.upper()) and (not status_filter or x.get('status','').upper()==status_filter.upper()) and (not vehicle_id or x.get('vehicle_id')==vehicle_id)]
@app.get('/api/v1/incidents/{incident_id}')
def incident(incident_id:str): return state.incidents.get(incident_id,{'error':'Incident not found'})
@app.get('/api/v1/pipeline')
def pipeline(): return {'kafka':state.kafka,'message_counts':state.counts,'last_received_at':state.last_received_at,'scope':'observed by this backend'}
@app.get('/api/v1/dlq')
def dlq(): return list(state.dlq)
@app.websocket('/ws/events')
async def events(ws:WebSocket):
    origin=ws.headers.get('origin')
    if origin and origin not in settings.cors_origins and not re.fullmatch(settings.cors_origin_regex, origin):
        await ws.close(code=1008); return
    await ws.accept(); queue=await manager.add(); await queue.put(manager.envelope('snapshot',state.snapshot()))
    try:
        while True:
            try: event=await asyncio.wait_for(queue.get(),timeout=15)
            except asyncio.TimeoutError: event=manager.envelope('heartbeat',{'kafka':state.kafka})
            await ws.send_json(event)
    except WebSocketDisconnect: pass
    finally: manager.remove(queue)
