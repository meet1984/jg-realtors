import { createContext, useContext } from 'react'

export const SiteModeContext = createContext({
  mode: 'static',
  isLive: false,
  isStatic: true,
  backendReachable: false,
  checking: true,
})

export function useSiteMode() {
  return useContext(SiteModeContext)
}
