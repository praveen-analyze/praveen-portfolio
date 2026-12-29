// Featured projects. Copy verbatim from PORTFOLIO_BRIEF.md.
// Link status verified 2026-11-14 (see TODO.md). A `null` link hides its button.
import pprsDesktop from '../assets/projects/pprs-desktop.webp'
import pprsMobile from '../assets/projects/pprs-mobile.webp'
import planoDesktop from '../assets/projects/plano-desktop.webp'
import planoMobile from '../assets/projects/plano-mobile.webp'
import pizzaDesktop from '../assets/projects/pizza-desktop.webp'
import pizzaMobile from '../assets/projects/pizza-mobile.webp'
import marinasDesktop from '../assets/projects/marinas-desktop.webp'
import marinasMobile from '../assets/projects/marinas-mobile.webp'
import zgDesktop from '../assets/projects/zerogravity-desktop.webp'
import zgMobile from '../assets/projects/zerogravity-mobile.webp'

export const projectsHeading = "Some Things I've Built."

const shot = (desktop, mobile, alt) => ({
  desktop: { src: desktop, width: 1280, height: 800 },
  mobile: { src: mobile, width: 390, height: 844 },
  alt,
})

export const projects = [
  {
    id: 'plano',
    group: 'fullstack',
    name: 'Plano Workflow Tracker',
    category: 'Full Stack Workflow Management Application.',
    description:
      'A team workflow tracking application designed to assign tasks, track progress across statuses, and keep teams aligned from assignment to completion.',
    featuresLabel: 'Features',
    features: [
      'Employee ID authentication.',
      'Role-based team members (Admin, Owner, Team Lead).',
      'Task workflow tracking (To do, In progress, Done).',
      'Weekly task completion statistics.',
      'Progress and impact overview cards.',
      'Team sync and member management.',
      'Light and dark theme toggle.',
      'Responsive desktop and mobile design.',
    ],
    stack: ['Next.js', 'React.js', 'Tailwind CSS', 'Vercel'],
    github: null,
    live: 'https://plano-zzfe.vercel.app/dashboard',
    image: shot(planoDesktop, planoMobile, 'Screenshot of the Plano Workflow Tracker sign-in screen and workspace overview showing team members, task completion statistics, impact summary, and workflow stages'),
  },
  {
    id: 'pprs',
    group: 'fullstack',
    name: 'Public Problem Reporting System (PPRS)',
    category: 'Full Stack MERN Application.',
    description:
      'A civic issue reporting platform that allows citizens to report public infrastructure problems and helps administrators manage and track their resolution.',
    featuresLabel: 'Features',
    features: [
      'Citizen issue reporting.',
      'Geolocation-based reporting.',
      'Admin dashboard.',
      'Issue management.',
      'Issue status tracking.',
      'Image uploads using Cloudinary.',
      'Email notifications using Nodemailer.',
      'Chatbot integration.',
      'Interactive map functionality.',
    ],
    stack: ['React.js', 'Node.js', 'Express.js', 'MongoDB', 'Cloudinary', 'REST APIs'],
    github: 'https://github.com/praveen-analyze/pprs', // verified 200
    live: 'https://municipal-board-system-zta4.onrender.com', // verified 200 (Render free tier, slow first load)
    liveNote: 'Hosted on Render free tier; the first load can take ~30 seconds.',
    image: shot(pprsDesktop, pprsMobile, 'Screenshot of the Municipal Board problem reporting system: the Report a problem wizard (category, photo and location, details, review) and the Track your complaint page'),
  },
  {
    id: 'pizza',
    group: 'fullstack',
    name: 'Pizza Palace',
    category: 'Full Stack E-commerce Application.',
    description:
      'A modern pizza ordering application with an interactive interface, authentication, product browsing, and backend integration.',
    featuresLabel: 'Features',
    features: [
      'Interactive pizza menu.',
      'Product browsing.',
      'Shopping cart.',
      'Firebase authentication.',
      'Admin authentication using JWT.',
      'Razorpay test payment integration.',
      'Responsive design.',
      'GSAP animations and ScrollTrigger effects.',
    ],
    stack: ['React.js', 'Vite', 'Tailwind CSS', 'Node.js', 'Express.js', 'MongoDB', 'Firebase', 'Razorpay', 'GSAP'],
    github: 'https://github.com/praveen-analyze/pizza', // verified 200
    // Frontend URL taken from the pizza repo's GitHub "homepage" field; responds 200 with
    // <title>Pizza Palace</title>. The Render backend API URL is intentionally NOT used.
    live: 'https://pizza-eosin-six.vercel.app',
    image: shot(pizzaDesktop, pizzaMobile, 'Screenshot of the Pizza Palace ordering app home page with a pizza hero image and Order Now button'),
  },
  {
    id: 'marinas',
    group: 'professional',
    name: "Marina's Clinic",
    category: 'WordPress / Healthcare Website Development.',
    context: 'Professional work at ZeroGravity Technologies',
    description:
      'Professional healthcare website development and UI/UX improvement work focused on creating a patient-friendly website experience.',
    featuresLabel: 'Work Highlights',
    features: [
      'WordPress website customization.',
      'Elementor page development.',
      'Landing page design improvements.',
      'Appointment page UI improvements.',
      'Patient-friendly appointment form design.',
      'Contact and careers form testing.',
      'CTA button design and placement.',
      'Responsive page layouts.',
      'SEO-focused page improvements.',
      'Website quality checking.',
    ],
    stack: ['WordPress', 'Elementor', 'HTML', 'CSS', 'JavaScript', 'SEO'],
    github: null,
    live: 'https://marinasclinic.com/', // verified 200
    liveLabel: 'Visit Website',
    image: shot(marinasDesktop, marinasMobile, "Screenshot of the Marina's Clinic website home page with the Book Appointment button and clinic photo"),
  },
  {
    id: 'zerogravity',
    group: 'professional',
    name: 'Zero Gravity Photography',
    category: 'Photography / Creative Website Development.',
    context: 'Professional work at ZeroGravity Technologies',
    description:
      'Photography website development and visual improvement work focused on presenting wedding photography services through an engaging digital experience.',
    featuresLabel: 'Work Highlights',
    features: [
      'Homepage redesign concepts.',
      'Hero video slider improvements.',
      'Responsive website design.',
      'UI/UX enhancements.',
      'WordPress customization.',
      'Elementor development.',
      'Visual storytelling.',
      'CTA placement and styling.',
      'Layout and section improvements.',
    ],
    stack: ['WordPress', 'Elementor', 'HTML', 'CSS', 'JavaScript', 'UI/UX'],
    github: null,
    live: 'https://zerogravity.photography/', // verified 200
    liveLabel: 'Visit Website',
    image: shot(zgDesktop, zgMobile, 'Screenshot of the Zero Gravity Photography website home page showing a wedding photo beside the heading Wedding Photography That Tells Your Love Story'),
  },
  // Personal Developer Portfolio removed at Praveen's request (2026-11-16).
]
