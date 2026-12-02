// All portfolio content lives here — edit this file to update the site.

// Images are served from the current live portfolio. To self-host them,
// copy the files into /public and set ASSET_BASE to ''.
export const ASSET_BASE = 'https://mohamedalihamroun.vercel.app';
export const asset = (path: string) => ASSET_BASE + encodeURI(path);

export const profile = {
  name: 'Mohamed Ali Hamroun',
  first: 'Mohamed Ali',
  last: 'Hamroun',
  role: 'Full-Stack Developer & Systems Engineer',
  location: 'Sousse, Tunisia',
  badge: 'Engineering Graduate · Class of 2026',
  photo: '/profile.jpg',
  intro:
    'I build things from the ground up — from custom JavaScript frameworks to lightweight database engines in Go.',
  about: [
    'I work at the intersection of high-level application architecture and low-level performance optimization. My work spans framework engineering, LSM-tree storage internals, real-time collaboration systems and AI-driven automation.',
    'Along the way: multiple hackathon podiums, open-source packages on npm, React.js training sessions, and leading GDG On Campus EPI as a Core Team Member.'
  ],
  quote:
    "Engineering is not just about solving problems; it's about the elegance of the architecture that survives them."
};

export const socials = [
  { label: 'GitHub', href: 'https://github.com/mohamedx2', handle: '@mohamedx2' },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/mohamed-ali-hamroun-486573314/',
    handle: 'in/mohamed-ali-hamroun'
  },
  { label: 'npm', href: 'https://www.npmjs.com/package/baraqex', handle: 'baraqex' },
  { label: 'Website', href: 'https://www.mohamedalihamroun.me', handle: 'mohamedalihamroun.me' }
];

export type Category = 'Frameworks' | 'AI' | 'Systems' | 'SaaS';

export interface Project {
  id: string;
  name: string;
  subtitle: string;
  category: Category;
  tag: string;
  image: string;
  description: string;
  stack: string[];
  links: { label: string; href: string }[];
  flagship?: boolean;
}

export const projects: Project[] = [
  {
    id: 'baraqex',
    name: 'Baraqex',
    subtitle: 'Full-stack JavaScript framework',
    category: 'Frameworks',
    tag: 'Flagship · Open source',
    image: '/logo.png',
    flagship: true,
    description:
      'A custom JS/TS framework with a reactive JSX rendering engine, SSR with hydration, file-based routing and first-class Go → WebAssembly integration. Published on npm with live docs — and the framework this very site runs on.',
    stack: ['TypeScript', 'JSX engine', 'SSR', 'WebAssembly', 'File routing', 'Reactivity'],
    links: [
      { label: 'Live', href: 'https://www.baraqex.tech' },
      { label: 'npm', href: 'https://www.npmjs.com/package/baraqex' },
      { label: 'GitHub', href: 'https://github.com/mohamedx2/baraqex' }
    ]
  },
  {
    id: 'dbgo',
    name: 'DBGO',
    subtitle: 'Lightweight database engine',
    category: 'Systems',
    tag: 'Systems programming',
    image: "/Capture d'écran 2026-07-18 210504.png",
    description:
      'A database engine written in Go with transactions, a REST API and CLI tooling — storage and indexing built from first principles.',
    stack: ['Go', 'Transactions', 'Storage engine', 'REST API', 'CLI'],
    links: [
      { label: 'Live', href: 'https://dbgo.vercel.app' },
      { label: 'GitHub', href: 'https://github.com/mohamedx2/dbgo' }
    ]
  },
  {
    id: 'coffre',
    name: 'Coffre-Fort Documentaire',
    subtitle: 'AI secure document platform',
    category: 'AI',
    tag: 'AI & security',
    image: "/Capture d'écran 2026-07-18 223432.png",
    description:
      'Document management with fully local AI: Ollama + Mistral 7B for extraction and summarization, access control, audit logging, Docker and GPU acceleration.',
    stack: ['Ollama', 'Mistral 7B', 'Docker', 'Access control', 'Audit logging'],
    links: [{ label: 'GitHub', href: 'https://github.com/mohamedx2/coffre-fort-documentaire' }]
  },
  {
    id: 'renault',
    name: 'Renault Axis',
    subtitle: 'OCR & enterprise platform',
    category: 'SaaS',
    tag: 'Enterprise SaaS',
    image: '/renault.png',
    description:
      'A multi-tenant enterprise platform with OCR pipelines for industrial document workflows, organised as an Nx monorepo.',
    stack: ['Nx monorepo', 'OCR pipelines', 'Node.js', 'Multi-tenant'],
    links: [{ label: 'GitHub', href: 'https://github.com/mohamedx2/modulisation-project' }]
  },
  {
    id: 'whiteboard',
    name: 'Collaborative Whiteboard',
    subtitle: 'Real-time drawing SaaS',
    category: 'SaaS',
    tag: 'Real-time collaboration',
    image: "/Capture d'écran 2026-07-18 205105.png",
    description:
      'An Excalidraw-inspired canvas with Socket.io sync, event sourcing, undo/redo, Redis caching, authentication and PostgreSQL persistence.',
    stack: ['Socket.io', 'Event sourcing', 'Redis', 'PostgreSQL'],
    links: [{ label: 'GitHub', href: 'https://github.com/mohamedx2/white-board' }]
  },
  {
    id: 'n8n',
    name: 'N8N Project Generator',
    subtitle: 'AI workflow builder',
    category: 'AI',
    tag: 'AI automation',
    image: "/Capture d'écran 2026-07-18 223901.png",
    description:
      'Turns natural-language prompts into complete n8n Docker projects — workflows, env configs and deployment setups — using local LLM inference.',
    stack: ['Python', 'n8n', 'LLM inference', 'Docker'],
    links: [{ label: 'GitHub', href: 'https://github.com/mohamedx2/sdk-agent' }]
  },
  {
    id: 'hamroun-express',
    name: 'Hamroun-Express',
    subtitle: 'Node.js backend framework',
    category: 'Frameworks',
    tag: 'Framework engineering',
    image: "/Capture d'écran 2026-07-18 223020.png",
    description:
      'A lightweight Express-style backend framework with custom routing, a middleware pipeline and extensibility hooks.',
    stack: ['Node.js', 'TypeScript', 'Routing', 'Middleware'],
    links: [{ label: 'GitHub', href: 'https://github.com/mohamedx2/hamroun-express' }]
  }
];

export const hackathons = [
  { place: 1, name: 'Survive Hackathon', org: 'Club Apple EPI', date: 'Feb 12–13, 2026', image: '/IMG_8581-56.JPG' },
  { place: 2, name: 'Coding Moon Hackathon', org: 'Club Microsoft EPI', date: 'Feb 13–14, 2026', image: '/1771507509325.jpg' },
  { place: 2, name: 'Digital Minds Hackathon', org: 'EPI COPRO', date: 'Feb 14–15, 2026', image: '/1771507509441.jpg' },
  { place: 2, name: 'Fanous El Code', org: 'Competition', date: 'Apr 2026', image: '/IMG-20260415-WA0000.jpg' },
  { place: 3, name: 'VibeShift Hackathon', org: 'GDG Sousse × ISET Sousse', date: 'May 9, 2026', image: '/1779015325352 (1).jpg' },
  { place: 2, name: '2Fast Problem-Solving', org: 'Competition', date: 'Nov 25, 2025', image: '/1771507509790.jpg' }
];

export const education = [
  {
    school: 'École Polytechnique Internationale Privée de Sousse (EPI)',
    degree: 'Engineering Degree in Computer Science',
    place: 'Sousse',
    note: 'Class of 2026'
  },
  {
    school: 'Higher Institute of Computer Science of Mahdia',
    degree: "Bachelor's Degree in Computer Science",
    place: 'Mahdia',
    note: 'Graduated with honors'
  },
  {
    school: 'Lycée Aboulkacem Chebbi',
    degree: 'Baccalaureate in Computer Science',
    place: 'Medenine',
    note: ''
  }
];

// Teaching & training moments with a short vertical reel (9:16 video).
export const reels = [
  {
    id: 'digital-minds',
    kind: 'Trainer',
    title: 'React.js Trainer — Digital Minds Workshop',
    date: 'February 2026',
    detail:
      'Led an advanced React.js session on component composition, performance optimization and production-grade frontend development.',
    video: '/AQN349P0g9fTYqNvjWuKgQyFPUtlcUv5NB8LRkw1fgscBNgyeB2nxOhVCXIeM1Zkuh7VnQY9C2Odu5faFVQy3LfM2gL6nQRzOBC-Dug.mp4'
  },
  {
    id: 'mern',
    kind: 'Training',
    title: 'Web Development with the MERN Stack',
    date: 'April 2025',
    detail:
      'Practical full-stack training with MongoDB, Express.js, React.js and Node.js — including authentication flows and production deployment.',
    video: '/VID-20250503-WA0008(2).mp4'
  }
];

export const recognition = [
  {
    kind: 'Leadership',
    title: 'GDG On Campus EPI — Core Team Member',
    detail: '2025–2026 · Organising technical events on software, AI, cloud and open source.'
  },
  {
    kind: 'Certification',
    title: 'AWS Academy Graduate — Cloud Foundations',
    detail: 'Cloud concepts, AWS services, security, architecture and deployment.',
    href: 'https://www.credly.com/badges/b4fbc187-cb9e-4278-9e51-a32a38c8bec6/'
  },
  {
    kind: 'Trainer',
    title: 'HackMingle 3 (ISIMA) — Introduction to React.js',
    detail:
      'December 2025 · Hands-on workshop on component architecture, state management, hooks and modern frontend patterns.'
  }
];

export const skills = [
  { group: 'Languages', items: ['TypeScript', 'Go', 'Python', 'Rust', 'Nim', 'SQL', 'Node.js'] },
  { group: 'Frameworks', items: ['React', 'Next.js', 'SolidJS', 'Express', 'Socket.io', 'LangChain'] },
  { group: 'Infrastructure', items: ['Docker', 'Kubernetes', 'AWS', 'PostgreSQL', 'Redis', 'Nx', 'Git'] },
  {
    group: 'Deep dives',
    items: ['Framework engineering', 'LSM trees', 'SSR / hydration', 'Event sourcing', 'AI agents', 'OCR']
  }
];

export const focus = [
  {
    n: '01',
    title: 'Framework engineering',
    text: 'Rendering engines, reactivity, routing and the developer experience on top of them.'
  },
  {
    n: '02',
    title: 'AI & automation',
    text: 'Local LLM inference pipelines and multi-agent orchestration that stay on your hardware.'
  },
  {
    n: '03',
    title: 'Storage internals',
    text: 'B-trees, LSM trees and write-ahead logging — how data really lands on disk.'
  }
];
