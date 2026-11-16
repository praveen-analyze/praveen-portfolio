import { useEffect, useRef, useState } from 'react'
import { matches, MQ, ScrollTrigger } from '../motion/gsap'
import { projects } from '../data/projects'

import heroLaptop from '../assets/hero-laptop.webp'
import pprsHero from '../assets/projects/pprs-home-hero.webp'

/**
 * Static fallback (phones / tablets): a CSS 3D fan of three REAL phone screenshots.
 * Decorative, so alt="" and aria-hidden.
 */
const fan = projects.filter((p) => ['pprs', 'pizza', 'zerogravity'].includes(p.id)).map((p) => p.image.mobile)
export function StackFallback({ className = '' }) {
  return (
    <div aria-hidden data-fallback="shots" className={`relative [perspective:1200px] ${className}`}>
      {fan.map((img, i) => (
        <div
          key={img.src}
          className="absolute top-1/2 left-1/2 w-[34%] max-w-[13rem] rounded-[1.4rem] bg-ink p-1.5 shadow-[0_30px_50px_-20px_rgba(0,0,0,0.5)]"
          style={{ transform: `translate(-50%, -50%) translateX(${(i - 1) * 46}%) rotateY(${-18 + i * 4}deg) rotateZ(${(i - 1) * 6}deg) translateZ(${i * 30}px)`, zIndex: i }}
        >
          <img src={img.src} width={img.width} height={img.height} alt="" loading="eager" decoding="async" fetchPriority="high" className="block aspect-[9/19.5] w-full rounded-[1.1rem] object-cover object-top" />
        </div>
      ))}
    </div>
  )
}

/*
 * Photoreal laptop: generated with Higgsfield (gpt_image_2_6) with a chroma-green screen and cut out by
 * scripts/out/frames-quad.mjs, which also measured the screen's 4 corners. REAL screenshots are
 * perspective-warped (CSS matrix3d homography) into that quad underneath the transparent frame.
 */
const IMG_W = 1103
const IMG_H = 867
const SW = 1600
const SH = 1000
const QUAD = [[22, 94], [656, 26], [737, 472], [111, 588]] // tl, tr, br, bl (px in the cut-out image)

function quadMatrix(q) {
  // grow the quad ~2px from its centre so no frame-edge fringe shows
  const cx = q.reduce((s, p) => s + p[0], 0) / 4
  const cy = q.reduce((s, p) => s + p[1], 0) / 4
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q.map(([x, y]) => {
    const dx = x - cx, dy = y - cy, l = Math.hypot(dx, dy)
    return [x + (dx / l) * 2, y + (dy / l) * 2]
  })
  const dx1 = x1 - x2, dx2 = x3 - x2, dx3 = x0 - x1 + x2 - x3
  const dy1 = y1 - y2, dy2 = y3 - y2, dy3 = y0 - y1 + y2 - y3
  const den = dx1 * dy2 - dx2 * dy1
  const g = (dx3 * dy2 - dx2 * dy3) / den
  const h = (dx1 * dy3 - dx3 * dy1) / den
  const a = x1 - x0 + g * x1, b = x3 - x0 + h * x3
  const d = y1 - y0 + g * y1, e = y3 - y0 + h * y3
  return `matrix3d(${[a / SW, d / SW, 0, g / SW, b / SH, e / SH, 0, h / SH, 0, 0, 1, 0, x0, y0, 0, 1].join(',')})`
}
const MATRIX = quadMatrix(QUAD)

const shots = [
  { src: pprsHero, alt: '' },
  ...projects.filter((p) => p.image && p.id !== 'pprs').map((p) => ({ src: p.image.desktop.src, alt: '' })),
]

function PhotoLaptop({ heroRef }) {
  const wrap = useRef(null)
  const stage = useRef(null)
  const tilt = useRef(null)
  const [idx, setIdx] = useState(0)

  // scale the fixed-size stage to the container
  useEffect(() => {
    const fit = () => {
      if (!wrap.current || !stage.current) return
      const s = Math.min(wrap.current.clientWidth / IMG_W, wrap.current.clientHeight / IMG_H)
      stage.current.style.transform = `translateY(-50%) scale(${s})`
    }
    fit()
    const ro = new ResizeObserver(fit)
    ro.observe(wrap.current)
    return () => ro.disconnect()
  }, [])

  // cycle screenshots while the hero is on screen
  useEffect(() => {
    let vis = true
    const io = new IntersectionObserver(([e]) => (vis = e.isIntersecting))
    if (heroRef.current) io.observe(heroRef.current)
    const t = setInterval(() => vis && setIdx((i) => (i + 1) % shots.length), 3200)
    return () => {
      clearInterval(t)
      io.disconnect()
    }
  }, [heroRef])

  // pointer tilt + scroll drift (desktop, motion allowed)
  useEffect(() => {
    if (matches(MQ.reduced) || !heroRef.current) return undefined
    let px = 0, py = 0, p = 0
    const apply = () => {
      if (tilt.current) tilt.current.style.transform = `perspective(1800px) translate3d(${-p * 18}%, ${p * 10}%, 0) rotateY(${px * 6 + p * 12}deg) rotateX(${-py * 4}deg) scale(${1 - p * 0.12})`
    }
    const onMove = (e) => {
      px = (e.clientX / window.innerWidth) * 2 - 1
      py = (e.clientY / window.innerHeight) * 2 - 1
      apply()
    }
    const st = ScrollTrigger.create({ trigger: heroRef.current, start: 'top top', end: 'bottom top', onUpdate: (s) => ((p = s.progress), apply()) })
    window.addEventListener('pointermove', onMove, { passive: true })
    return () => {
      st.kill()
      window.removeEventListener('pointermove', onMove)
    }
  }, [heroRef])

  return (
    <div ref={wrap} aria-hidden data-hero-laptop className="absolute inset-y-[8%] right-0 left-[52%]">
      <div ref={tilt} className="size-full transition-transform duration-700 ease-[var(--ease-out-expo)]">
        <div ref={stage} className="absolute top-1/2 right-0 origin-[100%_50%]" style={{ width: IMG_W, height: IMG_H }}>
          <div className="absolute top-0 left-0 overflow-hidden bg-white" style={{ width: SW, height: SH, transform: MATRIX, transformOrigin: '0 0' }}>
            {shots.map((s, i) => (
              <img
                key={s.src}
                src={s.src}
                alt=""
                decoding="async"
                loading={i === 0 ? 'eager' : 'lazy'}
                fetchPriority={i === 0 ? 'high' : 'low'}
                className="absolute inset-0 size-full object-cover object-top transition-opacity duration-700"
                style={{ opacity: i === idx ? 1 : 0 }}
              />
            ))}
          </div>
          <img src={heroLaptop} alt="" width={IMG_W} height={IMG_H} decoding="async" fetchPriority="high" className="absolute inset-0 size-full select-none [filter:drop-shadow(0_40px_50px_rgba(0,0,0,0.25))]" draggable={false} />
        </div>
      </div>
    </div>
  )
}

/** Desktop: photoreal laptop with real screenshots. Below lg the hero uses StackFallback. */
export default function HeroVisual({ heroRef }) {
  const [desk, setDesk] = useState(false)
  useEffect(() => setDesk(matches(MQ.desktop)), [])
  return <div className="pointer-events-none absolute inset-0">{desk ? <PhotoLaptop heroRef={heroRef} /> : <StackFallback className="h-full w-full" />}</div>
}
