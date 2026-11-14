import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, m } from 'framer-motion'
import { Menu, X, ArrowUpRight } from 'lucide-react'
import { nav, navCta, person } from '../data/site'
import { useScrollSpy } from '../hooks/useScrollSpy'
import { handleAnchorClick, scrollToId } from '../hooks/useSmoothScroll'
import { gsap, useGSAP } from '../motion/gsap'

const ids = nav.map((n) => n.id)

export default function Navbar() {
  const active = useScrollSpy(ids)
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const barRef = useRef(null)
  const headerRef = useRef(null)
  const menuBtnRef = useRef(null)
  const firstLinkRef = useRef(null)

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Thin accent scroll-progress bar (scaleX only).
  useGSAP(() => {
    gsap.fromTo(
      barRef.current,
      { scaleX: 0 },
      { scaleX: 1, ease: 'none', scrollTrigger: { trigger: document.documentElement, start: 0, end: 'max', scrub: 0.2 } },
    )
  })

  // Mobile menu: Escape closes, focus moves in and returns to the toggle.
  useEffect(() => {
    if (!open) return undefined
    const toggle = menuBtnRef.current
    const onKey = (e) => {
      if (e.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.documentElement.style.overflow = 'hidden'
    requestAnimationFrame(() => firstLinkRef.current?.focus())
    return () => {
      document.removeEventListener('keydown', onKey)
      document.documentElement.style.overflow = ''
      toggle?.focus()
    }
  }, [open])

  const go = (e, id) => {
    e.preventDefault()
    setOpen(false)
    // wait for the sheet to start closing so scroll is unlocked
    requestAnimationFrame(() => scrollToId(id))
  }

  return (
    <>
    <header
      ref={headerRef}
      data-nav
      className={`fixed inset-x-0 top-0 z-50 transition-[background-color,border-color,backdrop-filter] duration-500 ${
        open ? 'border-b border-line bg-ink' : scrolled ? 'border-b border-line bg-ink/75 backdrop-blur-md' : 'border-b border-transparent'
      }`}
    >
      <div className="container-page flex h-[4.5rem] items-center justify-between gap-6">
        <a
          href="#home"
          onClick={handleAnchorClick}
          className="inline-flex min-h-11 items-center font-display text-[1.0625rem] font-bold tracking-[0.08em] text-fg"
          aria-label={`${person.name}, back to top`}
        >
          {person.logo}
          <span className="text-accent">.</span>
        </a>

        <nav aria-label="Primary" className="hidden lg:block">
          <ul className="flex items-center gap-1">
            {nav.map((item) => {
              const isActive = active === item.id
              return (
                <li key={item.id}>
                  <a
                    href={`#${item.id}`}
                    onClick={handleAnchorClick}
                    aria-current={isActive ? 'true' : undefined}
                    className={`relative inline-flex min-h-11 items-center px-3.5 text-[0.9375rem] transition-colors duration-200 ${
                      isActive ? 'text-fg' : 'text-muted hover:text-fg'
                    }`}
                  >
                    {item.label}
                    {isActive && (
                      <m.span
                        layoutId="nav-active"
                        className="absolute inset-x-3.5 bottom-2 h-px bg-accent"
                        transition={{ type: 'spring', stiffness: 380, damping: 34 }}
                      />
                    )}
                  </a>
                </li>
              )
            })}
          </ul>
        </nav>

        <div className="flex items-center gap-2">
          <m.a
            href="#contact"
            onClick={handleAnchorClick}
            whileHover={{ y: -1 }}
            whileTap={{ scale: 0.96 }}
            className="hidden min-h-11 items-center gap-1.5 rounded-full bg-accent px-5 text-[0.9375rem] font-medium text-accent-ink sm:inline-flex"
          >
            {navCta}
            <ArrowUpRight size={16} aria-hidden />
          </m.a>
          <button
            ref={menuBtnRef}
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? 'Close menu' : 'Open menu'}
            className="inline-flex size-11 items-center justify-center rounded-full border border-line text-fg lg:hidden"
          >
            {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
          </button>
        </div>
      </div>

      <div className="pointer-events-none absolute inset-x-0 bottom-[-1px] h-[2px]">
        <div ref={barRef} className="h-full origin-left scale-x-0 bg-accent" />
      </div>
    </header>

      <AnimatePresence>
        {open && (
          <m.nav
            id="mobile-menu"
            aria-label="Mobile"
            initial={{ opacity: 0, y: -12 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -12 }}
            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-0 top-[4.5rem] bottom-0 z-40 overflow-y-auto border-t border-line bg-ink lg:hidden"
          >
            <ul className="container-page flex flex-col py-6">
              {nav.map((item, i) => (
                <m.li
                  key={item.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.04 * i + 0.05, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                  className="border-b border-line"
                >
                  <a
                    ref={i === 0 ? firstLinkRef : undefined}
                    href={`#${item.id}`}
                    onClick={(e) => go(e, item.id)}
                    aria-current={active === item.id ? 'true' : undefined}
                    className={`flex min-h-16 items-center justify-between font-display text-[2rem] font-medium tracking-[-0.03em] ${
                      active === item.id ? 'text-accent' : 'text-fg'
                    }`}
                  >
                    {item.label}
                    <ArrowUpRight size={22} className="text-muted" aria-hidden />
                  </a>
                </m.li>
              ))}
            </ul>
            <div className="container-page pb-10">
              <a
                href="#contact"
                onClick={(e) => go(e, 'contact')}
                className="inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-accent px-6 font-medium text-accent-ink"
              >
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
