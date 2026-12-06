'use client'

import Image from 'next/image'
import { SmokeCanvas } from '@/components/scene/smoke-canvas'
import { useChatStore } from '@/lib/store'

/** The burning stick fills the background; the conversation floats over it. Geometry lives in app/sai.css. */
export function IncenseScene() {
  const busy = useChatStore((state) => state.busy)

  return (
    <div aria-hidden="true" className="scene pointer-events-none fixed inset-0 overflow-hidden">
      <div className="incense-glow" />
      <div className="incense-stick">
        <Image src="/images/incense-stick.jpg" alt="" fill priority sizes="100vw" className="object-contain" />
      </div>
      <SmokeCanvas busy={busy} />
      <div className="scene-vignette" />
    </div>
  )
}
