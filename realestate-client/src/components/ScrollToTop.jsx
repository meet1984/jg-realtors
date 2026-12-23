import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { useSmoothScroll } from './motion/scrollContext'

export function ScrollToTop() {
  const { pathname, search } = useLocation()
  const { scrollToTop } = useSmoothScroll()

  useEffect(() => {
    const params = new URLSearchParams(search)
    if (pathname === '/listings' && params.get('property')) {
      return
    }
    scrollToTop()
  }, [pathname, search, scrollToTop])

  return null
}
