'use client'

import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from 'framer-motion'
import { Eraser, Headphones, MoreHorizontal, RotateCcw, ShoppingBag, Volume2, VolumeX } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { sendInput } from '@/lib/chat-actions'
import { initSound } from '@/lib/sound'
import { speechSupported } from '@/lib/speech'
import { useCartStore, useChatStore, useFxStore, usePrefsStore } from '@/lib/store'
import { resolveText } from '@/lib/text'
import type { Lang } from '@/lib/types'
import { talkOnWhatsappUrl } from '@/lib/whatsapp'

const LANGUAGES: { code: Lang; label: string }[] = [
  { code: 'en', label: 'EN' },
  { code: 'hi', label: 'हिं' },
  { code: 'mr', label: 'मरा' },
]

export function TopBar() {
  const lang = useChatStore((state) => state.lang)
  const setLang = useChatStore((state) => state.setLang)
  const busy = useChatStore((state) => state.busy)
  const transcript = useChatStore((state) => state.transcript)
  const cart = useCartStore((state) => state.cart)
  const count = cart.reduce((total, line) => total + line.qty, 0)
  const reducedMotion = useReducedMotion()
  // Items still flying to the bag don't count yet; the badge rolls up when they land.
  const held = useFxStore((state) => state.held)
  const bagPulse = useFxStore((state) => state.bagPulse)
  const shown = Math.max(0, count - held)
  const previousShown = useRef(shown)
  const direction = shown >= previousShown.current ? 1 : -1
  const bump = useAnimationControls()
  const glow = useAnimationControls()
  const [menuOpen, setMenuOpen] = useState(false)
  const sound = usePrefsStore((state) => state.sound)
  const setSound = usePrefsStore((state) => state.setSound)
  const listen = usePrefsStore((state) => state.listen)
  const setListen = usePrefsStore((state) => state.setListen)
  const [canSpeak, setCanSpeak] = useState(false)
  const hasCustomer = usePrefsStore((state) => state.customer !== null)
  const forgetCustomer = usePrefsStore((state) => state.forgetCustomer)

  useEffect(() => {
    setCanSpeak(speechSupported())
    return initSound()
  }, [])
  const menuRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    previousShown.current = shown
  }, [shown])

  useEffect(() => {
    if (bagPulse === 0 || reducedMotion) return
    void bump.start({ scale: [1, 1.1, 1], transition: { duration: 0.6, ease: [0.16, 1, 0.3, 1] } })
    void glow.start({ opacity: [0, 0.55, 0], scale: [0.9, 1.15, 1.15], transition: { duration: 0.9, ease: [0.16, 1, 0.3, 1] } })
  }, [bagPulse, reducedMotion, bump, glow])

  useEffect(() => {
    if (!menuOpen) return
    const close = (event: PointerEvent | KeyboardEvent) => {
      if (event instanceof KeyboardEvent ? event.key === 'Escape' : !menuRef.current?.contains(event.target as Node)) {
        setMenuOpen(false)
      }
    }
    window.addEventListener('pointerdown', close)
    window.addEventListener('keydown', close)
    return () => {
      window.removeEventListener('pointerdown', close)
      window.removeEventListener('keydown', close)
    }
  }, [menuOpen])

  const openCart = () =>
    void sendInput({ kind: 'action', action: { t: 'start', topic: 'cart' } }, resolveText({ k: 'myCart' }, lang))

  return (
    <motion.header
      className="fixed inset-x-0 top-0 z-20 flex items-center justify-between gap-3 px-5 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 sm:px-8"
      initial={{ opacity: 0, y: reducedMotion ? 0 : -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 1.4, ease: [0.16, 1, 0.3, 1], delay: 0.6 }}
    >
      <div className="flex items-center gap-2.5">
        <span aria-hidden="true" className="typing-ember size-1.5 rounded-full bg-ember" />
        <span className="font-ui text-[0.72rem] tracking-[0.3em] whitespace-nowrap text-bone sm:text-[0.78rem] sm:tracking-[0.42em]">SAI TATTVA</span>
      </div>

      <nav aria-label="Chat actions" className="flex items-center gap-1 sm:gap-2">
        <div role="group" aria-label="Language" className="flex items-center">
          {LANGUAGES.map((option) => (
            <button
              key={option.code}
              type="button"
              aria-pressed={lang === option.code}
              onClick={() => setLang(option.code)}
              className={`relative min-h-11 min-w-9 px-1.5 text-[0.82rem] transition-colors duration-500 focus-visible:outline-2 focus-visible:outline-ember ${
                lang === option.code ? 'text-bone' : 'text-sage hover:text-bone'
              }`}
            >
              {option.label}
              {lang === option.code && (
                <motion.span
                  layoutId="lang-underline"
                  className="absolute inset-x-2 bottom-2 h-px bg-ember"
                  transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                />
              )}
            </button>
          ))}
        </div>

        <motion.button
          type="button"
          data-bag-target=""
          animate={bump}
          disabled={busy}
          onClick={openCart}
          aria-label={resolveText({ k: 'cartPill', v: { count } }, lang)}
          className="relative grid size-11 place-items-center text-bone transition-colors duration-500 hover:text-ember focus-visible:outline-2 focus-visible:outline-ember disabled:opacity-60"
        >
          <motion.span
            aria-hidden="true"
            animate={glow}
            initial={{ opacity: 0 }}
            className="pointer-events-none absolute inset-1 rounded-full bg-ember/60 blur-md"
          />
          <ShoppingBag aria-hidden="true" className="relative size-[19px]" strokeWidth={1.5} />
          <AnimatePresence>
            {shown > 0 && (
              <motion.span
                className="absolute top-1.5 right-1 grid min-w-[18px] place-items-center overflow-hidden rounded-full bg-ember px-1 text-[0.68rem] leading-[18px] font-medium text-ink tabular-nums"
                initial={{ scale: reducedMotion ? 1 : 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
              >
                <AnimatePresence mode="popLayout" initial={false} custom={direction}>
                  <motion.span
                    key={shown}
                    custom={direction}
                    variants={{
                      enter: (dir: number) => ({ y: reducedMotion ? 0 : dir * 100 + '%', opacity: 0 }),
                      center: { y: 0, opacity: 1 },
                      exit: (dir: number) => ({ y: reducedMotion ? 0 : dir * -100 + '%', opacity: 0 }),
                    }}
                    initial="enter"
                    animate="center"
                    exit="exit"
                    transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                    className="block"
                  >
                    {shown}
                  </motion.span>
                </AnimatePresence>
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>

        <div ref={menuRef} className="relative">
          <button
            type="button"
            aria-expanded={menuOpen}
            aria-haspopup="menu"
            aria-label="More options"
            onClick={() => setMenuOpen((open) => !open)}
            className="grid size-11 place-items-center text-bone transition-colors duration-500 hover:text-ember focus-visible:outline-2 focus-visible:outline-ember"
          >
            <MoreHorizontal aria-hidden="true" className="size-5" strokeWidth={1.5} />
          </button>
          <AnimatePresence>
            {menuOpen && (
              <motion.div
                role="menu"
                className="glass-soft absolute top-12 right-0 flex w-56 flex-col overflow-hidden rounded-2xl p-1.5"
                initial={{ opacity: 0, y: reducedMotion ? 0 : -6, filter: 'blur(4px)' }}
                animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                exit={{ opacity: 0, y: reducedMotion ? 0 : -4, filter: 'blur(4px)' }}
                transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
              >
                <button
                  type="button"
                  role="menuitem"
                  disabled={busy}
                  onClick={() => {
                    setMenuOpen(false)
                    void sendInput({ kind: 'text', text: 'start over' }, resolveText({ k: 'startOver' }, lang))
                  }}
                  className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-left text-sm text-bone transition-colors hover:bg-bone/5 disabled:opacity-50"
                >
                  <RotateCcw aria-hidden="true" className="size-4 text-sage" />
                  {resolveText({ k: 'startOver' }, lang)}
                </button>
                <button
                  type="button"
                  role="menuitemcheckbox"
                  aria-checked={sound}
                  onClick={() => setSound(!sound)}
                  className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-left text-sm text-bone transition-colors hover:bg-bone/5"
                >
                  {sound ? <Volume2 aria-hidden="true" className="size-4 text-ember" /> : <VolumeX aria-hidden="true" className="size-4 text-sage" />}
                  <span className="flex-1">{resolveText({ k: 'menuSound' }, lang)}</span>
                  <MenuSwitch on={sound} />
                </button>
                {canSpeak && (
                  <button
                    type="button"
                    role="menuitemcheckbox"
                    aria-checked={listen}
                    onClick={() => setListen(!listen)}
                    className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-left text-sm text-bone transition-colors hover:bg-bone/5"
                  >
                    <Headphones aria-hidden="true" className={`size-4 ${listen ? 'text-ember' : 'text-sage'}`} />
                    <span className="flex-1">{resolveText({ k: 'menuListen' }, lang)}</span>
                    <MenuSwitch on={listen} />
                  </button>
                )}
                {hasCustomer && (
                  <button
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      forgetCustomer()
                      setMenuOpen(false)
                    }}
                    className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-left text-sm text-bone transition-colors hover:bg-bone/5"
                  >
                    <Eraser aria-hidden="true" className="size-4 text-sage" />
                    {resolveText({ k: 'menuForget' }, lang)}
                  </button>
                )}
                <a
                  role="menuitem"
                  href={talkOnWhatsappUrl(cart, transcript)}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => setMenuOpen(false)}
                  className="flex min-h-11 items-center gap-3 rounded-xl px-3 text-sm text-bone transition-colors hover:bg-bone/5"
                >
                  <span aria-hidden="true" className="grid size-4 place-items-center text-[0.7rem] text-sage">
                    ✆
                  </span>
                  {resolveText({ k: 'talkWhatsapp' }, lang)}
                </a>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </nav>
    </motion.header>
  )
}

function MenuSwitch({ on }: { on: boolean }) {
  return (
    <span aria-hidden="true" className={`relative h-4 w-7 rounded-full transition-colors duration-500 ${on ? 'bg-ember/70' : 'bg-bone/15'}`}>
      <span className={`absolute top-0.5 left-0.5 size-3 rounded-full bg-bone transition-transform duration-500 ${on ? 'translate-x-3' : ''}`} />
    </span>
  )
}
