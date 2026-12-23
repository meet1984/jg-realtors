import { useSiteMode } from '../context/useSiteMode'
import { LiveContact } from '../layouts/live/LiveContact'
import { StaticContact } from '../layouts/static/StaticContact'

export function Contact() {
  const { isLive } = useSiteMode()
  return isLive ? <LiveContact /> : <StaticContact />
}
