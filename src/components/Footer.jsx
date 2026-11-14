import { ArrowUp, Mail } from 'lucide-react'
import { m } from 'framer-motion'
import { footer, links, person } from '../data/site'
import { IconLink } from './ui/Button'
import { GithubIcon, LinkedinIcon } from './ui/Icons'
import { scrollToId } from '../hooks/useSmoothScroll'

export default function Footer() {
  const year = new Date().getFullYear()
  return (
    <footer className="border-t border-line">
      <div className="container-page flex flex-col gap-10 py-14 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="font-display text-[clamp(1.5rem,3vw,2.25rem)] font-semibold tracking-[-0.03em] text-fg">
            {person.logo}
            <span className="text-accent">.</span>
          </p>
          <p className="mt-3 text-muted">{footer.credit}</p>
          <p className="mt-1 text-[0.875rem] text-muted/80 tabular">
            © {year} {person.name}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <ul className="flex items-center gap-2" aria-label="Social links">
            <li>
              <IconLink href={links.github} label="GitHub">
                <GithubIcon size={19} />
              </IconLink>
            </li>
            <li>
              <IconLink href={links.linkedin} label="LinkedIn">
                <LinkedinIcon size={19} />
              </IconLink>
            </li>
            <li>
              <IconLink href={links.email ? `mailto:${links.email}` : null} label="Email">
                <Mail size={19} aria-hidden />
              </IconLink>
            </li>
          </ul>
          <m.button
            type="button"
            onClick={() => {
              scrollToId('top')
              document.querySelector('header a')?.focus({ preventScroll: true })
            }}
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.96 }}
            className="group inline-flex min-h-12 items-center gap-2 rounded-full border border-line-strong px-5 text-[0.9375rem] text-fg hover:border-accent/60"
          >
            {footer.backToTop}
            <ArrowUp size={17} aria-hidden className="transition-transform duration-300 group-hover:-translate-y-0.5" />
          </m.button>
        </div>
      </div>
    </footer>
  )
}
