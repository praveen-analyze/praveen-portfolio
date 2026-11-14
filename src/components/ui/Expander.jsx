import { useId, useState } from 'react'
import { Plus } from 'lucide-react'

/**
 * Click-to-expand panel. Collapsed content is clipped to zero height but stays in
 * the DOM and in the accessibility tree (no `hidden`, no display:none, no aria-hidden),
 * so screen readers and search engines still read it.
 */
export default function Expander({ label, openLabel, children, tone = 'ink', className = '', defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen)
  const id = useId()
  const btn =
    tone === 'ink'
      ? 'border-rule-strong text-ink hover:bg-ink hover:text-paper'
      : 'border-paper/40 text-paper hover:bg-paper hover:text-ink'
  return (
    <div className={className}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className={`meta group inline-flex min-h-11 items-center gap-2 rounded-full border px-4 transition-colors duration-300 ${btn}`}
      >
        <Plus size={14} aria-hidden className={`transition-transform duration-500 ease-[var(--ease-out-expo)] ${open ? 'rotate-45' : ''}`} />
        {open ? (openLabel ?? 'Close') : label}
      </button>
      <div
        id={id}
        data-collapsible
        className={`grid transition-[grid-template-rows,opacity] duration-700 ease-[var(--ease-out-expo)] ${open ? 'grid-rows-[1fr] opacity-100' : 'grid-rows-[0fr] opacity-0'}`}
      >
        <div className="overflow-hidden">
          <div className="pt-5">{children}</div>
        </div>
      </div>
    </div>
  )
}
