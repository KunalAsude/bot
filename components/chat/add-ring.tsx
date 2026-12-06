'use client'

import { motion, useReducedMotion } from 'framer-motion'

/** A very soft ember ring that expands from an add button and fades; `pulse` changes on every tap. */
export function AddRing({ pulse }: { pulse: number }) {
  const reducedMotion = useReducedMotion()
  if (pulse === 0 || reducedMotion) return null
  return (
    <motion.span
      key={pulse}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 rounded-full border border-ember"
      initial={{ scale: 1, opacity: 0.5 }}
      animate={{ scale: 1.15, opacity: 0 }}
      transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
    />
  )
}
