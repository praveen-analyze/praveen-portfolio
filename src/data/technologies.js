// Technology toolkit, grouped exactly as in the brief. No ratings or levels.
// `icon` is a simple-icons export name; `Glyph` is a Lucide fallback icon for
// concepts that have no brand logo. `color` is the hover tint (brand colour,
// lightened where the brand colour is too dark to read on #19191F).
import {
  siHtml5, siCss, siJavascript, siReact, siRedux, siTailwindcss, siBootstrap,
  siGsap, siNodedotjs, siExpress, siJsonwebtokens, siFirebase, siMongodb,
  siWordpress, siElementor, siGit, siGithub, siPostman, siCloudinary,
  siRazorpay, siVercel, siRender,
} from 'simple-icons'
import { Wand2, Network, Database, LayoutTemplate, MonitorSmartphone, Paintbrush, Search, Mails } from 'lucide-react'

export const techHeading = 'My Development Toolkit.'

const t = (name, icon, desc, color) => ({ name, icon, desc, color: color ?? `#${icon.hex}` })
const c = (name, Glyph, desc) => ({ name, Glyph, desc, color: '#B7FF5A' })

export const techGroups = [
  {
    title: 'Frontend Development',
    items: [
      t('HTML5', siHtml5, 'Semantic page structure'),
      t('CSS3', siCss, 'Layout and responsive styling', '#A27BE0'),
      t('JavaScript', siJavascript, 'Interactivity and app logic'),
      t('React.js', siReact, 'Component-based interfaces'),
      t('Redux', siRedux, 'Application state management', '#A78BDB'),
      t('Tailwind CSS', siTailwindcss, 'Utility-first styling'),
      t('Bootstrap', siBootstrap, 'Responsive UI framework', '#A98BE0'),
      t('GSAP', siGsap, 'Scroll and timeline animation'),
      c('Framer Motion', Wand2, 'Component animation in React'),
    ],
  },
  {
    title: 'Backend Development',
    items: [
      t('Node.js', siNodedotjs, 'JavaScript on the server', '#7CC26B'),
      t('Express.js', siExpress, 'APIs and server routing', '#F5F5F5'),
      c('REST API Development', Network, 'Designing and building endpoints'),
      t('JWT Authentication', siJsonwebtokens, 'Token-based admin auth', '#F5F5F5'),
      t('Firebase Authentication', siFirebase, 'User sign-in', '#FF7A45'),
    ],
  },
  {
    title: 'Database',
    items: [
      t('MongoDB', siMongodb, 'Document database', '#5FC25A'),
      c('SQL', Database, 'Relational queries'),
    ],
  },
  {
    title: 'CMS & Website Development',
    items: [
      t('WordPress', siWordpress, 'Website building and customization', '#4FA3D1'),
      t('Elementor', siElementor, 'Page building in WordPress', '#E2508A'),
      c('Landing Page Development', LayoutTemplate, 'Focused, conversion-led pages'),
      c('Responsive Web Design', MonitorSmartphone, 'Desktop, tablet and mobile'),
      c('Website Customization', Paintbrush, 'Adapting existing sites'),
      c('SEO Fundamentals', Search, 'On-page SEO basics'),
    ],
  },
  {
    title: 'Tools & Integrations',
    items: [
      t('Git', siGit, 'Version control'),
      t('GitHub', siGithub, 'Code hosting and collaboration', '#F5F5F5'),
      t('Postman', siPostman, 'API testing'),
      t('Cloudinary', siCloudinary, 'Image uploads and hosting', '#6D8BF0'),
      t('Razorpay', siRazorpay, 'Payment gateway (test mode)', '#5E8DF2'),
      c('Nodemailer', Mails, 'Sending email from Node.js'),
    ],
  },
  {
    title: 'Deployment',
    items: [
      t('Vercel', siVercel, 'Frontend hosting', '#F5F5F5'),
      t('Render', siRender, 'Backend and full-stack hosting', '#F5F5F5'),
    ],
  },
]

// Flat list for the marquee strip.
export const techNames = techGroups.flatMap((g) => g.items.map((i) => i.name))
