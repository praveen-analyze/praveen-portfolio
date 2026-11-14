import { useRef } from 'react'
import { about } from '../data/site'
import SectionHead from './SectionHead'
import Expander from './ui/Expander'
import { gsap, useGSAP, MQ } from '../motion/gsap'

/* Animated line icons, one per highlight (decorative; the highlight text carries the meaning). */
function GlobeIcon() {
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
      <circle cx="60" cy="60" r="44" />
      <g className="origin-center animate-[spin_14s_linear_infinite]">
        <ellipse cx="60" cy="60" rx="18" ry="44" />
        <ellipse cx="60" cy="60" rx="34" ry="44" opacity="0.5" />
      </g>
      <path d="M16 60h88M22 38h76M22 82h76" />
    </svg>
  )
}
function LayersIcon() {
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinejoin="round" aria-hidden>
      <path className="layer-a" d="M60 22 102 44 60 66 18 44z" />
      <path className="layer-b" d="M18 60l42 22 42-22" />
      <path className="layer-c" d="M18 76l42 22 42-22" />
    </svg>
  )
}
function DevicesIcon() {
  return (
    <svg viewBox="0 0 120 120" className="h-full w-full" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden>
      <rect className="device-morph" x="14" y="26" width="92" height="62" rx="6" />
      <path d="M44 100h32M60 88v12" />
    </svg>
  )
}

const tiles = [
  { Icon: GlobeIcon, cls: 'bg-ink text-paper lg:row-span-2 lg:min-h-[30rem]', icon: 'text-accent-soft' },
  { Icon: LayersIcon, cls: 'bg-accent text-paper', icon: 'text-paper' },
  { Icon: DevicesIcon, cls: 'bg-paper-2 text-ink', icon: 'text-accent' },
]

export default function About() {
  const root = useRef(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      // tiles assemble: each comes from a different side (not one shared fade-up)
      mm.add(MQ.motion, () => {
        const from = [{ xPercent: -12, rotate: -4 }, { yPercent: 18, rotate: 3 }, { xPercent: 14, rotate: 4 }]
        q('[data-tile]').forEach((t, i) => {
          gsap.fromTo(t, { ...from[i], autoAlpha: 0 }, { xPercent: 0, yPercent: 0, rotate: 0, autoAlpha: 1, duration: 1.3, ease: 'expo.out', delay: i * 0.08, scrollTrigger: { trigger: q('[data-tiles]')[0], start: 'top 80%' } })
        })
      })
    },
    { scope: root },
  )

  const [lead, ...rest] = about.paragraphs

  return (
    <section id="about" ref={root} aria-labelledby="about-heading" className="relative bg-paper py-[clamp(5rem,10vw,9rem)]">
      <div className="page">
        <SectionHead index="02" label="About" id="about-heading">
          {about.heading}
        </SectionHead>

        <div className="mt-12 grid gap-10 lg:mt-16 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4 lg:pt-4">
            <p className="font-display text-[clamp(1.5rem,2.3vw,2.25rem)] leading-[1.02] font-semibold tracking-[-0.03em] [font-stretch:85%]">{lead}</p>
            <Expander label="Read more" openLabel="Read less" className="mt-6">
              <div className="space-y-4 text-graphite">
                {rest.map((p) => (
                  <p key={p} className="measure">{p}</p>
                ))}
              </div>
            </Expander>
          </div>

          <ul data-tiles className="grid gap-3 sm:grid-cols-2 lg:col-span-8 lg:grid-rows-2">
            {about.highlights.map((h, i) => {
              const { Icon, cls, icon } = tiles[i]
              return (
                <li
                  key={h}
                  data-tile
                  className={`group relative flex min-h-[15rem] flex-col justify-between overflow-hidden rounded-[var(--radius-sm)] p-6 sm:p-8 ${cls} ${i === 0 ? 'sm:col-span-2 lg:col-span-1' : ''}`}
                >
                  <span className="meta tabular opacity-70">02.{i + 1}</span>
                  <span className={`absolute top-6 right-6 block transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-110 group-hover:-rotate-6 ${icon} ${i === 0 ? 'size-[42%] max-w-[14rem]' : 'size-24 sm:size-28'}`}>
                    <Icon />
                  </span>
                  <span className={`relative font-display leading-[0.92] font-extrabold tracking-[-0.045em] [font-stretch:78%] ${i === 0 ? 'text-[clamp(2.25rem,4.4vw,4.5rem)]' : 'text-[clamp(1.75rem,2.6vw,2.75rem)]'}`}>
                    {h}
                  </span>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </section>
  )
}
