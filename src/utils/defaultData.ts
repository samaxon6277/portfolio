import { 
  DirectoryTeamMember, FounderDetails, CompanyDetails, 
  CaseStudy, PricingPlan, JobListing, Testimonial 
} from '../types';

export const DEFAULT_FOUNDER: FounderDetails = {
  photoUrl: '/logo.png',
  name: 'Salman Khan',
  designation: 'Founder & Lead Engineer',
  bio: 'Salman is a full-stack engineer and product designer building responsive web applications, custom booking calculators, and business workflow automations for growing Indian businesses.',
  story: 'SamaXon Digital Solutions was started with a practical observation: most small and mid-sized business websites rely on slow page builders, heavy plugins, and generic templates that fail to convert visitors into leads. By writing clean React and TypeScript code and delivering a clickable live demo in 48 hours, SamaXon lets founders evaluate real working software before committing to a long development timeline.',
  mission: 'To build fast, cleanly designed custom websites, applications, and workflow automations that businesses own completely with zero vendor lock-in.',
  vision: 'To deliver practical, honest digital engineering where founders see real working software in 48 hours instead of weeks of slide decks.',
  message: 'At SamaXon, we focus on clean design, fast mobile performance, and direct lead capture connected to your WhatsApp, email, or CRM. When you work with us, you speak directly with the engineer building your system.',
  experience: [
    'Founder & Lead Engineer, SamaXon Digital Solutions (Delhi-NCR)',
    'Full-Stack React, TypeScript & Node.js Application Architecture',
    'WhatsApp, Telegram & CRM Workflow Automation Engineering'
  ],
  achievements: [
    'Built 51+ free browser-based business, developer, and SEO utilities on samaxon.site',
    'Engineered 48-hour clickable demo workflow for service businesses and clinics',
    '100% source code, repository, and domain ownership handoff on every client project'
  ],
  socialLinks: {
    linkedin: 'https://linkedin.com/company/samaxon',
    twitter: 'https://twitter.com/samaxon',
    email: 'samkhan4562@gmail.com'
  }
};

export const DEFAULT_TEAM: DirectoryTeamMember[] = [
  {
    id: 'team-1',
    name: 'Salman Khan',
    photoUrl: '/logo.png',
    position: 'Founder & Lead Full-Stack Engineer',
    department: 'Leadership',
    experience: 'Founder-Led',
    skills: ['React', 'TypeScript', 'Supabase', 'Node.js', 'Systems Automation', 'API Design'],
    socialLinks: {
      linkedin: 'https://linkedin.com/company/samaxon',
      email: 'samkhan4562@gmail.com'
    },
    status: 'Show',
    sortOrder: 1
  }
];

export const DEFAULT_COMPANY: CompanyDetails = {
  overview: 'SamaXon Digital Solutions is a founder-led custom web, app, and AI automation studio based in Delhi-NCR, India. We replace slow, fragile templates with clean, fast React & TypeScript websites, web applications, and automated workflows — starting with a clickable live demo in 48 hours.',
  mission: 'To build fast, cleanly designed custom websites, applications, and workflow automations that businesses own completely with zero vendor lock-in.',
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
    name: 'Starter Package',
    price: '₹28,000',
    subtitle: 'For Growing Businesses & Portfolios',
    features: [
      'Sleek Single Page Soft UI CSS layout',
      'Responsive Mobile-First code structure',
      'Instant Lead Capture Form integration',
      'Direct WhatsApp Click-to-Chat routing',
      'Up to 3 Premium Stock media selections',
      'Deploy on high-speed static CDN',
      'Complete Source Files ownership'
    ],
    popular: false,
    deliveryTime: '48 Hours',
    sortOrder: 1,
    category: 'website'
  },
  {
    id: 'price-pro',
    name: 'Professional Package',
    price: '₹55,000',
    subtitle: 'Premium Multi-page Business Platform',
    features: [
      'Up to 5 Custom Pages (e.g., Home, About, Services, Contact)',
      'Highly Interactive calculators or slot selectors',
      'Advanced Meta SEO configurations & Google Search Console',
      'Automated Leads sync to central Admin Dashboard Panel',
      'Custom Telegram BOT integration for Instant Lead Alerts',
      'High-resolution compressed vector brand assets & graphics',
      '1 Year High-Speed Private Server deployment'
    ],
    popular: true,
    deliveryTime: '48 Hours',
    sortOrder: 2,
    category: 'website'
  },
  {
    id: 'price-business',
    name: 'Business Automation Pro',
    price: '₹95,000',
    subtitle: 'Enterprise-Grade Leads & Systems Hub',
    features: [
      'Complete Multi-page premium visual platform',
      'Comprehensive Admin Control System to edit services, text, & blogs',
      'Full Database setup with Auth Roles permissions',
      'Background Zapier API sync tools to Google Sheets or CRMs',
      'Auto-generated billing GST compliant PDF invoicing templates',
      'Dedicated Google Local SEO Rank audit & mapping across service cities',
      'Priority Priority engineering queue and 1-on-1 Samar consulting'
    ],
    popular: false,
    deliveryTime: '3-4 Days',
    sortOrder: 3,
    category: 'website'
  },
  {
    id: 'price-enterprise',
    name: 'Bespoke Custom SaaS build',
    price: '₹1,85,000+',
    subtitle: 'Custom Native App & Multi-Agent Database Engine',
    features: [
      'Full Stack custom-compiled Web Application architecture',
      'Android & iOS Native WebView application bundles package',
      'Multi-user workspace configurations with role permissions',
      'Real-time automated transaction and slot calculators engines',
      'Interactive Custom Client CRM interface trackers',
      'Comprehensive security hardening with database backups',
      '12 Months premium dedicated engineering support retainer'
    ],
    popular: false,
    deliveryTime: '7 Days',
    sortOrder: 4,
    category: 'website'
  },
  {
    id: 'price-bot-starter',
    name: 'Starter Bot Package',
    price: '₹18,000',
    subtitle: 'Essential FAQ & Menu Responders',
    features: [
      'Interactive key-value auto-reply flow',
      'Customized welcome messages & menus',
      'Direct WhatsApp or Telegram routing',
      'Lead collection synced to Google Sheets',
      'Basic button menu user navigation',
      'Static offline auto-reply fallback',
      'Full source ownership & easy deploy guide'
    ],
    popular: false,
    deliveryTime: '24 Hours',
    sortOrder: 5,
    category: 'bot'
  },
  {
    id: 'price-bots',
    name: 'AI Lead & Support Agent',
    price: '₹45,000',
    subtitle: 'Smart Intelligent AI Customer Agents',
    features: [
      'Custom AI Agent (Gemini API Integration)',
      'WhatsApp or Telegram API deployment',
      'Instant lead capture & auto-sync to Sheets',
      'Multi-turn booking and query handling',
      'Offline automatic reply configurations',
      'Hands-free CRM system alerts setup',
      'Full source code ownership'
    ],
    popular: true,
    deliveryTime: '48 Hours',
    sortOrder: 6,
    category: 'bot'
  },
  {
    id: 'price-bot-admin',
    name: 'Admin-Controlled Bot Suite',
    price: '₹75,000',
    subtitle: 'Interactive Bot with Web-App Interface',
    features: [
      'Interactive Custom inline Telegram Web-App',
      'Admin Dashboard panel to edit response nodes',
      'User verification and OTP login routing',
      'Mass marketing campaign broadcast scheduler',
      'Custom database user-state saving',
      'Hourly backup logs and bot status monitors',
      '3 Months priority maintenance retainer'
    ],
    popular: false,
    deliveryTime: '3 Days',
    sortOrder: 7,
    category: 'bot'
  },
  {
    id: 'price-bot-enterprise',
    name: 'Omnichannel Agent Ecosystem',
    price: '₹1,35,000',
    subtitle: 'Cohesive Multi-Platform Bot System',
    features: [
      'Simultaneous WhatsApp, Telegram, Slack sync',
      'AI fine-tuned on company PDF/knowledgebase',
      'In-chat bookings & secure payment gateway',
      'Smart customer query routing to human agents',
      'Real-time live chat operator interface',
      'Enterprise database cluster connection',
      '6 Months dedicated elite developer support'
    ],
    popular: false,
    deliveryTime: '5 Days',
    sortOrder: 8,
    category: 'bot'
  },
  {
    id: 'price-automation-basic',
    name: 'Essential App-to-App Sync',
    price: '₹25,000',
    subtitle: 'Automate Repetitive Daily Workflows',
    features: [
      'Single-source automated trigger sequence',
      'Auto-syncing Leads to central Google Sheets',
      'Custom webhook listener configurations',
      'Slack/Telegram instant team notifications',
      'Standard email template automation triggers',
      'Setup of up to 2 active operational pipelines',
      'Comprehensive testing & hand-off guide'
    ],
    popular: false,
    deliveryTime: '24 Hours',
    sortOrder: 9,
    category: 'automation'
  },
  {
    id: 'price-automation',
    name: 'Enterprise Automation Suite',
    price: '₹65,000',
    subtitle: 'Seamless Zapier & API Integrations',
    features: [
      'Background sync tools (Zapier, Make, Webhooks)',
      'Central Database & CRM automation',
      'Real-time alert notifications (WhatsApp/Telegram)',
      'Automatic GST billing & invoice generation',
      'Team work assignment task routing',
      'Custom API endpoints for 3rd party sync',
      '1 Year premium integration maintenance'
    ],
    popular: true,
    deliveryTime: '3 Days',
    sortOrder: 10,
    category: 'automation'
  },
  {
    id: 'price-automation-etl',
    name: 'ETL Scraping & Report System',
    price: '₹1,10,000',
    subtitle: 'Scheduled Background Scrapers & Reporting',
    features: [
      'Custom-coded high-speed background web scraper',
      'Structured automated reports (PDF/XLSX)',
      'Legacy API bridges & custom data pipelines',
      'Automated email digests with chart summaries',
      'Secure credential vaulting mechanisms',
      'Dynamic cloud scheduler auto-executions',
      'Full technical architecture documentation'
    ],
    popular: false,
    deliveryTime: '5 Days',
    sortOrder: 11,
    category: 'automation'
  },
  {
    id: 'price-automation-erp',
    name: 'Full Custom ERP Automation',
    price: '₹2,20,000',
    subtitle: 'Complete Cloud Operations Synchronization',
    features: [
      'Complete workflow audit & systems blueprinting',
      'Multi-system sync (Inventory, CRM, HR, Bank)',
      'Automated cold-outreach follow-up pipelines',
      'Background high-performance Node.js daemons',
      'Detailed visual system status dashboard panel',
      'End-to-end encrypted API payload tunnels',
      '12 Months premium dedicated systems coverage'
    ],
    popular: false,
    deliveryTime: '7 Days',
    sortOrder: 12,
    category: 'automation'
  },
  {
    id: 'price-app-pwa',
    name: 'Progressive Web App Shell',
    price: '₹48,000',
    subtitle: 'Installable High-Speed Web Apps',
    features: [
      'Fully responsive Progressive Web App setup',
      'Installable on Android, iOS & Windows platforms',
      'Robust local offline storage configuration',
      'Basic Firebase/Supabase user auth module',
      'Interactive database state sync engine',
      'Push notification alerts configuration console',
      'Complete release-ready source build'
    ],
    popular: false,
    deliveryTime: '48 Hours',
    sortOrder: 13,
    category: 'app'
  },
  {
    id: 'price-app-mvp',
    name: 'Custom SaaS MVP Prototype',
    price: '₹85,000',
    subtitle: 'Build Your Minimum Viable Product',
    features: [
      'Clean interactive dashboard UI/UX architecture',
      'Complete user profiles with access levels',
      'Custom integrated database collections (up to 15)',
      'Razorpay/Stripe checkout & plan subscriptions',
      'Interactive dynamic charts (Recharts/D3)',
      'Central Admin System overview interface',
      'SEO optimized marketing landing page segment'
    ],
    popular: false,
    deliveryTime: '4 Days',
    sortOrder: 14,
    category: 'app'
  },
  {
    id: 'price-mobile-app',
    name: 'Premium Mobile Application',
    price: '₹1,20,000',
    subtitle: 'Native Android & iOS Hybrid Apps',
    features: [
      'Android (.apk/.aab) & iOS (.ipa) App builds',
      'Razor-sharp Hybrid Web-Shell performance',
      'Dynamic Push Notifications system setup',
      'Direct Play Store & App Store upload guides',
      'Local offline storage & caching protocols',
      'Integrated payment gateways and checkouts',
      '6 Months priority engineering support retainer'
    ],
    popular: true,
    deliveryTime: '5-7 Days',
    sortOrder: 15,
    category: 'app'
  },
  {
    id: 'price-app-scale',
    name: 'High-Scale Scalable App Engine',
    price: '₹2,50,000+',
    subtitle: 'Massive Enterprise Architecture Ecosystem',
    features: [
      'High-performance full-scale Web & Native Apps',
      'Infinite-scaling Serverless Cloud Run setup',
      'Real-time synchronized chat/notification sockets',
      'Advanced role-based administrative permissions',
      'Third-party software API extensions suite',
      'Comprehensive penetration & security audits',
      '1 Year elite engineering support SLA coverage'
    ],
    popular: false,
    deliveryTime: '10 Days',
    sortOrder: 16,
    category: 'app'
  }
];

export const DEFAULT_JOBS: JobListing[] = [
  {
    id: 'job-consultant',
    title: 'Digital Growth Consultant',
    department: 'Sales',
    experienceLevel: 'Mid-to-Senior (2+ Years)',
    salaryRange: '₹40,000 - ₹60,000/mo',
    type: 'Full-time',
    location: 'Remote',
    description: 'We are seeking an energetic and strategic Digital Growth Consultant to join our team. You will be responsible for understanding client businesses, counseling them on custom web, bot, or automation systems, and closing premium project pipelines.',
    requirements: [
      'Excellent verbal and written communication skills in English and Hindi.',
      'Strong understanding of digital systems, websites, CRM tools, and business automation pipelines.',
      'Proven experience in business development, consultative sales, or client relations roles.',
      'Comfortable communicating with high-ticket clients and business owners directly on WhatsApp, Zoom, or calls.',
      'Highly organized: managing active leads, scheduling follow-ups, and structuring custom client blueprints.'
    ],
    benefits: [
      'Competitive base compensation with extremely rewarding commissions per project successfully initiated',
      '100% remote workspace posture: work from anywhere at your preferred hours',
      'Direct learning and growth mentorship under our core strategy and engineering leadership'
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
