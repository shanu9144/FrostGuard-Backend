import { createContext, useContext } from 'react'

export const FleetDataContext = createContext(null)
export function useFleetData() {
  const value = useContext(FleetDataContext)
  if (!value) throw new Error('useFleetData must be used inside FleetDataProvider')
  return value
}
