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
    detail: 'Part-time or remote AI and full-stack roles. I can start now.',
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
    subheadline: 'I build AI agents that do real work, in English and in Tamil.',
    body: 'I’m studying AI and Data Science in Coimbatore, and I build full-stack products: voice agents, agent workflows, and the platforms they run on.',
    primaryCta: 'See my work',
    secondaryCta: 'Open my résumé',
    ticker: ['TypeScript', 'React', 'Python', 'Django', 'LLMs'],
    scrollHint: 'Scroll to sit down',
    interactionHint: 'Everything on the desk can be clicked or dragged.',
  },
  loader: { greetings: ['Hello'], booting: 'Loading' },
  about: {
    heading: 'A bit about me',
    paragraphs: [
      'I’m Santheesh. I’m studying for a B.Tech in Artificial Intelligence and Data Science at Sri Shakthi Institute of Engineering and Technology in Coimbatore (2025 to 2029).',
      'Most of what I build is AI agents that need to be trusted with real actions: a voice agent that works in Tamil, an agent that helps people appeal rejected insurance claims, a reviewer for codebases, and an incident-response platform.',
      'I speak Tamil and English, and I’m looking for a part-time or remote internship in AI or full-stack engineering.',
    ],
    facts: [
      { k: 'Based in', v: 'Coimbatore, India' },
      { k: 'Studying', v: 'B.Tech AI & Data Science' },
      { k: 'Languages', v: 'Tamil, English' },
      { k: 'Looking for', v: 'AI or full-stack internships' },
    ],
    photoAlt: 'Santheesh sitting on a teal sofa by a window, looking outside.',
    caption: 'Me, by the window.',
  },
  contact: {
    eyebrow: 'Contact',
    heading: 'Say',
    accentWord: 'hello.',
    line: 'Email is the quickest way to reach me. You can also write here, and it will open in your mail app.',
  },
  footer: {
    signoff: 'Built in Coimbatore with TypeScript and React.',
    copyright: '© 2026 Santheesh S',
  },
};
