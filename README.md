# Praveen Kumar E. — Portfolio

Single-page portfolio built with React 19 + Vite, Tailwind CSS v4, GSAP (ScrollTrigger, SplitText), Lenis, React Three Fiber (three.js), Framer Motion and Lucide. Design system: [DESIGN.md](DESIGN.md).
Content source of truth: [PORTFOLIO_BRIEF.md](PORTFOLIO_BRIEF.md). Outstanding placeholders: [TODO.md](TODO.md).

## Run

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build to dist/
npm run preview    # serve dist/ locally
npm run lint       # ESLint
```

## Editing content

All text lives in `src/data/`:

- `site.js`: name, links (email, LinkedIn, resume…), hero, about, services, contact, footer
- `experience.js`: timeline entries
- `technologies.js`: toolkit groups and icons
- `projects.js`: projects, links and screenshots

A `null` link hides or disables its button automatically.

## Contact form

The form never fakes sending. Copy `.env.example` to `.env` and set:

```
VITE_FORM_ENDPOINT=https://formspree.io/f/xxxxxxx      # or https://api.web3forms.com/submit
VITE_FORM_ACCESS_KEY=                                  # only for Web3Forms
```

It POSTs JSON `{ name, email, subject, message }`. Without an endpoint it validates and then shows a "form isn't connected yet" message, with a mailto fallback once `links.email` is set.

## Scripts

- `node scripts/capture-screenshots.mjs`: re-captures project screenshots as WebP (uses installed Microsoft Edge; set `PW_CHANNEL=chrome` for Chrome).
- `node scripts/make-og.mjs`: regenerates `public/og-image.png` and the touch icon.
- `node scripts/qa.mjs`: Playwright QA at 390/768/1440 px (run against `npm run preview`; set `QA_URL` if the port differs).
- `node --import ./scripts/register-assets.mjs scripts/verify.mjs`: content integrity (every string and link in src/data must be on the page, nothing left hidden), WebGL-off fallback (`?nowebgl`) and reduced-motion check.

## Deploy (Vercel)

1. Import the repo in Vercel (framework preset: **Vite**).
2. Build command: `npm run build`. Output directory: `dist`.
3. Add `VITE_FORM_ENDPOINT` (and `VITE_FORM_ACCESS_KEY` if needed) under Project → Settings → Environment Variables.
4. After the first deploy, replace `https://YOUR-DOMAIN.example` in `index.html` with the real URL and redeploy.
