// One registration of GSAP plugins + shared motion rules.
// Every effect lives inside gsap.matchMedia(): desktop/fine-pointer gets the
// choreography, touch gets light reveals, reduced motion gets plain fades.
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'

gsap.registerPlugin(ScrollTrigger, SplitText, useGSAP)
gsap.defaults({ ease: 'expo.out', duration: 1.1 })
ScrollTrigger.config({ ignoreMobileResize: true })
// If a reveal's trigger is created when the page is already scrolled past it (deep links,
// nav jumps while sections are still mounting), finish the reveal instead of leaving content hidden.
// Never snap triggers that are currently active/playing (e.g. when lazy images trigger a refresh mid-scroll on mobile).
ScrollTrigger.defaults({ toggleActions: 'play complete none none' })
ScrollTrigger.addEventListener('refresh', () => {
  ScrollTrigger.getAll().forEach((st) => {
    if (st.vars.scrub || st.vars.pin || !st.animation) return
    if (st.scroll() > st.end && !st.animation.isActive() && st.animation.progress() < 1) st.animation.progress(1)
  })
})

export const MQ = {
  motion: '(prefers-reduced-motion: no-preference)',
  reduced: '(prefers-reduced-motion: reduce)',
  /** pinning, horizontal scroll, custom cursor, 3D scroll */
  desktop: '(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)',
  /** everything that is not the full desktop experience but still allows motion */
  light: '(prefers-reduced-motion: no-preference) and ((max-width: 1023.98px) or (pointer: coarse))',
}

export const matches = (q) => typeof window !== 'undefined' && window.matchMedia(q).matches
export const isReducedMotion = () => matches(MQ.reduced)

/** Masked line-by-line heading reveal on scroll. SplitText keeps an aria-label on the element. */
export function splitLines(el, { trigger = el, start = 'top 85%', stagger = 0.08, delay = 0, scrollTrigger = true } = {}) {
  if (!el) return null
  return SplitText.create(el, {
    type: 'lines',
    mask: 'lines',
    linesClass: 'l',
    autoSplit: true,
    aria: 'auto',
    onSplit: (self) =>
      gsap.from(self.lines, {
        yPercent: 105,
        duration: 1.2,
        stagger,
        delay,
        ease: 'expo.out',
        scrollTrigger: scrollTrigger ? { trigger, start } : undefined,
      }),
  })
}

/** Light reveal used on touch devices and as the default for supporting copy. */
export function rise(targets, { trigger, start = 'top 88%', y = 22, stagger = 0.06 } = {}) {
  // fromTo (not from) so a re-created tween can never read a hidden state as its end value
  return gsap.fromTo(targets, { autoAlpha: 0, y }, {
    autoAlpha: 1,
    y: 0,
    duration: 0.9,
    stagger,
    scrollTrigger: trigger ? { trigger, start } : undefined,
  })
}

export function fade(targets, { trigger, start = 'top 92%' } = {}) {
  return gsap.fromTo(targets, { autoAlpha: 0 }, {
    autoAlpha: 1,
    duration: 0.5,
    ease: 'power1.out',
    scrollTrigger: trigger ? { trigger, start } : undefined,
  })
}

/** Section heading: line reveal with motion, plain fade without. */
export function headingIntro(el, opts = {}) {
  const mm = gsap.matchMedia()
  mm.add(MQ.motion, () => {
    const s = splitLines(el, opts)
    return () => s?.revert()
  })
  mm.add(MQ.reduced, () => fade(el, { trigger: el }))
  return mm
}

export { gsap, ScrollTrigger, SplitText, useGSAP }
