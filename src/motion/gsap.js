// Single place that registers GSAP plugins and defines shared motion rules.
// Every effect is set up inside gsap.matchMedia() so reduced-motion users get
// simple fades only, and heavy effects run only on capable desktops.
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)

gsap.defaults({ ease: 'expo.out', duration: 1.1 })
ScrollTrigger.config({ ignoreMobileResize: true })

export const MQ = {
  motion: '(prefers-reduced-motion: no-preference)',
  reduced: '(prefers-reduced-motion: reduce)',
  // pinning / stacking / parallax only here
  desktopFine: '(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
}

export const isReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia(MQ.reduced).matches

/**
 * Reveal a heading line-by-line with a masked slide-up.
 * Keeps the original text available to assistive tech via aria-label.
 * Returns the SplitText instance so callers can revert it.
 */
export function splitReveal(el, { trigger = el, start = 'top 85%', delay = 0, scroll = true } = {}) {
  if (!el) return null
  const split = SplitText.create(el, {
    type: 'lines',
    mask: 'lines',
    linesClass: 'split-line',
    autoSplit: true,
    aria: 'auto', // aria-label on the heading, aria-hidden on the generated lines
    onSplit(self) {
      return gsap.from(self.lines, {
        yPercent: 110,
        duration: 1.15,
        stagger: 0.09,
        delay,
        ease: 'expo.out',
        scrollTrigger: scroll ? { trigger, start, once: true } : undefined,
      })
    },
  })
  return split
}

/** Gentle fade-up for body copy. Content is visible by default; JS sets the start state. */
export function fadeUp(targets, { trigger, start = 'top 85%', stagger = 0.08, y = 24, delay = 0 } = {}) {
  return gsap.from(targets, {
    autoAlpha: 0,
    y,
    duration: 0.9,
    stagger,
    delay,
    ease: 'expo.out',
    scrollTrigger: trigger ? { trigger, start, once: true } : undefined,
  })
}

/** Reduced-motion fallback: opacity only. */
export function simpleFade(targets, { trigger, start = 'top 90%' } = {}) {
  return gsap.from(targets, {
    autoAlpha: 0,
    duration: 0.5,
    ease: 'power1.out',
    scrollTrigger: trigger ? { trigger, start, once: true } : undefined,
  })
}

/**
 * Standard section intro: heading by line + body fade-up, or a plain fade
 * for reduced motion. Call inside useGSAP with a scope.
 */
export function sectionIntro({ heading, body, trigger }) {
  const mm = gsap.matchMedia()
  mm.add(MQ.motion, () => {
    const split = splitReveal(heading, { trigger: trigger ?? heading })
    if (body?.length) fadeUp(body, { trigger: trigger ?? heading, delay: 0.15 })
    return () => split?.revert()
  })
  mm.add(MQ.reduced, () => {
    simpleFade([heading, ...(body ?? [])].filter(Boolean), { trigger: trigger ?? heading })
  })
  return mm
}

export { gsap, ScrollTrigger, SplitText, useGSAP }
