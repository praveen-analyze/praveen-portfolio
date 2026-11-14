import { useRef } from 'react'
import { Briefcase, Layers, MonitorSmartphone } from 'lucide-react'
import { about } from '../data/site'
import { sectionIntro, fadeUp, gsap, useGSAP, MQ } from '../motion/gsap'

const highlightIcons = [Briefcase, Layers, MonitorSmartphone]

export default function About() {
  const root = useRef(null)

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      sectionIntro({ heading: q('h2')[0], body: q('[data-reveal]'), trigger: q('h2')[0] })
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        fadeUp(q('[data-highlight]'), { trigger: q('[data-highlights]')[0], stagger: 0.1 })
      })
    },
    { scope: root },
  )

  return (
    <section id="about" ref={root} aria-labelledby="about-heading" className="section-pad">
      <div className="container-page grid gap-12 lg:grid-cols-12 lg:gap-10">
        <h2 id="about-heading" className="text-h2 text-fg lg:col-span-5">
          {about.heading}
        </h2>
        <div className="space-y-6 lg:col-span-6 lg:col-start-7 lg:pt-3">
          {about.paragraphs.map((p, i) => (
            <p key={i} data-reveal className={`measure ${i === 0 ? 'text-lead text-fg' : 'text-muted'}`}>
              {p}
            </p>
          ))}
        </div>
      </div>

      <div className="container-page mt-20 lg:mt-28">
        <ul data-highlights className="grid border-t border-line sm:grid-cols-3">
          {about.highlights.map((h, i) => {
            const Icon = highlightIcons[i]
            return (
              <li
                key={h}
                data-highlight
                className="group flex items-start gap-4 border-b border-line py-8 sm:border-b-0 sm:py-10 sm:pr-8 sm:[&:not(:first-child)]:border-l sm:[&:not(:first-child)]:pl-8"
              >
                <Icon size={22} strokeWidth={1.6} aria-hidden className="mt-1 shrink-0 text-accent" />
                <span className="font-display text-h3 font-medium tracking-[-0.025em] text-fg">{h}</span>
              </li>
            )
          })}
        </ul>
      </div>
    </section>
  )
}
