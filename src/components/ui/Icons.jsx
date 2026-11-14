import { siGithub } from 'simple-icons'

/** Renders a simple-icons brand logo as inline SVG using currentColor. */
export function BrandIcon({ icon, size = 22, className = '', title }) {
  return (
    <svg
      role={title ? 'img' : undefined}
      aria-hidden={title ? undefined : true}
      aria-label={title}
      viewBox="0 0 24 24"
      width={size}
      height={size}
      className={className}
      fill="currentColor"
    >
      <path d={icon.path} />
    </svg>
  )
}

/** Tech icon: brand logo when one exists, otherwise a Lucide glyph. */
export function TechIcon({ item, size = 22, className = '' }) {
  if (item.icon) return <BrandIcon icon={item.icon} size={size} className={className} />
  const Glyph = item.Glyph
  return <Glyph size={size} strokeWidth={1.6} className={className} aria-hidden />
}

export const GithubIcon = (props) => <BrandIcon icon={siGithub} {...props} />

/** LinkedIn mark drawn as simple geometry (no brand icon ships in lucide v1 / simple-icons). */
export function LinkedinIcon({ size = 22, className = '' }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={className} aria-hidden fill="currentColor">
      <path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5ZM3 9.75h4V21H3V9.75Zm6.5 0h3.83v1.54h.05c.53-1.01 1.84-2.07 3.79-2.07 4.05 0 4.8 2.66 4.8 6.13V21h-4v-5.05c0-1.2-.02-2.75-1.68-2.75-1.68 0-1.94 1.31-1.94 2.66V21h-4V9.75Z" />
    </svg>
  )
}
