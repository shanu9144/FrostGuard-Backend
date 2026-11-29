import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { FleetDataProvider } from './data/FleetDataProvider.jsx'

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <FleetDataProvider><App /></FleetDataProvider>
  </StrictMode>,
)
