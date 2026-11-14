import { CalendarCheck, LayoutDashboard, Users, Image as ImageIcon } from 'lucide-react'

/**
 * CSS/HTML interface preview for the Water Tank Cleaning Management System.
 * Not a screenshot: shows only the roles and booking workflow from the brief,
 * with neutral skeleton rows instead of any customer-looking data.
 */
export default function WaterTankPreview({ project }) {
  const steps = project.workflow
  const activeStep = 5 // highlights "CLEANING IN PROGRESS" to illustrate progress tracking
  return (
    <div
      role="img"
      aria-label={`Interface preview of the ${project.name}: role switcher for ${project.roles.join(', ')} and the booking workflow ${steps.join(', ')}.`}
      className="relative aspect-[16/10] w-full overflow-hidden bg-[#101014] text-left"
    >
      <span className="label absolute top-3 right-3 z-10 rounded-full border border-line-strong bg-ink/80 px-2.5 py-1 text-[0.6875rem] text-fg">
        Interface preview
      </span>

      <div aria-hidden className="flex h-full">
        {/* sidebar */}
        <div className="hidden w-[24%] shrink-0 flex-col gap-1 border-r border-line p-3 sm:flex">
          <div className="mb-3 h-2.5 w-2/3 rounded bg-white/15" />
          {[
            [LayoutDashboard, 'Dashboard'],
            [CalendarCheck, 'Bookings'],
            [Users, 'Staff'],
            [ImageIcon, 'Before / After'],
          ].map(([Icon, label], i) => (
            <div key={label} className={`flex items-center gap-2 rounded-md px-2 py-1.5 text-[0.625rem] ${i === 1 ? 'bg-accent/12 text-accent' : 'text-muted'}`}>
              <Icon size={11} />
              {label}
            </div>
          ))}
        </div>

        {/* main */}
        <div className="flex min-w-0 flex-1 flex-col gap-3 p-3 sm:p-4">
          <div className="flex items-center gap-1.5">
            {project.roles.map((r, i) => (
              <span
                key={r}
                className={`rounded-full px-2 py-0.5 text-[0.5625rem] font-semibold tracking-[0.12em] ${i === 1 ? 'bg-fg text-ink' : 'border border-line text-muted'}`}
              >
                {r}
              </span>
            ))}
          </div>

          {/* workflow */}
          <div className="rounded-lg border border-line bg-card p-2.5 sm:p-3">
            <div className="mb-2 h-2 w-1/3 rounded bg-white/15" />
            <ol className="grid grid-cols-7 gap-1">
              {steps.map((s, i) => (
                <li key={s} className="flex flex-col gap-1">
                  <span className={`h-1 rounded-full ${i < activeStep ? 'bg-accent' : i === activeStep ? 'bg-accent/50' : 'bg-white/10'}`} />
                  <span className={`text-[0.4375rem] leading-tight font-medium tracking-[0.06em] sm:text-[0.5rem] ${i === activeStep ? 'text-accent' : i < activeStep ? 'text-fg/80' : 'text-[#a1a1aa]'}`}>
                    {s}
                  </span>
                </li>
              ))}
            </ol>
          </div>

          {/* booking rows: skeleton only */}
          <div className="flex flex-1 flex-col gap-1.5 overflow-hidden rounded-lg border border-line bg-card p-2.5">
            {steps.slice(0, 4).map((s, i) => (
              <div key={s} className="flex items-center gap-2 rounded-md border border-line/60 px-2 py-1.5">
                <span className="size-4 shrink-0 rounded bg-white/10" />
                <span className="h-1.5 flex-1 rounded bg-white/10" style={{ maxWidth: `${60 - i * 8}%` }} />
                <span className="ml-auto rounded-full border border-line px-1.5 py-0.5 text-[0.4375rem] font-semibold tracking-[0.08em] text-muted sm:text-[0.5rem]">
                  {steps[[0, 2, 3, 6][i]]}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
