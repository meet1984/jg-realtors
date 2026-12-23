import { useSiteMode } from '../context/useSiteMode'
import { LiveListings } from '../layouts/live/LiveListings'
import { StaticListings } from '../layouts/static/StaticListings'

export function Listings({ onCursorChange }) {
  const { isLive } = useSiteMode()
  return isLive ? (
    <LiveListings onCursorChange={onCursorChange} />
  ) : (
    <StaticListings onCursorChange={onCursorChange} />
  )
}
