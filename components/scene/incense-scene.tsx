'use client'

import dynamic from 'next/dynamic'
import Image from 'next/image'
import { useEffect, useRef, useState } from 'react'
import { useBurnDown } from '@/lib/use-burn-down'
import { useChatStore } from '@/lib/store'

// The WebGL smoke isn't needed for the first paint; the CSS ember glow shows instantly and the plume loads right after.
const SmokeCanvas = dynamic(() => import('@/components/scene/smoke-canvas').then((module) => module.SmokeCanvas), { ssr: false })

/** The burning stick fills the background; the conversation floats over it. Geometry lives in app/sai.css. */
export function IncenseScene() {
  const busy = useChatStore((state) => state.busy)
  const sceneRef = useRef<HTMLDivElement>(null)
  useBurnDown(sceneRef)
  // Compiling the smoke shader is the heaviest start-up task, so it waits until the page has loaded and the browser is idle.
  const [smokeReady, setSmokeReady] = useState(false)

  useEffect(() => {
    let timer = 0
    const start = () => {
      timer = window.setTimeout(() => setSmokeReady(true), 1200)
    }
    if (document.readyState === 'complete') start()
    else window.addEventListener('load', start, { once: true })
    return () => {
      window.removeEventListener('load', start)
      window.clearTimeout(timer)
    }
  }, [])

  return (
    <div ref={sceneRef} aria-hidden="true" className="scene pointer-events-none fixed inset-0 overflow-hidden">
      <div className="incense-glow" />
      <div className="incense-stick">
        <Image src="/images/incense-stick.jpg" alt="" fill priority sizes="100vw" className="object-contain" />
      </div>
      <div className="burn-frame">
        <div className="burn-ember" />
      </div>
      {smokeReady && <SmokeCanvas busy={busy} />}
      <div className="scene-vignette" />
    </div>
  )
}
