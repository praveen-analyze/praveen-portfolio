import { useEffect } from 'react'
import { LazyMotion, MotionConfig, domMax } from 'framer-motion'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import About from './components/About'
import Marquee from './components/Marquee'
import Experience from './components/Experience'
import TechStack from './components/TechStack'
import Projects from './components/Projects'
import Services from './components/Services'
import Contact from './components/Contact'
import Footer from './components/Footer'
import { useSmoothScroll, scrollToId } from './hooks/useSmoothScroll'
import { ScrollTrigger } from './motion/gsap'

export default function App() {
  useSmoothScroll()

  // Recalculate trigger positions once fonts and images have settled.
  useEffect(() => {
    const refresh = () => ScrollTrigger.refresh()
    document.fonts?.ready.then(refresh)
    window.addEventListener('load', refresh)
    // honour an initial #hash after layout is ready
    const hash = window.location.hash.slice(1)
    let t
    if (hash && hash !== 'home') t = setTimeout(() => scrollToId(hash, { focus: false }), 400)
    return () => {
      window.removeEventListener('load', refresh)
      clearTimeout(t)
    }
  }, [])

  return (
    <LazyMotion features={domMax} strict>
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
          <About />
          <Marquee />
          <Experience />
          <TechStack />
          <Projects />
          <Services />
          <Contact />
        </main>
        <Footer />
      </MotionConfig>
    </LazyMotion>
  )
}
