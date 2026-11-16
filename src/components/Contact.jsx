import { useRef, useState } from 'react'
import { AnimatePresence, m } from 'framer-motion'
import { ArrowUpRight, Check, CircleAlert, LoaderCircle, Mail, Send } from 'lucide-react'
import { contact, links } from '../data/site'
import { GithubIcon, LinkedinIcon } from './ui/Icons'
import { Button } from './ui/Button'
import { gsap, useGSAP, MQ, matches, rise } from '../motion/gsap'

// Configure in .env (see .env.example / README). Any endpoint that accepts a JSON POST.
const ENDPOINT = import.meta.env.VITE_FORM_ENDPOINT || ''
const ACCESS_KEY = import.meta.env.VITE_FORM_ACCESS_KEY || ''
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/

const fields = [
  { name: 'name', label: 'Name', type: 'text', autoComplete: 'name' },
  { name: 'email', label: 'Email', type: 'email', autoComplete: 'email' },
  { name: 'subject', label: 'Subject', type: 'text', autoComplete: 'off' },
  { name: 'message', label: 'Message', type: 'textarea' },
]

function validate(v) {
  const e = {}
  if (!v.name.trim()) e.name = 'Please enter your name.'
  if (!v.email.trim()) e.email = 'Please enter your email address.'
  else if (!EMAIL_RE.test(v.email.trim())) e.email = 'That email address looks incomplete. Check it and try again.'
  if (!v.subject.trim()) e.subject = 'Please add a subject.'
  if (!v.message.trim()) e.message = 'Please write a message.'
  else if (v.message.trim().length < 10) e.message = 'Please add a little more detail (at least 10 characters).'
  return e
}
const empty = { name: '', email: '', subject: '', message: '' }

/** Giant heading whose letters thicken and widen near the cursor (variable font axes). */
function ReactiveHeading({ text }) {
  const ref = useRef(null)
  const raf = useRef(0)
  const onMove = (e) => {
    if (!matches(MQ.desktop)) return
    cancelAnimationFrame(raf.current)
    raf.current = requestAnimationFrame(() => {
      ref.current?.querySelectorAll('[data-ch]').forEach((ch) => {
        const r = ch.getBoundingClientRect()
        const d = Math.hypot(e.clientX - (r.left + r.width / 2), e.clientY - (r.top + r.height / 2))
        const t = Math.max(0, 1 - d / 320)
        ch.style.fontWeight = String(Math.round(500 + t * 300))
        ch.style.fontStretch = `${Math.round(75 + t * 25)}%`
      })
    })
  }
  const reset = () => ref.current?.querySelectorAll('[data-ch]').forEach((ch) => {
    ch.style.fontWeight = ''
    ch.style.fontStretch = ''
  })
  return (
    <h2
      id="contact-heading"
      ref={ref}
      aria-label={text}
      onPointerMove={onMove}
      onPointerLeave={reset}
      className="text-[clamp(3rem,9.6vw,11rem)] leading-[0.86] font-medium tracking-[-0.05em] [font-stretch:75%]"
    >
      {text.split(' ').map((word, wi) => (
        <span key={wi} aria-hidden data-word className="inline-block whitespace-nowrap">
          {[...word].map((c, ci) => (
            <span key={ci} data-ch className="inline-block transition-[font-weight,font-stretch] duration-300 ease-out">
              {c}
            </span>
          ))}
          {' '}
        </span>
      ))}
    </h2>
  )
}

export default function Contact() {
  const root = useRef(null)
  const formRef = useRef(null)
  const [values, setValues] = useState(empty)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [status, setStatus] = useState('idle')

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.fromTo(q('[data-word]'), { yPercent: 60, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 1.2, stagger: 0.07, scrollTrigger: { trigger: root.current, start: 'top 70%' } })
        rise(q('[data-field]'), { trigger: formRef.current, start: 'top 85%' })
      })
    },
    { scope: root },
  )

  const onChange = (e) => {
    const next = { ...values, [e.target.name]: e.target.value }
    setValues(next)
    if (touched[e.target.name]) setErrors(validate(next))
    if (status === 'error' || status === 'unconfigured' || status === 'whatsapp') setStatus('idle')
  }
  const onBlur = (e) => {
    setTouched((t) => ({ ...t, [e.target.name]: true }))
    setErrors(validate(values))
  }
  const onSubmit = async (e) => {
    e.preventDefault()
    const errs = validate(values)
    setErrors(errs)
    setTouched({ name: true, email: true, subject: true, message: true })
    if (Object.keys(errs).length) {
      formRef.current?.querySelector(`[name="${Object.keys(errs)[0]}"]`)?.focus()
      return
    }
    if (!ENDPOINT && links.whatsapp) {
      // No backend: hand the message to WhatsApp, pre-filled, addressed to Praveen's number.
      const text = `Hi Praveen, I'm ${values.name} (${values.email}).\n\nSubject: ${values.subject}\n\n${values.message}`
      window.open(`https://wa.me/${links.whatsapp}?text=${encodeURIComponent(text)}`, '_blank', 'noopener,noreferrer')
      setStatus('whatsapp')
      return
    }
    if (!ENDPOINT) return setStatus('unconfigured')
    setStatus('sending')
    try {
      const res = await fetch(ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ ...values, ...(ACCESS_KEY ? { access_key: ACCESS_KEY } : {}) }),
      })
      if (!res.ok) throw new Error(`HTTP ${res.status}`)
      setStatus('success')
      setValues(empty)
      setTouched({})
    } catch {
      setStatus('error')
    }
  }

  const mailto = links.email
    ? `mailto:${links.email}?subject=${encodeURIComponent(values.subject || 'Hello Praveen')}&body=${encodeURIComponent(values.message)}`
    : null

  const channels = [
    { label: 'Email', value: links.email ?? 'Email address coming soon', href: links.email ? `mailto:${links.email}` : null, icon: <Mail size={18} aria-hidden /> },
    { label: 'LinkedIn', value: links.linkedin ? 'Connect on LinkedIn' : 'Profile link coming soon', href: links.linkedin, icon: <LinkedinIcon size={17} /> },
    { label: 'GitHub', value: links.github?.replace('https://', ''), href: links.github, icon: <GithubIcon size={17} /> },
  ]

  const statusBox = 'flex gap-3 rounded-[var(--radius-sm)] bg-paper p-4 text-ink'

  return (
    <section id="contact" ref={root} aria-labelledby="contact-heading" className="bg-accent py-[clamp(6rem,12vw,11rem)] text-paper">
      <div className="page">
        <p className="meta flex items-center gap-3 text-accent-soft">
          <span className="tabular">(07)</span>
          <span aria-hidden className="h-px w-8 bg-current opacity-60" />
          Contact
        </p>
        <div className="mt-6">
          <ReactiveHeading text={contact.heading} />
        </div>

        <div className="mt-14 grid gap-14 lg:mt-20 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-4">
            <p className="text-lead text-paper">{contact.text}</p>
            <ul className="mt-10 border-t border-paper/30">
              {channels.map((c) => {
                const inner = (
                  <>
                    <span className="text-paper">{c.icon}</span>
                    <span className="min-w-0 flex-1">
                      <span className="meta block text-accent-soft">{c.label}</span>
                      <span className={`block truncate ${c.href ? 'text-paper' : 'text-accent-soft italic'}`}>{c.value}</span>
                    </span>
                    {c.href && <ArrowUpRight size={20} aria-hidden className="shrink-0 transition-transform duration-500 group-hover:rotate-45" />}
                  </>
                )
                return (
                  <li key={c.label} className="border-b border-paper/30">
                    {c.href ? (
                      <a href={c.href} {...(c.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})} className="group flex min-h-16 items-center gap-4 py-3">
                        {inner}
                      </a>
                    ) : (
                      <div className="flex min-h-16 items-center gap-4 py-3">{inner}</div>
                    )}
                  </li>
                )
              })}
            </ul>
          </div>

          <form ref={formRef} noValidate onSubmit={onSubmit} aria-describedby="form-status" className="lg:col-span-7 lg:col-start-6">
            <div className="grid gap-x-8 gap-y-8 sm:grid-cols-2">
              {fields.map((f) => {
                const err = touched[f.name] && errors[f.name]
                const id = `cf-${f.name}`
                const cls = `mt-1 block w-full border-0 border-b-2 bg-transparent px-0 text-[1.125rem] text-paper outline-none transition-colors duration-200 focus:border-paper ${
                  err ? 'border-paper' : 'border-paper/40 hover:border-paper/70'
                } [&:focus-visible]:outline-none`
                return (
                  <div key={f.name} data-field className={f.type === 'textarea' || f.name === 'subject' ? 'sm:col-span-2' : ''}>
                    <label htmlFor={id} className="meta text-accent-soft">{f.label}</label>
                    {f.type === 'textarea' ? (
                      <textarea id={id} name={f.name} rows={4} value={values[f.name]} onChange={onChange} onBlur={onBlur} required aria-invalid={!!err} aria-describedby={err ? `${id}-err` : undefined} className={`${cls} resize-y py-2`} />
                    ) : (
                      <input id={id} name={f.name} type={f.type} autoComplete={f.autoComplete} value={values[f.name]} onChange={onChange} onBlur={onBlur} required aria-invalid={!!err} aria-describedby={err ? `${id}-err` : undefined} className={`${cls} h-12`} />
                    )}
                    <AnimatePresence initial={false}>
                      {err && (
                        <m.p id={`${id}-err`} initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="flex items-center gap-1.5 pt-2 text-[0.875rem] font-medium text-paper">
                          <CircleAlert size={15} aria-hidden className="shrink-0" />
                          {err}
                        </m.p>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
            </div>

            <div data-field className="mt-10">
              <Button type="submit" variant="paper" disabled={status === 'sending'} aria-busy={status === 'sending'} className="min-h-14 px-8 text-base">
                {status === 'sending' ? (
                  <>
                    <LoaderCircle size={18} aria-hidden className="animate-spin" />
                    Sending…
                  </>
                ) : (
                  <>
                    Send Message
                    <Send size={17} aria-hidden />
                  </>
                )}
              </Button>
            </div>

            <div id="form-status" role="status" aria-live="polite" className="mt-6">
              <AnimatePresence mode="wait">
                {status === 'success' && (
                  <m.div key="ok" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={statusBox}>
                    <Check size={20} aria-hidden className="mt-0.5 shrink-0 text-accent" />
                    <p>Thanks! Your message was sent. I'll get back to you soon.</p>
                  </m.div>
                )}
                {status === 'whatsapp' && (
                  <m.div key="wa" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={statusBox}>
                    <Check size={20} aria-hidden className="mt-0.5 shrink-0 text-accent" />
                    <p>
                      WhatsApp opened with your message filled in. Tap send there to deliver it. Didn't open?{' '}
                      <a href={`https://wa.me/${links.whatsapp}`} target="_blank" rel="noopener noreferrer" className="text-accent underline">Open WhatsApp</a>
                      {mailto ? (
                        <>
                          {' '}or <a href={mailto} className="text-accent underline">send it by email</a>
                        </>
                      ) : null}
                      .
                    </p>
                  </m.div>
                )}
                {status === 'error' && (
                  <m.div key="err" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={statusBox}>
                    <CircleAlert size={20} aria-hidden className="mt-0.5 shrink-0 text-[#b3261e]" />
                    <p>
                      Your message couldn't be sent. Please check your connection and try again
                      {mailto ? (
                        <>
                          , or <a href={mailto} className="text-accent underline">email me directly</a>
                        </>
                      ) : null}
                      .
                    </p>
                  </m.div>
                )}
                {status === 'unconfigured' && (
                  <m.div key="unc" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className={statusBox}>
                    <CircleAlert size={20} aria-hidden className="mt-0.5 shrink-0 text-graphite" />
                    <p>
                      This form isn't connected yet, so your message was not sent.{' '}
                      {mailto ? (
                        <a href={mailto} className="text-accent underline">Send it by email instead</a>
                      ) : (
                        <>
                          Please reach out on{' '}
                          <a href={links.github} target="_blank" rel="noopener noreferrer" className="text-accent underline">GitHub</a> for now.
                        </>
                      )}
                    </p>
                  </m.div>
                )}
              </AnimatePresence>
            </div>
          </form>
        </div>
      </div>
    </section>
  )
}
