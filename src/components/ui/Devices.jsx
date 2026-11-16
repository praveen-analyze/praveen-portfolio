import { useRef } from 'react'
import { matches, MQ } from '../../motion/gsap'
import laptopFrame from '../../assets/devices-laptop.webp'
import phoneFrame from '../../assets/devices-phone.webp'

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

/**
 * Photoreal device frames: generated with Higgsfield (gpt_image_2_6) as straight-on renders with a
 * chroma-green screen, cut out by scripts/out/frames.mjs. The REAL screenshot sits underneath in the
 * measured screen rectangle, so screen content is never generated.
 */
function RealFrame({ frameSrc, ratio, screen, image, eager, className, round = '' }) {
  const { frame, shot, box, handlers } = useDevice()
  return (
    <div ref={frame} {...handlers} data-cursor="view" className={`${tiltStyle} ${className}`}>
      <div className="relative [filter:drop-shadow(0_30px_40px_rgba(0,0,0,0.28))]" style={{ aspectRatio: ratio }}>
        <div
          ref={box}
          className={`absolute overflow-hidden bg-white ${round}`}
          style={{ left: `${screen.left - 0.3}%`, top: `${screen.top - 0.3}%`, width: `${screen.width + 0.6}%`, height: `${screen.height + 0.6}%` }}
        >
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
        <img src={frameSrc} alt="" aria-hidden className="pointer-events-none absolute inset-0 size-full select-none" draggable={false} />
      </div>
    </div>
  )
}

/** Laptop mockup (photoreal frame); tall screenshot scrolls on hover. */
export function LaptopFrame({ image, className = '', eager = false }) {
  return <RealFrame frameSrc={laptopFrame} ratio="1107 / 706" screen={{ left: 9.124, top: 4.108, width: 81.481, height: 77.195 }} image={image} eager={eager} className={className} />
}

/** Phone mockup (photoreal frame); tall screenshot scrolls on hover. */
export function PhoneFrame({ image, className = '' }) {
  return <RealFrame frameSrc={phoneFrame} ratio="569 / 1188" screen={{ left: 4.042, top: 1.684, width: 92.091, height: 94.865 }} image={image} className={className} round="rounded-[11%/5.3%]" />
}
