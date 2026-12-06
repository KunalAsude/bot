import { chime } from '@/lib/sound'
import { useFxStore } from '@/lib/store'

const MAX_FLIGHTS = 3
const EASE = 'cubic-bezier(0.16, 1, 0.3, 1)'
const DELAY_MS = 100
const DURATION_MS = 750
const EMBER_COLOR = '#C8692A'
const GHOSTS = 7
const GHOST_LAG_MS = 38
const CLAIM_TTL_MS = 3000
const PATH_STEPS = 10

export type FlightKind = 'pack' | 'ember'

interface Point {
  x: number
  y: number
}

interface Flight {
  cancel: () => void
}

const flights = new Set<Flight>()
const claims: number[] = []
let layer: HTMLDivElement | null = null
let side = 1
let listening = false

export const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** A button that launched its own pack flight calls this so the cart change doesn't also launch an ember. */
export function claimFlight(): void {
  claims.push(Date.now())
}

export function takeClaim(): boolean {
  const now = Date.now()
  while (claims.length > 0 && now - claims[0] > CLAIM_TTL_MS) claims.shift()
  return claims.shift() !== undefined
}

function overlay(): HTMLDivElement {
  if (layer?.isConnected) return layer
  layer = document.createElement('div')
  layer.setAttribute('aria-hidden', 'true')
  layer.style.cssText = 'position:fixed;inset:0;z-index:15;pointer-events:none;overflow:hidden'
  document.body.appendChild(layer)
  return layer
}

const center = (rect: DOMRect): Point => ({ x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 })

/** Samples a soft curve that bows sideways like smoke, from the start to the bag. */
function pathFrames(from: Point, to: Point, bow: number, scales: [number, number], peakOpacity: number): Keyframe[] {
  const control = { x: (from.x + to.x) / 2 + bow * 56, y: (from.y + to.y) / 2 }
  return Array.from({ length: PATH_STEPS + 1 }, (_, index) => {
    const t = index / PATH_STEPS
    const u = 1 - t
    const x = u * u * from.x + 2 * u * t * control.x + t * t * to.x + Math.sin(t * Math.PI * 2) * 7 * bow
    const y = u * u * from.y + 2 * u * t * control.y + t * t * to.y
    const scale = scales[0] + (scales[1] - scales[0]) * t
    const opacity = t < 0.7 ? peakOpacity : peakOpacity * (1 - (t - 0.7) / 0.3)
    return {
      offset: t,
      opacity,
      transform: `translate3d(${x - from.x}px, ${y - from.y}px, 0) scale(${scale})`,
    }
  })
}

function arrive(qty: number): void {
  useFxStore.setState((state) => ({
    held: Math.max(0, state.held - qty),
    bagPulse: state.bagPulse + 1,
    gust: state.gust + 1,
  }))
  chime()
  try {
    navigator.vibrate?.(8)
  } catch {
    // Haptics are optional.
  }
}

function track(nodes: HTMLElement[], animations: Animation[], qty: number, headIndex: number): void {
  let finished = false
  const settle = () => {
    if (finished) return
    finished = true
    window.clearTimeout(safety)
    flights.delete(flight)
    for (const animation of animations) animation.cancel()
    for (const node of nodes) node.remove()
    if (flights.size === 0 && layer) {
      layer.remove()
      layer = null
    }
    arrive(qty)
  }
  const flight: Flight = { cancel: settle }
  const safety = window.setTimeout(settle, DELAY_MS + DURATION_MS + GHOSTS * GHOST_LAG_MS + 800)
  flights.add(flight)
  animations[headIndex].finished.then(settle, settle)
  // Ghost dots trail behind the head; clear them as soon as the last one is done.
  void Promise.allSettled(animations.map((animation) => animation.finished)).then(() => {
    for (const node of nodes) node.remove()
  })
}

function launchPack(source: Element, target: Point, qty: number): boolean {
  const rect = source.getBoundingClientRect()
  if (rect.width < 4 || rect.height < 4) return false
  const from = center(rect)
  side = -side
  const clone = source.cloneNode(true) as HTMLElement
  clone.style.cssText += `;position:fixed;left:${rect.left}px;top:${rect.top}px;width:${rect.width}px;height:${rect.height}px;margin:0;transform-origin:center;will-change:transform,opacity;filter:drop-shadow(0 8px 14px rgba(0,0,0,0.35))`
  overlay().appendChild(clone)
  const animation = clone.animate(pathFrames(from, target, side, [0.8, 0.1], 1), {
    duration: DURATION_MS,
    delay: DELAY_MS,
    easing: EASE,
    fill: 'both',
  })
  track([clone], [animation], qty, 0)
  return true
}

function launchEmber(from: Point, target: Point, qty: number): void {
  side = -side
  const nodes: HTMLElement[] = []
  const animations: Animation[] = []
  for (let index = 0; index <= GHOSTS; index += 1) {
    const isHead = index === 0
    const size = isHead ? 11 : Math.max(3, 9 - index)
    const node = document.createElement('span')
    node.style.cssText = `position:absolute;left:${from.x - size / 2}px;top:${from.y - size / 2}px;width:${size}px;height:${size}px;border-radius:9999px;background:${EMBER_COLOR};will-change:transform,opacity;opacity:0;box-shadow:0 0 ${isHead ? 14 : 8}px ${isHead ? 4 : 1}px rgba(200,105,42,${isHead ? 0.55 : 0.3});${isHead ? '' : `filter:blur(${Math.min(2.5, 0.6 + index * 0.3)}px)`}`
    overlay().appendChild(node)
    nodes.push(node)
    const peak = isHead ? 1 : 0.5 * (1 - index / (GHOSTS + 1))
    animations.push(
      node.animate(pathFrames(from, target, side, [1, 0.45], peak), {
        duration: DURATION_MS,
        delay: DELAY_MS + index * GHOST_LAG_MS,
        easing: EASE,
        fill: 'both',
      }),
    )
  }
  track(nodes, animations, qty, 0)
}

export interface LaunchOptions {
  qty: number
  /** The pack visual to clone. Without it (or if it can't be measured) an ember starts from `origin`. */
  pack?: Element | null
  origin?: Element | null
}

/**
 * Starts one flight to the bag icon and holds `qty` items back from the badge until it lands.
 * With reduced motion there is no flight and nothing is held, so the count simply changes.
 */
export function launchFlight({ qty, pack, origin }: LaunchOptions): void {
  if (typeof document === 'undefined') return
  if (prefersReducedMotion()) {
    chime()
    return
  }
  const bag = document.querySelector('[data-bag-target]')
  if (!bag || flights.size >= MAX_FLIGHTS) {
    useFxStore.setState((state) => ({ bagPulse: state.bagPulse + 1 }))
    return
  }
  if (!listening) {
    listening = true
    window.addEventListener('pagehide', () => [...flights].forEach((flight) => flight.cancel()))
  }
  const target = center(bag.getBoundingClientRect())
  useFxStore.setState((state) => ({ held: state.held + qty }))
  try {
    if (pack && launchPack(pack, target, qty)) return
    const originRect = (origin ?? document.querySelector('[data-composer-send]'))?.getBoundingClientRect()
    const from = originRect && originRect.width > 0 ? center(originRect) : { x: window.innerWidth / 2, y: window.innerHeight - 48 }
    launchEmber(from, target, qty)
  } catch {
    arrive(qty)
  }
}
