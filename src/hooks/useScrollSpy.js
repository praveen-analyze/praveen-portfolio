import { useEffect, useState } from 'react'

/**
 * Returns the id of the section crossing the upper-middle of the viewport.
 * Re-scans when sections mount later (below-the-fold sections are lazy-loaded).
 */
export function useScrollSpy(ids) {
  const [active, setActive] = useState(ids[0])

  useEffect(() => {
    const seen = new Set()
    const io = new IntersectionObserver(
      (entries) => entries.forEach((e) => e.isIntersecting && setActive(e.target.id)),
      { rootMargin: '-40% 0px -55% 0px', threshold: 0 },
    )
    const scan = () => {
      ids.forEach((id) => {
        const el = document.getElementById(id)
        if (el && !seen.has(el)) {
          seen.add(el)
          io.observe(el)
        }
      })
      if (seen.size === ids.length) mo.disconnect()
    }
    const mo = new MutationObserver(scan)
    mo.observe(document.body, { childList: true, subtree: true })
    scan()
    return () => {
      io.disconnect()
      mo.disconnect()
    }
  }, [ids])

  return active
}
