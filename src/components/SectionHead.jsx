import { useRef } from 'react'
import { headingIntro, useGSAP } from '../motion/gsap'

/**
 * Section opener: an oversized index number in the left rail with a sticky
 * mono label, and the section heading set big across the remaining columns.
 */
export default function SectionHead({ index, label, id, children, tone = 'ink', className = '' }) {
  const h = useRef(null)
  useGSAP(() => {
    headingIntro(h.current, { stagger: 0.09 })
  })
  const muted = tone === 'ink' ? 'text-graphite' : tone === 'paper' ? 'text-ash' : 'text-accent-soft'
  return (
    <div className={`grid gap-6 lg:grid-cols-12 lg:gap-8 ${className}`}>
      <div className="lg:col-span-3">
        <p className={`meta flex items-center gap-3 ${muted}`}>
          <span className="tabular">({index})</span>
          <span aria-hidden className="h-px w-8 bg-current opacity-50" />
          {label}
        </p>
        <p aria-hidden className="mt-3 hidden font-display text-[clamp(6rem,11vw,11rem)] leading-[0.8] font-extrabold tracking-[-0.06em] tabular opacity-[0.12] [font-stretch:75%] lg:block">
          {index}
        </p>
      </div>
      <h2 id={id} ref={h} className="text-h2 lg:col-span-9">
        {children}
      </h2>
    </div>
  )
}
