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

/** Static drawing of the same stacked browser windows: mobile, reduced motion, no WebGL, and loading state. */
export function StackFallback({ className = '' }) {
  const wins = [0, 1, 2, 3, 4, 5]
  return (
    <svg viewBox="0 0 420 340" className={className} aria-hidden fill="none">
      {wins.map((i) => {
        const x = 40 + i * 22
        const y = 150 - i * 22
        const accent = i === 2
        return (
          <g key={i} transform={`translate(${x} ${y}) skewY(-8)`} opacity={i === 5 || accent ? 1 : 0.5}>
            <rect width="230" height="150" fill={i === 5 ? '#ffffff' : '#f6f4ef'} fillOpacity={i === 5 ? 0.95 : 0.6} stroke={accent ? '#2b2bff' : '#111'} strokeWidth="1.2" />
            <line x1="0" y1="16" x2="230" y2="16" stroke={accent ? '#2b2bff' : '#111'} />
            <rect x="60" y="5" width="110" height="7" stroke={accent ? '#2b2bff' : '#111'} strokeWidth="0.8" />
            {i === 5 && (
              <g stroke="#111" strokeWidth="1">
                <rect x="14" y="30" width="90" height="38" />
                <rect x="118" y="30" width="98" height="38" />
                <line x1="14" y1="88" x2="170" y2="88" />
                <line x1="14" y1="102" x2="130" y2="102" />
                <line x1="14" y1="116" x2="90" y2="116" />
                <rect x="14" y="128" width="46" height="12" fill="#2b2bff" stroke="none" />
              </g>
            )}
          </g>
        )
      })}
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

  const fallback = <StackFallback className="h-full w-full" />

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
