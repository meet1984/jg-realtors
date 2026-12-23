import { useCallback, useEffect, useMemo, useRef } from 'react'
import Lenis from 'lenis'
import 'lenis/dist/lenis.css'
import { useReducedMotion } from 'framer-motion'
import { ScrollContext } from './scrollContext'

export function SmoothScrollProvider({ children }) {
  const prefersReducedMotion = useReducedMotion()
  const lenisRef = useRef(null)

  useEffect(() => {
    if (prefersReducedMotion) {
      lenisRef.current = null
      return undefined
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => 1 - Math.pow(1 - t, 3.2),
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.4,
      anchors: false,
    })

    lenisRef.current = lenis

    let rafId = 0
    const raf = (time) => {
      lenis.raf(time)
      rafId = window.requestAnimationFrame(raf)
    }

    rafId = window.requestAnimationFrame(raf)

    return () => {
      window.cancelAnimationFrame(rafId)
      lenis.destroy()
      lenisRef.current = null
    }
  }, [prefersReducedMotion])

  const scrollToTarget = useCallback(
    (target, options = {}) => {
      const element =
        typeof target === 'string' ? document.querySelector(target) : target

      if (!element) {
        options.onComplete?.()
        return
      }

      if (lenisRef.current && !prefersReducedMotion) {
        lenisRef.current.scrollTo(element, {
          offset: options.offset ?? 0,
          duration: options.duration ?? 1.1,
          onComplete: options.onComplete,
        })
        return
      }

      element.scrollIntoView({ behavior: 'auto', block: 'start' })
      options.onComplete?.()
    },
    [prefersReducedMotion],
  )

  const scrollToTop = useCallback(() => {
    if (lenisRef.current && !prefersReducedMotion) {
      lenisRef.current.scrollTo(0, { immediate: true })
    }
    window.scrollTo(0, 0)
  }, [prefersReducedMotion])

  const value = useMemo(
    () => ({ scrollToTarget, scrollToTop }),
    [scrollToTarget, scrollToTop],
  )

  return (
    <ScrollContext.Provider value={value}>{children}</ScrollContext.Provider>
  )
}
