import { useEffect, useMemo, useState } from 'react'
import { createFleetStore } from './fleetStore.js'

import { FleetDataContext } from './FleetDataContext.js'
import { useLiveConnection } from '../hooks/useLiveConnection.js'
export function FleetDataProvider({ children, store: suppliedStore }) {
  const store = useMemo(() => suppliedStore ?? createFleetStore(), [suppliedStore])
  const [state, setState] = useState(store.getState())
  const live = useLiveConnection(store)
  useEffect(() => store.subscribe(setState), [store])
  const value = useMemo(() => ({ ...state, live, store, pipeline: live.pipeline ?? null }), [state, live, store])
  return <FleetDataContext.Provider value={value}>{children}</FleetDataContext.Provider>
}
