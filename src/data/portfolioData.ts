export type SkillCategoryFilter = 'all' | 'frontend' | 'styling' | 'state' | 'backend';

export type CompanyFilter = 'all' | 'jtek' | 'ascend' | 'grepthor';

export type ProjectId = 'mysikh' | 'chillbaby' | 'royalstamp' | 'gowash';

export interface SkillGroup {
  id: string;
  category: Exclude<SkillCategoryFilter, 'all'>;
  title: string;
  icon: string;
  iconWrapperClass: string;
  hoverBorderClass: string;
  skills: { name: string; highlight?: 'cyan' }[];
}

export interface ExperienceRole {
  id: Exclude<CompanyFilter, 'all'>;
  title: string;
  company: string;
  period: string;
  isCurrent?: boolean;
  domainLabel: string;
  focusTag: string;
  accentColor: 'electric-blue' | 'violet-accent' | 'cyan-highlight';
  responsibilities: string[];
  deliverableTitle: string;
  deliverableHeading: string;
  deliverableDescription: string;
  deliverableStack: { name: string; highlight?: boolean }[];
}

export interface ProjectDetail {
  id: ProjectId;
  company: string;
  title: string;
  shortTitle: string;
  badge?: string;
  desc: string;
  summary: string;
  features: string[];
  tech: { name: string; accentClass?: string }[];
}

export interface FocusService {
  icon: string;
  title: string;
  description: string;
  accent: 'electric-blue' | 'violet-accent' | 'cyan-highlight';
}

export interface EducationItem {
  year: string;
  degree: string;
  institution: string;
  affiliation: string;
  icon: string;
  accent: 'electric-blue' | 'violet-accent';
}

export const CORE_STACK = [
  'React.js',
  'TypeScript',
  'Redux Toolkit',
  'Socket.IO',
  'Konva.js',
];

export const ABOUT_HIGHLIGHTS = [
  {
    icon: 'layers',
    title: 'Reusable Architecture',
    description:
      '6+ years structuring scalable React.js applications with modular, maintainable component systems.',
    accentClass: 'text-electric-blue',
    hoverBorderClass: 'hover:border-electric-blue',
  },
  {
    icon: 'account_tree',
    title: 'Predictable State & APIs',
    description:
      'Managing complex flows with Redux Toolkit and Context API alongside clean REST API integrations.',
    accentClass: 'text-violet-accent',
    hoverBorderClass: 'hover:border-violet-accent',
  },
  {
    icon: 'bolt',
    title: 'Performance & Real-Time',
    description:
      'Lazy loading, preventing unnecessary re-renders, reducing redundant calls, and building live Socket.IO experiences.',
    accentClass: 'text-cyan-highlight',
    hoverBorderClass: 'hover:border-cyan-highlight',
  },
  {
    icon: 'devices',
    title: 'Cross-Browser Craft',
    description:
      'Responsive mobile-to-desktop interfaces built in close collaboration with design and backend engineering teams.',
    accentClass: 'text-electric-blue',
    hoverBorderClass: 'hover:border-electric-blue',
  },
];

export const SKILL_FILTERS: { id: SkillCategoryFilter; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'frontend', label: 'Frontend' },
  { id: 'styling', label: 'Styling & UI' },
  { id: 'state', label: 'State & Real-Time' },
  { id: 'backend', label: 'Backend & Tools' },
];

export const SKILL_GROUPS: SkillGroup[] = [
  {
    id: 'frontend-core',
    category: 'frontend',
    title: 'Frontend',
    icon: 'code',
    iconWrapperClass: 'bg-primary-container text-on-primary-container',
    hoverBorderClass: 'hover:border-electric-blue',
    skills: [
      { name: 'React.js' },
      { name: 'JavaScript ES6+' },
      { name: 'TypeScript' },
      { name: 'HTML5' },
      { name: 'CSS3' },
      { name: 'jQuery' },
      { name: 'React Hooks' },
    ],
  },
  {
    id: 'frameworks-libraries',
    category: 'frontend',
    title: 'Frameworks & Libraries',
    icon: 'widgets',
    iconWrapperClass: 'bg-secondary-container text-on-secondary-container',
    hoverBorderClass: 'hover:border-violet-accent',
    skills: [
      { name: 'Next.js' },
      { name: 'Vue.js' },
      { name: 'Bootstrap' },
      { name: 'Material UI' },
      { name: 'Konva.js', highlight: 'cyan' },
    ],
  },
  {
    id: 'styling',
    category: 'styling',
    title: 'Styling',
    icon: 'palette',
    iconWrapperClass: 'bg-tertiary-container text-on-tertiary-container',
    hoverBorderClass: 'hover:border-cyan-highlight',
    skills: [
      { name: 'Sass' },
      { name: 'Styled Components' },
      { name: 'CSS Modules' },
      { name: 'Tailwind CSS' },
    ],
  },
  {
    id: 'state-realtime',
    category: 'state',
    title: 'State & Real-Time',
    icon: 'sync_alt',
    iconWrapperClass: 'bg-primary-container text-on-primary-container',
    hoverBorderClass: 'hover:border-electric-blue',
    skills: [
      { name: 'Redux' },
      { name: 'Redux Toolkit' },
      { name: 'Context API' },
      { name: 'Socket.IO', highlight: 'cyan' },
    ],
  },
  {
    id: 'backend-db',
    category: 'backend',
    title: 'Backend & Database',
    icon: 'dns',
    iconWrapperClass: 'bg-secondary-container text-on-secondary-container',
    hoverBorderClass: 'hover:border-violet-accent',
    skills: [{ name: 'Node.js' }, { name: 'Express.js' }, { name: 'MySQL' }],
  },
  {
    id: 'dev-tools',
    category: 'backend',
    title: 'Developer Tools',
    icon: 'build',
    iconWrapperClass: 'bg-tertiary-container text-on-tertiary-container',
    hoverBorderClass: 'hover:border-cyan-highlight',
    skills: [
      { name: 'Git' },
      { name: 'VS Code' },
      { name: 'Postman' },
      { name: 'npm' },
      { name: 'Yarn' },
    ],
  },
];

export const EXPERIENCE_ROLES: ExperienceRole[] = [
  {
    id: 'jtek',
    title: 'Senior React.js Developer',
    company: 'JTEK Software',
    period: 'December 2023 – Present',
    isCurrent: true,
    domainLabel: 'Real-Time Event Platform',
    focusTag: 'Frontend Leadership',
    accentColor: 'electric-blue',
    responsibilities: [
      'Led frontend development of a real-time event platform using React.js and Socket.IO.',
      'Optimized frontend performance using lazy loading.',
      'Reduced redundant API calls.',
      'Prevented unnecessary component re-renders.',
      'Collaborated with backend engineers on API integration.',
      'Resolved cross-browser UI issues.',
    ],
    deliverableTitle: 'Featured Deliverable',
    deliverableHeading: 'MySikhCommunity',
    deliverableDescription:
      'Online marketplace for events and local services with real-time messaging, vendor listings, booking calendars, and live UI updates.',
    deliverableStack: [
      { name: 'React.js' },
      { name: 'Redux Toolkit' },
      { name: 'Socket.IO', highlight: true },
    ],
  },
  {
    id: 'ascend',
    title: 'Senior React.js Developer',
    company: 'Ascend International',
    period: 'April 2023 – December 2023',
    domainLabel: 'Admin Dashboards & Konva.js Studio',
    focusTag: 'Interactive Canvas & Dashboards',
    accentColor: 'violet-accent',
    responsibilities: [
      'Developed responsive admin dashboards from client-provided designs.',
      'Defined component structures and Redux state-management approaches.',
      'Integrated RESTful APIs.',
      'Optimized Redux state management.',
      'Delivered an in-browser design studio using Konva.js.',
      'Developed production application features.',
    ],
    deliverableTitle: 'Featured Deliverables',
    deliverableHeading: 'Chill Baby & Royal Stamp',
    deliverableDescription:
      'In-browser Konva.js design studio (text/image manipulation, drag-and-drop, resize, downloads) and TypeScript document verification platform.',
    deliverableStack: [
      { name: 'React.js' },
      { name: 'TypeScript' },
      { name: 'Konva.js', highlight: true },
    ],
  },
  {
    id: 'grepthor',
    title: 'React.js Developer',
    company: 'Grepthor Software Solutions',
    period: 'February 2020 – March 2023',
    domainLabel: 'GoWash & Poligrow SPAs',
    focusTag: 'SPA & Multi-Device Engineering',
    accentColor: 'cyan-highlight',
    responsibilities: [
      'Developed and maintained single-page applications.',
      'Worked on GoWash and Poligrow applications.',
      'Implemented responsive mobile, tablet, and desktop interfaces.',
      'Integrated RESTful APIs.',
    ],
    deliverableTitle: 'Featured Deliverables',
    deliverableHeading: 'GoWash & Poligrow Foods',
    deliverableDescription:
      'Local car wash administration dashboard across multiple service locations, alongside product and order management SPA interfaces.',
    deliverableStack: [
      { name: 'React.js' },
      { name: 'JavaScript' },
      { name: 'Bootstrap' },
    ],
  },
];

export const PROJECTS: Record<ProjectId, ProjectDetail> = {
  mysikh: {
    id: 'mysikh',
    company: 'JTEK Software',
    title: 'MySikhCommunity — Online Marketplace for Events & Local Services',
    shortTitle: 'MySikhCommunity',
    badge: 'Primary Featured',
    desc: 'A real-time event and local services marketplace engineered for live collaboration, vendor discovery, and seamless event booking.',
    summary:
      'Online Marketplace for Events & Local Services. Built a real-time event and local services marketplace with live messaging, vendor listings, search filters, booking calendars, payment integration, dashboards, and live UI updates.',
    features: [
      'Real-time messaging (Socket.IO)',
      'Vendor listings',
      'Search filters',
      'Booking calendars',
      'Payment integration',
      'Dashboards & live UI updates',
    ],
    tech: [
      { name: 'React.js' },
      { name: 'Redux Toolkit' },
      { name: 'Socket.IO', accentClass: 'text-cyan-highlight' },
    ],
  },
  chillbaby: {
    id: 'chillbaby',
    company: 'Ascend International',
    title: 'Chill Baby Technologies — Admin Dashboard & Interactive Design Studio',
    shortTitle: 'Chill Baby Technologies',
    badge: 'Konva.js Highlight',
    desc: 'A responsive administration dashboard paired with an in-browser interactive design studio powered by Konva.js.',
    summary:
      'Responsive admin dashboard and in-browser interactive design studio enabling text and image manipulation, drag-and-drop, resizing, color customization, and design downloads.',
    features: [
      'Responsive admin dashboard',
      'REST API integration',
      'State management',
      'Interactive design studio (Konva.js)',
      'Text & image manipulation',
      'Drag and drop, resizing, color customization & design downloads',
    ],
    tech: [
      { name: 'React.js' },
      { name: 'Redux' },
      { name: 'Konva.js', accentClass: 'text-violet-accent' },
    ],
  },
  royalstamp: {
    id: 'royalstamp',
    company: 'Ascend International',
    title: 'Royal Stamp — Document Verification Platform',
    shortTitle: 'Royal Stamp Document Verification',
    desc: 'A TypeScript-driven React application for uploading, previewing, and organizing verified documents.',
    summary:
      'Document verification platform featuring structured document upload, high-clarity document preview, and folder-based document organization.',
    features: [
      'Document upload',
      'Document preview',
      'Folder-based document organization',
    ],
    tech: [
      { name: 'React.js' },
      { name: 'TypeScript', accentClass: 'text-cyan-highlight' },
    ],
  },
  gowash: {
    id: 'gowash',
    company: 'Grepthor Software Solutions',
    title: 'GoWash & Poligrow Foods — SPA Web Applications',
    shortTitle: 'GoWash & Poligrow Foods SPAs',
    desc: 'Single-page web applications including a local multi-branch car wash administration dashboard and product/order management interfaces.',
    summary:
      'Local car wash administration dashboard across multiple service branches alongside product and order management single-page applications built for responsive mobile, tablet, and desktop workflows.',
    features: [
      'Car wash administration dashboard for local service branches',
      'Product management interfaces',
      'Order management interfaces',
      'Responsive single-page applications',
    ],
    tech: [
      { name: 'React.js' },
      { name: 'JavaScript' },
      { name: 'jQuery' },
      { name: 'Bootstrap' },
    ],
  },
};

export const FOCUS_SERVICES: FocusService[] = [
  {
    icon: 'web',
    title: 'Frontend Development',
    description:
      'Building responsive, maintainable interfaces using React.js and modern JavaScript.',
    accent: 'electric-blue',
  },
  {
    icon: 'domain',
    title: 'Frontend Architecture',
    description:
      'Structuring scalable applications with reusable components and clean architecture.',
    accent: 'violet-accent',
  },
  {
    icon: 'speed',
    title: 'Performance Optimization',
    description:
      'Lazy loading, reducing unnecessary renders, and efficient API handling.',
    accent: 'cyan-highlight',
  },
  {
    icon: 'schema',
    title: 'State Management',
    description:
      'Managing complex application state using Redux Toolkit and Context API.',
    accent: 'electric-blue',
  },
  {
    icon: 'cell_tower',
    title: 'Real-Time Applications',
    description: 'Implementing real-time user experiences using Socket.IO.',
    accent: 'violet-accent',
  },
  {
    icon: 'draw',
    title: 'Interactive UI Development',
    description: 'Building interactive visual experiences using Konva.js.',
    accent: 'cyan-highlight',
  },
];

export const EDUCATION_ITEMS: EducationItem[] = [
  {
    year: '2019',
    degree: 'B.Tech – Electronics & Communication Engineering (ECE)',
    institution: 'Usha Rama College of Engineering & Technology',
    affiliation: 'JNTUK Affiliated',
    icon: 'school',
    accent: 'electric-blue',
  },
  {
    year: '2016',
    degree: 'Diploma – Electronics & Communication Engineering',
    institution: 'A.A.N.M & V.V.R.S.R Polytechnic',
    affiliation: 'SBTET',
    icon: 'workspace_premium',
    accent: 'violet-accent',
  },
];

export const CONTACT_INFO = {
  email: 'venkatdev0807@gmail.com',
  phoneDisplay: '+91 78422 01307',
  phoneHref: 'tel:+917842201307',
  location: 'Hyderabad, India',
};
