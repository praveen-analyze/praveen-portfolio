// Site-wide content. Copy is taken verbatim from PORTFOLIO_BRIEF.md.
// Every unknown value is `null` with a TODO; the UI hides or disables the
// matching control until it is filled in. See TODO.md for the full list.

export const person = {
  name: 'Praveen Kumar E.',
  logo: 'PRAVEEN',
  title: 'Web Developer | Full Stack Developer | MERN Stack Developer',
  location: 'Chennai, Tamil Nadu, India.',
  employer: 'ZeroGravity Technologies',
  jobTitle: 'Web Developer',
}

export const links = {
  github: 'https://github.com/praveen-analyze', // verified 2026-11-14
  linkedin: 'https://www.linkedin.com/in/praveen32', // supplied by Praveen 2026-11-16
  email: 'epraveen952@gmail.com', // supplied by Praveen 2026-11-16
  phone: null, // not displayed on the site
  whatsapp: '918825840357', // contact form submissions open WhatsApp to this number (supplied by Praveen 2026-11-16)
  resume: '/Praveen-Kumar-E-Resume.pdf', // supplied by Praveen 2026-11-16
}

// TODO: set the production URL once deployed (used for canonical, OG and JSON-LD in index.html)
export const siteUrl = null

export const nav = [
  { id: 'home', label: 'Home' },
  { id: 'about', label: 'About' },
  { id: 'experience', label: 'Experience' },
  { id: 'skills', label: 'Skills' },
  { id: 'projects', label: 'Projects' },
  { id: 'contact', label: 'Contact' },
]

export const navCta = "Let's Talk"

export const hero = {
  intro: "HELLO, I'M PRAVEEN KUMAR E.",
  heading: 'Building Digital Experiences That Actually Work.',
  text: "I'm a Web Developer at ZeroGravity Technologies, creating modern websites and scalable web applications using WordPress, React.js, and the MERN stack.",
  status: 'CURRENTLY WORKING — WEB DEVELOPER',
  primaryCta: 'Explore My Work',
  resumeCta: 'Download Resume',
  resumePendingCta: 'Resume coming soon',
}

// Lines typed in the hero terminal. Facts only, all from the brief.
export const terminal = [
  { cmd: 'whoami', out: 'praveen-kumar-e — Chennai, India' },
  { cmd: 'cat role.txt', out: 'Web Developer @ ZeroGravity Technologies' },
  { cmd: 'ls stack/', out: 'wordpress  elementor  react  node  express  mongodb' },
  { cmd: 'git remote -v', out: 'github.com/praveen-analyze' },
]

export const about = {
  heading: 'A little about what I do.',
  paragraphs: [
    "I'm a Web Developer based in Chennai, India, currently working at ZeroGravity Technologies.",
    'My work involves building and improving professional websites, customizing WordPress experiences, creating responsive interfaces, and enhancing website usability.',
    'I also develop full-stack applications using the MERN stack, working across frontend interfaces, backend APIs, databases, and authentication.',
    'I enjoy combining creative design with practical development to build digital experiences that are functional, accessible, and visually engaging.',
  ],
  highlights: [
    'Professional Web Development.',
    'Full Stack Application Development.',
    'Responsive UI/UX Design.',
  ],
}

export const services = {
  heading: 'What I Can Help You Build.',
  items: [
    {
      title: 'Full Stack Web Development',
      text: 'Develop complete web applications using React, Node.js, Express, and MongoDB.',
    },
    {
      title: 'Frontend Development',
      text: 'Build responsive and interactive websites using React.js and modern frontend technologies.',
    },
    {
      title: 'WordPress Development',
      text: 'Develop, customize, and improve professional WordPress websites using Elementor.',
    },
    {
      title: 'Website UI/UX Improvements',
      text: 'Enhance website layouts, responsiveness, visual hierarchy, and overall user experience.',
    },
  ],
}

export const contact = {
  heading: "Have an Idea? Let's Make It Happen.",
  text: "I'm open to Web Developer opportunities, freelance projects, and collaborations. Let's connect and build something meaningful.",
}

export const footer = {
  credit: 'Designed & Developed by Praveen Kumar E.',
  backToTop: 'Back to Top',
}
