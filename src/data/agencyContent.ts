export interface ServiceItem {
  id: string;
  index: string;
  title: string;
  summary: string;
  deliverables: string;
  metric: string;
  icon: 'globe' | 'box' | 'layers' | 'zap' | 'shield' | 'compass';
}

export interface PortfolioItem {
  id: string;
  index: string;
  title: string;
  category: string;
  year: string;
  image: string;
  summary: string;
  challenge: string;
  solution: string;
  metrics: { label: string; value: string }[];
  stack: string;
}

export interface ProcessStep {
  id: string;
  number: string;
  title: string;
  duration: string;
  description: string;
  artifact: string;
}

export interface PricingTier {
  id: string;
  name: string;
  price: string;
  cadence: string;
  description: string;
  features: string[];
  ctaLabel: string;
  featured?: boolean;
}

export const AGENCY_SERVICES: ServiceItem[] = [
  {
    id: 'flagship-sites',
    index: '01',
    title: 'Flagship Agency Websites',
    summary:
      'Bespoke brand websites engineered with architectural typography, smooth scroll choreography, and conversion-focused page structures.',
    deliverables: 'Custom UI · Responsive Build · CMS Setup',
    metric: 'Sub-1.2s LCP target',
    icon: 'globe',
  },
  {
    id: '3d-webgl',
    index: '02',
    title: 'Interactive 3D & WebGL',
    summary:
      'Real-time Three.js product viewports, cloud topology visualizations, custom GLSL shaders, and damped camera storytelling.',
    deliverables: 'Three.js · GLSL Shaders · Fallback Pipeline',
    metric: '60 fps GPU budget',
    icon: 'box',
  },
  {
    id: 'cloud-web-apps',
    index: '03',
    title: 'Cloud-Native Web Apps',
    summary:
      'Full-stack React and TypeScript platforms deployed across global edge networks with automated CI pipelines and clean API layers.',
    deliverables: 'React / TS · Edge Functions · API Architecture',
    metric: '99.98% uptime design',
    icon: 'layers',
  },
  {
    id: 'motion-systems',
    index: '04',
    title: 'Motion & Scroll Direction',
    summary:
      'Synchronized GSAP ScrollTrigger timelines, 3D perspective reveals, and accessible reduced-motion states built as reusable systems.',
    deliverables: 'GSAP Timelines · Micro-Interactions · A11y',
    metric: 'Compositor-only motion',
    icon: 'zap',
  },
  {
    id: 'performance-edge',
    index: '05',
    title: 'Speed & Core Web Vitals',
    summary:
      'Bundle auditing, adaptive asset pipelines, edge caching, and strict shader optimization so heavy visuals feel effortless on mobile.',
    deliverables: 'Asset Strategy · Edge Caching · Telemetry',
    metric: '95+ Lighthouse goal',
    icon: 'shield',
  },
  {
    id: 'brand-systems',
    index: '06',
    title: 'Design Systems & Scale',
    summary:
      'Modular token libraries, multi-page component kits, and documentation so your marketing team ships new launches in hours.',
    deliverables: 'Design Tokens · Component Kit · Docs',
    metric: 'Zero style drift',
    icon: 'compass',
  },
];

export const PORTFOLIO_ITEMS: PortfolioItem[] = [
  {
    id: 'ariston-wealth',
    index: '01',
    title: 'Ariston Wealth Platform',
    category: 'Fintech Web App',
    year: '2026',
    image: '/src/assets/images/portfolio_fintech_platform_1798806879945.jpg',
    summary:
      'Private portfolio portal blending crisp financial clarity with dark obsidian surface restraint and interactive champagne-gold telemetry charts.',
    challenge:
      'Legacy client dashboards felt fragmented across mobile and desktop, causing low weekly advisor engagement.',
    solution:
      'Rebuilt the entire web experience on a unified React design system with animated SVG time-series views and instant regional edge caching.',
    metrics: [
      { label: 'Session Duration', value: '+64%' },
      { label: 'Load Time', value: '0.9s' },
      { label: 'Client Adoption', value: '91%' },
    ],
    stack: 'React · TypeScript · Tailwind · Edge API',
  },
  {
    id: 'orbital-cloud',
    index: '02',
    title: 'Orbital Cloud Topology',
    category: '3D Infrastructure Showcase',
    year: '2026',
    image: '/src/assets/images/portfolio_cloud_console_1798806878991.jpg',
    summary:
      'Interactive global cloud computing visualization mapping multi-region compute clusters with curved optical fiber links and live node inspection.',
    challenge:
      'Enterprise buyers struggled to grasp the latency advantage of a distributed edge architecture from flat slide decks.',
    solution:
      'Engineered a procedural Three.js mesh globe with custom GLSL pulse arcs, camera presets, and adaptive software-WebGL fallbacks.',
    metrics: [
      { label: 'Demo Bookings', value: '+142%' },
      { label: 'Frame Budget', value: '16ms' },
      { label: 'Bounce Rate', value: '-38%' },
    ],
    stack: 'Three.js · GLSL · GSAP · Vite',
  },
  {
    id: 'maison-horlogerie',
    index: '03',
    title: 'Maison Horlogerie',
    category: 'Luxury Commerce',
    year: '2025',
    image: '/src/assets/images/portfolio_luxury_ecommerce_1798806881937.jpg',
    summary:
      'Editorial timepiece flagship built for tactile photography, disciplined whitespace, and effortless private-appointment conversion.',
    challenge:
      'High-ticket collectors abandoned standard product grids that lacked the atmosphere of a physical salon.',
    solution:
      'Crafted a scroll-paced digital gallery with subtle perspective depth transitions, rapid media preloading, and a concise booking drawer.',
    metrics: [
      { label: 'Salon Inquiries', value: '+88%' },
      { label: 'Conversion Lift', value: '+31%' },
      { label: 'CLS Score', value: '0.00' },
    ],
    stack: 'React · GSAP ScrollTrigger · Headless CMS',
  },
  {
    id: 'aether-pavilion',
    index: '04',
    title: 'Aether Spatial Pavilion',
    category: 'Architectural Experience',
    year: '2026',
    image: '/src/assets/images/portfolio_spatial_agency_1798806880187.jpg',
    summary:
      'Virtual exhibition website combining smoked-glass geometric staging, volumetric light cues, and crisp spatial navigation for an international studio.',
    challenge:
      'Translating physical pavilion architecture into a browser experience without long load times or confusing controls.',
    solution:
      'Paired lightweight procedural depth layers with scroll-linked perspective choreography and instant keyboard-accessible project views.',
    metrics: [
      { label: 'Avg. Time on Site', value: '4m 18s' },
      { label: 'Asset Weight', value: '1.8 MB' },
      { label: 'Press Features', value: '14' },
    ],
    stack: 'Three.js · GSAP · TypeScript · CDN',
  },
];

export const PROCESS_STEPS: ProcessStep[] = [
  {
    id: 'discovery',
    number: '01',
    title: 'Architecture & Strategy',
    duration: 'Week 1',
    description:
      'We define positioning, narrative flow, performance budgets, and the exact 3D visual focal point so every animation serves a business goal.',
    artifact: 'Sitemap, Wireflow & Motion Spec',
  },
  {
    id: 'art-direction',
    number: '02',
    title: 'Visual & 3D Prototyping',
    duration: 'Week 2',
    description:
      'We craft the obsidian-and-gold design system, typography hierarchy, and interactive Three.js hero prototype for real-device review.',
    artifact: 'Design System & Live 3D Prototype',
  },
  {
    id: 'engineering',
    number: '03',
    title: 'Full-Stack & Motion Build',
    duration: 'Weeks 3–4',
    description:
      'Production React and TypeScript engineering synchronized with GSAP ScrollTrigger timelines, custom shaders, and responsive fallbacks.',
    artifact: 'Staging Build & CMS Integration',
  },
  {
    id: 'tuning',
    number: '04',
    title: 'Performance & Launch',
    duration: 'Week 5',
    description:
      'Core Web Vitals optimization, reduced-motion checks, SEO structured metadata, and edge deployment with ongoing post-launch support.',
    artifact: 'Global Edge Launch & Handover',
  },
];

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'launch',
    name: 'Launch Foundation',
    price: '$3,500',
    cadence: 'per project',
    description:
      'Ideal for ambitious studios and startups needing a crisp, high-converting flagship site with refined motion polish.',
    features: [
      'Up to 5 custom responsive pages',
      'GSAP scroll reveals & hover tilt interactions',
      'Mobile-first typography & Core Web Vitals tuning',
      'Contact form with validation & email routing',
      '2 rounds of design & engineering refinement',
    ],
    ctaLabel: 'Select Launch',
  },
  {
    id: 'cinema-3d',
    name: 'Cinematic 3D Flagship',
    price: '$7,800',
    cadence: 'per project',
    description:
      'Our signature full-website 3D experience combining a custom Three.js hero scene with unified scroll choreography across every section.',
    features: [
      'Bespoke interactive Three.js 3D hero scene',
      'Global gold particle depth field & GLSL shaders',
      'Full ScrollTrigger 3D transitions across all sections',
      'Interactive portfolio previews & custom CMS',
      'Adaptive mobile & reduced-motion engineering',
    ],
    ctaLabel: 'Book Signature Build',
    featured: true,
  },
  {
    id: 'enterprise',
    name: 'Enterprise Platform',
    price: 'Custom',
    cadence: 'tailored scope',
    description:
      'Multi-region web platforms, custom cloud visualizations, dedicated design systems, and ongoing technical partnership.',
    features: [
      'Multi-page web application & cloud architecture',
      'Real-time data & interactive node visualizations',
      'Dedicated design tokens & component library',
      'Security review, SSO & global edge deployment',
      'Priority quarterly sprint retainer options',
    ],
    ctaLabel: 'Discuss Scope',
  },
];
