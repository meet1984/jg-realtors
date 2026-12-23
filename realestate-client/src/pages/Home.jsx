import { useSiteMode } from '../context/useSiteMode'
import { LiveHome } from '../layouts/live/LiveHome'
import { StaticHome } from '../layouts/static/StaticHome'

export function Home({ onCursorChange }) {
  const { isLive } = useSiteMode()
  return isLive ? (
    <LiveHome onCursorChange={onCursorChange} />
  ) : (
    <StaticHome onCursorChange={onCursorChange} />
  )
}
