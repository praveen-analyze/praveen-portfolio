# Design system: "Night Studio" (redesign v3)

Dark, cinematic and serif-led: warm charcoal ground, bone text, one signal-orange accent, a bone "inverted chapter" for Projects. Tokens live in `src/index.css` (`@theme`). Token names are kept from v2 and are roles, not hues. Direction contract: `.impeccable/surfaces/home.md`. (v2 "Proof Sheet" lives on branch `redesign-v2`.)

## Color
| Token | Value | Role |
|---|---|---|
| `paper` | #12110F | charcoal page ground |
| `paper-2` | #1B1A17 | alternate ground (Experience, icon wells) |
| `ink` | #EDE8DF | bone: text, and the inverted Projects / Footer chapter |
| `graphite` | #9A948A | muted text on charcoal (6.3:1) |
| `ash` | #5E5950 | muted text on bone (5.9:1) |
| `accent` | #FF5A1F | the only accent: "Actually", status dot, primary CTA, marquee band, timeline, Contact spread |
| `accent-soft` | #3B1608 | muted text on orange (5.5:1) |

Section flow: charcoal → charcoal → **orange band** → charcoal-2 → charcoal → **bone** → charcoal → **orange** → bone.

## Type
- Display: Instrument Serif 400, roman + italic (one weight; bold and width synthesis are disabled globally). Tracking −0.02 to −0.03em, leading 0.88–0.92. The accent word "Actually" is set in orange italic.
- Body: Figtree (variable) 16px / 1.6. Labels and indices: Geist Mono 12px uppercase, tabular figures.
- Scale: mega `clamp(3.25rem, 12vw, 13rem)`, h2 `clamp(2.75rem, 7vw, 8.5rem)`, lead `clamp(1.125rem → 1.5rem)`.
- Self-hosted Latin-only `@font-face`, `font-display: swap`; Instrument Serif roman + Figtree are preloaded.

## Shape and space
- Radius 6px (frames, chips); pills for buttons only. No shadows: depth comes from the 3D scene and the charcoal/bone inversion.
- Container 100rem, gutters `clamp(1rem, 3.2vw, 3.5rem)`, sections `clamp(6rem, 12vw, 11rem)`. 12-column grid: a 3-column rail holds the sticky `(0N) — Label` and the oversized ghost index; content takes the other 9.

## Motion (one sequence, not one effect)
| Section | Desktop (≥1024, fine pointer) | Touch | Reduced motion |
|---|---|---|---|
| Load | Bone preloader: name + readiness line, wipe up | none (faster LCP) | none |
| Hero | word mask reveal; heading scales/drifts on scroll; faceted icosahedron turns and dissolves into a point field with scroll + pointer | word reveal, static SVG icosahedron | static |
| About | pinned word fill dim → ink | per-paragraph fill | plain |
| Marquee | velocity + direction reactive | same | static |
| Experience | scrubbed line, entries reveal at the line, current role pulse | same | fade |
| Skills | pinned horizontal travel, icon tilt on hover | staggered batch | plain |
| Projects | pinned stacking panels with clip reveals, parallax, sliding titles; rows clip from the side | rise | plain |
| Services | ruled lines draw; rows open and the title turns italic on hover/focus | rows open | rows open |
| Contact | letters near the cursor turn italic and lean toward it; magnetic buttons | word rise | plain |
| Global | custom cursor (dot + ring, "View" over project media), nav hides on scroll down, progress line | nav + progress | nav + progress |

GSAP owns scroll motion (`src/motion/gsap.js`, all inside `gsap.matchMedia`). Framer Motion only does component micro-interactions below the fold (skill icon tilt, form feedback).
