import { useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { projects, projectsHeading } from '../data/projects'
import { screens } from '../data/screens'
import { GithubIcon } from './ui/Icons'
import { ButtonLink } from './ui/Button'
import { BrowserFrame, PhoneFrame } from './ui/Devices'
import StackLogos from './ui/StackLogos'
import Expander from './ui/Expander'
import SectionHead from './SectionHead'
import WaterTankPreview from './WaterTankPreview'
import { gsap, useGSAP, MQ, rise } from '../motion/gsap'

const fullstack = projects.filter((p) => p.group === 'fullstack')
const professional = projects.filter((p) => p.group === 'professional')
const personal = projects.filter((p) => p.group === 'personal')
const host = (u) => u.replace(/^https?:\/\//, '').replace(/\/$/, '')

/** The project's real tall screenshots, with the project's own alt text. */
const shotsFor = (p) => {
  const s = screens[p.id]
  if (!s) return null
  return { desktop: { ...s.desktop, alt: p.image.alt }, mobile: { ...s.mobile, alt: `${p.image.alt} (mobile view)` } }
}

function Links({ p }) {
  return (
    <div className="flex flex-wrap items-center gap-3">
      {p.live && (
        <ButtonLink variant="paper" href={p.live} target="_blank" rel="noopener noreferrer" aria-label={`${p.liveLabel ?? 'Live Demo'}: ${p.name} (opens in a new tab)`}>
          {p.liveLabel ?? 'Live Demo'}
          <ArrowUpRight size={17} aria-hidden className="transition-transform duration-500 group-hover:rotate-45" />
        </ButtonLink>
      )}
      {p.github && (
        <ButtonLink variant="line-inv" href={p.github} target="_blank" rel="noopener noreferrer" aria-label={`GitHub repository: ${p.name} (opens in a new tab)`}>
          <GithubIcon size={16} />
          GitHub
        </ButtonLink>
      )}
      {!p.github && p.group === 'fullstack' && <span className="meta text-ash">Repository link coming soon</span>}
    </div>
  )
}

/** Everything beyond the one-liner lives in a drawer (still in the DOM). */
function Details({ p }) {
  if (!p.features && !p.liveNote) return null
  return (
    <Expander label="Details" openLabel="Hide details" tone="paper" className="mt-5">
      {p.features && (
        <>
          <p className="meta text-ash">{p.featuresLabel}</p>
          <ul className="mt-3 flex flex-wrap gap-1.5">
            {p.features.map((f) => (
              <li key={f} className="rounded-full border border-paper/20 px-3 py-1 text-[0.8125rem] text-paper/90">{f}</li>
            ))}
          </ul>
        </>
      )}
      {p.workflow && (
        <div className="mt-4">
          <p className="meta text-ash">Booking Workflow</p>
          <p className="mt-1.5 text-[0.75rem] leading-relaxed tracking-[0.04em] text-paper/90">{p.workflow.join(' → ')}</p>
          <p className="mt-2 text-[0.8125rem] text-ash">
            <span className="text-paper">User Roles:</span> {p.roles.join(' · ')}
          </p>
        </div>
      )}
      {p.liveNote && <p className="mt-4 text-[0.8125rem] text-ash">{p.liveNote}</p>}
    </Expander>
  )
}

/** Title block: index + category, giant name, one-line description, logos, buttons, drawer. */
function Copy({ p, n, giant = 'text-[clamp(2.75rem,5.6vw,6rem)]' }) {
  return (
    <div>
      <p className="meta flex items-center gap-3 text-accent-soft">
        <span className="tabular">05.{n}</span>
        <span aria-hidden className="h-px w-6 bg-current" />
        {p.category}
      </p>
      {p.context && (
        <p className="meta mt-3 inline-flex items-center gap-2 rounded-full bg-paper px-3 py-1.5 text-ink">
          <span aria-hidden className="size-1.5 rounded-full bg-accent" />
          {p.context}
        </p>
      )}
      <h4 id={`project-${p.id}`} data-title className={`mt-3 font-display leading-[0.86] font-extrabold tracking-[-0.05em] [font-stretch:75%] ${giant}`}>
        {p.name}
      </h4>
      <p className="mt-4 max-w-[52ch] text-[0.9375rem] leading-snug text-ash">{p.description}</p>
      <div className="mt-5">
        <StackLogos stack={p.stack} />
      </div>
      <div className="mt-6">
        <Links p={p} />
      </div>
      <Details p={p} />
    </div>
  )
}

/* ── Visual compositions: each project gets its own arrangement ── */
function VisualPPRS({ p }) {
  const s = shotsFor(p)
  return (
    <div className="relative pr-[12%] pb-[10%]">
      <BrowserFrame image={s.desktop} url={host(p.live)} />
      <PhoneFrame image={s.mobile} className="absolute right-0 bottom-0 w-[26%] min-w-[7rem]" />
    </div>
  )
}
function VisualPizza({ p }) {
  const s = shotsFor(p)
  return (
    <div className="relative pt-[6%] pl-[30%]">
      <BrowserFrame image={s.desktop} url={host(p.live)} className="[--ry:-8deg]" />
      <PhoneFrame image={s.mobile} className="absolute top-0 left-[4%] w-[32%] min-w-[8rem]" />
    </div>
  )
}
function VisualWater({ p }) {
  return <WaterTankPreview project={p} />
}
function VisualMarinas({ p }) {
  const s = shotsFor(p)
  return (
    <div className="relative">
      <BrowserFrame image={s.desktop} url={host(p.live)} className="[--rx:4deg] [--ry:10deg]" />
      <PhoneFrame image={s.mobile} className="absolute -bottom-8 -left-2 w-[20%] min-w-[6.5rem] sm:-left-8" />
    </div>
  )
}
function VisualZG({ p }) {
  const s = shotsFor(p)
  return (
    <div className="relative grid grid-cols-[1fr_2.4fr] items-end gap-4">
      <PhoneFrame image={s.mobile} className="[--ry:12deg]" />
      <BrowserFrame image={s.desktop} url={host(p.live)} className="[--ry:-10deg]" />
    </div>
  )
}
function VisualPortfolio({ p }) {
  const s = shotsFor(p)
  return (
    <div className="relative pb-[8%] pl-[8%]">
      <BrowserFrame image={s.desktop} url={host(p.live)} />
      <PhoneFrame image={s.mobile} className="absolute bottom-0 left-0 w-[20%] min-w-[6.5rem]" />
    </div>
  )
}
const visuals = { pprs: VisualPPRS, pizza: VisualPizza, watertank: VisualWater, marinas: VisualMarinas, zerogravity: VisualZG, portfolio: VisualPortfolio }

/* Full-stack panels: the visual dominates (≈ 8 of 12 columns), copy alternates sides. */
function Panel({ p, i }) {
  const Visual = visuals[p.id]
  const flip = i % 2 === 1
  return (
    <article data-panel aria-labelledby={`project-${p.id}`} className="bg-ink lg:absolute lg:inset-0 lg:flex lg:items-center lg:pt-16">
      <div data-panel-inner className="page grid w-full items-center gap-10 border-t border-rule-inv pt-10 lg:grid-cols-12 lg:gap-12 lg:border-t-0 lg:pt-0">
        <div data-media className={`lg:col-span-8 ${flip ? 'lg:order-2' : ''}`}>
          <Visual p={p} />
        </div>
        <div className={`lg:col-span-4 ${flip ? 'lg:order-1' : ''}`}>
          <Copy p={p} n={i + 1} giant="text-[clamp(2.5rem,4.4vw,4.75rem)]" />
        </div>
      </div>
    </article>
  )
}

/* Professional / personal rows: full-bleed visual with the giant title overlapping it. */
function Row({ p, n, flip }) {
  const Visual = visuals[p.id]
  return (
    // Media and copy share grid row 1 on desktop, so the copy overlaps the media's edge
    // while staying inside the 12 columns (no negative margins pushing it off-screen).
    <article data-row aria-labelledby={`project-${p.id}`} className="relative grid gap-8 lg:grid-cols-12 lg:items-center lg:gap-x-6 lg:gap-y-0">
      <div data-media className={`lg:row-start-1 ${flip ? 'lg:col-[5/span_8]' : 'lg:col-[1/span_8]'}`}>
        <Visual p={p} />
      </div>
      <div className={`relative z-10 lg:row-start-1 ${flip ? 'lg:col-[1/span_5]' : 'lg:col-[8/span_5]'}`}>
        <div className="lg:rounded-[var(--radius-sm)] lg:bg-ink lg:p-8">
          <Copy p={p} n={n} />
        </div>
      </div>
    </article>
  )
}

export default function Projects() {
  const root = useRef(null)
  const stack = useRef(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()

      // Desktop: pinned stacking panels for the three full-stack projects.
      mm.add(MQ.desktop, () => {
        const panels = q('[data-panel]')
        gsap.set(panels.slice(1), { yPercent: 100 })
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: stack.current, start: 'top top', end: () => `+=${(panels.length - 1) * 110}%`, pin: true, scrub: 0.7, invalidateOnRefresh: true },
        })
        panels.forEach((panel, i) => {
          if (i === 0) return
          const prev = panels[i - 1].querySelector('[data-panel-inner]')
          tl.to(panel, { yPercent: 0, duration: 1 }, i - 1)
            .to(prev, { scale: 0.9, opacity: 0.25, duration: 1 }, i - 1)
            .fromTo(panel.querySelector('[data-media]'), { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 0.8 }, i - 0.85)
            .fromTo(panel.querySelector('[data-title]'), { xPercent: 30, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 0.7 }, i - 0.7)
        })
        tl.to({}, { duration: 0.3 })
        const first = panels[0]
        gsap.fromTo(first.querySelector('[data-media]'), { clipPath: 'inset(100% 0 0 0)' }, { clipPath: 'inset(0% 0 0 0)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: stack.current, start: 'top 75%' } })
        gsap.fromTo(first.querySelector('[data-title]'), { xPercent: 20, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1.2, scrollTrigger: { trigger: stack.current, start: 'top 60%' } })

        // rows: media wipes in from the side, title slides the other way, gentle parallax
        q('[data-row]').forEach((row, i) => {
          gsap.fromTo(row.querySelector('[data-media]'), { clipPath: i % 2 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0%)', duration: 1.5, ease: 'expo.inOut', clearProps: 'clipPath', scrollTrigger: { trigger: row, start: 'top 75%' } })
          gsap.fromTo(row.querySelector('[data-title]'), { xPercent: i % 2 ? -14 : 14, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1.3, scrollTrigger: { trigger: row, start: 'top 65%' } })
          gsap.fromTo(row.querySelector('[data-media]'), { yPercent: 6 }, { yPercent: -6, ease: 'none', scrollTrigger: { trigger: row, start: 'top bottom', end: 'bottom top', scrub: true } })
        })
      })

      mm.add(MQ.light, () => {
        q('[data-panel], [data-row]').forEach((el) => rise(el.querySelectorAll('[data-media], [data-title]'), { trigger: el, start: 'top 85%' }))
      })
    },
    { scope: root },
  )

  return (
    <section id="projects" ref={root} aria-labelledby="projects-heading" className="bg-ink text-paper">
      <div className="page pt-[clamp(5rem,10vw,9rem)]">
        <SectionHead index="05" label="Projects" id="projects-heading" tone="paper">
          {projectsHeading}
        </SectionHead>
        <h3 className="meta mt-14 flex items-center gap-4 text-ash lg:mt-20">
          Full-stack applications
          <span aria-hidden className="h-px flex-1 bg-rule-inv" />
        </h3>
      </div>

      <div ref={stack} className="relative mt-8 flex flex-col gap-20 lg:mt-0 lg:block lg:h-[100svh] lg:overflow-hidden">
        {fullstack.map((p, i) => (
          <Panel key={p.id} p={p} i={i} />
        ))}
      </div>

      <div className="page pt-[clamp(6rem,12vw,10rem)] pb-[clamp(6rem,12vw,11rem)]">
        <h3 className="meta flex items-center gap-4 text-ash">
          Professional website work
          <span aria-hidden className="h-px flex-1 bg-rule-inv" />
        </h3>
        <div className="mt-12 flex flex-col gap-28 lg:mt-16 lg:gap-44">
          {professional.map((p, i) => (
            <Row key={p.id} p={p} flip={i % 2 === 1} n={fullstack.length + i + 1} />
          ))}
        </div>

        <h3 className="meta mt-28 flex items-center gap-4 text-ash lg:mt-44">
          Personal project
          <span aria-hidden className="h-px flex-1 bg-rule-inv" />
        </h3>
        <div className="mt-12 lg:mt-16">
          {personal.map((p) => (
            <Row key={p.id} p={p} flip={false} n={projects.length} />
          ))}
        </div>
      </div>
    </section>
  )
}
