import { lazy, Suspense, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { AlertTriangle, Check, ChevronDown, CircleHelp, MapPin, Search, Shield, Snowflake, Truck } from 'lucide-react'
import { useFleetData } from '../data/FleetDataContext.js'
import { formatDateTime } from '../utils/dateTime.js'
import { incidentLabel } from '../utils/incidentLabels.js'
import { normalizeSeverity } from '../utils/severity.js'
const TemperatureTrendChart = lazy(() => import('./TemperatureTrendChart.jsx'))

const levels=['LOW','MEDIUM','HIGH','CRITICAL','UNKNOWN']
const severityRank={CRITICAL:0,HIGH:1,MEDIUM:2,LOW:3,UNKNOWN:4}
const riskClass=(level)=>`risk-pill risk-${String(level??'unknown').toLowerCase()}`
const display=(value)=>value==null||value===''?'Unavailable':value

function Panel({title,subtitle,children,aside}) { return <section className="fleet-panel"><header className="fleet-panel-head"><div><h2>{title}</h2>{subtitle&&<p>{subtitle}</p>}</div>{aside}</header>{children}</section> }

function Info({label,value}) { return <div className="vehicle-info"><span>{label}</span><strong>{value}</strong></div> }

export default function LiveFleetPage() {
  const context=useFleetData()
  const {trustedStatuses={},reportedStatuses={},incidents:incidentMap={},temperatureHistory={},live={},store}=context
  const [params,setParams]=useSearchParams()
  const [search,setSearch]=useState('')
  const [shipmentSearch,setShipmentSearch]=useState('')
  const [riskFilter,setRiskFilter]=useState('ALL')
  const [healthFilter,setHealthFilter]=useState('ALL')
  const [sort,setSort]=useState('risk')

  const vehicles=(()=>{
    const groups=new Map()
    for(const row of Object.values(reportedStatuses)){
      if(!row.vehicleId)continue
      const item=groups.get(row.vehicleId)??{vehicleId:row.vehicleId,shipments:[],riskLevel:'UNKNOWN',temperatureC:null,incidents:0,receivedAt:null,healthy:null,dataQuality:'Reported'}
      item.shipments.push(row)
      if(severityRank[normalizeSeverity(row.riskLevel)]<severityRank[item.riskLevel]) item.riskLevel=normalizeSeverity(row.riskLevel)
      if(!item.receivedAt||new Date(row.receivedAt)>new Date(item.receivedAt)){item.receivedAt=row.receivedAt;item.temperatureC=row.temperatureC;item.healthy=row.healthy;item.dataQuality=row.outOfOrder?'Out of order':row.duplicate?'Duplicate':'Reported'}
      groups.set(row.vehicleId,item)
    }
    const incidents=Object.values(incidentMap).filter((record)=>record.status==='OPEN')
    return [...groups.values()].map((item)=>({...item,shipments:item.shipments.sort((a,b)=>String(a.shipmentId).localeCompare(String(b.shipmentId))),incidents:incidents.filter((record)=>record.vehicleId===item.vehicleId).length}))
  })()
  const selectedVehicle=params.get('vehicle')||vehicles[0]?.vehicleId||''
  const selectedShipment=params.has('shipment')?params.get('shipment'):vehicles.find((item)=>item.vehicleId===selectedVehicle)?.shipments[0]?.shipmentId??''
  const visibleVehicles=useMemo(()=>vehicles.filter((item)=>{
    const haystack=`${item.vehicleId} ${item.shipments.map((x)=>x.shipmentId).join(' ')}`.toLowerCase()
    const okRisk=riskFilter==='ALL'||item.riskLevel===riskFilter
    const okHealth=healthFilter==='ALL'||(healthFilter==='HEALTHY'?item.healthy===true:item.healthy!==true)
    return haystack.includes(search.toLowerCase())&&okRisk&&okHealth
  }).sort((a,b)=>sort==='activity'?new Date(b.receivedAt||0)-new Date(a.receivedAt||0):severityRank[a.riskLevel]-severityRank[b.riskLevel]||b.incidents-a.incidents||a.vehicleId.localeCompare(b.vehicleId)),[vehicles,search,riskFilter,healthFilter,sort])
  const selectedSummary=vehicles.find((item)=>item.vehicleId===selectedVehicle)
  const shipments=selectedSummary?.shipments??[]
  const visibleShipments=shipments.filter((item)=>String(item.shipmentId??'').toLowerCase().includes(shipmentSearch.toLowerCase()))
  const selected=selectedShipment?shipments.find((item)=>item.shipmentId===selectedShipment)??null:shipments[0]??null
  const reported=selected?reportedStatuses[`${selected.vehicleId}:${selected.shipmentId??''}`]??selected:null
  const trusted=selected?trustedStatuses[`${selected.vehicleId}:${selected.shipmentId??''}`]??null:null
  const incidents=Object.values(incidentMap).filter((item)=>item.vehicleId===selectedVehicle&&(!selectedShipment||item.shipmentId===selectedShipment)).sort((a,b)=>(a.firstSeen??0)-(b.firstSeen??0))
  const samples=selectedShipment?temperatureHistory[selectedShipment]??[]:[]
  const orderedSamples=[...samples].filter((x)=>Number.isFinite(x.temperatureC)&&x.eventTime).sort((a,b)=>new Date(a.eventTime)-new Date(b.eventTime))
  const values=orderedSamples.map((x)=>x.temperatureC)
  const summary=values.length?{min:Math.min(...values),max:Math.max(...values),avg:values.reduce((a,b)=>a+b,0)/values.length}:null

  const choose=(vehicleId,shipmentId='')=>{store.select(vehicleId,shipmentId);const next=new URLSearchParams();next.set('vehicle',vehicleId);if(shipmentId)next.set('shipment',shipmentId);setParams(next,{replace:true})}
  const shipmentTypes=reported?.open_incident_types??reported?.openIncidentTypes??[]
  const qualityFields=[['Event ID',reported?.eventId],['Sequence',reported?.sequence],['Duplicate',reported?.duplicate==null?'Unknown':reported.duplicate?'Yes':'No'],['Out of order',reported?.outOfOrder==null?'Unknown':reported.outOfOrder?'Yes':'No'],['Trusted state',trusted?'Available':'No trusted update'],['Reported state',reported?'Available':'Unavailable'],['Simulation event time',reported?.eventTime],['Backend receipt time',reported?.receivedAt]]

  return <div className="live-fleet-page">
    <div className="fleet-page-title"><div><div className="eyebrow">FROSTGUARD AI / FLEET INTELLIGENCE</div><h1>Live Fleet</h1><p>Vehicle telemetry, shipment context, and reported incidents.</p></div><div className={`fleet-connection ${live.browser==='connected'?'browser-ok':''}`}><i/>Browser {live.browser==='connected'?'connected':live.browser==='connecting'?'connecting':'disconnected'}<span>·</span> Kafka {live.kafka??'unknown'}</div></div>
    {live.error&&<div className="fleet-stale"><AlertTriangle size={15}/>Backend unavailable. Retaining last known records; they may be stale.</div>}
    <div className="fleet-master-detail">
      <aside className="fleet-directory">
        <header><div><h2>Fleet directory</h2><span>{vehicles.length} unique vehicles observed</span></div><Truck size={17}/></header>
        <label className="directory-search"><Search size={15}/><input aria-label="Search vehicle or shipment" placeholder="Vehicle or shipment" value={search} onChange={(e)=>setSearch(e.target.value)}/></label>
        <div className="directory-filters"><select aria-label="Filter by risk" className="select select-bordered select-xs" value={riskFilter} onChange={(e)=>setRiskFilter(e.target.value)}><option value="ALL">All risk levels</option>{levels.map((level)=><option key={level}>{level}</option>)}</select><select aria-label="Filter by health" className="select select-bordered select-xs" value={healthFilter} onChange={(e)=>setHealthFilter(e.target.value)}><option value="ALL">All health</option><option value="HEALTHY">Healthy</option><option value="AT_RISK">At risk / unknown</option></select></div>
        <div className="directory-sort"><span>Sort by</span><select aria-label="Sort vehicles" className="select select-ghost select-xs" value={sort} onChange={(e)=>setSort(e.target.value)}><option value="risk">Risk priority</option><option value="activity">Latest activity</option></select></div>
        <div className="directory-list">{visibleVehicles.map((vehicle)=><button key={vehicle.vehicleId} className={`directory-item ${selectedVehicle===vehicle.vehicleId?'directory-item-selected':''}`} onClick={()=>choose(vehicle.vehicleId,vehicle.shipments[0]?.shipmentId)}><div className="directory-item-top"><strong>{vehicle.vehicleId}</strong><span className={riskClass(vehicle.riskLevel)}>{vehicle.riskLevel}</span></div><div className="directory-item-details"><span>{vehicle.shipments.length} shipment{vehicle.shipments.length===1?'':'s'}</span><span>{vehicle.temperatureC==null?'—':`${vehicle.temperatureC} °C`}</span></div><div className="directory-item-bottom"><span>{vehicle.incidents?`${vehicle.incidents} open incident${vehicle.incidents===1?'':'s'}`:vehicle.healthy===true?'Healthy reported state':'Health unknown'}</span><span>{formatDateTime(vehicle.receivedAt)}</span></div></button>)}
          {visibleVehicles.length===0&&<div className="fleet-no-records"><CircleHelp size={19}/><strong>{live.loading?'Loading fleet…':'No vehicles match'}</strong><span>{live.loading?'Waiting for the API snapshot.':'Try clearing search or filters. No demo records are inserted automatically.'}</span></div>}
        </div>
      </aside>
      <main className="vehicle-workspace">
        {!selectedSummary?<div className="fleet-welcome"><Truck size={28}/><h2>{selectedVehicle?'Unknown vehicle':vehicles.length?'Select a vehicle':'No vehicle telemetry received'}</h2><p>{selectedVehicle?'No status record for this vehicle is available in the backend snapshot.':vehicles.length?'Choose a vehicle from the directory to inspect its status and shipments.':'The directory will populate from backend-observed status records.'}</p>{!live.loading&&vehicles.length===0&&<Link to="/" className="text-link">Return to Operations Overview</Link>}</div>:<>
          <section className="vehicle-hero"><div className="vehicle-hero-main"><div className="vehicle-avatar"><Truck size={20}/></div><div><div className="eyebrow">SELECTED VEHICLE</div><h2>{selectedVehicle}</h2><p>{selectedSummary.shipments.length} monitored shipment{selectedSummary.shipments.length===1?'':'s'} · last receipt {formatDateTime(selectedSummary.receivedAt)}</p></div></div><div className="vehicle-hero-status"><span className={riskClass(selected?.riskLevel)}>{selected?.riskLevel??selectedSummary.riskLevel}</span><span className={`health-mark ${selected?.healthy===true?'healthy':''}`}>{selected?.healthy===true?'Healthy':selected?.healthy===false?'Unhealthy':'Health unknown'}</span></div></section>
          <Panel title="Shipment selection" subtitle="Shipment records and histories are kept separate" aside={<span className="shipment-total">{shipments.length} associated</span>}><div className="shipment-strip">{visibleShipments.map((shipment)=><button key={shipment.shipmentId??'unknown'} onClick={()=>choose(selectedVehicle,shipment.shipmentId)} className={`shipment-chip ${selectedShipment===shipment.shipmentId?'shipment-chip-active':''}`}><Snowflake size={14}/><span>{shipment.shipmentId||'Shipment unavailable'}</span>{selectedShipment===shipment.shipmentId&&<Check size={13}/>}</button>)}</div>{shipments.length>1&&<label className="shipment-search"><Search size={13}/><input placeholder="Filter this vehicle’s shipments" value={shipmentSearch} onChange={(e)=>setShipmentSearch(e.target.value)}/><ChevronDown size={13}/></label>}</Panel>
          {!selected?<div className="fleet-no-records">No shipment selected.</div>:<>
            <Panel title="Vehicle telemetry" subtitle={`Status as reported by the correlator · source event ${formatDateTime(selected.eventTime)}`} aside={<span className="telemetry-seq">SEQ {selected.sequence??'—'}</span>}><div className="telemetry-grid"><Info label="Cargo temperature" value={selected.temperatureC==null?'Unknown':`${selected.temperatureC} °C`}/><Info label="Cargo door" value={selected.doorOpen==null?'Unknown':selected.doorOpen?'Open':'Closed'}/><Info label="Movement" value={selected.moving==null?'Unknown':selected.moving?'Moving':'Stationary'}/><Info label="Movement authorization" value={selected.movementAuthorized==null?'Unknown':selected.movementAuthorized?'Authorized':'Unauthorized'}/><Info label="Container" value={display(selected.containerId)}/><Info label="Geofence" value={display(selected.geofenceId)}/><Info label="Health" value={selected.healthy==null?'Unknown':selected.healthy?'Healthy':'Unhealthy'}/><Info label="Open incidents reported" value={selected.openIncidentCount??'Unknown'}/><Info label="Risk level" value={<span className={riskClass(selected.riskLevel)}>{selected.riskLevel}</span>}/><Info label="Backend receipt time" value={formatDateTime(selected.receivedAt)}/></div>{shipmentTypes.length>0&&<div className="incident-types"><span>Reported open incident types</span>{shipmentTypes.map((type)=><span key={type} className="incident-type-chip">{incidentLabel(type)}</span>)}</div>}</Panel>
            <div className="fleet-content-grid"><Panel title="Shipment temperature history" subtitle={`Shipment ${selectedShipment||'unavailable'} · source event time · °C`}><div className="temperature-stat-row"><Info label="Latest" value={values.length?`${orderedSamples.at(-1).temperatureC} °C`:'Unavailable'}/><Info label="Minimum observed" value={summary?`${summary.min} °C`:'Unavailable'}/><Info label="Maximum observed" value={summary?`${summary.max} °C`:'Unavailable'}/><Info label="Average observed" value={summary?`${(summary.avg).toFixed(1)} °C`:'Unavailable'}/></div>{orderedSamples.length>0?<Suspense fallback={<div className="fleet-no-records short">Loading chart…</div>}><TemperatureTrendChart series={selectedShipment} data={orderedSamples.map((x)=>({...x,stamp:x.eventTime?new Date(x.eventTime).toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'}):'Unknown'}))}/></Suspense>:<div className="fleet-no-records short"><Snowflake size={18}/><strong>No history for this shipment</strong><span>Temperature samples appear as backend telemetry arrives.</span></div>}<p className="panel-note">{orderedSamples.length?`Observation window: ${formatDateTime(orderedSamples[0].eventTime)} – ${formatDateTime(orderedSamples.at(-1).eventTime)} · ${orderedSamples.length} bounded samples.`:'No synthetic history is generated.'} Configured demonstration thresholds are shown in the chart.</p></Panel>
              <Panel title="Geographical context" subtitle="Location fields available in current telemetry"><div className="geo-context"><div className="geo-icon"><MapPin size={20}/></div><div><strong>{display(selected.geofenceId)}</strong><span>Reported geofence identifier</span></div></div><div className="gps-unavailable"><CircleHelp size={15}/><span>GPS coordinates are not available in the current status stream. No map, route, or geofence boundary can be plotted.</span></div><div className="geo-attributes"><Info label="Latitude" value="Unavailable"/><Info label="Longitude" value="Unavailable"/></div></Panel></div>
            <div className="fleet-content-grid"><Panel title="Vehicle incident timeline" subtitle={`${incidents.length} matched incident record${incidents.length===1?'':'s'} · updates merged by incident ID`} aside={<Link className="text-link" to={`/incidents?incident=${encodeURIComponent(incidents[0]?.incidentId??'')}`}>Incident Explorer <ChevronDown size={13}/></Link>}>{incidents.length? <div className="vehicle-timeline">{incidents.map((item)=><article key={item.incidentId} className="timeline-event"><span className={`timeline-marker ${String(item.riskLevel).toLowerCase()}`}/><div className="timeline-event-body"><header><Link className="text-link" to={`/incidents?incident=${encodeURIComponent(item.incidentId)}`}>{incidentLabel(item.incidentType)}</Link><span className={riskClass(item.riskLevel)}>{item.riskLevel}</span></header><p>{item.status} · {item.incidentId}</p><div className="timeline-meta"><span>First {formatDateTime(item.firstSeen)}</span><span>Last {formatDateTime(item.lastSeen)}</span><span>{item.eventReferenceCount??0} event references</span></div>{item.evidence?.length>0&&<div className="timeline-evidence">Evidence: {item.evidence.slice(0,5).join(' · ')}</div>}{item.thermalExposure!=null&&<div className="timeline-evidence">Thermal exposure: {item.thermalExposure} {item.thermalExposureUnit||'unit unavailable'}</div>}</div></article>)}</div>:<div className="fleet-no-records short"><Shield size={18}/><strong>No incident records for this selection</strong><span>No lifecycle state is inferred from missing messages.</span></div>}</Panel>
              <Panel title="Telemetry quality" subtitle="Trust flags are separate from security incidents"><div className="quality-fields">{qualityFields.map(([label,value])=><Info key={label} label={label} value={value instanceof Date?formatDateTime(value):display(value)}/>)}</div><div className="trusted-reported"><div><span>Latest trusted state</span><b>{trusted?formatDateTime(trusted.eventTime):'None available'}</b></div><div><span>Latest reported state</span><b>{formatDateTime(reported?.eventTime)}</b></div></div><p className="panel-note">Simulation event time can differ from backend receipt time. Anomalous reports remain visible but do not replace newer trusted state.</p></Panel></div>
          </>}
        </>}
      </main>
    </div>
  </div>
}
