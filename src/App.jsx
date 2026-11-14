import { Suspense, lazy, useEffect, useState } from 'react'
import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import { useSmoothScroll, scrollToId } from './hooks/useSmoothScroll'
import { ScrollTrigger } from './motion/gsap'

const BelowFold = lazy(() => import('./components/BelowFold'))

export default function App() {
  useSmoothScroll()
  const [ready, setReady] = useState(false)

  // Mount below-the-fold sections on first intent (scroll, touch, key, nav click),
  // immediately for a #hash deep link, or after 6s at the latest. Keeps first load light.
  useEffect(() => {
    const hash = window.location.hash.slice(1)
    if (hash && hash !== 'home') return setReady(true)
    const go = () => setReady(true)
    const evts = ['scroll', 'wheel', 'touchstart', 'keydown', 'pointerdown', 'mount-below-fold']
    evts.forEach((e) => window.addEventListener(e, go, { once: true, passive: true }))
    const t = setTimeout(go, 6000)
    return () => {
      clearTimeout(t)
      evts.forEach((e) => window.removeEventListener(e, go))
    }
  }, [])

  // Recalculate trigger positions once the rest of the page, fonts and images have settled.
  useEffect(() => {
    if (!ready) return undefined
    const refresh = () => ScrollTrigger.refresh()
    document.fonts?.ready.then(refresh)
    window.addEventListener('load', refresh)
    const hash = window.location.hash.slice(1)
    const t = hash && hash !== 'home' ? setTimeout(() => scrollToId(hash, { focus: false }), 500) : null
    return () => {
      window.removeEventListener('load', refresh)
      clearTimeout(t)
    }
  }, [ready])

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[60] focus:rounded-full focus:bg-accent focus:px-5 focus:py-3 focus:text-accent-ink"
        >
          Skip to content
        </a>
        <Navbar />
        <main id="main">
          <Hero />
        </main>
        {ready && (
          <Suspense fallback={<div style={{ minHeight: '100vh' }} aria-hidden />}>
            <BelowFold />
          </Suspense>
        )}
      </MotionConfig>
    </LazyMotion>
  )
}
