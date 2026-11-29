import { useEffect, useState } from 'react'
import {
  Activity, AlertTriangle, ChevronDown, ChevronRight,
  CircleHelp, Gauge, LayoutDashboard, Menu,
  Radio, Settings, Shield, Snowflake, Truck, X,
} from 'lucide-react'
import { BrowserRouter, NavLink, Route, Routes, useLocation } from 'react-router-dom'
import { useFleetData } from './data/FleetDataContext.js'
import OperationsOverview from './pages/OperationsOverview.jsx'
import LiveFleetPage from './pages/LiveFleetPage.jsx'
import ColdChainPage from './pages/ColdChainPage.jsx'
import SecurityCenterPage from './pages/SecurityCenterPage.jsx'
import IncidentExplorerPage from './pages/IncidentExplorerPage.jsx'
import PipelineMonitorPage from './pages/PipelineMonitorPage.jsx'
import SettingsPage from './pages/SettingsPage.jsx'

const navigation = [
  { label: 'Operations Overview', path: '/', icon: LayoutDashboard },
  { label: 'Live Fleet', path: '/fleet', icon: Truck },
  { label: 'Cold Chain', path: '/cold-chain', icon: Snowflake },
  { label: 'Security Center', path: '/security', icon: Shield },
  { label: 'Incident Explorer', path: '/incidents', icon: AlertTriangle },
  { label: 'Pipeline Monitor', path: '/pipeline', icon: Activity },
  { label: 'Settings', path: '/settings', icon: Settings },
]

const pageInfo = {
  '/': ['Operations Overview', 'A unified view of fleet security and cold-chain operations.'],
  '/fleet': ['Live Fleet', 'Fleet visibility and vehicle status.'],
  '/cold-chain': ['Cold Chain', 'Temperature integrity across monitored shipments.'],
  '/security': ['Security Center', 'Vehicle security posture and access events.'],
  '/incidents': ['Incident Explorer', 'Review and investigate operational incidents.'],
  '/pipeline': ['Streaming Pipeline Monitor', 'Real-time visibility into FrostGuard’s Condense-powered event architecture.'],
  '/settings': ['Settings', 'Display preferences and read-only connection information.'],
}

export function ConnectionIndicator() {
  const { live } = useFleetData()
  const hasLiveRecords = live.kafka === 'connected' && Boolean(live.lastReceivedAt)
  const label = hasLiveRecords ? 'Live synthetic feed' : live.kafka === 'connected' ? 'Kafka connected · awaiting events' : live.api === 'connected' ? 'API connected · Kafka unavailable' : 'Backend disconnected'
  return <div className={`connection-indicator ${hasLiveRecords ? 'connection-live' : ''}`} aria-label={label}>
    <span className="connection-dot" />
    <span>{label}</span>
  </div>
}

export function SeverityBadge({ severity = 'info', children }) {
  return <span className={`badge severity-badge severity-${severity}`}>{children ?? severity}</span>
}

export function StatusBadge({ status = 'Unavailable', tone = 'muted' }) {
  return <span className={`badge status-badge status-${tone}`}>{status}</span>
}

export function MetricCard({ label, value = '—', detail = 'No live data connected', icon: Icon = Gauge }) {
  return <section className="metric-card card">
    <div className="metric-top"><span>{label}</span><Icon size={17} aria-hidden="true" /></div>
    <div className="metric-value">{value}</div>
    <div className="metric-detail">{detail}</div>
  </section>
}

export function EmptyState({ title = 'No data available', description = 'Connect a data source to see information here.', icon: Icon = Radio }) {
  return <div className="empty-state">
    <div className="empty-icon"><Icon size={20} /></div>
    <h3>{title}</h3><p>{description}</p>
  </div>
}

export function LoadingState({ label = 'Loading data' }) {
  return <div className="state-line"><span className="loading loading-spinner loading-sm" />{label}</div>
}

export function ErrorState({ message = 'We could not load this data. Please try again.' }) {
  return <div role="alert" className="alert alert-error state-alert"><AlertTriangle size={17} /><span>{message}</span></div>
}

export function PageHeader({ title, description, eyebrow = 'FROSTGUARD AI' }) {
  const { live } = useFleetData()
  const isLive = live.kafka === 'connected' && Boolean(live.lastReceivedAt)
  return <div className="page-header">
    <div><div className="eyebrow">{eyebrow}</div><h1>{title}</h1><p>{description}</p></div>
    <div className="page-header-meta"><span className={`demo-label ${isLive ? 'live-label' : ''}`}><span className="demo-label-dot" />{isLive ? 'LIVE SYNTHETIC FEED' : live.kafka === 'connected' ? 'CONNECTED · NO EVENTS' : 'BACKEND UNAVAILABLE'}</span></div>
  </div>
}

function Sidebar({ open, onNavigate }) {
  return <>
    {open && <button className="sidebar-scrim" aria-label="Close navigation" onClick={onNavigate} />}
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="brand-row">
        <div className="brand-mark"><Snowflake size={20} strokeWidth={2.2} /></div>
        <div className="brand-copy"><strong>FrostGuard</strong><span>AI OPERATIONS</span></div>
        <button className="btn btn-ghost btn-square sidebar-close" onClick={onNavigate} aria-label="Close navigation"><X size={18} /></button>
      </div>
      <div className="workspace-switcher">
        <div className="workspace-icon">N</div>
        <div><span>WORKSPACE</span><strong>Northstar Logistics</strong></div>
        <ChevronDown size={15} />
      </div>
      <div className="nav-label">WORKSPACE</div>
      <nav aria-label="Main navigation" className="side-nav">
        {navigation.map(({ label, path, icon: Icon }) => <NavLink key={path} to={path} end={path === '/'} onClick={onNavigate} className={({ isActive }) => `nav-link ${isActive ? 'nav-link-active' : ''}`}>
          <Icon size={17} strokeWidth={1.8} /><span>{label}</span>{path === '/incidents' && <span className="nav-dot" />}
        </NavLink>)}
      </nav>
      <div className="sidebar-bottom">
        <div className="help-link"><CircleHelp size={16} /><span>Help & documentation</span><ChevronRight size={14} /></div>
        <div className="sidebar-profile"><div className="avatar-placeholder">OP</div><div><strong>Operations team</strong><span>Workspace member</span></div><ChevronDown size={15} /></div>
      </div>
    </aside>
  </>
}

function Header({ title, onMenu }) {
  return <header className="topbar">
    <div className="topbar-left"><button className="btn btn-ghost btn-square menu-button" onClick={onMenu} aria-label="Open navigation"><Menu size={19} /></button><div className="breadcrumb"><span>Workspace</span><ChevronRight size={14} /><strong>{title}</strong></div></div>
    <div className="topbar-actions">
      <ConnectionIndicator />
    </div>
  </header>
}

function Footer() {
  return <footer className="app-footer"><div><span className="footer-brand"><Snowflake size={13} /> Powered by <strong>Condense</strong></span><span className="footer-separator">·</span><span>CONFIGURE 2026</span></div><span>FROSTGUARD AI <b>v0.1.0</b></span></footer>
}

function PlaceholderPage({ path }) {
  const [title, description] = pageInfo[path] ?? ['Page not found', 'The requested FrostGuard page could not be found.']
  return <><PageHeader title={title} description={description} /><section className="placeholder-panel card"><EmptyState title={`${title} is ready for the next phase`} description="This page is part of the FrostGuard application foundation. Operational functionality will be added in a later phase." icon={path === '/settings' ? Settings : Radio} /></section></>
}

function AppShell() {
  const [sidebarOpen, setSidebarOpen] = useState(false)
  const [, setPreferenceRevision] = useState(0)
  const location = useLocation()
  const [title] = pageInfo[location.pathname] ?? ['FrostGuard', '']
  useEffect(()=>{document.documentElement.setAttribute('data-theme','frostguard');document.documentElement.style.colorScheme='dark';const preferenceHandler=()=>setPreferenceRevision((revision)=>revision+1);window.addEventListener('frostguard:preferences',preferenceHandler);return()=>window.removeEventListener('frostguard:preferences',preferenceHandler)},[])
  const closeSidebar = () => setSidebarOpen(false)
  return <div className="app-shell"><Sidebar open={sidebarOpen} onNavigate={closeSidebar} /><div className="main-column"><Header title={title} onMenu={() => setSidebarOpen(true)} /><main className="page-content"><Routes>
    <Route path="/" element={<OperationsOverview />} />
    {navigation.filter((item) => item.path !== '/').map((item) => <Route key={item.path} path={item.path} element={item.path === '/fleet' ? <LiveFleetPage /> : item.path === '/cold-chain' ? <ColdChainPage /> : item.path === '/security' ? <SecurityCenterPage /> : item.path === '/incidents' ? <IncidentExplorerPage /> : item.path === '/pipeline' ? <PipelineMonitorPage /> : <SettingsPage />} />)}
    <Route path="*" element={<PlaceholderPage path="/missing" />} />
  </Routes></main><Footer /></div></div>
}

export default function App() {
  return <BrowserRouter><AppShell /></BrowserRouter>
}
