'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { ArrowRight } from 'lucide-react'
import { GROUPS } from '@/data/products'
import { sendInput } from '@/lib/chat-actions'
import { useChatStore } from '@/lib/store'
import { resolveText } from '@/lib/text'

export function GroupTiles() {
  const lang = useChatStore((state) => state.lang)
  const busy = useChatStore((state) => state.busy)
  const reducedMotion = useReducedMotion()

  return (
    <motion.ul
      className="grid w-full grid-cols-2 gap-2 sm:gap-2.5"
      initial="hidden"
      animate="shown"
      variants={{ hidden: {}, shown: { transition: { staggerChildren: reducedMotion ? 0 : 0.07, delayChildren: 0.1 } } }}
    >
      {GROUPS.map((group, index) => {
        const label = resolveText({ k: group.labelKey }, lang)
        const isLastOdd = index === GROUPS.length - 1 && GROUPS.length % 2 === 1
        return (
          <motion.li
            key={group.id}
            className={isLastOdd ? 'col-span-2' : undefined}
            variants={{
              hidden: { opacity: 0, y: reducedMotion ? 0 : 12, filter: reducedMotion ? 'none' : 'blur(5px)' },
              shown: { opacity: 1, y: 0, filter: 'blur(0px)', transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } },
            }}
          >
            <button
              type="button"
              disabled={busy}
              onClick={() => void sendInput({ kind: 'action', action: { t: 'group', id: group.id } }, label)}
              className="glass-soft group flex min-h-[3.75rem] w-full items-center justify-between gap-3 rounded-2xl px-4 text-left transition-colors duration-500 hover:border-ember/50 focus-visible:outline-2 focus-visible:outline-ember disabled:opacity-50"
            >
              <span className="font-display text-[1.15rem] leading-tight text-bone italic sm:text-[1.25rem]">{label}</span>
              <ArrowRight
                aria-hidden="true"
                className="size-4 shrink-0 text-sage transition-[transform,color] duration-500 group-hover:translate-x-0.5 group-hover:text-ember"
              />
            </button>
          </motion.li>
        )
      })}
    </motion.ul>
  )
}
