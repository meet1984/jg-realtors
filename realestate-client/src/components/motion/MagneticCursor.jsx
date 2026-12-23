import { useEffect, useState } from 'react'
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from 'framer-motion'
import { EASE_ARCHITECTURAL } from './motionTokens'

export function MagneticCursor({ active, label = 'View Residence' }) {
  const prefersReducedMotion = useReducedMotion()
  const [canHover, setCanHover] = useState(false)

  const pointerX = useMotionValue(-200)
  const pointerY = useMotionValue(-200)
  const pullX = useMotionValue(0)
  const pullY = useMotionValue(0)

  const springConfig = prefersReducedMotion
    ? { stiffness: 1000, damping: 80, mass: 0.2 }
    : { stiffness: 240, damping: 24, mass: 0.55 }

  const smoothX = useSpring(pointerX, springConfig)
  const smoothY = useSpring(pointerY, springConfig)
  const labelX = useSpring(pullX, { stiffness: 180, damping: 20, mass: 0.4 })
  const labelY = useSpring(pullY, { stiffness: 180, damping: 20, mass: 0.4 })

  useEffect(() => {
    const media = window.matchMedia('(hover: hover) and (pointer: fine)')
    const syncMatch = () => setCanHover(media.matches)
    syncMatch()
    media.addEventListener('change', syncMatch)
    return () => media.removeEventListener('change', syncMatch)
  }, [])

  useEffect(() => {
    if (!canHover) return undefined

    let lastX = 0
    let lastY = 0
    let resetTimer = 0

    const onMove = (event) => {
      const dx = Math.max(-9, Math.min(9, (event.clientX - lastX) * 0.4))
      const dy = Math.max(-9, Math.min(9, (event.clientY - lastY) * 0.4))
      lastX = event.clientX
      lastY = event.clientY
      pointerX.set(event.clientX)
      pointerY.set(event.clientY)
      if (!prefersReducedMotion) {
        pullX.set(dx)
        pullY.set(dy)
        window.clearTimeout(resetTimer)
        resetTimer = window.setTimeout(() => {
          pullX.set(0)
          pullY.set(0)
        }, 90)
      }
    }

    const onResetPull = () => {
      pullX.set(0)
      pullY.set(0)
    }

    window.addEventListener('pointermove', onMove, { passive: true })
    window.addEventListener('pointerup', onResetPull, { passive: true })
    window.addEventListener('blur', onResetPull)

    return () => {
      window.clearTimeout(resetTimer)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onResetPull)
      window.removeEventListener('blur', onResetPull)
    }
  }, [canHover, pointerX, pointerY, pullX, pullY, prefersReducedMotion])

  if (!canHover) return null

  return (
    <motion.div
      className="magnetic-cursor"
      aria-hidden="true"
      style={{
        x: smoothX,
        y: smoothY,
      }}
      initial={{ opacity: 0, scale: 0.45 }}
      animate={
        active
          ? { opacity: 1, scale: 1 }
          : { opacity: 0, scale: 0.45 }
      }
      transition={{
        duration: prefersReducedMotion ? 0.12 : 0.36,
        ease: EASE_ARCHITECTURAL,
      }}
    >
      <motion.span
        className="magnetic-cursor__inner"
        style={prefersReducedMotion ? undefined : { x: labelX, y: labelY }}
      >
        <span className="magnetic-cursor__dot" />
        <span className="magnetic-cursor__label">{label}</span>
      </motion.span>
    </motion.div>
  )
}
