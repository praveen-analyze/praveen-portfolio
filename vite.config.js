import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

// Preload the two latin variable fonts used above the fold.
const preloadFonts = () => ({
  name: 'preload-fonts',
  transformIndexHtml(html, ctx) {
    if (!ctx.bundle) return html
    const files = Object.keys(ctx.bundle).filter((f) => /(bricolage-grotesque-latin-standard|geist-latin-wght)-normal.*\.woff2$/.test(f))
    const tags = files.map((f) => `<link rel="preload" href="/${f}" as="font" type="font/woff2" crossorigin>`).join('\n    ')
    return html.replace('</title>', `</title>\n    ${tags}`)
  },
})

export default defineConfig({
  plugins: [react(), tailwindcss(), preloadFonts()],
  build: {
    rollupOptions: {
      output: {
        // Keep animation libraries in their own cacheable chunks.
        manualChunks(id) {
          if (id.includes('node_modules/gsap') || id.includes('node_modules/@gsap')) return 'gsap'
          if (id.includes('node_modules/framer-motion') || id.includes('node_modules/motion-')) return 'motion'
        },
      },
    },
  },
})
