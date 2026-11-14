import { Suspense, lazy, useEffect, useState } from 'react'
import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Preloader from './components/Preloader'
import Cursor from './components/Cursor'
import { useSmoothScroll, scrollToId } from './hooks/useSmoothScroll'
import { ScrollTrigger } from './motion/gsap'

const BelowFold = lazy(() => import('./components/BelowFold'))

export default function App() {
  useSmoothScroll()
  const [entered, setEntered] = useState(false)
  const [ready, setReady] = useState(false)

  // Mount below-the-fold sections on first intent, for a #hash deep link, or after 6s.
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

  // Re-measure pins and triggers once sections, fonts and images have settled.
  useEffect(() => {
    if (!ready) return undefined
    const refresh = () => ScrollTrigger.refresh()
    const t1 = setTimeout(refresh, 300)
    document.fonts?.ready.then(refresh)
    window.addEventListener('load', refresh)
    const onImg = (e) => e.target.tagName === 'IMG' && ScrollTrigger.refresh()
    document.addEventListener('load', onImg, true)
    const hash = window.location.hash.slice(1)
    const t2 = hash && hash !== 'home' ? setTimeout(() => scrollToId(hash, { focus: false }), 600) : null
    return () => {
      clearTimeout(t1)
      clearTimeout(t2)
      window.removeEventListener('load', refresh)
      document.removeEventListener('load', onImg, true)
    }
  }, [ready])

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
        <a
          href="#main"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[95] focus:rounded-full focus:bg-accent focus:px-5 focus:py-3 focus:text-paper"
        >
          Skip to content
        </a>
        <Preloader onDone={() => setEntered(true)} />
        <Cursor />
        <Navbar />
        <main id="main">
          <Hero entered={entered} />
          {ready && (
            <Suspense fallback={<div style={{ minHeight: '100vh' }} aria-hidden />}>
              <BelowFold />
            </Suspense>
          )}
        </main>
      </MotionConfig>
    </LazyMotion>
  )
}
