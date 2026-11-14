import { useEffect } from 'react'
import Lenis from 'lenis'
import { gsap, ScrollTrigger, isReducedMotion } from '../motion/gsap'

let lenisInstance = null

/**
 * Lenis smooth scrolling driven by gsap.ticker and synced with ScrollTrigger.
 * Disabled for reduced-motion users (native scrolling is used instead).
 * Touch devices keep native scrolling (Lenis' syncTouch is off by default).
 */
export function useSmoothScroll() {
  useEffect(() => {
    if (isReducedMotion()) return undefined

    const lenis = new Lenis({ duration: 1.1, easing: (t) => 1 - Math.pow(1 - t, 4) })
    lenisInstance = lenis
    lenis.on('scroll', ScrollTrigger.update)
    const raf = (time) => lenis.raf(time * 1000)
    gsap.ticker.add(raf)
    gsap.ticker.lagSmoothing(0)

    return () => {
      gsap.ticker.remove(raf)
      lenis.destroy()
      lenisInstance = null
    }
  }, [])
}

/**
 * Scroll to a section by id and move keyboard focus to it, so anchor
 * navigation works for keyboard and screen reader users too.
 */
export function scrollToId(id, { focus = true } = {}) {
  const target = id === 'top' ? document.body : document.getElementById(id)
  if (!target) {
    // section not mounted yet (lazy below-the-fold): mount it, then retry
    window.dispatchEvent(new Event('mount-below-fold'))
    if ((scrollToId.retries = (scrollToId.retries || 0) + 1) < 40) setTimeout(() => scrollToId(id, { focus }), 50)
    return
  }
  scrollToId.retries = 0
  const done = () => {
    if (!focus || id === 'top') return
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
    target.focus({ preventScroll: true })
  }
  if (lenisInstance) {
    lenisInstance.scrollTo(id === 'top' ? 0 : target, { onComplete: done })
  } else {
    if (id === 'top') window.scrollTo({ top: 0, behavior: isReducedMotion() ? 'auto' : 'smooth' })
    else target.scrollIntoView({ behavior: isReducedMotion() ? 'auto' : 'smooth' })
    done()
  }
  if (history.replaceState) history.replaceState(null, '', id === 'top' ? '#home' : `#${id}`)
}

/** Click handler for in-page anchor links (<a href="#id">). */
export function handleAnchorClick(e) {
  const href = e.currentTarget.getAttribute('href')
  if (!href?.startsWith('#')) return
  e.preventDefault()
  scrollToId(href.slice(1) || 'top')
}
