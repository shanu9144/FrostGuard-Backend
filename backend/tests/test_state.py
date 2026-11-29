from app.state import FleetState

def test_status_dedup_and_history_bounds():
    s=FleetState(event_limit=2)
    for n in range(3): s.apply('x.status',{'status':{'vehicle_id':'V1','shipment_id':'S1','timestamp':n,'temperature_c':4}}, {'received_at':str(n)})
    data=s.snapshot(); assert len(data['vehicles'])==1 and len(data['events'])==2

def test_incident_large_event_ids_bounded_and_merged():
    s=FleetState(); raw={'incident':{'incident_id':'i1','status':'OPEN','last_seen':1,'event_ids':[str(i) for i in range(5000)]}}
    s.apply('x.incidents',raw,{'received_at':'now'}); item=s.snapshot()['incidents'][0]
    assert item['event_reference_count']==5000 and 'event_ids' not in item and len(item['event_ids_preview'])==20
    s.apply('x.incidents',{'incident':{'incident_id':'i1','status':'OPEN','last_seen':2}}, {'received_at':'later'}); assert len(s.snapshot()['incidents'])==1

def test_out_of_order_not_trusted_but_reported():
    s=FleetState(); s.apply('x.status',{'status':{'vehicle_id':'v','shipment_id':'s','timestamp':10}}, {'received_at':'a'}); s.apply('x.status',{'status':{'vehicle_id':'v','shipment_id':'s','timestamp':9,'out_of_order':True}}, {'received_at':'b'})
    assert s.statuses[('v','s')]['timestamp']==10 and s.reported[('v','s')]['timestamp']==9
