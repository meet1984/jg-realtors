import { useRef } from 'react'
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'framer-motion'

export function ParallaxImage({
  src,
  alt,
  className = '',
  frameClassName = '',
  style,
  range = 36,
  scale = 1.12,
  loading = 'lazy',
  fetchPriority,
  decoding = 'async',
  offset = ['start end', 'end start'],
}) {
  const containerRef = useRef(null)
  const prefersReducedMotion = useReducedMotion()

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset,
  })

  const y = useTransform(scrollYProgress, [0, 1], [-range, range])

  return (
    <div
      ref={containerRef}
      className={`parallax-frame ${frameClassName}`.trim()}
    >
      <motion.div
        className="parallax-frame__inner"
        style={prefersReducedMotion ? undefined : { y, scale }}
      >
        <img
          src={src}
          alt={alt}
          className={`parallax-frame__img ${className}`.trim()}
          style={style}
          loading={loading}
          fetchPriority={fetchPriority}
          decoding={decoding}
        />
      </motion.div>
    </div>
  )
}
