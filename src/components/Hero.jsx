import { useRef } from 'react'
import { ArrowDownRight, Download, Mail } from 'lucide-react'
import { hero, links } from '../data/site'
import { ButtonLink, SocialLink } from './ui/Button'
import { GithubIcon, LinkedinIcon } from './ui/Icons'
import HeroVisual, { StackFallback } from '../three/HeroVisual'
import { handleAnchorClick } from '../hooks/useSmoothScroll'
import { gsap, SplitText, useGSAP, MQ } from '../motion/gsap'

// Presentation only: how the brief's heading breaks into display lines.
// Words come straight from hero.heading; "Actually" is set in the accent colour.
const LINE_BREAKS = [2, 1, 2, 1]
function headingLines(text) {
  const words = text.split(' ')
  const lines = []
  let i = 0
  for (const n of LINE_BREAKS) {
    lines.push(words.slice(i, i + n))
    i += n
  }
  if (i < words.length) lines[lines.length - 1].push(...words.slice(i))
  return lines
}
const indent = ['', '', '', '']

export default function Hero({ entered }) {
  const root = useRef(null)
  const h1 = useRef(null)
  const lines = headingLines(hero.heading)

  useGSAP(
    () => {
      if (!entered) return
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()

      mm.add(MQ.motion, () => {
        const split = SplitText.create(q('[data-line]'), { type: 'words', mask: 'words', wordsClass: 'w' })
        const tl = gsap.timeline({ defaults: { ease: 'expo.out' } })
        tl.from(split.words, { yPercent: 110, duration: 1.3, stagger: 0.07 })
          .from(q('[data-hero-meta]'), { autoAlpha: 0, y: 12, duration: 0.8, stagger: 0.08 }, 0.15)
          .from(q('[data-hero-visual]'), { autoAlpha: 0, scale: 0.94, duration: 1.6 }, 0.2)
        return () => split.revert()
      })

      // Supporting copy is the mobile LCP element: only fade it on desktop, where the preloader already covers load.
      mm.add(MQ.desktop, () => {
        gsap.from(q('[data-hero-sub] > *'), { autoAlpha: 0, y: 24, duration: 1, stagger: 0.08, delay: 0.55 })
      })

      // Mobile / touch: keep supporting copy and phone fan painted for LCP, while giving them crisp motion + scroll parallax.
      mm.add(MQ.light, () => {
        gsap.from(q('[data-hero-sub] > *'), { y: 18, duration: 0.9, stagger: 0.06, delay: 0.25, clearProps: 'transform' })
        const fan = root.current?.querySelector('.page > [data-fallback="shots"]')
        if (fan) {
          gsap.fromTo(fan, { y: 36 }, { y: 0, duration: 1.1, ease: 'expo.out', delay: 0.15 })
          gsap.fromTo(
            fan,
            { yPercent: 0, scale: 1 },
            {
              yPercent: -14,
              scale: 1.04,
              ease: 'none',
              scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
            },
          )
        }
        gsap.to(h1.current, {
          yPercent: 10,
          scale: 0.92,
          transformOrigin: 'left top',
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
        })
      })

      // Hero → About: the heading scales down and drifts sideways (scrubbed).
      mm.add(MQ.desktop, () => {
        gsap.to(h1.current, {
          xPercent: -8,
          scale: 0.86,
          transformOrigin: 'left top',
          ease: 'none',
          scrollTrigger: { trigger: root.current, start: 'top top', end: 'bottom top', scrub: true },
        })
      })
    },
    { scope: root, dependencies: [entered] },
  )

  return (
    <section id="home" ref={root} aria-labelledby="hero-heading" className="relative flex min-h-[100svh] flex-col overflow-clip pt-16">
      {/* Desktop: the 3D scene fills the hero behind the type. */}
      <div data-hero-visual aria-hidden className="pointer-events-none absolute inset-0 top-16 hidden lg:block">
        <HeroVisual heroRef={root} />
      </div>

      <div className="page relative flex flex-1 flex-col pt-6 pb-8 lg:pt-6">
        <div className="flex flex-wrap items-start justify-between gap-x-8 gap-y-3 border-b border-rule pb-4">
          <p data-hero-meta className="meta text-graphite">{hero.intro}</p>
          <p data-hero-meta className="meta inline-flex items-center gap-2.5 text-ink">
            <span className="relative flex size-2">
              <span className="absolute inset-0 animate-ping rounded-full bg-accent/60" />
              <span className="relative size-2 rounded-full bg-accent" />
            </span>
            {hero.status}
          </p>
        </div>

        <h1
          id="hero-heading"
          ref={h1}
          aria-label={hero.heading}
          className="relative z-10 mt-[clamp(1.5rem,4vh,3.5rem)] text-[clamp(2.75rem,6.6vw,7.5rem)] leading-[0.98] lg:max-w-[58%] font-extrabold tracking-[-0.055em] [font-stretch:75%]"
        >
          {/* Lines are inline + <br> below lg so the heading paints as ONE text block (the mobile LCP
              element, available at first render); on desktop each line is a block with its own indent. */}
          {lines.map((words, i) => (
            <span key={i}>
              <span data-line aria-hidden className={`lg:block ${indent[i]}`}>
                {words.map((w, j) => (
                  <span key={j}>
                    {j > 0 && ' '}
                    {w === 'Actually' ? <span className="text-accent">{w}</span> : w}
                  </span>
                ))}
              </span>
              {i < lines.length - 1 && <br aria-hidden className="lg:hidden" />}
            </span>
          ))}
        </h1>

        {/* Phones and tablets: real screenshots fanned in CSS 3D, in the flow under the heading. */}
        <StackFallback className="-mx-4 mt-6 h-[19rem] sm:h-[24rem] lg:hidden" />

        <div data-hero-sub className="relative z-10 mt-auto grid gap-6 pt-8 lg:grid-cols-12 lg:items-center lg:gap-8">
          <p className="text-[1rem] leading-snug text-ink lg:col-span-12">{hero.text}</p>
          <div className="flex flex-wrap items-center gap-3 lg:col-span-7">
            <ButtonLink href="#projects" onClick={handleAnchorClick} variant="accent">
              {hero.primaryCta}
              <ArrowDownRight size={18} aria-hidden className="transition-transform duration-500 group-hover:rotate-45" />
            </ButtonLink>
            {links.resume ? (
              <ButtonLink variant="line" href={links.resume} download>
                {hero.resumeCta}
                <Download size={17} aria-hidden />
              </ButtonLink>
            ) : (
              <ButtonLink disabled aria-label={`${hero.resumeCta}: ${hero.resumePendingCta}`}>
                {hero.resumePendingCta}
              </ButtonLink>
            )}
          </div>
          <ul className="flex flex-wrap gap-x-5 lg:col-span-5 lg:justify-end" aria-label="Social links">
            <li><SocialLink href={links.github} label="GitHub"><GithubIcon size={15} /></SocialLink></li>
            <li><SocialLink href={links.linkedin} label="LinkedIn"><LinkedinIcon size={15} /></SocialLink></li>
            <li><SocialLink href={links.email ? `mailto:${links.email}` : null} label="Email"><Mail size={15} aria-hidden /></SocialLink></li>
          </ul>
        </div>
      </div>
    </section>
  )
}
