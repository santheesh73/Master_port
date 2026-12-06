import type { Profile } from './types';

export const profile: Profile = {
  name: 'Santheesh S',
  shortName: 'Santheesh',
  headline: 'AI Software Engineer · Full-Stack Developer · Generative AI Enthusiast',
  roles: ['AI Software Engineer', 'Full-Stack Developer', 'Generative AI Enthusiast'],
  location: {
    city: 'Coimbatore',
    region: 'Tamil Nadu',
    country: 'India',
    timezone: 'Asia/Kolkata',
    tzLabel: 'IST',
  },
  status: {
    label: 'Open to internships',
    detail: 'Part-time / remote · AI Engineer, Full-Stack · available immediately',
    available: true,
  },
  education: {
    degree: 'B.Tech Artificial Intelligence & Data Science',
    institution: 'Sri Shakthi Institute of Engineering and Technology',
    city: 'Coimbatore',
    years: '2025 – 2029',
  },
  email: 'santheesh737@gmail.com',
  links: {
    linkedin: 'https://www.linkedin.com/in/santheesh-s-b154b1384/',
    linkedinHandle: 'in/santheesh-s',
    github: 'https://github.com/santheesh73',
    githubHandle: 'santheesh73',
  },
  languages: ['Tamil', 'English'],
  // TODO(santheesh): replace with your real production domain (also in index.html, robots.txt, sitemap.xml).
  siteUrl: 'https://santheesh.vercel.app',
  resumePath: '/resume.pdf',
  // TODO(santheesh): add your photo at public/images/profile.webp (square, ≥ 480px).
  photoPath: '/images/profile.webp',
  hero: {
    greeting: "Hi, I'm",
    name: 'Santheesh.',
    subheadline: 'I build AI agents that do real work — in English and in Tamil.',
    body: 'AI & Data Science undergrad shipping full-stack products: voice agents, agentic workflows and the platforms that keep them running.',
    primaryCta: 'See my work',
    secondaryCta: 'Open my résumé',
    ticker: ['TypeScript', 'React', 'Python', 'Django', 'LLMs'],
    scrollHint: 'scroll to enter the terminal',
    interactionHint: 'click the screen · grab the arm · pull the lever · drag the mug',
  },
  loader: { greetings: ['வணக்கம்', 'Hello'], booting: 'Booting the lab…' },
  stickyNote: {
    tamil: 'கற்றது கைமண் அளவு',
    english: '“What we have learned is a handful of sand.” — Avvaiyar',
  },
  contact: {
    eyebrow: '04 / Contact',
    heading: "Let's build",
    accentWord: 'something.',
    line: 'Everything about me is on this workbench. Pick things up, open the dossier, copy my card.',
    sticky: 'Open to AI / Full-Stack internships · Remote (India) · Coimbatore',
    hireRequest: 'HIRE REQUEST · AI / Full-Stack intern',
  },
  footer: {
    signoff: 'Built in Coimbatore with TypeScript, Three.js and too much filter coffee.',
    copyright: '© 2026 Santheesh S',
  },
  easterEgg: {
    trigger: 'sudo hire santheesh',
    lines: [
      '[sudo] password for recruiter: ********',
      '✓ permission granted',
      '✓ scheduling intro call…',
      '→ opening the contact desk. Thanks for asking.',
    ],
  },
};
