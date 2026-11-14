import { CalendarCheck, LayoutDashboard, Users, Image as ImageIcon } from 'lucide-react'

/**
 * CSS/HTML interface preview for the Water Tank Cleaning Management System.
 * Not a screenshot: shows only the roles and booking workflow from the brief,
 * with neutral skeleton rows instead of any customer-looking data.
 */
export default function WaterTankPreview({ project }) {
  const steps = project.workflow
  const activeStep = 5
  return (
    <div
      role="img"
      aria-label={`Interface preview of the ${project.name}: role switcher for ${project.roles.join(', ')} and the booking workflow ${steps.join(', ')}.`}
      className="relative aspect-[16/10] w-full overflow-hidden bg-paper text-left text-ink"
    >
      <span className="meta absolute top-3 right-3 z-10 rounded-full bg-ink px-2.5 py-1 text-[0.625rem] text-paper">Interface preview</span>
      <div aria-hidden className="flex h-full">
        <div className="hidden w-[24%] shrink-0 flex-col gap-1 border-r border-rule p-3 sm:flex">
          <div className="mb-3 h-2.5 w-2/3 rounded bg-ink/15" />
          {[
            [LayoutDashboard, 'Dashboard'],
            [CalendarCheck, 'Bookings'],
            [Users, 'Staff'],
            [ImageIcon, 'Before / After'],
          ].map(([Icon, label], i) => (
            <div key={label} className={`flex items-center gap-2 rounded px-2 py-1.5 text-[0.625rem] ${i === 1 ? 'bg-accent text-paper' : 'text-graphite'}`}>
              <Icon size={11} />
              {label}
            </div>
          ))}
        </div>
        <div className="flex min-w-0 flex-1 flex-col gap-3 p-3 sm:p-4">
          <div className="flex items-center gap-1.5">
            {project.roles.map((r, i) => (
              <span key={r} className={`rounded-full px-2 py-0.5 text-[0.5625rem] font-semibold tracking-[0.1em] ${i === 1 ? 'bg-ink text-paper' : 'border border-rule-strong text-graphite'}`}>
                {r}
              </span>
            ))}
          </div>
          <div className="rounded border border-rule bg-white/60 p-2.5 sm:p-3">
            <div className="mb-2 h-2 w-1/3 rounded bg-ink/15" />
            <ol className="grid grid-cols-7 gap-1">
              {steps.map((s, i) => (
                <li key={s} className="flex flex-col gap-1">
                  <span className={`h-1 rounded-full ${i < activeStep ? 'bg-accent' : i === activeStep ? 'bg-accent/45' : 'bg-ink/10'}`} />
                  <span className={`text-[0.4375rem] leading-tight font-semibold tracking-[0.04em] sm:text-[0.5rem] ${i === activeStep ? 'text-accent' : i < activeStep ? 'text-ink' : 'text-graphite'}`}>{s}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="flex flex-1 flex-col gap-1.5 overflow-hidden rounded border border-rule bg-white/60 p-2.5">
            {[0, 2, 3, 6].map((si, i) => (
              <div key={si} className="flex items-center gap-2 rounded border border-rule px-2 py-1.5">
                <span className="size-4 shrink-0 rounded bg-ink/10" />
                <span className="h-1.5 flex-1 rounded bg-ink/10" style={{ maxWidth: `${60 - i * 8}%` }} />
                <span className="ml-auto rounded-full border border-rule-strong px-1.5 py-0.5 text-[0.4375rem] font-semibold tracking-[0.06em] text-graphite sm:text-[0.5rem]">{steps[si]}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
