import { useRef } from 'react'
import { matches, MQ } from '../../motion/gsap'

/**
 * Shared behaviour for device mockups:
 *  - tilt toward the pointer (desktop, fine pointer, motion allowed)
 *  - on hover / keyboard focus the tall screenshot scrolls inside the frame
 *    (translateY only), and returns to the top on leave.
 */
function useDevice() {
  const frame = useRef(null)
  const shot = useRef(null)
  const box = useRef(null)

  const scroll = (on) => {
    const img = shot.current
    const b = box.current
    if (!img || !b || matches(MQ.reduced)) return
    const dist = Math.max(0, img.offsetHeight - b.offsetHeight)
    const secs = on ? Math.min(9, Math.max(2.5, dist / 450)) : 0.9
    img.style.transition = `transform ${secs}s ${on ? 'cubic-bezier(0.45,0,0.55,1)' : 'cubic-bezier(0.16,1,0.3,1)'}`
    img.style.transform = on ? `translateY(${-dist}px)` : 'translateY(0)'
  }
  const tilt = (e) => {
    if (!matches(MQ.desktop) || !frame.current) return
    const r = frame.current.getBoundingClientRect()
    const x = (e.clientX - r.left) / r.width - 0.5
    const y = (e.clientY - r.top) / r.height - 0.5
    frame.current.style.setProperty('--ry', `${(x * 10).toFixed(2)}deg`)
    frame.current.style.setProperty('--rx', `${(-y * 8).toFixed(2)}deg`)
  }
  const reset = () => {
    frame.current?.style.setProperty('--ry', '0deg')
    frame.current?.style.setProperty('--rx', '0deg')
  }
  const handlers = {
    onPointerEnter: () => scroll(true),
    onPointerMove: tilt,
    onPointerLeave: () => {
      scroll(false)
      reset()
    },
    onFocus: () => scroll(true),
    onBlur: () => scroll(false),
  }
  return { frame, shot, box, handlers }
}

const tiltStyle =
  'transition-transform duration-700 ease-[var(--ease-out-expo)] [transform:perspective(1600px)_rotateX(var(--rx,0deg))_rotateY(var(--ry,0deg))] [transform-style:preserve-3d]'

/** Browser window mockup with a tall real screenshot that scrolls on hover. */
export function BrowserFrame({ image, url, className = '', tone = 'paper', eager = false }) {
  const { frame, shot, box, handlers } = useDevice()
  const bar = tone === 'paper' ? 'bg-paper text-graphite' : 'bg-ink-2 text-ash'
  return (
    <div ref={frame} {...handlers} data-cursor="view" className={`${tiltStyle} ${className}`}>
      <div className="overflow-hidden rounded-[10px] bg-paper ring-1 ring-black/10 shadow-[0_40px_80px_-30px_rgba(0,0,0,0.55)]">
        <div className={`flex items-center gap-1.5 border-b border-black/10 px-3 py-2 ${bar}`}>
          <span className="size-2.5 rounded-full bg-[#ff5f57]/80" />
          <span className="size-2.5 rounded-full bg-[#febc2e]/80" />
          <span className="size-2.5 rounded-full bg-[#28c840]/80" />
          {url && <span className="meta ml-3 min-w-0 truncate rounded-full bg-black/5 px-3 py-0.5 text-[0.625rem] normal-case">{url}</span>}
        </div>
        <div ref={box} className="relative aspect-[16/10] overflow-hidden bg-white">
          <img
            ref={shot}
            src={image.src}
            width={image.width}
            height={image.height}
            alt={image.alt}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            className="absolute inset-x-0 top-0 block w-full will-change-transform"
          />
        </div>
      </div>
    </div>
  )
}

/** Laptop mockup: screen in a dark bezel (camera dot) on a keyboard base; tall screenshot scrolls on hover. */
export function LaptopFrame({ image, className = '', eager = false }) {
  const { frame, shot, box, handlers } = useDevice()
  return (
    <div ref={frame} {...handlers} data-cursor="view" className={`${tiltStyle} ${className}`}>
      <div className="mx-[6%] rounded-t-[14px] bg-ink p-[1.6%] pb-[2.2%] shadow-[0_30px_60px_-30px_rgba(0,0,0,0.6)] ring-1 ring-white/10">
        <div className="mb-[1%] flex justify-center" aria-hidden>
          <span className="size-1.5 rounded-full bg-white/25" />
        </div>
        <div ref={box} className="relative aspect-[16/10] overflow-hidden rounded-[3px] bg-white">
          <img
            ref={shot}
            src={image.src}
            width={image.width}
            height={image.height}
            alt={image.alt}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            className="absolute inset-x-0 top-0 block w-full will-change-transform"
          />
        </div>
      </div>
      {/* keyboard deck */}
      <div aria-hidden className="relative h-[clamp(0.6rem,1.4vw,1rem)] rounded-b-[18px] bg-gradient-to-b from-[#d9d6cf] to-[#a9a59c] shadow-[0_24px_40px_-18px_rgba(0,0,0,0.55)]">
        <span className="absolute top-0 left-1/2 h-[40%] w-[16%] -translate-x-1/2 rounded-b-[8px] bg-[#8f8b83]" />
      </div>
    </div>
  )
}

/** Phone mockup with a tall real screenshot that scrolls on hover. */
export function PhoneFrame({ image, className = '' }) {
  const { frame, shot, box, handlers } = useDevice()
  return (
    <div ref={frame} {...handlers} data-cursor="view" className={`${tiltStyle} ${className}`}>
      <div className="rounded-[2.2rem] bg-ink p-[0.55rem] shadow-[0_40px_70px_-25px_rgba(0,0,0,0.6)] ring-1 ring-white/10">
        <div ref={box} className="relative aspect-[9/19.5] overflow-hidden rounded-[1.7rem] bg-white">
          <img
            ref={shot}
            src={image.src}
            width={image.width}
            height={image.height}
            alt={image.alt}
            loading="lazy"
            decoding="async"
            className="absolute inset-x-0 top-0 block w-full will-change-transform"
          />
          <span aria-hidden className="absolute top-2 left-1/2 h-[1.1rem] w-[32%] -translate-x-1/2 rounded-full bg-ink" />
        </div>
      </div>
    </div>
  )
}
