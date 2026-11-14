# Design system: "Proof Sheet" (redesign v2)

A designer's printed proof: huge condensed type on warm paper, margin index numbers, hairline rules, one electric-blue accent. Tokens live in `src/index.css` (`@theme`). Direction contract: `.impeccable/surfaces/home.md`.

## Color
| Token | Value | Role |
|---|---|---|
| `paper` | #F1EFE9 | page ground |
| `paper-2` | #E6E2D9 | alternate ground (Experience, chips, icon wells) |
| `ink` | #111111 | text; inverted chapter (Projects, Footer, mobile menu) |
| `graphite` | #5C5A55 | secondary text on paper (6.1:1) |
| `ash` | #A8A49B | secondary text on ink (7.6:1) |
| `accent` | #2B2BFF | the only accent: status dot, primary CTA, marquee band, outline word, timeline progress, Contact spread |
| `accent-soft` | #C9C9FF | secondary text on accent |
| `rule` / `rule-strong` / `rule-inv` | ink 16% / 40%, paper 16% | hairlines |

Section flow: paper → paper → **blue band** → paper-2 → paper → **ink** → paper → **blue** → ink.

## Type
- Display: Bricolage Grotesque (variable wght 200–800, wdth 75–100). Headings at 75–85% width, 700–800 weight, tracking −0.035 to −0.055em, leading 0.84–0.92.
- Body: Geist 16px / 1.6, 62ch. Labels and indices: Geist Mono 12px uppercase, tabular figures.
- Scale: mega `clamp(3.25rem, 12vw, 13rem)` (hero), h2 `clamp(2.75rem, 7vw, 8.5rem)`, h3 `clamp(1.5rem → 2.5rem)`, lead `clamp(1.125rem → 1.5rem)`.
- Accent word: "Actually" set as outline (`outline-type`).
- Fonts are self-hosted Latin-only `@font-face` with `font-display: swap`; Bricolage + Geist are preloaded.

## Shape and space
- Radius 6px (frames, chips); pills for buttons only. No shadows: depth comes from the 3D scene and the ink/paper inversion.
- Container 100rem, gutters `clamp(1rem, 3.2vw, 3.5rem)`, sections `clamp(6rem, 12vw, 11rem)`. 12-column grid: a 3-column rail holds the sticky `(0N) — Label` and the oversized ghost index; content takes the other 9.

## Motion (one sequence, not one effect)
| Section | Desktop (≥1024, fine pointer) | Touch | Reduced motion |
|---|---|---|---|
| Load | Ink preloader: name + readiness line, wipe up | none (faster LCP) | none |
| Hero | word mask reveal; heading scales/drifts on scroll; 3D windows fan out with scroll + pointer | word reveal, static SVG | static |
| About | pinned word fill dim → ink | per-paragraph fill | plain |
| Marquee | velocity + direction reactive | same | static |
| Experience | scrubbed line, entries reveal at the line, current role pulse | same | fade |
| Skills | pinned horizontal travel, icon tilt on hover | staggered batch | plain |
| Projects | pinned stacking panels with clip reveals, parallax, sliding titles; rows clip from the side | rise | plain |
| Services | ruled lines draw; rows open on hover/focus | rows open | rows open |
| Contact | letters thicken/widen near the cursor; magnetic buttons | word rise | plain |
| Global | custom cursor (dot + ring, "View" over project media), nav hides on scroll down, progress line | nav + progress | nav + progress |

GSAP owns scroll motion (`src/motion/gsap.js`, all inside `gsap.matchMedia`). Framer Motion only does component micro-interactions below the fold (skill icon tilt, form feedback).

## v4: visual-first layer (branch redesign-v4)
Same Proof Sheet tokens. Each viewport is led by imagery; body copy is one line by default and the rest sits in click-to-expand panels (`ui/Expander.jsx`, content stays in the DOM).
- Hero: R3F stack of browser planes textured with the real project screenshots; phones get a CSS 3D fan of real phone screenshots.
- About: one-line lead + "Read more"; three animated icon tiles (asymmetric bento).
- Experience: pinned horizontal timeline of monogram blocks; responsibilities as chips behind "Details".
- Skills: logo field with category filter chips; hover/focus shows name, tilt on desktop.
- Projects: device mockups (`ui/Devices.jsx`, tall screenshots scroll on hover/focus), a different composition per project; features as chips behind "Details". Water Tank uses the coded animated stepper ("Interface preview").
- Services: hover rows with animated icon + one-liner, cursor-following preview disc on desktop.
