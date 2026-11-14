import { useRef } from 'react'
import { m } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { projects, projectsHeading } from '../data/projects'
import { GithubIcon } from './ui/Icons'
import WaterTankPreview from './WaterTankPreview'
import { sectionIntro, gsap, useGSAP, MQ } from '../motion/gsap'

const groups = [
  { id: 'fullstack', title: 'Full-stack applications' },
  { id: 'professional', title: 'Professional website work' },
  { id: 'personal', title: 'Personal project' },
]

function ProjectLinks({ p }) {
  const btn =
    'group/btn inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-[0.9375rem] font-medium transition-colors duration-200'
  return (
    <div className="flex flex-wrap items-center gap-3">
      {p.live && (
        <m.a
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          href={p.live}
          target="_blank"
          rel="noopener noreferrer"
          className={`${btn} bg-accent text-accent-ink hover:bg-[#c8ff7f]`}
          aria-label={`${p.liveLabel ?? 'Live Demo'}: ${p.name} (opens in a new tab)`}
        >
          {p.liveLabel ?? 'Live Demo'}
          <ArrowUpRight size={17} aria-hidden className="transition-transform duration-300 group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5" />
        </m.a>
      )}
      {p.github && (
        <m.a
          whileHover={{ y: -2 }}
          whileTap={{ scale: 0.97 }}
          href={p.github}
          target="_blank"
          rel="noopener noreferrer"
          className={`${btn} border border-line-strong text-fg hover:border-fg/40 hover:bg-white/[0.04]`}
          aria-label={`GitHub repository: ${p.name} (opens in a new tab)`}
        >
          <GithubIcon size={17} />
          GitHub
        </m.a>
      )}
      {!p.github && p.group === 'fullstack' && (
        <span className="text-[0.875rem] text-muted">Repository link coming soon</span>
      )}
    </div>
  )
}

function Media({ p, priority }) {
  return (
    <div data-media className="relative">
      <div data-clip className="overflow-hidden rounded-[var(--radius-card)] border border-line bg-ink-2">
        <div className="flex items-center gap-1.5 border-b border-line px-3.5 py-2.5">
          <span className="size-2 rounded-full bg-white/15" />
          <span className="size-2 rounded-full bg-white/15" />
          <span className="size-2 rounded-full bg-white/15" />
          {p.live && (
            <span className="ml-3 min-w-0 truncate font-mono text-[0.6875rem] text-muted">{p.live.replace(/^https?:\/\//, '').replace(/\/$/, '')}</span>
          )}
        </div>
        <div className="relative overflow-hidden">
          {p.image ? (
            <img
              data-parallax
              src={p.image.desktop.src}
              width={p.image.desktop.width}
              height={p.image.desktop.height}
              alt={p.image.alt}
              loading={priority ? 'eager' : 'lazy'}
              decoding="async"
              className="block aspect-[16/10] w-full scale-[1.08] object-cover object-top transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover/card:scale-[1.11]"
            />
          ) : (
            <WaterTankPreview project={p} />
          )}
        </div>
      </div>
      {p.image && (
        <img
          src={p.image.mobile.src}
          width={p.image.mobile.width}
          height={p.image.mobile.height}
          alt=""
          aria-hidden
          loading="lazy"
          decoding="async"
          className="absolute -bottom-6 -right-3 hidden w-[22%] rounded-[12px] border border-line-strong shadow-[var(--shadow-lift)] transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/card:-translate-y-2 sm:block lg:-right-6"
        />
      )}
    </div>
  )
}

function Body({ p }) {
  return (
    <div data-body className="flex flex-col">
      <div className="flex flex-wrap items-center gap-2">
        <span className="label text-accent">{p.category}</span>
      </div>
      {p.context && (
        <p className="mt-3 inline-flex w-fit items-center gap-2 rounded-full border border-line px-3 py-1 text-[0.8125rem] text-fg">
          <span aria-hidden className="size-1.5 rounded-full bg-accent" />
          {p.context}
        </p>
      )}
      <h4 id={`project-${p.id}`} className="mt-4 font-display text-[clamp(1.75rem,2.6vw,2.5rem)] leading-[1.05] font-semibold tracking-[-0.03em] text-fg">{p.name}</h4>
      <p className="measure mt-4 text-muted">{p.description}</p>

      {p.features && (
        <div className="mt-6">
          <p className="label text-fg/80">{p.featuresLabel}</p>
          <ul className={`mt-3 grid gap-x-6 gap-y-1.5 text-[0.9063rem] text-muted sm:grid-cols-2`}>
            {p.features.map((f) => (
              <li key={f} className="flex gap-2.5">
                <span aria-hidden className="mt-[0.7em] h-px w-2.5 shrink-0 bg-accent/70" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {p.workflow && (
        <div className="mt-6">
          <p className="label text-fg/80">Booking Workflow</p>
          <p className="mt-2 text-[0.8125rem] leading-relaxed tracking-[0.04em] text-muted">{p.workflow.join(' → ')}</p>
          <p className="mt-3 text-[0.8125rem] text-muted">
            <span className="text-fg/80">User Roles:</span> {p.roles.join(' · ')}
          </p>
        </div>
      )}

      <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Technology stack">
        {p.stack.map((s) => (
          <li key={s} className="rounded-full border border-line bg-white/[0.02] px-3 py-1 text-[0.8125rem] text-fg/85">
            {s}
          </li>
        ))}
      </ul>

      <div className="mt-8">
        <ProjectLinks p={p} />
        {p.liveNote && <p className="mt-3 text-[0.8125rem] text-muted">{p.liveNote}</p>}
      </div>
    </div>
  )
}

export default function Projects() {
  const root = useRef(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      sectionIntro({ heading: q('h2')[0] })
      const mm = gsap.matchMedia()

      mm.add(MQ.motion, () => {
        q('[data-project]').forEach((card) => {
          const clip = card.querySelector('[data-clip]')
          const fromLeft = card.dataset.side === 'left'
          // clip-path reveal, alternating direction
          gsap.fromTo(
            clip,
            { clipPath: fromLeft ? 'inset(0% 100% 0% 0% round 14px)' : 'inset(0% 0% 0% 100% round 14px)' },
            {
              clipPath: 'inset(0% 0% 0% 0% round 14px)',
              duration: 1.4,
              ease: 'expo.inOut',
              scrollTrigger: { trigger: card, start: 'top 78%', once: true },
            },
          )
          gsap.from(card.querySelectorAll('[data-body] > *'), {
            autoAlpha: 0,
            x: fromLeft ? 30 : -30,
            duration: 1,
            stagger: 0.06,
            ease: 'expo.out',
            scrollTrigger: { trigger: card, start: 'top 72%', once: true },
          })
        })
        q('[data-group-heading]').forEach((h) =>
          gsap.from(h, { autoAlpha: 0, y: 20, duration: 0.9, scrollTrigger: { trigger: h, start: 'top 88%', once: true } }),
        )
      })

      // Desktop + fine pointer only: parallax inside frames and sticky stacking.
      mm.add(MQ.desktopFine, () => {
        q('[data-parallax]').forEach((img) => {
          gsap.fromTo(
            img,
            { yPercent: -4 },
            { yPercent: 4, ease: 'none', scrollTrigger: { trigger: img.closest('[data-project]'), start: 'top bottom', end: 'bottom top', scrub: true } },
          )
        })
        const stack = q('[data-stack-card]')
        stack.forEach((card, i) => {
          const next = stack[i + 1]
          if (!next) return
          gsap.to(card.querySelector('[data-stack-inner]'), {
            scale: 0.94,
            autoAlpha: 0.35,
            ease: 'none',
            scrollTrigger: { trigger: next, start: 'top bottom', end: 'top 14%', scrub: true },
          })
        })
      })
    },
    { scope: root },
  )

  let rowIndex = 0

  return (
    <section id="projects" ref={root} aria-labelledby="projects-heading" className="section-pad">
      <div className="container-page">
        <h2 id="projects-heading" className="text-h2 max-w-[14ch] text-fg">
          {projectsHeading}
        </h2>

        {groups.map((g) => {
          const list = projects.filter((p) => p.group === g.id)
          const isStack = g.id === 'fullstack'
          return (
            <div key={g.id} className="mt-20 lg:mt-28">
              <h3 data-group-heading className="mb-10 flex items-center gap-4 text-h3 text-fg lg:mb-14">
                {g.title}
                <span aria-hidden className="h-px flex-1 bg-line" />
              </h3>

              <div className={isStack ? 'flex flex-col gap-10 lg:gap-[12vh]' : 'flex flex-col gap-24 lg:gap-32'}>
                {list.map((p) => {
                  const side = rowIndex++ % 2 === 0 ? 'left' : 'right'
                  return (
                    <article
                      key={p.id}
                      data-project
                      data-side={side}
                      {...(isStack ? { 'data-stack-card': true } : {})}
                      aria-labelledby={`project-${p.id}`}
                      className={isStack ? 'lg:sticky lg:top-[6.5rem]' : ''}
                    >
                      <div
                        data-stack-inner
                        className={`group/card origin-top ${
                          isStack ? 'rounded-[var(--radius-card)] border border-line bg-card p-5 sm:p-8 lg:p-10' : ''
                        }`}
                      >
                        <div className={`grid gap-10 lg:grid-cols-12 lg:gap-12 ${isStack ? "lg:items-start" : "items-center"}`}>
                          <div className={`lg:col-span-7 ${side === 'right' ? 'lg:order-2' : ''}`}>
                            <Media p={p} priority={false} />
                          </div>
                          <div className={`lg:col-span-5 ${side === 'right' ? 'lg:order-1' : ''}`}>
                            <Body p={p} />
                          </div>
                        </div>
                      </div>
                    </article>
                  )
                })}
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
