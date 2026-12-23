import { createContext, useContext } from 'react'

export const ScrollContext = createContext({
  scrollToTarget: (selector, options) => {
    const el =
      typeof selector === 'string'
        ? document.querySelector(selector)
        : selector
    el?.scrollIntoView({ behavior: 'auto', block: 'start' })
    options?.onComplete?.()
  },
  scrollToTop: () => {
    window.scrollTo(0, 0)
  },
})

export function useSmoothScroll() {
  return useContext(ScrollContext)
}
