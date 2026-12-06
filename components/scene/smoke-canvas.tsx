'use client'

import { useEffect, useRef, useState } from 'react'
import { SMOKE_FRAGMENT, SMOKE_VERTEX } from '@/components/scene/smoke-shaders'
import { tipRatio } from '@/lib/scene-geometry'
import { NEUTRAL_TINT, smokeTintFor } from '@/lib/smoke-tint'
import { useFxStore } from '@/lib/store'

// The plume rises almost to the top of the screen, through the floating conversation.
const PLUME_REACH = 0.94
// On load the ember lights first, then the smoke slowly appears.
const EMBER_IGNITE_S = [0.2, 1.8] as const
const SMOKE_APPEAR_S = [0.9, 3.4] as const
const SMOKE_RISE_S = [0.7, 4.6] as const
const REACH_SETTLED = 1.45
const EMBER_IDLE = 1
const EMBER_BUSY = 1.35
const TILT_GAIN = 0.6
const GUST = 0.35
// The tint eases in over about 3 s and returns to neutral after 20 s.
const TINT_EASE = 0.02
const TINT_HOLD_MS = 20_000

interface TiltPermissionEvent {
  requestPermission?: () => Promise<'granted' | 'denied'>
}

const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value))
const ease = (seconds: number, [from, to]: readonly [number, number]) => {
  const x = clamp((seconds - from) / (to - from), 0, 1)
  return x * x * (3 - 2 * x)
}

function compileShader(gl: WebGLRenderingContext, type: number, source: string): WebGLShader | null {
  const shader = gl.createShader(type)
  if (!shader) return null
  gl.shaderSource(shader, source)
  gl.compileShader(shader)
  if (gl.getShaderParameter(shader, gl.COMPILE_STATUS)) return shader
  gl.deleteShader(shader)
  return null
}

function createSmokeProgram(gl: WebGLRenderingContext): WebGLProgram | null {
  const vertex = compileShader(gl, gl.VERTEX_SHADER, SMOKE_VERTEX)
  const fragment = compileShader(gl, gl.FRAGMENT_SHADER, SMOKE_FRAGMENT)
  if (!vertex || !fragment) return null
  const program = gl.createProgram()
  if (!program) return null
  gl.attachShader(program, vertex)
  gl.attachShader(program, fragment)
  gl.linkProgram(program)
  gl.deleteShader(vertex)
  gl.deleteShader(fragment)
  if (gl.getProgramParameter(program, gl.LINK_STATUS)) return program
  gl.deleteProgram(program)
  return null
}

export function SmokeCanvas({ busy }: { busy: boolean }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const busyRef = useRef(busy)
  const [unsupported, setUnsupported] = useState(false)

  useEffect(() => {
    busyRef.current = busy
  }, [busy])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const gl = canvas.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false })
    const program = gl && createSmokeProgram(gl)
    if (!gl || !program) {
      setUnsupported(true)
      return
    }

    gl.useProgram(program)
    const buffer = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
    const position = gl.getAttribLocation(program, 'position')
    gl.enableVertexAttribArray(position)
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

    const uniforms = {
      origin: gl.getUniformLocation(program, 'uOrigin'),
      scale: gl.getUniformLocation(program, 'uScale'),
      time: gl.getUniformLocation(program, 'uTime'),
      mouse: gl.getUniformLocation(program, 'uMouse'),
      wind: gl.getUniformLocation(program, 'uWind'),
      ember: gl.getUniformLocation(program, 'uEmber'),
      alpha: gl.getUniformLocation(program, 'uAlpha'),
      reach: gl.getUniformLocation(program, 'uReach'),
      tint: gl.getUniformLocation(program, 'uTint'),
      density: gl.getUniformLocation(program, 'uDensity'),
    }

    const coarsePointer = window.matchMedia('(pointer: coarse)')
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
    const pixelRatio = () => Math.min(window.devicePixelRatio || 1, coarsePointer.matches ? 1 : 1.5)

    let mouse: [number, number] = [-1e4, -1e4]
    let windTarget = 0
    let wind = 0
    let ember = EMBER_IDLE
    let tint: number[] = [...NEUTRAL_TINT.rgb]
    let tintTarget: number[] = [...NEUTRAL_TINT.rgb]
    let density = 1
    let densityTarget = 1
    let tintTimer = 0
    let frame = 0
    const startedAt = performance.now()

    const resize = () => {
      const dpr = pixelRatio()
      const width = Math.round(window.innerWidth * dpr)
      const height = Math.round(window.innerHeight * dpr)
      canvas.width = width
      canvas.height = height
      gl.viewport(0, 0, width, height)
      const tip = tipRatio() + useFxStore.getState().tipShift
      gl.uniform2f(uniforms.origin, width / 2, height * (1 - tip))
      gl.uniform1f(uniforms.scale, height * tip * PLUME_REACH)
    }

    const draw = (seconds: number, settled = false) => {
      gl.uniform1f(uniforms.time, seconds + 8)
      gl.uniform2f(uniforms.mouse, mouse[0], mouse[1])
      gl.uniform1f(uniforms.wind, wind)
      gl.uniform3f(uniforms.tint, tint[0], tint[1], tint[2])
      gl.uniform1f(uniforms.density, density)
      gl.uniform1f(uniforms.ember, ember * (settled ? 1 : ease(seconds, EMBER_IGNITE_S)))
      gl.uniform1f(uniforms.alpha, settled ? 1 : ease(seconds, SMOKE_APPEAR_S))
      gl.uniform1f(uniforms.reach, settled ? REACH_SETTLED : 0.05 + (REACH_SETTLED - 0.05) * ease(seconds, SMOKE_RISE_S))
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    }

    const tick = () => {
      windTarget *= 0.94
      wind += (windTarget - wind) * 0.1
      tint = tint.map((value, index) => value + (tintTarget[index] - value) * TINT_EASE)
      density += (densityTarget - density) * TINT_EASE
      ember += ((busyRef.current ? EMBER_BUSY : EMBER_IDLE) - ember) * 0.04
      draw((performance.now() - startedAt) / 1000)
      frame = requestAnimationFrame(tick)
    }

    const startLoop = () => {
      if (frame || document.hidden || reducedMotion.matches) return
      frame = requestAnimationFrame(tick)
    }
    const stopLoop = () => {
      cancelAnimationFrame(frame)
      frame = 0
    }

    const handleVisibility = () => (document.hidden ? stopLoop() : startLoop())
    const handleResize = () => {
      resize()
      if (reducedMotion.matches) draw(0, true)
    }
    const handlePointerMove = (event: PointerEvent) => {
      const dpr = pixelRatio()
      mouse = [event.clientX * dpr, (window.innerHeight - event.clientY) * dpr]
      windTarget = clamp(windTarget + event.movementX / 40, -1, 1)
    }
    const handleTilt = (event: DeviceOrientationEvent) => {
      if (event.gamma === null) return
      windTarget = clamp(event.gamma / 30, -1, 1) * TILT_GAIN
    }
    const enableTilt = () => window.addEventListener('deviceorientation', handleTilt)
    const requestTilt = () => {
      const orientation = window.DeviceOrientationEvent as unknown as TiltPermissionEvent | undefined
      if (!orientation) return
      if (!orientation.requestPermission) {
        enableTilt()
        return
      }
      void orientation
        .requestPermission()
        .then((result) => {
          if (result === 'granted') enableTilt()
        })
        .catch(() => undefined)
    }
    // Each item that lands in the bag sways the plume once, alternating sides.
    const stopFx = useFxStore.subscribe((state, previous) => {
      if (state.gust !== previous.gust && !reducedMotion.matches) {
        windTarget = clamp(windTarget + (state.gust % 2 === 0 ? -GUST : GUST), -1, 1)
      }
      if (state.tipShift !== previous.tipShift) resize()
      if (state.tintAt !== previous.tintAt && !reducedMotion.matches) {
        const next = smokeTintFor(state.tintId)
        tintTarget = [...next.rgb]
        densityTarget = next.density
        window.clearTimeout(tintTimer)
        tintTimer = window.setTimeout(() => {
          tintTarget = [...NEUTRAL_TINT.rgb]
          densityTarget = 1
        }, TINT_HOLD_MS)
      }
    })
    const handleContextLost = (event: Event) => {
      event.preventDefault()
      stopLoop()
    }

    resize()
    if (reducedMotion.matches) draw(0, true)
    else startLoop()

    window.addEventListener('resize', handleResize)
    window.addEventListener('pointermove', handlePointerMove)
    document.addEventListener('visibilitychange', handleVisibility)
    canvas.addEventListener('webglcontextlost', handleContextLost)
    if (coarsePointer.matches) window.addEventListener('pointerdown', requestTilt, { once: true })

    return () => {
      stopLoop()
      stopFx()
      window.clearTimeout(tintTimer)
      window.removeEventListener('resize', handleResize)
      window.removeEventListener('pointermove', handlePointerMove)
      window.removeEventListener('deviceorientation', handleTilt)
      window.removeEventListener('pointerdown', requestTilt)
      document.removeEventListener('visibilitychange', handleVisibility)
      canvas.removeEventListener('webglcontextlost', handleContextLost)
      gl.deleteBuffer(buffer)
      gl.deleteProgram(program)
    }
  }, [])

  if (unsupported) return null
  return <canvas ref={canvasRef} aria-hidden="true" className="pointer-events-none fixed inset-0 size-full" />
}
