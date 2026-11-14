// Tall real screenshots for the hover-scroll device mockups.
// Captured with scripts/capture-tall.mjs on 2026-11-14 from the live sites (each loaded
// successfully: HTTP 2xx and the expected page title). Alt text reuses the project's own.
import pprsD from '../assets/projects/pprs-desktop-tall.webp'
import pprsM from '../assets/projects/pprs-mobile-tall.webp'
import pizzaD from '../assets/projects/pizza-desktop-tall.webp'
import pizzaM from '../assets/projects/pizza-mobile-tall.webp'
import marinasD from '../assets/projects/marinas-desktop-tall.webp'
import marinasM from '../assets/projects/marinas-mobile-tall.webp'
import zgD from '../assets/projects/zerogravity-desktop-tall.webp'
import zgM from '../assets/projects/zerogravity-mobile-tall.webp'
import portfolioD from '../assets/projects/portfolio-desktop-tall.webp'
import portfolioM from '../assets/projects/portfolio-mobile-tall.webp'

const d = (src, height) => ({ src, width: 1200, height })
const m = (src, height = 4267) => ({ src, width: 520, height })

export const screens = {
  // PPRS: Report page (desktop) + Track page (phone), captured by scripts/capture-pprs-pages.mjs
  pprs: { desktop: d(pprsD, 750), mobile: m(pprsM, 1125) },
  pizza: { desktop: d(pizzaD, 3000), mobile: m(pizzaM) },
  marinas: { desktop: d(marinasD, 3000), mobile: m(marinasM) },
  zerogravity: { desktop: d(zgD, 3000), mobile: m(zgM) },
  portfolio: { desktop: d(portfolioD, 2337), mobile: m(portfolioM) },
}
