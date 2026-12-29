import { siNextdotjs, siVercel, siVite } from 'simple-icons'
import { PenTool } from 'lucide-react'
import { techGroups } from '../../data/technologies'
import { TechIcon } from './Icons'

// Project stacks use short names; map them to the toolkit entries (presentation only).
const all = Object.fromEntries(techGroups.flatMap((g) => g.items.map((i) => [i.name, i])))
const alias = {
  HTML: 'HTML5',
  CSS: 'CSS3',
  'REST APIs': 'REST API Development',
  Firebase: 'Firebase Authentication',
  SEO: 'SEO Fundamentals',
}
const extra = {
  'Next.js': { icon: siNextdotjs, color: '#111111' },
  Vercel: { icon: siVercel, color: '#111111' },
  Vite: { icon: siVite, color: '#9135FF' },
  'UI/UX': { Glyph: PenTool, color: '#6D28D9' },
}
const findTech = (name) => all[alias[name] ?? name] ?? extra[name] ?? null

/** A project's technology stack as logo chips. Every name stays as visible text. */
export default function StackLogos({ stack, tone = 'paper', size = 18 }) {
  const chip = tone === 'paper' ? 'border-rule-inv text-paper bg-paper/[0.04]' : 'border-rule text-ink bg-ink/[0.03]'
  return (
    <ul className="flex flex-wrap gap-1.5" aria-label="Technology stack">
      {stack.map((s) => {
        const t = findTech(s)
        return (
          <li key={s} className={`meta inline-flex min-h-9 items-center gap-2 rounded-full border px-3 text-[0.6875rem] normal-case ${chip}`}>
            {t && <TechIcon item={t} size={size - 4} />}
            {s}
          </li>
        )
      })}
    </ul>
  )
}
