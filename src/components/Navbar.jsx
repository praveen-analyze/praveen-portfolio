import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, m } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { nav, navCta, person } from '../data/site'
import { useScrollSpy } from '../hooks/useScrollSpy'
import { handleAnchorClick, scrollToId } from '../hooks/useSmoothScroll'
import { gsap, ScrollTrigger, useGSAP } from '../motion/gsap'

const ids = nav.map((n) => n.id)
const pad = (n) => String(n).padStart(2, '0')

export default function Navbar() {
  const active = useScrollSpy(ids)
  const [open, setOpen] = useState(false)
  const header = useRef(null)
  const bar = useRef(null)
  const toggleRef = useRef(null)
  const firstLink = useRef(null)

  // Progress line + hide on scroll down / show on scroll up (transform only).
  useGSAP(() => {
    gsap.fromTo(bar.current, { scaleX: 0 }, { scaleX: 1, ease: 'none', scrollTrigger: { start: 0, end: 'max', scrub: 0.2 } })
    const hide = gsap.to(header.current, { yPercent: -100, duration: 0.45, ease: 'power3.inOut', paused: true })
    ScrollTrigger.create({
      start: 140,
      end: 'max',
      onUpdate: (self) => {
        if (document.documentElement.dataset.menu === 'open') return
        if (self.direction === 1 && self.isActive && self.scroll() > 140) hide.play()
        else hide.reverse()
      },
      onLeaveBack: () => hide.reverse(),
    })
    const show = () => hide.reverse()
    header.current.addEventListener('focusin', show)
    return () => header.current?.removeEventListener('focusin', show)
  })

  useEffect(() => {
    if (!open) return undefined
    const toggle = toggleRef.current
    const onKey = (e) => e.key === 'Escape' && setOpen(false)
    document.addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden'
    document.documentElement.dataset.menu = 'open'
    requestAnimationFrame(() => firstLink.current?.focus())
    return () => {
      document.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
      delete document.documentElement.dataset.menu
      toggle?.focus()
    }
  }, [open])

  const go = (e, id) => {
    e.preventDefault()
    setOpen(false)
    requestAnimationFrame(() => scrollToId(id))
  }

  return (
    <>
      <header ref={header} data-nav className="fixed inset-x-0 top-0 z-50 border-b border-rule bg-paper/90 backdrop-blur-[6px]">
        <div className="page flex h-16 items-center justify-between gap-6">
          <a
            href="#home"
            onClick={handleAnchorClick}
            className="inline-flex min-h-11 items-center font-display text-[1.375rem] font-extrabold tracking-[-0.03em] [font-stretch:80%]"
            aria-label={`${person.name}, back to top`}
          >
            {person.logo}
            <span className="text-accent">.</span>
          </a>

          <nav aria-label="Primary" className="hidden lg:block">
            <ul className="flex items-center">
              {nav.map((item, i) => {
                const isActive = active === item.id
                return (
                  <li key={item.id}>
                    <a
                      href={`#${item.id}`}
                      onClick={handleAnchorClick}
                      aria-current={isActive ? 'true' : undefined}
                      className={`meta inline-flex min-h-11 items-center gap-1.5 px-3 transition-colors duration-300 ${isActive ? 'text-accent' : 'text-ink hover:text-accent'}`}
                    >
                      <span aria-hidden className={`text-[0.625rem] ${isActive ? 'text-accent' : 'text-graphite'}`}>{pad(i + 1)}</span>
                      {item.label}
                    </a>
                  </li>
                )
              })}
            </ul>
          </nav>

          <div className="flex items-center gap-2">
            <a
              href="#contact"
              onClick={handleAnchorClick}
              className="hidden min-h-11 items-center gap-1.5 rounded-full bg-ink px-5 text-[0.875rem] font-medium text-paper transition-colors duration-300 hover:bg-accent sm:inline-flex"
            >
              {navCta}
              <ArrowUpRight size={16} aria-hidden />
            </a>
            <button
              ref={toggleRef}
              type="button"
              onClick={() => setOpen((v) => !v)}
              aria-expanded={open}
              aria-controls="mobile-menu"
              className="meta inline-flex min-h-11 min-w-11 items-center justify-center rounded-full border border-rule-strong px-4 lg:hidden"
            >
              {open ? 'Close' : 'Menu'}
            </button>
          </div>
        </div>
        <div className="absolute inset-x-0 -bottom-px h-[2px]">
          <div ref={bar} className="h-full origin-left scale-x-0 bg-accent" />
        </div>
      </header>

      <AnimatePresence>
        {open && (
          <m.nav
            id="mobile-menu"
            aria-label="Mobile"
            initial={{ clipPath: 'inset(0 0 100% 0)' }}
            animate={{ clipPath: 'inset(0 0 0% 0)' }}
            exit={{ clipPath: 'inset(0 0 100% 0)' }}
            transition={{ duration: 0.6, ease: [0.87, 0, 0.13, 1] }}
            className="fixed inset-x-0 top-16 bottom-0 z-40 flex flex-col justify-between overflow-y-auto bg-ink text-paper lg:hidden"
          >
            <ul className="page pt-6">
              {nav.map((item, i) => (
                <li key={item.id} className="border-b border-rule-inv">
                  <a
                    ref={i === 0 ? firstLink : undefined}
                    href={`#${item.id}`}
                    onClick={(e) => go(e, item.id)}
                    aria-current={active === item.id ? 'true' : undefined}
                    className={`flex min-h-16 items-baseline gap-4 py-2 font-display text-[clamp(2.25rem,11vw,4rem)] leading-none font-bold tracking-[-0.04em] [font-stretch:78%] ${active === item.id ? 'text-accent-soft' : ''}`}
                  >
                    <span aria-hidden className="meta text-ash">{pad(i + 1)}</span>
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
            <div className="page pt-8 pb-10">
              <a href="#contact" onClick={(e) => go(e, 'contact')} className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-accent font-medium text-paper">
                {navCta}
                <ArrowUpRight size={18} aria-hidden />
              </a>
            </div>
          </m.nav>
        )}
      </AnimatePresence>
    </>
  )
}
