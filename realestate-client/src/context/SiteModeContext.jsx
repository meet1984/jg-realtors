import { useEffect, useMemo, useState } from 'react'
import { getApiOrigin } from '../services/api'
import { SiteModeContext } from './useSiteMode'

const DETECTION_TIMEOUT_MS = 4000

export function SiteModeProvider({ children }) {
  const apiOrigin = getApiOrigin()

  // Decide immediately when no VITE_API_URL is configured (zero flicker)
  const [state, setState] = useState(() =>
    apiOrigin
      ? { mode: 'static', backendReachable: false, checking: true }
      : { mode: 'static', backendReachable: false, checking: false },
  )

  useEffect(() => {
    if (!apiOrigin) return undefined

    let active = true
    const controller = new AbortController()
    const timerId = window.setTimeout(() => {
      controller.abort()
    }, DETECTION_TIMEOUT_MS)

    fetch(`${apiOrigin}/api/properties?limit=1`, {
      method: 'GET',
      credentials: 'include',
      signal: controller.signal,
    })
      .then(async (response) => {
        if (!response.ok) {
          return { mode: 'static', backendReachable: false }
        }
        const json = await response.json()
        const listings = Array.isArray(json?.data) ? json.data : []
        return {
          mode: listings.length > 0 ? 'live' : 'static',
          backendReachable: true,
        }
      })
      .catch(() => ({
        mode: 'static',
        backendReachable: false,
      }))
      .then((result) => {
        if (!active) return
        setState({
          mode: result.mode,
          backendReachable: result.backendReachable,
          checking: false,
        })
      })
      .finally(() => {
        window.clearTimeout(timerId)
      })

    return () => {
      active = false
      window.clearTimeout(timerId)
      controller.abort()
    }
  }, [apiOrigin])

  const value = useMemo(
    () => ({
      mode: state.mode,
      isLive: state.mode === 'live',
      isStatic: state.mode !== 'live',
      backendReachable: state.backendReachable,
      checking: state.checking,
    }),
    [state],
  )

  return (
    <SiteModeContext.Provider value={value}>
      {children}
    </SiteModeContext.Provider>
  )
}
