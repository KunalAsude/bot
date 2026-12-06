import { useEffect, type RefObject } from 'react'
import { burnShiftRatio, BURN_MS } from '@/lib/scene-geometry'
import { prefersReducedMotion } from '@/lib/fly-to-cart'
import { useFxStore } from '@/lib/store'

const TICK_MS = 5000
const SPRITE_AFTER_MS = 20_000
const CUT_AFTER_MS = 24_000
const ASH_MIN_MS = 40_000
const ASH_MAX_MS = 70_000
const ASH_FALL_MS = 4200

/** A tiny ash flake leaves the tip, sways a little and fades while it falls. */
function dropAsh(scene: HTMLElement): void {
  const tip = scene.querySelector('.burn-ember')?.getBoundingClientRect()
  if (!tip || tip.width === 0) return
  const flake = document.createElement('span')
  const x = tip.left + tip.width / 2
  const y = tip.top + tip.height / 2
  flake.style.cssText = `position:fixed;left:${x - 1.5}px;top:${y}px;width:3px;height:2px;border-radius:2px;background:#8f8a80;opacity:0;pointer-events:none;z-index:1;will-change:transform,opacity`
  scene.appendChild(flake)
  const drift = (Math.random() - 0.5) * 10
  const fall = Math.min(window.innerHeight * 0.18, 150)
  const animation = flake.animate(
    [
      { transform: 'translate(0, 0)', opacity: 0 },
      { transform: `translate(${drift * 0.3}px, ${fall * 0.1}px)`, opacity: 0.7, offset: 0.12 },
      { transform: `translate(${drift}px, ${fall}px)`, opacity: 0 },
    ],
    { duration: ASH_FALL_MS, easing: 'cubic-bezier(0.45, 0, 0.9, 0.6)', fill: 'both' },
  )
  const remove = () => flake.remove()
  animation.finished.then(remove, remove)
}

/**
 * Over about 20 minutes the stick shortens by roughly 15% (reset on reload): the photo's tip is covered, a small ember
 * sprite takes its place and moves down, and the smoke origin follows. Every 40 to 70 s an ash flake falls from the tip.
 */
export function useBurnDown(sceneRef: RefObject<HTMLElement | null>): void {
  useEffect(() => {
    const scene = sceneRef.current
    if (!scene || prefersReducedMotion()) return
    const startedAt = performance.now()
    let burning = false
    let ashTimer = 0

    const update = () => {
      const burn = Math.min(1, (performance.now() - startedAt) / BURN_MS)
      scene.style.setProperty('--burn', burn.toFixed(4))
      if (burning) useFxStore.setState({ tipShift: burnShiftRatio(burn) })
    }
    const scheduleAsh = () => {
      ashTimer = window.setTimeout(() => {
        if (!document.hidden) dropAsh(scene)
        scheduleAsh()
      }, ASH_MIN_MS + Math.random() * (ASH_MAX_MS - ASH_MIN_MS))
    }

    const interval = window.setInterval(update, TICK_MS)
    const spriteTimer = window.setTimeout(() => scene.classList.add('burn-sprite'), SPRITE_AFTER_MS)
    const cutTimer = window.setTimeout(() => {
      burning = true
      scene.classList.add('is-burning')
      update()
    }, CUT_AFTER_MS)
    scheduleAsh()

    return () => {
      window.clearInterval(interval)
      window.clearTimeout(spriteTimer)
      window.clearTimeout(cutTimer)
      window.clearTimeout(ashTimer)
      scene.classList.remove('burn-sprite', 'is-burning')
      useFxStore.setState({ tipShift: 0 })
    }
  }, [sceneRef])
}
