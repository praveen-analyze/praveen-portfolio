import { useRef } from 'react'
import { ArrowUpRight } from 'lucide-react'
import { projects, projectsHeading } from '../data/projects'
import { GithubIcon } from './ui/Icons'
import { ButtonLink } from './ui/Button'
import SectionHead from './SectionHead'
import WaterTankPreview from './WaterTankPreview'
import { gsap, useGSAP, MQ, rise } from '../motion/gsap'

const fullstack = projects.filter((p) => p.group === 'fullstack')
const professional = projects.filter((p) => p.group === 'professional')
const personal = projects.filter((p) => p.group === 'personal')
const strip = (u) => u.replace(/^https?:\/\//, '').replace(/\/$/, '')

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

/** Browser-frame media. Real screenshot, or the labelled interface preview. */
function Frame({ p }) {
  const img = p.image ? (
    <img
      data-parallax
      src={p.image.desktop.src}
      width={p.image.desktop.width}
      height={p.image.desktop.height}
      alt={p.image.alt}
      loading="lazy"
      decoding="async"
      className="block aspect-[16/10] w-full scale-[1.1] object-cover object-top transition-[scale] duration-[1.2s] ease-[var(--ease-out-expo)] group-hover/frame:scale-[1.14]"
    />
  ) : (
    <WaterTankPreview project={p} />
  )
  const body = (
    <div data-clip className="group/frame overflow-hidden rounded-[var(--radius-sm)] bg-paper">
      <div className="flex items-center gap-1.5 border-b border-rule bg-paper px-3 py-2">
        <span className="size-2 rounded-full bg-ink/20" />
        <span className="size-2 rounded-full bg-ink/20" />
        <span className="size-2 rounded-full bg-ink/20" />
        {p.live && <span className="meta ml-3 min-w-0 truncate text-[0.625rem] text-graphite normal-case">{strip(p.live)}</span>}
      </div>
      <div className="overflow-hidden">{img}</div>
    </div>
  )
  // Visual shortcut to the live site for pointer users; the labelled button below is the accessible route.
  return p.live ? (
    <a href={p.live} target="_blank" rel="noopener noreferrer" tabIndex={-1} aria-hidden data-cursor="view" className="block">
      {body}
    </a>
  ) : (
    body
  )
}

function Features({ p }) {
  return (
    <div className="mt-6">
      <p className="meta text-ash">{p.featuresLabel}</p>
      <ul className="mt-2 grid gap-x-6 text-[0.875rem] text-paper/90 sm:grid-cols-2">
        {p.features.map((f) => (
          <li key={f} className="border-b border-rule-inv py-1.5">{f}</li>
        ))}
      </ul>
    </div>
  )
}

function Stack({ p }) {
  return (
    <p className="meta mt-6 flex flex-wrap gap-x-3 gap-y-1 text-paper" aria-label="Technology stack">
      {p.stack.map((s, i) => (
        <span key={s}>
          {s}
          {i < p.stack.length - 1 && <span aria-hidden className="pl-3 text-accent-soft">/</span>}
        </span>
      ))}
    </p>
  )
}

function FullStackPanel({ p, i }) {
  return (
    <article data-panel aria-labelledby={`project-${p.id}`} className="bg-ink lg:absolute lg:inset-0 lg:flex lg:items-center lg:pt-16">
      <div data-panel-inner className="page grid w-full gap-8 border-t border-rule-inv pt-8 lg:grid-cols-12 lg:gap-10 lg:border-t-0 lg:pt-0">
        <div className="lg:col-span-7">
          <Frame p={p} />
        </div>
        <div className="lg:col-span-5">
          <p className="meta flex items-center gap-3 text-accent-soft">
            <span className="tabular">05.{i + 1}</span>
            <span aria-hidden className="h-px w-6 bg-current" />
            {p.category}
          </p>
          <h4 id={`project-${p.id}`} data-title className="mt-4 font-display text-[clamp(2rem,3.4vw,3.5rem)] leading-[0.92] font-extrabold tracking-[-0.045em] [font-stretch:78%]">
            {p.name}
          </h4>
          <p className="mt-4 text-[0.9375rem] text-ash">{p.description}</p>
          <Features p={p} />
          {p.workflow && (
            <div className="mt-5">
              <p className="meta text-ash">Booking Workflow</p>
              <p className="mt-1.5 text-[0.75rem] leading-relaxed tracking-[0.04em] text-paper/90">{p.workflow.join(' → ')}</p>
              <p className="mt-2 text-[0.8125rem] text-ash">
                <span className="text-paper">User Roles:</span> {p.roles.join(' · ')}
              </p>
            </div>
          )}
          <Stack p={p} />
          <div className="mt-6">
            <Links p={p} />
            {p.liveNote && <p className="mt-3 text-[0.8125rem] text-ash">{p.liveNote}</p>}
          </div>
        </div>
      </div>
    </article>
  )
}

function Row({ p, flip, index }) {
  return (
    <article data-row aria-labelledby={`project-${p.id}`} className="grid gap-8 lg:grid-cols-12 lg:items-end lg:gap-0">
      <div className={`lg:col-span-8 ${flip ? 'lg:order-2' : ''}`}>
        <Frame p={p} />
      </div>
      <div className={`relative z-10 lg:col-span-4 ${flip ? 'lg:order-1 lg:-mr-[20%]' : 'lg:-ml-[20%]'} lg:pb-10`}>
        <p className="meta flex items-center gap-3 text-accent-soft">
          <span className="tabular">05.{index}</span>
          <span aria-hidden className="h-px w-6 bg-current" />
          {p.category}
        </p>
        {/* Title overlaps the image edge on desktop */}
        <h4 id={`project-${p.id}`} data-title className="mt-4 font-display text-[clamp(2.5rem,6vw,6.5rem)] leading-[0.86] font-extrabold tracking-[-0.05em] [font-stretch:75%]">
          <span className="box-decoration-clone bg-ink px-0 lg:px-3">{p.name}</span>
        </h4>
        {p.context && (
          <p className="meta mt-5 inline-flex items-center gap-2 rounded-full border border-rule-inv px-3 py-1.5 text-paper">
            <span aria-hidden className="size-1.5 rounded-full bg-accent-soft" />
            {p.context}
          </p>
        )}
        <div className="lg:bg-ink lg:pt-4 lg:pr-6">
          <p className="mt-4 max-w-[48ch] text-ash">{p.description}</p>
          {p.features && <Features p={p} />}
          <Stack p={p} />
          <div className="mt-6">
            <Links p={p} />
          </div>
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
            .fromTo(panel.querySelector('[data-clip]'), { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 0.8 }, i - 0.85)
            .from(panel.querySelector('[data-title]'), { xPercent: 30, opacity: 0, duration: 0.7 }, i - 0.7)
            .fromTo(panel.querySelector('[data-parallax]') ?? {}, { yPercent: -6 }, { yPercent: 6, duration: 1 }, i - 1)
        })
        tl.to({}, { duration: 0.3 }) // short hold on the last panel
        // first panel: clip reveal + title slide as the stack arrives
        const first = panels[0]
        gsap.fromTo(first.querySelector('[data-clip]'), { clipPath: 'inset(0 0 100% 0)' }, { clipPath: 'inset(0 0 0% 0)', duration: 1.4, ease: 'expo.inOut', scrollTrigger: { trigger: stack.current, start: 'top 75%' } })
        gsap.fromTo(first.querySelector('[data-title]'), { xPercent: 20, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1.2, scrollTrigger: { trigger: stack.current, start: 'top 60%' } })

        // professional rows: clip from the side + parallax inside the frame
        q('[data-row]').forEach((row, i) => {
          gsap.fromTo(row.querySelector('[data-clip]'), { clipPath: i % 2 ? 'inset(0 0 0 100%)' : 'inset(0 100% 0 0)' }, { clipPath: 'inset(0 0% 0 0%)', duration: 1.5, ease: 'expo.inOut', scrollTrigger: { trigger: row, start: 'top 75%' } })
          gsap.fromTo(row.querySelector('[data-title]'), { xPercent: i % 2 ? -14 : 14, opacity: 0 }, { xPercent: 0, opacity: 1, duration: 1.3, scrollTrigger: { trigger: row, start: 'top 65%' } })
          const img = row.querySelector('[data-parallax]')
          if (img) gsap.fromTo(img, { yPercent: -5 }, { yPercent: 5, ease: 'none', scrollTrigger: { trigger: row, start: 'top bottom', end: 'bottom top', scrub: true } })
        })
      })

      // Touch: light reveals only.
      mm.add(MQ.light, () => {
        q('[data-panel], [data-row]').forEach((el) => rise(el.querySelectorAll('[data-clip], [data-title]'), { trigger: el, start: 'top 85%' }))
      })
    },
    { scope: root },
  )

  return (
    <section id="projects" ref={root} aria-labelledby="projects-heading" className="bg-ink text-paper">
      <div className="page pt-[clamp(6rem,12vw,11rem)]">
        <SectionHead index="05" label="Projects" id="projects-heading" tone="paper">
          {projectsHeading}
        </SectionHead>
        <h3 className="meta mt-16 flex items-center gap-4 text-ash lg:mt-24">
          Full-stack applications
          <span aria-hidden className="h-px flex-1 bg-rule-inv" />
        </h3>
      </div>

      <div ref={stack} className="relative mt-8 flex flex-col gap-16 lg:mt-0 lg:block lg:h-[100svh] lg:overflow-hidden">
        {fullstack.map((p, i) => (
          <FullStackPanel key={p.id} p={p} i={i} />
        ))}
      </div>

      <div className="page pt-[clamp(6rem,12vw,10rem)] pb-[clamp(6rem,12vw,11rem)]">
        <h3 className="meta flex items-center gap-4 text-ash">
          Professional website work
          <span aria-hidden className="h-px flex-1 bg-rule-inv" />
        </h3>
        <div className="mt-12 flex flex-col gap-24 lg:mt-16 lg:gap-40">
          {professional.map((p, i) => (
            <Row key={p.id} p={p} flip={i % 2 === 1} index={fullstack.length + i + 1} />
          ))}
        </div>

        <h3 className="meta mt-24 flex items-center gap-4 text-ash lg:mt-40">
          Personal project
          <span aria-hidden className="h-px flex-1 bg-rule-inv" />
        </h3>
        <div className="mt-12 lg:mt-16">
          {personal.map((p) => (
            <Row key={p.id} p={p} flip={false} index={projects.length} />
          ))}
        </div>
      </div>
    </section>
  )
}
