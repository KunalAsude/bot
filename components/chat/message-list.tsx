'use client'

import { motion, useReducedMotion } from 'framer-motion'
import { useEffect, useRef } from 'react'
import { MessageBubble } from '@/components/chat/message-bubble'
import { TypingIndicator } from '@/components/chat/typing-indicator'
import { useChatStore } from '@/lib/store'

export function MessageList() {
  const messages = useChatStore((state) => state.messages)
  const busy = useChatStore((state) => state.busy)
  const lang = useChatStore((state) => state.lang)
  const reducedMotion = useReducedMotion()
  const scrollRef = useRef<HTMLDivElement>(null)
  // Messages restored from the session appear at once; only new ones condense out of the smoke.
  const restoredIdsRef = useRef<Set<string> | null>(null)
  if (restoredIdsRef.current === null) restoredIdsRef.current = new Set(messages.map((message) => message.id))

  useEffect(() => {
    const element = scrollRef.current
    if (!element) return
    const frame = requestAnimationFrame(() =>
      element.scrollTo({ top: element.scrollHeight, behavior: reducedMotion ? 'auto' : 'smooth' }),
    )
    return () => cancelAnimationFrame(frame)
  }, [messages.length, busy, reducedMotion])

  const firstBotId = messages.find((message) => message.role === 'bot')?.id

  return (
    <div ref={scrollRef} role="log" aria-live="polite" aria-relevant="additions" className="convo-messages">
      <div className="mx-auto flex min-h-full w-full max-w-[640px] flex-col justify-end gap-7 px-5 pt-20 pb-4 sm:px-6">
        {messages.map((message) => {
          const isNew = !restoredIdsRef.current?.has(message.id)
          const isUser = message.role === 'user'
          // Bot text already condenses word by word; blurring the whole block too would be heavy on phones.
          const blur = isUser || message.body.kind !== 'text' ? 'blur(6px)' : 'blur(0px)'
          return (
            <motion.div
              key={message.id}
              initial={isNew && !reducedMotion ? { opacity: 0, y: isUser ? 10 : 14, filter: blur } : false}
              animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
              transition={{ duration: isUser ? 0.8 : 1.2, ease: [0.16, 1, 0.3, 1] }}
              className={isUser ? 'flex justify-end' : 'flex w-full min-w-0 flex-col items-start'}
            >
              <MessageBubble message={message} lang={lang} animate={isNew} lead={message.id === firstBotId} />
            </motion.div>
          )
        })}
        {busy && <TypingIndicator />}
      </div>
    </div>
  )
}
