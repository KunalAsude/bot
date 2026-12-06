import { usePrefsStore } from '@/lib/store'

const DRONE_LEVEL = 0.035
const DRONE_FADE_IN_S = 3
const DRONE_FADE_OUT_S = 1.5

interface Drone {
  master: GainNode
  nodes: AudioScheduledSourceNode[]
}

let context: AudioContext | null = null
let drone: Drone | null = null
let gestureListener: (() => void) | null = null

export const isSoundOn = () => usePrefsStore.getState().sound

function audioContext(): AudioContext | null {
  if (context) return context
  const Ctor = window.AudioContext ?? (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Ctor) return null
  context = new Ctor()
  return context
}

/** A very soft bell: two sine partials with a slow decay. Silent unless the visitor turned sound on. */
export function chime(): void {
  if (!isSoundOn()) return
  const ctx = audioContext()
  if (!ctx) return
  if (ctx.state === 'suspended') void ctx.resume()
  const now = ctx.currentTime
  for (const [frequency, peak, decay] of [
    [880, 0.05, 1.8],
    [1318, 0.02, 1.1],
  ] as const) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = 'sine'
    osc.frequency.value = frequency
    gain.gain.setValueAtTime(0.0001, now)
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.02)
    gain.gain.exponentialRampToValueAtTime(0.0001, now + decay)
    osc.connect(gain).connect(ctx.destination)
    osc.start(now)
    osc.stop(now + decay + 0.05)
  }
}

/** Soft sine and triangle layers through a low-pass filter whose cutoff drifts very slowly. No samples needed. */
function startDrone(ctx: AudioContext): void {
  if (drone) return
  const master = ctx.createGain()
  master.gain.setValueAtTime(0.0001, ctx.currentTime)
  master.gain.exponentialRampToValueAtTime(DRONE_LEVEL, ctx.currentTime + DRONE_FADE_IN_S)
  const filter = ctx.createBiquadFilter()
  filter.type = 'lowpass'
  filter.frequency.value = 420
  filter.Q.value = 0.6
  const sweep = ctx.createOscillator()
  const sweepDepth = ctx.createGain()
  sweep.frequency.value = 0.06
  sweepDepth.gain.value = 140
  sweep.connect(sweepDepth).connect(filter.frequency)
  const nodes: AudioScheduledSourceNode[] = [sweep]
  for (const [frequency, type, level, detune] of [
    [87.31, 'sine', 0.55, 0],
    [130.81, 'triangle', 0.28, 4],
    [174.61, 'sine', 0.2, -5],
    [261.63, 'sine', 0.08, 3],
  ] as const) {
    const osc = ctx.createOscillator()
    const gain = ctx.createGain()
    osc.type = type
    osc.frequency.value = frequency
    osc.detune.value = detune
    gain.gain.value = level
    osc.connect(gain).connect(filter)
    nodes.push(osc)
  }
  filter.connect(master).connect(ctx.destination)
  for (const node of nodes) node.start()
  drone = { master, nodes }
}

function stopDrone(): void {
  if (!drone || !context) return
  const { master, nodes } = drone
  drone = null
  const now = context.currentTime
  master.gain.cancelScheduledValues(now)
  master.gain.setValueAtTime(Math.max(master.gain.value, 0.0001), now)
  master.gain.exponentialRampToValueAtTime(0.0001, now + DRONE_FADE_OUT_S)
  window.setTimeout(() => {
    for (const node of nodes) {
      try {
        node.stop()
      } catch {
        // Already stopped.
      }
    }
    master.disconnect()
  }, DRONE_FADE_OUT_S * 1000 + 100)
}

function syncDrone(): void {
  const wanted = isSoundOn()
  if (!wanted) {
    stopDrone()
    return
  }
  const ctx = audioContext()
  if (!ctx) return
  const begin = () => {
    void ctx.resume().then(() => {
      if (isSoundOn()) startDrone(ctx)
    })
  }
  if (ctx.state === 'running') {
    startDrone(ctx)
    return
  }
  // Browsers only allow audio after a tap, so a remembered "on" starts at the first interaction and never before.
  if (!gestureListener) {
    gestureListener = () => {
      window.removeEventListener('pointerdown', gestureListener!)
      gestureListener = null
      begin()
    }
    window.addEventListener('pointerdown', gestureListener, { once: true })
  }
}

/** Keeps the drone in step with the saved preference. Call once from a mounted client component. */
export function initSound(): () => void {
  let previous = isSoundOn()
  // A visitor who left sound on keeps it on; nothing plays before an interaction.
  if (previous) syncDrone()
  const unsubscribe = usePrefsStore.subscribe((state) => {
    if (state.sound === previous) return
    previous = state.sound
    syncDrone()
  })
  return () => {
    unsubscribe()
    if (gestureListener) window.removeEventListener('pointerdown', gestureListener)
    gestureListener = null
    stopDrone()
  }
}
