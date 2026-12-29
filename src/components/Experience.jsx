import { useRef } from 'react'
import { Briefcase, Code2, GraduationCap, BookOpen } from 'lucide-react'
import { experience, experienceHeading } from '../data/experience'
import SectionHead from './SectionHead'
import Expander from './ui/Expander'
import { gsap, useGSAP, MQ } from '../motion/gsap'

// Presentation only: a monogram drawn from the organisation's own name, and an icon per entry kind.
const monogram = (org) =>
  org
    .replace(/Pvt\. Ltd\.|\./g, '')
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 3)
const kindIcon = { Employment: Briefcase, Internship: Code2, Training: BookOpen, Education: GraduationCap }
const blockTone = (i, current) => (current ? 'bg-ink text-paper' : i % 2 ? 'bg-paper-2 text-ink' : 'bg-paper text-ink ring-1 ring-rule')

export default function Experience() {
  const root = useRef(null)
  const track = useRef(null)
  const bar = useRef(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()

      // Pinned horizontal timeline on desktop and mobile (when motion is allowed); progress line scrubs with it.
      mm.add(MQ.motion, () => {
        const distance = () => Math.max(0, track.current.scrollWidth - track.current.parentElement.clientWidth)
        const tl = gsap.timeline({
          defaults: { ease: 'none' },
          scrollTrigger: { trigger: q('[data-pin]')[0], start: 'top top', end: () => `+=${distance()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true },
        })
        tl.to(track.current, { x: () => -distance() }, 0).fromTo(bar.current, { scaleX: 0 }, { scaleX: 1 }, 0)
        // monograms drift against the travel for depth
        q('[data-mono]').forEach((m) => tl.fromTo(m, { xPercent: 12 }, { xPercent: -12 }, 0))
        gsap.to(q('[data-pulse]'), { scale: 2.6, autoAlpha: 0, duration: 1.8, ease: 'power2.out', repeat: -1, repeatDelay: 0.5 })
      })
    },
    { scope: root },
  )

  return (
    <section id="experience" ref={root} aria-labelledby="experience-heading" className="bg-paper">
      <div data-pin className="flex min-h-[100svh] flex-col justify-center overflow-hidden py-[clamp(4.25rem,8vw,7rem)]">
        <div className="page">
          <SectionHead index="03" label="Experience" id="experience-heading">
            {experienceHeading}
          </SectionHead>
        </div>

        <ol ref={track} className="page mt-8 flex flex-col gap-4 motion-safe:w-max motion-safe:max-w-none motion-safe:flex-row motion-safe:pr-[16vw] lg:mt-14 lg:gap-5 lg:motion-safe:pr-[20vw]">
          {experience.map((item, i) => {
            const Icon = kindIcon[item.kind]
            const chips = [...(item.points ?? []), ...(item.tags ?? [])]
            return (
              <li
                key={item.id}
                data-block
                className={`relative flex flex-col justify-between overflow-hidden rounded-[var(--radius-sm)] p-6 motion-safe:w-[84vw] motion-safe:max-w-[36rem] motion-safe:shrink-0 motion-safe:min-h-[20rem] sm:p-8 sm:motion-safe:min-h-[24rem] lg:motion-safe:min-h-[30rem] lg:motion-safe:w-[min(36rem,44vw)] ${blockTone(i, item.current)}`}
              >
                <span
                  data-mono
                  aria-hidden
                  className={`pointer-events-none absolute -top-6 -right-3 font-display text-[clamp(9rem,19vw,18rem)] leading-none font-extrabold tracking-[-0.06em] [font-stretch:75%] ${item.current ? 'text-paper/10' : 'text-ink/[0.07]'}`}
                >
                  {monogram(item.org)}
                </span>

                <div className="relative flex flex-wrap items-center gap-2">
                  <span className={`flex size-10 items-center justify-center rounded-full ${item.current ? 'bg-accent text-paper' : 'bg-ink text-paper'}`}>
                    <Icon size={18} aria-hidden />
                  </span>
                  <span className={`meta ${item.current ? 'text-ash' : 'text-graphite'}`}>{item.kind}</span>
                  {item.current && (
                    <span className="meta relative ml-auto inline-flex items-center gap-2 rounded-full bg-accent px-3 py-1.5 text-paper">
                      <span className="relative flex size-2">
                        <span data-pulse className="absolute inset-0 rounded-full bg-paper" />
                        <span className="relative size-2 rounded-full bg-paper" />
                      </span>
                      {item.currentLabel}
                    </span>
                  )}
                </div>

                <div className="relative mt-16 lg:mt-0">
                  <h3 className="text-[clamp(2rem,3.6vw,3.75rem)] font-extrabold tracking-[-0.045em] [font-stretch:76%]">{item.org}</h3>
                  <p className={`mt-2 font-medium ${item.current ? 'text-paper' : 'text-ink'}`}>
                    {item.role}
                    {item.location && <span className={item.current ? 'text-ash' : 'text-graphite'}> · {item.location}</span>}
                  </p>
                  {item.focus && <p className="meta mt-3 text-accent">{item.focus}</p>}

                  {(chips.length > 0 || item.summary) && (
                    <Expander label="Details" openLabel="Hide details" tone={item.current ? 'paper' : 'ink'} className="mt-5">
                      {item.summary && <p className={`mb-3 text-[0.9375rem] tabular ${item.current ? 'text-ash' : 'text-graphite'}`}>{item.summary}</p>}
                      {chips.length > 0 && (
                        <ul className="flex flex-wrap gap-1.5" aria-label={item.points ? 'Responsibilities' : 'Technologies covered'}>
                          {chips.map((c) => (
                            <li key={c} className={`rounded-full border px-3 py-1 text-[0.8125rem] ${item.current ? 'border-paper/25 text-paper' : 'border-rule-strong text-ink'}`}>
                              {c}
                            </li>
                          ))}
                        </ul>
                      )}
                    </Expander>
                  )}
                </div>
              </li>
            )
          })}
        </ol>

        <div className="page mt-8 hidden motion-safe:block lg:mt-10" aria-hidden>
          <div className="h-px w-full bg-rule">
            <div ref={bar} className="h-[2px] w-full origin-left -translate-y-px scale-x-0 bg-accent" />
          </div>
        </div>
      </div>
    </section>
  )
}
