import { useEffect } from 'react'
import { ScrollTrigger } from '../motion/gsap'
import { LazyMotion, MotionConfig, domAnimation } from 'framer-motion'
import About from './About'
import Marquee from './Marquee'
import Experience from './Experience'
import TechStack from './TechStack'
import Projects from './Projects'
import Services from './Services'
import Contact from './Contact'
import Footer from './Footer'

/** Everything after the hero, in its own chunk so the first paint stays light. */
export default function BelowFold() {
  // Measure every trigger once these sections exist; reveals the user already scrolled past get completed (see motion/gsap.js).
  useEffect(() => {
    const id = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => cancelAnimationFrame(id)
  }, [])

  return (
    <LazyMotion features={domAnimation} strict>
      <MotionConfig reducedMotion="user">
      <div>
        <About />
        <Marquee />
        <Experience />
        <TechStack />
        <Projects />
        <Services />
        <Contact />
      </div>
      <Footer />
      </MotionConfig>
    </LazyMotion>
  )
}
