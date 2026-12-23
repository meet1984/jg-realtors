import { motion, useReducedMotion } from 'framer-motion'
import {
  EASE_ARCHITECTURAL,
  REVEAL_DURATION,
  REVEAL_VIEWPORT,
} from './motionTokens'

export function Reveal({
  children,
  className = '',
  delay = 0,
  y = 28,
  duration = REVEAL_DURATION,
  immediate = false,
  ...rest
}) {
  const prefersReducedMotion = useReducedMotion()

  if (prefersReducedMotion) {
    return (
      <div className={className} {...rest}>
        {children}
      </div>
    )
  }

  const targetState = { opacity: 1, y: 0 }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      {...(immediate
        ? { animate: targetState }
        : { whileInView: targetState, viewport: REVEAL_VIEWPORT })}
      transition={{
        duration,
        delay,
        ease: EASE_ARCHITECTURAL,
      }}
      {...rest}
    >
      {children}
    </motion.div>
  )
}
