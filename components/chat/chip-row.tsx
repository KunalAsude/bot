'use client'

import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import { sendInput } from '@/lib/chat-actions'
import { useChatStore } from '@/lib/store'
import { resolveText } from '@/lib/text'

export function ChipRow() {
  const chips = useChatStore((state) => state.chips)
  const busy = useChatStore((state) => state.busy)
  const lang = useChatStore((state) => state.lang)
  const reducedMotion = useReducedMotion()
  // A new set of chips gets a new key, so it fades in again as a group.
  const setKey = chips.map((chip) => `${chip.action.t}:${JSON.stringify(chip.action)}`).join('|')

  return (
    <div className="edge-fade-x min-h-11">
      <AnimatePresence mode="wait">
        {chips.length > 0 && !busy && (
          <motion.div
            key={setKey}
            role="group"
            aria-label={resolveText({ k: 'menu' }, lang)}
            className="overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            initial="hidden"
            animate="shown"
            exit={{ opacity: 0, transition: { duration: 0.25 } }}
            variants={{ hidden: {}, shown: { transition: { staggerChildren: reducedMotion ? 0 : 0.07, delayChildren: 0.15 } } }}
          >
            {/* w-max + mx-auto centres the row when it fits and still scrolls from the first chip when it doesn't. */}
            <div className="mx-auto flex w-max gap-2 px-5">
            {chips.map((chip, index) => {
              const label = resolveText(chip.label, lang)
              return (
                <motion.button
                  key={`${chip.action.t}-${index}`}
                  type="button"
                  disabled={busy}
                  variants={{
                    hidden: { opacity: 0, y: reducedMotion ? 0 : 10 },
                    shown: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.16, 1, 0.3, 1] } },
                  }}
                  onClick={() => void sendInput({ kind: 'action', action: chip.action }, label)}
                  className="chip min-h-11 shrink-0 rounded-full px-4 text-[0.92rem] whitespace-nowrap text-bone/90 focus-visible:outline-2 focus-visible:outline-ember disabled:opacity-50"
                >
                  {label}
                </motion.button>
              )
            })}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
