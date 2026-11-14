import { useRef } from 'react'
import { m } from 'framer-motion'
import { matches, MQ } from '../../motion/gsap'

/**
 * Magnetic wrapper (desktop + fine pointer only): the child drifts toward the cursor.
 * Transform only. Framer Motion handles the spring so GSAP never touches these nodes.
 */
export function Magnetic({ children, strength = 0.28, className = '' }) {
  const ref = useRef(null)
  const onMove = (e) => {
    if (!matches(MQ.desktop)) return
    const el = ref.current
    const r = el.getBoundingClientRect()
    el.style.setProperty('--mx', `${(e.clientX - (r.left + r.width / 2)) * strength}px`)
    el.style.setProperty('--my', `${(e.clientY - (r.top + r.height / 2)) * strength}px`)
  }
  const onLeave = () => {
    ref.current?.style.setProperty('--mx', '0px')
    ref.current?.style.setProperty('--my', '0px')
  }
  return (
    <span
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`inline-flex translate-x-[var(--mx,0px)] translate-y-[var(--my,0px)] transition-transform duration-500 ease-[var(--ease-out-expo)] ${className}`}
    >
      {children}
    </span>
  )
}

const base =
  'group relative inline-flex min-h-12 items-center justify-center gap-3 rounded-full px-6 text-[0.9375rem] font-medium select-none transition-colors duration-300'

const variants = {
  ink: 'bg-ink text-paper hover:bg-accent',
  accent: 'bg-accent text-paper hover:bg-ink',
  paper: 'bg-paper text-ink hover:bg-ink hover:text-paper',
  line: 'border border-rule-strong text-ink hover:border-ink hover:bg-ink hover:text-paper',
  'line-inv': 'border border-paper/40 text-paper hover:bg-paper hover:text-ink',
  disabled: 'border border-dashed border-rule-strong text-graphite cursor-not-allowed',
}

const press = { whileTap: { scale: 0.96 }, transition: { type: 'spring', stiffness: 420, damping: 28 } }

export function ButtonLink({ variant = 'ink', disabled, magnetic = true, children, className = '', ...props }) {
  if (disabled) {
    return (
      <span role="link" aria-disabled="true" className={`${base} ${variants.disabled} ${className}`} {...props}>
        {children}
      </span>
    )
  }
  const a = (
    <m.a {...press} className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </m.a>
  )
  return magnetic ? <Magnetic>{a}</Magnetic> : a
}

export function Button({ variant = 'ink', children, className = '', disabled, ...props }) {
  return (
    <Magnetic>
      <m.button
        {...(disabled ? {} : press)}
        disabled={disabled}
        className={`${base} ${variants[variant]} disabled:cursor-wait disabled:opacity-70 ${className}`}
        {...props}
      >
        {children}
      </m.button>
    </Magnetic>
  )
}

/** Text-style social link; disabled (with reason) when the URL is not supplied yet. */
export function SocialLink({ href, label, children, tone = 'ink' }) {
  const cls = `meta inline-flex min-h-11 items-center gap-2 ${tone === 'ink' ? 'text-ink' : 'text-paper'}`
  if (!href) {
    return (
      <span role="link" aria-disabled="true" title={`${label}: coming soon`} className={`${cls} cursor-not-allowed opacity-50`}>
        {children}
        {label}
        <span className="sr-only"> (coming soon)</span>
      </span>
    )
  }
  const external = href.startsWith('http')
  return (
    <a
      href={href}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      className={`${cls} group`}
    >
      {children}
      <span className="bg-[linear-gradient(currentColor,currentColor)] bg-[length:0%_1px] bg-left-bottom bg-no-repeat pb-0.5 transition-[background-size] duration-500 ease-[var(--ease-out-expo)] group-hover:bg-[length:100%_1px]">
        {label}
      </span>
      {external && <span className="sr-only"> (opens in a new tab)</span>}
    </a>
  )
}
