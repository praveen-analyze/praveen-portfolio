# Design system

Dark, editorial and restrained. Palette and fonts are pinned by the brief; tokens live in `src/index.css` (`@theme`).

## Color
| Token | Value | Role |
|---|---|---|
| `ink` | #0B0B0D | page background |
| `ink-2` | #141418 | alternate section background (Skills, Services, marquee, terminal) |
| `card` | #19191F | cards, project panels, form |
| `fg` | #F5F5F5 | primary text |
| `muted` | #A1A1AA | secondary text (AA on all three grounds) |
| `accent` | #B7FF5A | sparingly: current-role badge, active nav, primary buttons, timeline progress, scroll bar, hover highlights |
| `line` / `line-strong` | rgba(255,255,255,.10 / .18) | hairlines, borders |

## Type
- Space Grotesk Variable (headings, -0.03em, balanced); Inter Variable (body 17px / 1.6, 65ch measure).
- Scale: display `clamp(2.875rem → 6rem)`, h2 `clamp(2.25rem → 4.25rem)`, h3 `clamp(1.375rem → 1.875rem)`, lead ~1.19rem, label 12.5px uppercase +0.14em.
- Mono only in the terminal and code snippet.

## Shape and space
- One radius: 14px (`--radius-card`); pills only for small controls and badges.
- Container 80rem, gutters `clamp(1rem, 4vw, 3rem)`, section padding `clamp(6rem, 11vw, 10rem)`.
- Elevation: one soft offset shadow (`--shadow-lift`); no glows, no glass beyond the nav blur.

## Motion
- Easing expo.out; durations 200 / 600 / 1100 ms.
- GSAP owns scroll motion (`src/motion/gsap.js`, every effect in `gsap.matchMedia`). Framer Motion only handles component states (buttons, menu, form feedback).
- Reduced motion: no Lenis, parallax, scrub, marquee or floating; opacity fades only.
