import { m } from 'framer-motion'

const base =
  'group relative inline-flex min-h-12 items-center justify-center gap-2.5 rounded-full px-6 text-[0.9375rem] font-medium tracking-[-0.005em] transition-colors duration-200 select-none'

const variants = {
  primary: 'bg-accent text-accent-ink hover:bg-[#c8ff7f]',
  ghost: 'border border-line-strong text-fg hover:border-fg/40 hover:bg-white/[0.04]',
  disabled: 'border border-dashed border-line-strong text-muted cursor-not-allowed',
}

const press = { whileHover: { y: -2 }, whileTap: { scale: 0.97, y: 0 }, transition: { type: 'spring', stiffness: 420, damping: 28 } }

/** Link styled as a button. Pass `disabled` to render an inert span (e.g. resume not yet supplied). */
export function ButtonLink({ variant = 'primary', disabled, children, className = '', ...props }) {
  if (disabled) {
    return (
      <span role="link" aria-disabled="true" className={`${base} ${variants.disabled} ${className}`}>
        {children}
      </span>
    )
  }
  return (
    <m.a {...press} className={`${base} ${variants[variant]} ${className}`} {...props}>
      {children}
    </m.a>
  )
}

export function Button({ variant = 'primary', children, className = '', disabled, ...props }) {
  return (
    <m.button
      {...(disabled ? {} : press)}
      disabled={disabled}
      className={`${base} ${variants[variant]} disabled:opacity-60 disabled:cursor-not-allowed ${className}`}
      {...props}
    >
      {children}
    </m.button>
  )
}

/** Round icon link for social profiles (44px+ target). */
export function IconLink({ href, label, children, disabledHint }) {
  const cls =
    'inline-flex size-12 items-center justify-center rounded-full border border-line text-muted transition-colors duration-200'
  if (!href) {
    return (
      <span role="link" aria-disabled="true" aria-label={`${label} (${disabledHint ?? 'coming soon'})`} title={`${label}: ${disabledHint ?? 'coming soon'}`} className={`${cls} opacity-45 cursor-not-allowed`}>
        {children}
      </span>
    )
  }
  const external = href.startsWith('http')
  return (
    <m.a
      href={href}
      aria-label={label}
      title={label}
      {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.94 }}
      className={`${cls} hover:border-accent/60 hover:text-accent`}
    >
      {children}
    </m.a>
  )
}
