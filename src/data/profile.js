// Everything personal lives here. Edit this file to update the site's copy.
export const profile = {
  name: 'Samip Khatri',
  // The 3D words come from scripts/bake-glyphs.py; this is the plain-text version.
  heroWords: ['Namaste', 'World'],
  role: 'Creative developer and full-stack web developer',
  location: 'Kathmandu, Nepal',
  email: 'samip.khatri576@gmail.com',
  intro: 'I’m a creative developer building websites front to back: distinctive to look at, dependable to use.',
};

// Links with an empty `url` are left off the site until you fill them in.
export const socials = [
  { label: 'GitHub', url: 'https://github.com/khatri-samip' },
  { label: 'LinkedIn', url: '' }, // TODO: paste your LinkedIn profile URL
  { label: 'Instagram', url: '' }, // TODO: optional
].filter((s) => s.url);

export const about = {
  statement:
    'I like websites that look like nobody else’s and still work exactly as they should. Those are usually treated as two jobs. I’d rather do both.',
  blocks: [
    {
      title: 'Who I am',
      text: 'I’m Samip, a developer in Kathmandu and a BSc CSIT student. I enjoy building digital experiences that are visually distinctive, functional and interactive, and I work across the frontend and the backend to get there.',
    },
    {
      title: 'How I work',
      text: 'I start with what a page has to do, then its structure, then its look. Layout, motion and code get worked out side by side, because changing one nearly always changes the others.',
    },
    {
      title: 'What I’m learning',
      text: 'Creative coding and modern web technologies: going further with React and FastAPI, and using GSAP and Three.js to make motion that explains something.',
    },
  ],
};

export const principles = [
  {
    id: 'purpose',
    text: 'Design should have purpose.',
    note: 'If I can’t say what an element is for, it comes out.',
  },
  {
    id: 'balance',
    text: 'Functionality matters as much as appearance.',
    note: 'A beautiful form that loses your booking is a broken form.',
  },
  {
    id: 'performance',
    text: 'Performance is part of good design.',
    note: 'Waiting is the first thing a visitor experiences.',
  },
  {
    id: 'intent',
    text: 'Every interaction should feel intentional.',
    note: 'Motion should answer something you did, or show you something true.',
  },
];

export const cities = [
  { name: 'Kathmandu', zone: 'Asia/Kathmandu' },
  { name: 'Dubai', zone: 'Asia/Dubai' },
  { name: 'London', zone: 'Europe/London' },
  { name: 'New York', zone: 'America/New_York' },
  { name: 'Tokyo', zone: 'Asia/Tokyo' },
  { name: 'Sydney', zone: 'Australia/Sydney' },
];

export const sections = [
  { id: 'about', label: 'About' },
  { id: 'work', label: 'Work' },
  { id: 'skills', label: 'Skills' },
  { id: 'approach', label: 'Approach' },
  { id: 'contact', label: 'Contact' },
];
