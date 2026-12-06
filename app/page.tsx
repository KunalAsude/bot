'use client'

import { useCallback, useEffect, useState } from 'react'
import { AnimatePresence } from 'framer-motion'
import dynamic from 'next/dynamic'
import { IncenseScene } from '@/components/scene/incense-scene'
import { IntroOverlay } from '@/components/scene/intro-overlay'
import { useHydrated } from '@/lib/use-hydrated'

// The chat UI only mounts after the intro, so it loads in its own chunk and stays out of the first paint.
const TopBar = dynamic(() => import('@/components/chat/top-bar').then((module) => module.TopBar), { ssr: false })
const Conversation = dynamic(() => import('@/components/chat/conversation').then((module) => module.Conversation), { ssr: false })

const INTRO_SEEN_KEY = 'sai-tattva-intro-seen'
type IntroPhase = 'pending' | 'playing' | 'done'

function introWasSeen(): boolean {
  try {
    return sessionStorage.getItem(INTRO_SEEN_KEY) === '1'
  } catch {
    return false
  }
}

function markIntroSeen(): void {
  try {
    sessionStorage.setItem(INTRO_SEEN_KEY, '1')
  } catch {
    // Storage is blocked; the intro may replay on reload, which is acceptable.
  }
}

export default function Home() {
  const hydrated = useHydrated()
  const [intro, setIntro] = useState<IntroPhase>('pending')

  useEffect(() => {
    setIntro(introWasSeen() ? 'done' : 'playing')
  }, [])

  const finishIntro = useCallback(() => {
    markIntroSeen()
    setIntro('done')
  }, [])

  const showChat = hydrated && intro === 'done'

  return (
    <main className="grain relative isolate h-dvh overflow-hidden bg-ink font-ui text-bone antialiased">
      <IncenseScene />
      {showChat && <TopBar />}
      {showChat && <Conversation />}
      <AnimatePresence>{intro === 'playing' && <IntroOverlay key="intro" onDone={finishIntro} />}</AnimatePresence>
    </main>
  )
}
