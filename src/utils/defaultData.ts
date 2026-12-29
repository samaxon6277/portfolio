import { 
  DirectoryTeamMember, FounderDetails, CompanyDetails, 
  CaseStudy, PricingPlan, JobListing, Testimonial 
} from '../types';

export const DEFAULT_FOUNDER: FounderDetails = {
  photoUrl: '/logo.png',
  name: 'Mohd Samar',
  designation: 'Founder & Lead Engineer',
  bio: 'Mohd Samar is a full-stack engineer and product designer building responsive web applications, custom booking calculators, and business workflow automations for growing Indian businesses.',
  story: 'SamaXon Digital Solutions was started with a practical observation: most small and mid-sized business websites rely on slow page builders, heavy plugins, and generic templates that fail to convert visitors into leads. By writing clean React and TypeScript code and delivering a clickable live demo in 48 hours, SamaXon lets founders evaluate real working software before committing to a long development timeline.',
  mission: 'To build fast, cleanly designed custom websites, applications, and workflow automations that businesses own completely with no vendor lock-in.',
  vision: 'To deliver practical, honest digital engineering where founders see real working software in 48 hours instead of weeks of slide decks.',
  message: 'At SamaXon, we focus on clean design, fast mobile performance, and direct lead capture connected to your WhatsApp, email, or CRM. When you work with us, you speak directly with the engineer building your system.',
  experience: [
    'Founder & Lead Engineer, SamaXon Digital Solutions (Delhi-NCR)',
    'Full-Stack React, TypeScript & Node.js Application Architecture',
    'WhatsApp, Telegram & CRM Workflow Automation Engineering'
  ],
  achievements: [
    'Built a library of free browser-based business, developer, and SEO utilities on samaxon.site',
    'Engineered 48-hour clickable demo workflow for service businesses and clinics',
    'Full source code, repository, and domain ownership handoff on every client project'
  ],
  socialLinks: {
    linkedin: 'https://www.linkedin.com/in/mohd-samar-97782a458/',
    twitter: 'https://twitter.com/samaxon',
    email: 'samaxonofficial@gmail.com'
  }
};

export const DEFAULT_TEAM: DirectoryTeamMember[] = [
  {
    id: 'team-1',
    name: 'Mohd Samar',
    photoUrl: '/logo.png',
    position: 'Founder & Lead Full-Stack Engineer',
    department: 'Leadership',
    experience: 'Founder-Led',
    skills: ['React', 'TypeScript', 'Supabase', 'Node.js', 'Systems Automation', 'API Design'],
    socialLinks: {
      linkedin: 'https://www.linkedin.com/in/mohd-samar-97782a458/',
      email: 'samaxonofficial@gmail.com'
    },
    status: 'Show',
    sortOrder: 1
  }
];

export const DEFAULT_COMPANY: CompanyDetails = {
  overview: 'SamaXon Digital Solutions is a founder-led custom web, app, and AI automation studio based in Delhi-NCR, India. We replace slow, fragile templates with clean, fast React & TypeScript websites, web applications, and automated workflows — starting with a clickable live demo in 48 hours.',
  mission: 'To build fast, cleanly designed custom websites, applications, and workflow automations that businesses own completely with no vendor lock-in.',
  vision: 'To deliver practical, honest digital engineering where founders see real working software in 48 hours instead of weeks of slide decks.',
  coreValues: [
    {
      title: 'Transparent Ownership',
      description: 'We write cleanly documented TypeScript and React code and transfer 100% repository and domain ownership directly to our clients.',
      iconName: 'Shield'
    },
    {
      title: 'Fast Load Times',
      description: 'Bloated plugins and heavy builders hurt mobile conversion. We build lightweight interfaces engineered to load quickly on Indian 4G and 5G networks.',
      iconName: 'Zap'
    },
    {
      title: 'Conversion-First UI',
      description: 'Every page is organized around clear hierarchy, mobile readability, and direct inquiry or WhatsApp routing so visitors know what to do next.',
      iconName: 'Target'
    },
    {
      title: 'Practical Automations',
      description: 'We connect your forms directly to WhatsApp, Telegram, email, or CRM sheets so new leads receive replies in minutes rather than hours.',
      iconName: 'Cpu'
    }
  ],
  workingProcess: [
    {
      step: '01',
      title: 'Architectural Scoping & Blueprints',
      description: 'We analyze your current visual positioning, team workflows, and digital gaps. We define a precise visual layout, schema layout, and background automation map, resulting in a firm project scope statement.'
    },
    {
      step: '02',
      title: 'Premium Styling & Design Prototyping',
      description: 'Our Design Studio maps brand assets, selects clean typography pairings, and prepares Tactile Soft-3D Light UI layouts tailored to your audience.'
    },
    {
      step: '03',
      title: 'Custom High-Performance Compilation',
      description: 'We code your application from the ground up using React, Vite, and Tailwind CSS. No bloated builders or fragile plugins.'
    },
    {
      step: '04',
      title: 'Automatic Systems & API Sync',
      description: 'We set up real-time background automation hooks so incoming leads synchronize to your admin dashboard, email inbox, and WhatsApp or Telegram notifications.'
    },
    {
      step: '05',
      title: 'Technical SEO Structuring & Launch',
      description: 'We deploy JSON-LD structured schema, configure sitemaps and robots rules, and launch your application on global edge servers.'
    }
  ],
  industriesServed: [
    'Boutique Hotels & Heritage Properties',
    'Wedding Venues & Banquet Halls',
    'Healthcare Clinics & Dental Practices',
    'Fitness Studios & Wellness Clubs',
    'B2B Service Firms & Consultancies',
    'Educational Institutes & Coaching Centers',
    'Interior Design & Architecture Studios',
    'Restaurants & Hospitality Groups'
  ]
};

export const DEFAULT_CASE_STUDIES: CaseStudy[] = [
  {
    id: 'case-1',
    clientName: 'Event Venue & Banquet Booking Platform (Reference Architecture)',
    industry: 'Banquet Hall & Event Spaces',
    beforeState: 'Relying on listing directories and static PDF brochures with no interactive per-plate package estimator or direct date availability inquiry flow.',
    afterState: 'A custom venue showcase featuring an interactive per-plate menu configurator, hall capacity selector, and direct WhatsApp inquiry dispatch.',
    results: [
      'Interactive per-plate budget estimator for event planners',
      'Direct WhatsApp & CRM inquiry routing with package breakdown',
      '100% source code ownership with zero ongoing platform commission'
    ],
    testimonial: {
      quote: "Interactive menu estimation and direct slot inquiry make it much easier for families to plan event budgets clearly before visiting the venue.",
      author: "Reference Architecture",
      role: "Hospitality & Events Module",
      photoUrl: '/logo.png'
    },
    screenshotUrl: '/og-image.jpg',
    sortOrder: 1
  },
  {
    id: 'case-2',
    clientName: 'Boutique Resort Direct Booking Showcase (Reference Architecture)',
    industry: 'Resorts & Boutique Stays',
    beforeState: 'Slow mobile gallery pages with uncompressed images and no direct room comparison or seasonal inquiry flow.',
    afterState: 'A fast, mobile-first resort web application with room category comparison, seasonal tariff calculators, and direct booking inquiry capture.',
    results: [
      'Responsive WebP gallery optimized for mobile networks',
      'Room category and amenity comparison matrix',
      'Direct reservation inquiry routing without third-party markups'
    ],
    testimonial: {
      quote: "Built to help boutique properties present their rooms clearly on mobile devices and capture direct guest inquiries.",
      author: "Reference Architecture",
      role: "Resort & Stay Module",
      photoUrl: '/logo.png'
    },
    screenshotUrl: '/og-image.jpg',
    sortOrder: 2
  },
  {
    id: 'case-3',
    clientName: 'Fitness Studio & Clinic Slot Scheduler (Reference Architecture)',
    industry: 'Fitness & Healthcare Clinics',
    beforeState: 'Manual trial pass coordination and appointment scheduling over phone calls and scattered chat threads.',
    afterState: 'Interactive membership tier cards, trial pass registration, and structured trainer or consultation slot booking.',
    results: [
      'Automated trial pass and appointment inquiry capture',
      'Clear membership and service tier comparison cards',
      'Instant team notification via WhatsApp and admin dashboard'
    ],
    testimonial: {
      quote: "Designed to streamline appointment bookings and trial registrations for local clinics, gyms, and studios.",
      author: "Reference Architecture",
      role: "Scheduling & Membership Module",
      photoUrl: '/logo.png'
    },
    screenshotUrl: '/og-image.jpg',
    sortOrder: 3
  }
];

export const DEFAULT_TESTIMONIALS: Testimonial[] = [];

export const DEFAULT_PRICING: PricingPlan[] = [
  {
    id: 'price-starter',
    name: 'Starter Business Website',
    eyebrow: 'Launch & Local Lead-Gen',
    price: 'From ₹15,000',
    priceRange: 'Typical range: ₹15,000 – ₹30,000',
    subtitle: 'Ideal for clinics, consultants, studios, and local businesses needing a fast, high-trust online presence.',
    features: [
      '48-hour clickable live preview before commitment',
      'Up to 5 custom mobile-first responsive pages',
      'Built-in technical SEO, OpenGraph & Schema.org markup',
      'Direct contact form + one-tap WhatsApp routing',
      'Domain connection, SSL & 100% source code handover'
    ],
    popular: false,
    deliveryTime: '48h Demo · 7–10 Days Launch',
    ctaLabel: 'Request Starter Demo',
    budgetParam: '₹15k–₹30k',
    sortOrder: 1,
    category: 'website'
  },
  {
    id: 'price-growth',
    name: 'Growth / Custom Web System',
    eyebrow: 'Growing Businesses',
    price: 'From ₹35,000',
    priceRange: 'Typical range: ₹35,000 – ₹75,000',
    subtitle: 'Multi-page platform with custom booking flows, lead routing, payment gateway, and admin content controls.',
    features: [
      '48-hour clickable live preview before commitment',
      'Up to 12 custom pages & interactive calculators or forms',
      'Custom admin panel to update leads & content',
      'Instant WhatsApp, Telegram & email lead alerts',
      'Core Web Vitals speed tuning + 30 days post-launch support'
    ],
    popular: true,
    deliveryTime: '48h Demo · 2–3 Weeks Launch',
    ctaLabel: 'Request Growth Demo',
    budgetParam: '₹35k–₹75k',
    sortOrder: 2,
    category: 'website'
  },
  {
    id: 'price-custom',
    name: 'Web App / Mobile App / AI Automation',
    eyebrow: 'Full-Stack & AI',
    price: 'From ₹80,000',
    priceRange: 'Typical range: ₹80,000 – ₹2,00,000+',
    subtitle: 'Cross-platform mobile apps, multi-role SaaS portals, or custom AI workflow pipelines built for scale.',
    features: [
      '48-hour interactive screen & flow prototype',
      'Custom web or mobile-ready app with cloud database',
      'User sign-in, client portals & role-based dashboards',
      'Payment gateways, API integrations & AI workflow automations',
      '30-day post-launch engineering warranty'
    ],
    popular: false,
    deliveryTime: '48h Prototype · 3–6 Weeks',
    ctaLabel: 'Discuss Custom Scope',
    budgetParam: '₹80k+',
    sortOrder: 3,
    category: 'app'
  }
];

export const DEFAULT_JOBS: JobListing[] = [
  {
    id: 'job-consultant',
    title: 'Growth & Outreach Associate',
    department: 'Sales',
    experienceLevel: 'Mid-to-Senior (2+ Years)',
    salaryRange: '₹40,000 – ₹60,000/mo',
    type: 'Full-time',
    location: 'Remote',
    description: 'Help our founder-led studio connect with local businesses needing custom websites, booking systems, or workflow automation. You will listen to client goals, share proposals, and coordinate follow-ups.',
    requirements: [
      'Clear written and spoken communication in English and Hindi.',
      'Practical understanding of websites, lead capture, and simple automation tools.',
      'Experience in client relations, consulting, or business outreach.',
      'Comfortable speaking with business owners on WhatsApp, Zoom, or phone.',
      'Organized with follow-ups and clear written notes.'
    ],
    benefits: [
      'Monthly base pay plus clear commission per completed project kickoff',
      'Remote-first work with flexible hours',
      'Direct collaboration with the studio founder'
    ],
    status: 'Open',
    createdAt: '2026-06-15'
  }
];

export const LOCAL_SEO_REGIONS = [
  {
    city: 'Noida',
    slug: 'noida',
    address: 'Delhi-NCR, India (Serving Noida & Greater Noida)',
    summary: 'Custom business websites, web applications, and workflow automation services for founders and teams across Noida.',
    stats: { projects: 0, clients: 0, avgSpeed: 'Fast' }
  },
  {
    city: 'Gurugram',
    slug: 'gurgaon',
    address: 'Delhi-NCR, India (Serving Gurugram & Haryana)',
    summary: 'Custom websites, booking engines, and AI workflow automations built for startups and service businesses in Gurugram.',
    stats: { projects: 0, clients: 0, avgSpeed: 'Fast' }
  },
  {
    city: 'Delhi',
    slug: 'delhi',
    address: 'Delhi-NCR, India (Serving New Delhi)',
    summary: 'Fast, mobile-first business websites, clinic portals, and studio portfolios built across New Delhi.',
    stats: { projects: 0, clients: 0, avgSpeed: 'Fast' }
  },
  {
    city: 'Ghaziabad',
    slug: 'ghaziabad',
    address: 'Delhi-NCR, India (Serving Ghaziabad)',
    summary: 'Custom websites and automated lead capture systems for local clinics, schools, and growing businesses in Ghaziabad.',
    stats: { projects: 0, clients: 0, avgSpeed: 'Fast' }
  },
  {
    city: 'Faridabad',
    slug: 'faridabad',
    address: 'Delhi-NCR, India (Serving Faridabad)',
    summary: 'Custom web systems, client dashboards, and local SEO engineering for businesses in Faridabad.',
    stats: { projects: 0, clients: 0, avgSpeed: 'Fast' }
  }
];
