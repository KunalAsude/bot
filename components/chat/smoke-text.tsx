'use client'

import { motion, useReducedMotion } from 'framer-motion'

const WORD_STAGGER_S = 0.045
const WORD_DURATION_S = 1.1

/** Text that condenses out of the smoke: each word sharpens from a soft blur, one after another. */
export function SmokeText({ text, animate, className }: { text: string; animate: boolean; className?: string }) {
  const reducedMotion = useReducedMotion()
  if (!animate || reducedMotion) return <p className={className}>{text}</p>

  const words = text.split(/(\s+)/)
  let index = 0
  return (
    <p className={className} aria-label={text}>
      {words.map((word, position) => {
        if (/^\s+$/.test(word)) return word
        const delay = index++ * WORD_STAGGER_S
        return (
          <motion.span
            key={position}
            aria-hidden="true"
            className="inline-block"
            initial={{ opacity: 0, filter: 'blur(8px)', y: 6 }}
            animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }}
            transition={{ duration: WORD_DURATION_S, delay, ease: [0.16, 1, 0.3, 1] }}
          >
            {word}
          </motion.span>
        )
      })}
    </p>
  )
}

/** How long a SmokeText takes to finish, so cards that follow can wait for it. */
export function smokeTextDuration(text: string): number {
  const words = text.trim().split(/\s+/).length
  return words * WORD_STAGGER_S + WORD_DURATION_S * 0.6
}
