import { Component, Suspense, lazy, useEffect, useRef, useState } from 'react'
import { matches, MQ, ScrollTrigger } from '../motion/gsap'
import { projects } from '../data/projects'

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

/**
 * Static fallback (phones, reduced motion, no WebGL, and while the 3D chunk loads):
 * a CSS 3D fan of three REAL phone screenshots. Decorative, so alt="" and aria-hidden.
 */
const fan = projects.filter((p) => ['pprs', 'pizza', 'zerogravity'].includes(p.id)).map((p) => p.image.mobile)
export function StackFallback({ className = '' }) {
  return (
    <div aria-hidden data-fallback="shots" className={`relative [perspective:1200px] ${className}`}>
      {fan.map((img, i) => (
        <div
          key={img.src}
          className="absolute top-1/2 left-1/2 w-[34%] max-w-[13rem] rounded-[1.4rem] bg-ink p-1.5 shadow-[0_30px_50px_-20px_rgba(0,0,0,0.5)]"
          style={{ transform: `translate(-50%, -50%) translateX(${(i - 1) * 46}%) rotateY(${-18 + i * 4}deg) rotateZ(${(i - 1) * 6}deg) translateZ(${i * 30}px)`, zIndex: i }}
        >
          <img src={img.src} width={img.width} height={img.height} alt="" loading="lazy" decoding="async" fetchPriority="low" className="block aspect-[9/19.5] w-full rounded-[1.1rem] object-cover object-top" />
        </div>
      ))}
    </div>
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
