import { useRef } from 'react'
import { about } from '../data/site'
import SectionHead from './SectionHead'
import { gsap, SplitText, useGSAP, MQ, rise } from '../motion/gsap'

export default function About() {
  const root = useRef(null)
  const copy = useRef(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()

      // Desktop: section pins while the words fill from dim to full ink.
      mm.add(MQ.desktop, () => {
        const split = SplitText.create(q('[data-fill]'), { type: 'words', aria: 'auto' })
        gsap.fromTo(
          split.words,
          { opacity: 0.16 },
          {
            opacity: 1,
            stagger: 0.1,
            ease: 'none',
            scrollTrigger: { trigger: copy.current, start: 'top 22%', end: '+=140%', scrub: 0.4, pin: root.current, pinSpacing: true },
          },
        )
        return () => split.revert()
      })

      // Touch / small screens: same idea without pinning, filled as each paragraph passes.
      mm.add(MQ.light, () => {
        q('[data-fill]').forEach((p) => {
          const split = SplitText.create(p, { type: 'words', aria: 'auto' })
          gsap.fromTo(split.words, { opacity: 0.2 }, { opacity: 1, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: p, start: 'top 85%', end: 'bottom 55%', scrub: true } })
        })
        rise(q('[data-hl]'), { trigger: q('[data-hls]')[0] })
      })
    },
    { scope: root },
  )

  return (
    <section id="about" ref={root} aria-labelledby="about-heading" className="relative bg-paper py-[clamp(6rem,12vw,11rem)]">
      <div className="page">
        <SectionHead index="02" label="About" id="about-heading">
          {about.heading}
        </SectionHead>

        <div ref={copy} className="mt-14 grid gap-8 lg:mt-20 lg:grid-cols-12 lg:gap-8">
          <div className="space-y-6 lg:col-span-8 lg:col-start-4">
            {about.paragraphs.map((p, i) => (
              <p
                key={i}
                data-fill
                className={i === 0 ? 'font-display text-[clamp(1.75rem,3.2vw,3.25rem)] leading-[1.02] font-semibold tracking-[-0.03em] [font-stretch:85%]' : 'measure text-lead text-ink'}
              >
                {p}
              </p>
            ))}
          </div>
        </div>

        <ol data-hls className="mt-16 grid border-t border-ink lg:mt-24 lg:grid-cols-3">
          {about.highlights.map((h, i) => (
            <li key={h} data-hl className="flex items-baseline gap-4 border-b border-rule py-6 lg:border-b-0 lg:py-8 lg:pr-8 lg:[&+li]:border-l lg:[&+li]:pl-8">
              <span className="meta tabular text-accent">02.{i + 1}</span>
              <span className="font-display text-h3 font-bold tracking-[-0.03em] [font-stretch:85%]">{h}</span>
            </li>
          ))}
        </ol>
      </div>
    </section>
  )
}
