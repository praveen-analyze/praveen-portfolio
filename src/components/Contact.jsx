import { useRef, useState } from 'react'
import { AnimatePresence, m } from 'framer-motion'
import { ArrowUpRight, Check, CircleAlert, LoaderCircle, Mail, Send } from 'lucide-react'
import { contact, links } from '../data/site'
import { GithubIcon, LinkedinIcon } from './ui/Icons'
import { Button } from './ui/Button'
import { sectionIntro, gsap, useGSAP, MQ } from '../motion/gsap'

// Configure in .env (see .env.example / README). Works with Formspree, Web3Forms,
// Getform or any endpoint that accepts a JSON POST.
const ENDPOINT = import.meta.env.VITE_FORM_ENDPOINT || ''
const ACCESS_KEY = import.meta.env.VITE_FORM_ACCESS_KEY || '' // e.g. Web3Forms access_key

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

export default function Contact() {
  const root = useRef(null)
  const formRef = useRef(null)
  const [values, setValues] = useState(empty)
  const [errors, setErrors] = useState({})
  const [touched, setTouched] = useState({})
  const [status, setStatus] = useState('idle') // idle | sending | success | error | unconfigured

  useGSAP(
    () => {
      const q = gsap.utils.selector(root)
      sectionIntro({ heading: q('h2')[0], body: q('[data-reveal]') })
      const mm = gsap.matchMedia()
      mm.add(MQ.motion, () => {
        gsap.from(q('[data-field]'), {
          autoAlpha: 0,
          y: 26,
          duration: 0.9,
          stagger: 0.07,
          ease: 'expo.out',
          scrollTrigger: { trigger: formRef.current, start: 'top 82%', once: true },
        })
      })
    },
    { scope: root },
  )

  const onChange = (e) => {
    const next = { ...values, [e.target.name]: e.target.value }
    setValues(next)
    if (touched[e.target.name]) setErrors(validate(next))
    if (status === 'error' || status === 'unconfigured') setStatus('idle')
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
    if (!ENDPOINT) {
      setStatus('unconfigured')
      return
    }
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
    { label: 'Email', value: links.email ?? 'Email address coming soon', href: links.email ? `mailto:${links.email}` : null, icon: <Mail size={20} aria-hidden /> },
    { label: 'LinkedIn', value: links.linkedin ? 'Connect on LinkedIn' : 'Profile link coming soon', href: links.linkedin, icon: <LinkedinIcon size={19} /> },
    { label: 'GitHub', value: links.github?.replace('https://', ''), href: links.github, icon: <GithubIcon size={19} /> },
  ]

  return (
    <section id="contact" ref={root} aria-labelledby="contact-heading" className="section-pad">
      <div className="container-page grid gap-16 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-5">
          <h2 id="contact-heading" className="text-h2 text-fg">
            {contact.heading}
          </h2>
          <p data-reveal className="measure mt-7 text-lead text-muted">
            {contact.text}
          </p>

          <ul data-reveal className="mt-12 divide-y divide-line border-y border-line">
            {channels.map((c) => {
              const inner = (
                <>
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-full border border-line text-fg">{c.icon}</span>
                  <span className="min-w-0 flex-1">
                    <span className="label block text-muted">{c.label}</span>
                    <span className={`block truncate pt-0.5 ${c.href ? 'text-fg' : 'text-muted italic'}`}>{c.value}</span>
                  </span>
                  {c.href && (
                    <ArrowUpRight size={20} aria-hidden className="shrink-0 text-muted transition-[color,transform] duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-accent" />
                  )}
                </>
              )
              return (
                <li key={c.label}>
                  {c.href ? (
                    <a
                      href={c.href}
                      {...(c.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                      className="group flex min-h-[4.5rem] items-center gap-4 py-3"
                    >
                      {inner}
                    </a>
                  ) : (
                    <div className="flex min-h-[4.5rem] items-center gap-4 py-3">{inner}</div>
                  )}
                </li>
              )
            })}
          </ul>
        </div>

        <div className="lg:col-span-6 lg:col-start-7">
          <form ref={formRef} noValidate onSubmit={onSubmit} aria-describedby="form-status" className="rounded-[var(--radius-card)] border border-line bg-card p-6 sm:p-10">
            <div className="grid gap-6 sm:grid-cols-2">
              {fields.map((f) => {
                const err = touched[f.name] && errors[f.name]
                const id = `cf-${f.name}`
                const cls = `mt-2 block w-full rounded-[10px] border bg-ink px-4 text-fg placeholder:text-muted/60 transition-colors duration-200 outline-none focus:border-accent ${
                  err ? 'border-[#ff8a8a]' : 'border-line-strong hover:border-white/30'
                }`
                return (
                  <div key={f.name} data-field className={f.type === 'textarea' || f.name === 'subject' ? 'sm:col-span-2' : ''}>
                    <label htmlFor={id} className="text-[0.9375rem] font-medium text-fg">
                      {f.label}
                    </label>
                    {f.type === 'textarea' ? (
                      <textarea
                        id={id}
                        name={f.name}
                        rows={6}
                        value={values[f.name]}
                        onChange={onChange}
                        onBlur={onBlur}
                        required
                        aria-invalid={!!err}
                        aria-describedby={err ? `${id}-err` : undefined}
                        className={`${cls} resize-y py-3`}
                      />
                    ) : (
                      <input
                        id={id}
                        name={f.name}
                        type={f.type}
                        autoComplete={f.autoComplete}
                        value={values[f.name]}
                        onChange={onChange}
                        onBlur={onBlur}
                        required
                        aria-invalid={!!err}
                        aria-describedby={err ? `${id}-err` : undefined}
                        className={`${cls} h-12`}
                      />
                    )}
                    <AnimatePresence initial={false}>
                      {err && (
                        <m.p
                          id={`${id}-err`}
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          exit={{ opacity: 0, height: 0 }}
                          className="flex items-center gap-1.5 pt-2 text-[0.875rem] text-[#ff9b9b]"
                        >
                          <CircleAlert size={15} aria-hidden className="shrink-0" />
                          {err}
                        </m.p>
                      )}
                    </AnimatePresence>
                  </div>
                )
              })}
            </div>

            <div data-field className="mt-8 flex flex-wrap items-center gap-4">
              <Button type="submit" disabled={status === 'sending'} aria-busy={status === 'sending'}>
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
                  <m.div key="ok" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex gap-3 rounded-[10px] border border-accent/40 bg-accent/[0.07] p-4 text-fg">
                    <Check size={20} aria-hidden className="mt-0.5 shrink-0 text-accent" />
                    <p>Thanks! Your message was sent. I'll get back to you soon.</p>
                  </m.div>
                )}
                {status === 'error' && (
                  <m.div key="err" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex gap-3 rounded-[10px] border border-[#ff8a8a]/50 bg-[#ff8a8a]/[0.06] p-4 text-fg">
                    <CircleAlert size={20} aria-hidden className="mt-0.5 shrink-0 text-[#ff9b9b]" />
                    <p>
                      Your message couldn't be sent. Please check your connection and try again
                      {mailto ? (
                        <>
                          , or{' '}
                          <a href={mailto} className="text-accent underline">
                            email me directly
                          </a>
                        </>
                      ) : null}
                      .
                    </p>
                  </m.div>
                )}
                {status === 'unconfigured' && (
                  <m.div key="unc" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} className="flex gap-3 rounded-[10px] border border-line-strong bg-white/[0.03] p-4 text-fg">
                    <CircleAlert size={20} aria-hidden className="mt-0.5 shrink-0 text-muted" />
                    <p>
                      This form isn't connected yet, so your message was not sent.{' '}
                      {mailto ? (
                        <a href={mailto} className="text-accent underline">
                          Send it by email instead
                        </a>
                      ) : (
                        <>
                          Please reach out on{' '}
                          <a href={links.github} target="_blank" rel="noopener noreferrer" className="text-accent underline">
                            GitHub
                          </a>{' '}
                          for now.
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
