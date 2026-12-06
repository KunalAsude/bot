'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { useEffect } from 'react'
import { useChatStore } from '@/lib/store'
import { resolveText } from '@/lib/text'

const INTRO_TEXT = 'ॐ साई राम'
const INTRO_DURATION_MS = 5200
const REDUCED_DURATION_MS = 1800

/**
 * Plays over the live scene (no dark overlay): the ember lights, the smoke begins to rise,
 * then "ॐ साई राम" condenses above the stick and drifts up into the smoke.
 */
export function IntroOverlay({ onDone }: { onDone: () => void }) {
  const lang = useChatStore((state) => state.lang)
  const reducedMotion = useReducedMotion()

  useEffect(() => {
    const timer = window.setTimeout(onDone, reducedMotion ? REDUCED_DURATION_MS : INTRO_DURATION_MS)
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Enter' || event.key === ' ' || event.key === 'Escape') onDone()
    }
    window.addEventListener('keydown', handleKey)
    return () => {
      window.clearTimeout(timer)
      window.removeEventListener('keydown', handleKey)
    }
  }, [onDone, reducedMotion])

  return (
    <motion.button
      type="button"
      onClick={onDone}
      aria-label={resolveText({ k: 'skipIntro' }, lang)}
      className="fixed inset-0 z-40 cursor-pointer"
      exit={{ opacity: 0, transition: { duration: 0.6 } }}
    >
      <motion.span
        className="intro-om absolute left-1/2 block -translate-x-1/2 font-deva text-[clamp(2.6rem,10vw,5.25rem)] tracking-[0.04em] whitespace-nowrap text-bone"
        initial={{ opacity: 0, filter: reducedMotion ? 'none' : 'blur(18px)', y: reducedMotion ? 0 : 18 }}
        animate={
          reducedMotion
            ? { opacity: [0, 1, 1, 0] }
            : {
                opacity: [0, 1, 1, 0],
                filter: ['blur(18px)', 'blur(0px)', 'blur(0px)', 'blur(14px)'],
                y: [18, 0, -10, -90],
              }
        }
        transition={{
          duration: reducedMotion ? 1.6 : 4.4,
          times: [0, 0.38, 0.66, 1],
          ease: ['easeOut', 'linear', 'easeIn'],
          delay: reducedMotion ? 0 : 0.8,
        }}
      >
        {INTRO_TEXT}
      </motion.span>
      <motion.span
        className="absolute inset-x-0 bottom-[max(1.5rem,env(safe-area-inset-bottom))] text-center text-[0.7rem] tracking-[0.3em] text-sage uppercase"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.8, 0.8, 0] }}
        transition={{ duration: 4.4, times: [0, 0.3, 0.8, 1], delay: 1.4 }}
      >
        {resolveText({ k: 'skipIntro' }, lang)}
      </motion.span>
    </motion.button>
  )
}
