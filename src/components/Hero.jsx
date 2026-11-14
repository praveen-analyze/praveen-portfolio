import { useRef, useState } from 'react'
import { ArrowDown, Download, Mail, FileText } from 'lucide-react'
import { hero, links } from '../data/site'
import { ButtonLink, IconLink } from './ui/Button'
import { GithubIcon, LinkedinIcon } from './ui/Icons'
import Terminal from './Terminal'
import { handleAnchorClick } from '../hooks/useSmoothScroll'
import { gsap, SplitText, useGSAP, MQ } from '../motion/gsap'

export default function Hero() {
  const root = useRef(null)
  const h1 = useRef(null)
  const [typing, setTyping] = useState(false)

  // Page entrance: nav + hero, after fonts have loaded so line splits are correct.
  useGSAP(
    () => {
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        let split
        const q = gsap.utils.selector(root)
        const navEl = document.querySelector('[data-nav]')
        gsap.set([q('[data-hero-fade]'), navEl, q('[data-hero-panel]')], { autoAlpha: 0 })
        gsap.set(h1.current, { autoAlpha: 0 })

        // never leave the hero hidden: proceed after 2.5s even if fonts stall
        Promise.race([document.fonts.ready, new Promise((r) => setTimeout(r, 2500))]).then(() => {
          split = SplitText.create(h1.current, { type: 'lines', mask: 'lines', aria: 'auto', autoSplit: true })
          const tl = gsap.timeline({ defaults: { ease: 'expo.out' }, onComplete: () => setTyping(true) })
          tl.set(h1.current, { autoAlpha: 1 })
            .fromTo(navEl, { autoAlpha: 0, y: -16 }, { autoAlpha: 1, y: 0, duration: 0.9 }, 0)
            .fromTo(q('[data-hero-intro]'), { autoAlpha: 0, y: 14 }, { autoAlpha: 1, y: 0, duration: 0.8 }, 0.1)
            .from(split.lines, { yPercent: 115, duration: 1.25, stagger: 0.1 }, 0.18)
            .fromTo(q('[data-hero-sub]'), { autoAlpha: 0, y: 22 }, { autoAlpha: 1, y: 0, duration: 1, stagger: 0.09 }, 0.6)
            .fromTo(q('[data-hero-panel]'), { autoAlpha: 0, y: 40, scale: 0.97 }, { autoAlpha: 1, y: 0, scale: 1, duration: 1.3 }, 0.45)
          tl.eventCallback('onUpdate', () => {
            if (tl.progress() > 0.7) setTyping(true)
          })
        })
        return () => split?.revert()
      })
      mm.add(MQ.reduced, () => {
        setTyping(true)
      })
    },
    { scope: root },
  )

  return (
    <section
      id="home"
      ref={root}
      aria-labelledby="hero-heading"
      className="relative flex min-h-[100svh] items-center overflow-clip pt-28 pb-20 lg:pt-32"
    >
      {/* Subtle ground: one soft radial wash, no glow edges */}
      <div aria-hidden className="pointer-events-none absolute inset-0 bg-[radial-gradient(60rem_40rem_at_78%_30%,rgba(183,255,90,0.06),transparent_60%)]" />

      <div className="container-page relative grid items-center gap-16 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-7">
          <p data-hero-intro data-hero-fade className="label mb-7 text-muted">
            {hero.intro}
          </p>
          <h1
            id="hero-heading"
            ref={h1}
            className="max-w-[13ch] text-display leading-[0.96] font-semibold tracking-[-0.035em] text-fg"
          >
            {hero.heading}
          </h1>
          <p data-hero-sub data-hero-fade className="measure mt-8 text-lead text-muted">
            {hero.text}
          </p>

          <div data-hero-sub data-hero-fade className="mt-10 flex flex-wrap items-center gap-3">
            <ButtonLink href="#projects" onClick={handleAnchorClick}>
              {hero.primaryCta}
              <ArrowDown size={18} aria-hidden className="transition-transform duration-300 group-hover:translate-y-0.5" />
            </ButtonLink>
            {links.resume ? (
              <ButtonLink variant="ghost" href={links.resume} download>
                {hero.resumeCta}
                <Download size={18} aria-hidden />
              </ButtonLink>
            ) : (
              <ButtonLink variant="ghost" disabled aria-label={`${hero.resumeCta}: ${hero.resumePendingCta}`}>
                <FileText size={18} aria-hidden />
                {hero.resumePendingCta}
              </ButtonLink>
            )}
          </div>

          <div data-hero-sub data-hero-fade className="mt-12 flex flex-wrap items-center gap-x-6 gap-y-5">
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
            <span aria-hidden className="hidden h-8 w-px bg-line sm:block" />
            <p className="label inline-flex items-center gap-2.5 text-fg">
              <span className="relative flex size-2.5">
                <span className="absolute inset-0 animate-ping rounded-full bg-accent/60 motion-reduce:hidden" />
                <span className="relative size-2.5 rounded-full bg-accent" />
              </span>
              {hero.status}
            </p>
          </div>
        </div>

        <div className="lg:col-span-5">
          <Terminal start={typing} />
        </div>
      </div>
    </section>
  )
}
