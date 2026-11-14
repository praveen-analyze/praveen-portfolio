import { useEffect, useRef, useState } from 'react'
import { gsap, matches, MQ } from '../motion/gsap'

/**
 * Desktop-only custom cursor: a small dot plus a ring that grows over links/buttons
 * and turns into a "View" disc over project media ([data-cursor="view"]).
 * Decorative (aria-hidden); the native cursor returns for text inputs.
 */
export default function Cursor() {
  const dot = useRef(null)
  const ring = useRef(null)
  const [enabled, setEnabled] = useState(() => matches(MQ.desktop))
  const [state, setState] = useState('idle')

  useEffect(() => {
    const mq = window.matchMedia(MQ.desktop)
    const on = () => setEnabled(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])

  useEffect(() => {
    if (!enabled) return undefined
    document.documentElement.classList.add('has-cursor')
    const xD = gsap.quickTo(dot.current, 'x', { duration: 0.12, ease: 'power3' })
    const yD = gsap.quickTo(dot.current, 'y', { duration: 0.12, ease: 'power3' })
    const xR = gsap.quickTo(ring.current, 'x', { duration: 0.45, ease: 'power3' })
    const yR = gsap.quickTo(ring.current, 'y', { duration: 0.45, ease: 'power3' })
    let shown = false
    const move = (e) => {
      if (!shown) {
        gsap.to([dot.current, ring.current], { autoAlpha: 1, duration: 0.3 })
        shown = true
      }
      xD(e.clientX); yD(e.clientY); xR(e.clientX); yR(e.clientY)
      const t = e.target.closest?.('[data-cursor="view"], a, button, [role="link"], label, input, textarea, [data-cursor]')
      if (!t) return setState('idle')
      if (t.matches('input, textarea')) return setState('text')
      if (t.closest('[data-cursor="view"]')) return setState('view')
      setState('link')
    }
    const leave = () => {
      gsap.to([dot.current, ring.current], { autoAlpha: 0, duration: 0.3 })
      shown = false
    }
    window.addEventListener('pointermove', move, { passive: true })
    document.documentElement.addEventListener('pointerleave', leave)
    return () => {
      document.documentElement.classList.remove('has-cursor')
      window.removeEventListener('pointermove', move)
      document.documentElement.removeEventListener('pointerleave', leave)
    }
  }, [enabled])

  if (!enabled) return null
  const ringSize = { idle: 'size-9', link: 'size-16', view: 'size-24', text: 'size-0' }[state]
  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 z-[100]">
      <div ref={ring} className="invisible absolute top-0 left-0 opacity-0">
        <div
          className={`flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border transition-[width,height,background-color,border-color] duration-300 ease-[var(--ease-out-expo)] ${ringSize} ${
            state === 'view' ? 'border-accent bg-accent' : state === 'link' ? 'border-accent bg-accent/10' : 'border-ink/50'
          }`}
        >
          {state === 'view' && <span className="meta text-paper">View</span>}
        </div>
      </div>
      <div ref={dot} className="invisible absolute top-0 left-0 opacity-0">
        <div className={`size-1.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-accent ${state === 'view' || state === 'text' ? 'opacity-0' : ''}`} />
      </div>
    </div>
  )
}
