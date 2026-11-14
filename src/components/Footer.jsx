import { ArrowUp, Mail } from 'lucide-react'
import { footer, links, person } from '../data/site'
import { SocialLink, Magnetic } from './ui/Button'
import { GithubIcon, LinkedinIcon } from './ui/Icons'
import { scrollToId } from '../hooks/useSmoothScroll'

export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="overflow-hidden bg-ink text-paper">
      <div className="page pt-16 pb-8">
        <div className="flex flex-col gap-8 border-b border-rule-inv pb-10 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="text-lead">{footer.credit}</p>
            <p className="meta mt-2 tabular text-ash">© {year} {person.name}</p>
          </div>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
            <ul className="flex flex-wrap gap-x-5" aria-label="Social links">
              <li><SocialLink tone="paper" href={links.github} label="GitHub"><GithubIcon size={15} /></SocialLink></li>
              <li><SocialLink tone="paper" href={links.linkedin} label="LinkedIn"><LinkedinIcon size={15} /></SocialLink></li>
              <li><SocialLink tone="paper" href={links.email ? `mailto:${links.email}` : null} label="Email"><Mail size={15} aria-hidden /></SocialLink></li>
            </ul>
            <Magnetic>
              <button
                type="button"
                onClick={() => {
                  scrollToId('top')
                  document.querySelector('header a')?.focus({ preventScroll: true })
                }}
                className="group inline-flex min-h-12 items-center gap-2 rounded-full border border-paper/40 px-5 text-[0.9375rem] transition-colors duration-300 hover:bg-paper hover:text-ink"
              >
                {footer.backToTop}
                <ArrowUp size={17} aria-hidden className="transition-transform duration-500 group-hover:-translate-y-0.5" />
              </button>
            </Magnetic>
          </div>
        </div>
        <p aria-hidden className="mt-6 font-display text-[23.5vw] leading-[0.78] font-extrabold tracking-[-0.06em] [font-stretch:75%] select-none">
          {person.logo}
          <span className="text-accent">.</span>
        </p>
      </div>
    </footer>
  )
}
