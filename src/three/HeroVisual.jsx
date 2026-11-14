import { Component, Suspense, lazy, useEffect, useRef, useState } from 'react'
import { matches, MQ, ScrollTrigger } from '../motion/gsap'

const HeroScene = lazy(() => import('./HeroScene'))

function webglAvailable() {
  try {
    if (new URLSearchParams(window.location.search).has('nowebgl')) return false
    const c = document.createElement('canvas')
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    return false
  }
}

/** If WebGL throws at runtime, fall back to the static drawing instead of breaking the page. */
class SceneBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() {
    return { failed: true }
  }
  componentDidCatch() {}
  render() {
    return this.state.failed ? this.props.fallback : this.props.children
  }
}

// Static line drawing of the same distorted icosahedron (computed once at module load):
// used on mobile, for reduced motion, without WebGL, and while the 3D chunk loads.
const ICO = (() => {
  const t = (1 + Math.sqrt(5)) / 2
  const raw = [[-1, t, 0], [1, t, 0], [-1, -t, 0], [1, -t, 0], [0, -1, t], [0, 1, t], [0, -1, -t], [0, 1, -t], [t, 0, -1], [t, 0, 1], [-t, 0, -1], [-t, 0, 1]]
  const jitter = [1.06, 0.94, 1.02, 0.97, 1.1, 0.95, 1.0, 1.08, 0.93, 1.04, 0.98, 1.05]
  const ay = 0.75
  const ax = 0.42
  const pts = raw.map(([x0, y0, z0], i) => {
    const n = Math.hypot(x0, y0, z0) / jitter[i]
    const [x, y, z] = [x0 / n, y0 / n, z0 / n]
    const x1 = x * Math.cos(ay) + z * Math.sin(ay)
    const z1 = -x * Math.sin(ay) + z * Math.cos(ay)
    const y1 = y * Math.cos(ax) - z1 * Math.sin(ax)
    const z2 = y * Math.sin(ax) + z1 * Math.cos(ax)
    return [200 + x1 * 140, 200 - y1 * 140, z2]
  })
  const edges = []
  for (let i = 0; i < 12; i++)
    for (let j = i + 1; j < 12; j++) {
      const d = Math.hypot(raw[i][0] - raw[j][0], raw[i][1] - raw[j][1], raw[i][2] - raw[j][2])
      if (Math.abs(d - 2) < 0.01) edges.push([i, j])
    }
  return { pts, edges }
})()

export function IcoFallback({ className = '' }) {
  const { pts, edges } = ICO
  return (
    <svg viewBox="0 0 400 400" className={className} aria-hidden fill="none" data-fallback="ico">
      {edges.map(([a, b], k) => {
        const front = pts[a][2] + pts[b][2] > 0
        return (
          <line
            key={k}
            x1={pts[a][0].toFixed(1)}
            y1={pts[a][1].toFixed(1)}
            x2={pts[b][0].toFixed(1)}
            y2={pts[b][1].toFixed(1)}
            stroke={k % 7 === 0 ? '#ff5a1f' : '#ede8df'}
            strokeOpacity={front ? 0.75 : 0.22}
            strokeWidth={front ? 1.2 : 0.8}
          />
        )
      })}
      {pts.map(([x, y, z], i) => (
        <circle key={i} cx={x.toFixed(1)} cy={y.toFixed(1)} r={z > 0 ? 2.2 : 1.4} fill={i === 4 ? '#ff5a1f' : '#ede8df'} fillOpacity={z > 0 ? 0.9 : 0.35} />
      ))}
    </svg>
  )
}

/**
 * Chooses between the live 3D scene (desktop, fine pointer, motion allowed, WebGL)
 * and the static drawing. The scene chunk loads after first paint, so the hero
 * text never waits on it.
 */
export default function HeroVisual({ heroRef }) {
  const progress = useRef(0)
  const visible = useRef(true)
  const [use3D, setUse3D] = useState(false)

  useEffect(() => {
    if (!matches(MQ.desktop) || !webglAvailable()) return undefined
    const idle = window.requestIdleCallback || ((cb) => setTimeout(cb, 300))
    const id = idle(() => setUse3D(true), { timeout: 1500 })
    return () => (window.cancelIdleCallback || clearTimeout)(id)
  }, [])

  useEffect(() => {
    if (!use3D || !heroRef.current) return undefined
    // scroll progress from hero top to the end of About drives the transformation
    const st = ScrollTrigger.create({
      trigger: heroRef.current,
      start: 'top top',
      end: '+=180%',
      onUpdate: (self) => (progress.current = self.progress),
    })
    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting), { threshold: 0 })
    io.observe(heroRef.current)
    return () => {
      st.kill()
      io.disconnect()
    }
  }, [use3D, heroRef])

  const fallback = <IcoFallback className="h-full w-full" />

  return (
    <div className="pointer-events-none absolute inset-0">
      {use3D ? (
        <SceneBoundary fallback={fallback}>
          <Suspense fallback={fallback}>
            <HeroScene progress={progress} visible={visible} />
          </Suspense>
        </SceneBoundary>
      ) : (
        fallback
      )}
    </div>
  )
}
