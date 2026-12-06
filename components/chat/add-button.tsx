'use client'

import { AnimatePresence, motion } from 'framer-motion'
import { useEffect, useRef, useState } from 'react'
import { AddRing } from '@/components/chat/add-ring'
import { sendInput } from '@/lib/chat-actions'
import { useFlyToCart } from '@/lib/use-fly-to-cart'
import { resolveText } from '@/lib/text'
import type { Lang } from '@/lib/types'

/** "Add to cart → Added ✓" with the ring and the pack flight. Stays tappable while the chat is replying so quick taps all count. */
export function AddToCartButton({
  productId,
  name,
  lang,
  wide,
}: {
  productId: string
  name: string
  lang: Lang
  wide?: boolean
}) {
  const fly = useFlyToCart()
  const [justAdded, setJustAdded] = useState(false)
  const [taps, setTaps] = useState(0)
  const timer = useRef<number | undefined>(undefined)

  useEffect(() => () => window.clearTimeout(timer.current), [])

  const add = (button: HTMLButtonElement) => {
    setJustAdded(true)
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setJustAdded(false), 1800)
    setTaps((count) => count + 1)
    fly(button)
    void sendInput({ kind: 'action', action: { t: 'add', id: productId } }, resolveText({ k: 'echoAdd', v: { name } }, lang))
  }

  return (
    <span className={`relative block ${wide ? '' : 'shrink-0'}`}>
      <AddRing pulse={taps} />
      <button
        type="button"
        onClick={(event) => add(event.currentTarget)}
        aria-live="polite"
        className={`relative min-h-11 overflow-hidden rounded-full text-sm font-medium transition-colors duration-700 focus-visible:outline-2 focus-visible:outline-ember ${
          wide ? 'w-full' : 'min-w-36 px-5'
        } ${justAdded ? 'bg-ember/20 text-ember' : 'bg-bone text-ink hover:bg-ember'}`}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span
            key={justAdded ? 'added' : 'add'}
            className="block"
            initial={{ y: '110%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '-110%', opacity: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          >
            {justAdded ? `${resolveText({ k: 'addedShort' }, lang)} ✓` : resolveText({ k: 'addToCart' }, lang)}
          </motion.span>
        </AnimatePresence>
      </button>
    </span>
  )
}
