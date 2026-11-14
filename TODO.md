# TODO: information still needed

Everything below is a placeholder. The site already handles each one gracefully (hidden or disabled control, honest "coming soon" text). Fill them in and rebuild.

| # | What | Where to set it | Current behaviour |
|---|------|-----------------|-------------------|
| 1 | Contact email address | `src/data/site.js` → `links.email` | Email icons disabled; contact list says "Email address coming soon"; form fallback points to GitHub |
| 2 | LinkedIn profile URL | `src/data/site.js` → `links.linkedin` | LinkedIn icons disabled; "Profile link coming soon" |
| 3 | Phone number (optional) | `src/data/site.js` → `links.phone` | Not shown anywhere |
| 4 | Resume PDF | Put the file in `public/` and set `links.resume` (e.g. `'/Praveen-Kumar-E-Resume.pdf'`) | Hero shows a disabled "Resume coming soon" button |
| 5 | Contact form service | `.env` → `VITE_FORM_ENDPOINT` (+ `VITE_FORM_ACCESS_KEY` for Web3Forms). Set the same vars in Vercel | Form validates, then says "This form isn't connected yet" and does not send |
| 6 | Water Tank Cleaning repo URL | `src/data/projects.js` → `watertank.github` | No repo matching this project exists on github.com/praveen-analyze (checked 2026-11-14). Shows "Repository link coming soon" |
| 7 | Water Tank live URL (if deployed) | `src/data/projects.js` → `watertank.live` | No live button; card shows a labelled CSS "Interface preview" |
| 8 | Personal Portfolio repo URL | `src/data/projects.js` → `portfolio.github` | `github.com/praveen-analyze/portfolio` returned **404**, so the GitHub button is hidden. (A repo named `myportfolio` exists but its homepage is a different Vercel URL, so I didn't assume it.) |
| 9 | Production domain | `index.html`: replace every `https://YOUR-DOMAIN.example` (canonical, og:url, og:image, twitter:image, JSON-LD url). Also `siteUrl` in `src/data/site.js` | Placeholder domain; social previews won't resolve until replaced |
| 10 | LinkedIn in JSON-LD `sameAs` | `index.html` | Only GitHub listed (the only verified profile) |

## Please confirm

- **Pizza Palace live URL:** `https://pizza-eosin-six.vercel.app` is the homepage set on the `pizza` GitHub repo and its page title is "Pizza Palace", so it's shown as the live demo. The on-page branding in that deployment reads "Dominoze Bizza". Check that you're happy for recruiters to see that, or change `pizza.live` to `null`.
- **Screenshots** in `src/assets/projects/` were captured from the live sites on 2026-11-14. Re-run `node scripts/capture-screenshots.mjs` after the sites change.
