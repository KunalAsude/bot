'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { ChipRow } from '@/components/chat/chip-row'
import { Composer } from '@/components/chat/composer'
import { MessageList } from '@/components/chat/message-list'
import { startChat } from '@/lib/chat-actions'
import { useChatStore } from '@/lib/store'
import { resolveText } from '@/lib/text'

/**
 * No chat window: messages float in the space above the ember and dissolve upward into the smoke,
 * while the quick replies and the input rest at the bottom over the stone holder.
 */
export function Conversation() {
  const lang = useChatStore((state) => state.lang)
  const reducedMotion = useReducedMotion()
  const rootRef = useRef<HTMLElement>(null)
  const dockRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    startChat()
  }, [])

  // Expose the dock height so messages can use the full screen while the keyboard is open on phones.
  useEffect(() => {
    const root = rootRef.current
    const dock = dockRef.current
    if (!root || !dock) return
    const observer = new ResizeObserver(() => root.style.setProperty('--dock-h', `${dock.offsetHeight}px`))
    observer.observe(dock)
    return () => observer.disconnect()
  }, [])

  return (
    <section ref={rootRef} aria-label={resolveText({ k: 'sahayak' }, lang)} className="convo fixed inset-0 z-10">
      <MessageList />
      <motion.div
        ref={dockRef}
        className="convo-dock"
        initial={{ opacity: 0, y: reducedMotion ? 0 : 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: 0.9 }}
      >
        <ChipRow />
        <Composer />
      </motion.div>
    </section>
  )
}
