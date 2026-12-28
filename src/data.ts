import { Service, PortfolioProject, Testimonial } from './types';

export const SERVICES_DATA: Service[] = [
  {
    id: 'web-dev',
    title: 'Custom Websites',
    category: 'websites',
    headline: 'High-Performance Custom Website Architecture',
    painPoint: 'A slow or outdated website silently kills trust. Basic templates look average and drive high-intent buyers away.',
    solutionCopy: 'SamaXon builds fast, responsive, SEO/AEO-ready custom websites that position your business as credible and established. Every build is custom-engineered for sub-second speed, visual clarity, and qualified lead conversion.',
    deliverables: [
      'Custom React / Next.js multi-page architecture',
      'Tactile Soft-3D design system & responsive layout',
      'Technical SEO, JSON-LD schema & AEO setup',
      'High-converting inquiry & lead capture flows',
      'Instant WhatsApp & CRM routing integration',
      'Core Web Vitals optimization (95+ Lighthouse)',
      'Edge CDN deployment & SSL hardening'
    ],
    ctaText: 'Start Your 48-Hour Build',
    benefitPoints: [
      'Sub-second load speeds in India & globally',
      'Calm, authoritative visual design that builds immediate trust',
      'Mobile-first responsive layouts that feel like native apps'
    ]
  },
  {
    id: 'app-dev',
    title: 'Web & Mobile Apps',
    category: 'apps',
    headline: 'Full-Stack Web Apps, Portals & Mobile Systems',
    painPoint: 'Off-the-shelf software forces your operations into rigid workflows and fragments customer data across disconnected tools.',
    solutionCopy: 'We build high-performance full-stack web applications, client portals, booking platforms, and PWA/mobile experiences backed by real-time databases and role-based access control.',
    deliverables: [
      'Custom SaaS dashboard & client portal architecture',
      'Supabase / PostgreSQL schema & RBAC security',
      'Touch-friendly mobile & PWA offline-ready shell',
      'Payment gateway, booking & webhook integrations',
      'Production deployment & monitoring setup'
    ],
    ctaText: 'Request App Direction',
    benefitPoints: [
      'Centralized operations and seamless customer self-service',
      'Frictionless touch-first navigation and user flows',
      'Engineered to scale cleanly with your active user base'
    ]
  },
  {
    id: 'automations',
    title: 'AI & Workflow Automations',
    category: 'automations',
    headline: 'Autonomous Lead Triage, Bots & CRM Pipelines',
    painPoint: 'Manually copy-pasting leads, chasing team updates, and delayed follow-ups waste hours every week and lose hot prospects.',
    solutionCopy: 'SamaXon designs intelligent background automation workflows that capture web inquiries, qualify leads with AI, trigger instant WhatsApp/Telegram alerts, and sync databases without manual intervention.',
    deliverables: [
      'Multi-channel API & webhook sync pipelines',
      'Instant WhatsApp, Telegram & email trigger flows',
      'CRM, Supabase & Google Sheets live synchronization',
      'Automated lead scoring and team routing rules',
      'Error recovery, logging and task retry protection'
    ],
    ctaText: 'Automate My Workspace',
    benefitPoints: [
      'Respond to new inquiries in under 60 seconds automatically',
      'Zero lead leakage across marketing and sales handoffs',
      'Save 12+ hours of repetitive manual data entry every week'
    ]
  },
  {
    id: 'telegram-bots',
    title: 'Custom Telegram Bots',
    category: 'bots',
    headline: 'Telegram Bots for Instant Leads & Support',
    painPoint: 'Leads get missed when notifications are buried. Manual customer support gets slow and delayed during off-hours.',
    solutionCopy: 'Get real-time workspace capability. We build custom Telegram bots that alert you the instant a client fills a contact form, route customer support flows automatically, send order updates, and coordinate daily tasks with your internal team.',
    deliverables: [
      'Form-to-Telegram instant alert pipeline',
      'Automatic FAQ response menus',
      'Booking tracker & notification setups',
      'Premium customer interactions structure',
      'Inline command tools for quick database lookup'
    ],
    ctaText: 'Deploy Telegram Bot',
    benefitPoints: [
      'Never miss a lead with vibrating high-priority notifications',
      'Automated service queries answered 24/7/365',
      'Zero monthly server overhead for communication'
    ]
  },
  {
    id: 'admin-dashboards',
    title: 'Admin Dashboard Systems',
    category: 'admin-ready',
    headline: 'Complete Client Control Platforms',
    painPoint: 'Relying on developers for simple edits like editing a phone number, changing text, or looking up leads is frustrating and slow.',
    solutionCopy: 'We prepare the underlying database architecture and schema structures so your business is ready to mount a Digital Remote Control. When the admin phase is activated, you can update service details, track incoming leads, update pricing notes, and view client messages all from one gorgeous, secure board.',
    deliverables: [
      'Future-ready database structure scaffolding',
      'Secure routing layout for admin sections',
      'Dynamic content bindings',
      'Inquiry schema design (Leads, Services, Settings)',
      'Admin visual mockups built for Soft UI PRO'
    ],
    ctaText: 'Build My Control System',
    benefitPoints: [
      'Absolute control over website visuals and content',
      'Consolidated leads management system',
      'Scalable framework ready for CRM or inventory modules'
    ]
  },
  {
    id: 'seo-perf',
    title: 'Performance & SEO Optimization',
    category: 'websites',
    headline: 'Performance and Speed Engineering',
    painPoint: 'A beautiful website is completely useless if Google does not show it on Page 1, or if it takes more than 3 seconds to load.',
    solutionCopy: 'We carry out extreme code refinement: image compression, code splitting, asset prefetching, semantic structure setup, and local indexing rules so that Google bots can crawl your public pages instantaneously and index your services optimally.',
    deliverables: [
      'Advanced meta titles, descriptions & Open Graph tags',
      'JSON-LD Structured Schema script integration',
      'Performance audits and asset optimization',
      'Optimized sitemap.xml and robots.txt setup',
      'Server-side compliance structure'
    ],
    ctaText: 'Maximize Digital Reach',
    benefitPoints: [
      'Higher organic ranking for local search intents in India',
      'Ultra-high retention rate with instantaneous load times',
      'Clean schema formatting making search rich results active'
    ]
  }
];

export const PORTFOLIO_DATA: PortfolioProject[] = [
  {
    id: 'kasauli-crest-retreat',
    title: 'Kasauli Crest Hotel & Retreat',
    type: 'Hospitality & Resort',
    category: 'websites',
    problem: 'Boutique hospitality venues lose up to 20% in OTA commissions when their direct website feels slow or cluttered on mobile.',
    solution: 'Built a lightweight direct-booking website with suite comparison cards, seasonal tariff estimator, and one-tap WhatsApp inquiry routing.',
    result: 'Clean 2-step mobile booking flow engineered for direct guest reservations with zero platform commission fees.',
    visualTag: 'Live Site',
    accentColor: '#5B7CFA',
    thumbnailUrl: '/assets/work/kasauli-crest-retreat.webp',
    screenshots: [
      {
        id: 'kasauli-crest-s1',
        url: '/assets/work/kasauli-crest-retreat.webp',
        caption: 'Direct booking homepage & suite showcase',
        device: 'desktop',
      },
    ],
  },
  {
    id: 'atelier-verma-interiors',
    title: 'Atelier Verma Architecture & Interiors',
    type: 'Architecture Studio',
    category: 'websites',
    problem: 'Design studios often rely on generic themes that dilute spatial photography and fail to qualify residential vs. commercial leads.',
    solution: 'Engineered an editorial Soft-3D portfolio with space-type filtering, clear project scopes, and a 4-field consultation brief.',
    result: 'Focused portfolio presentation optimized for local Delhi-NCR discovery and fast mobile browsing.',
    visualTag: 'Concept Build',
    accentColor: '#F59E0B',
    thumbnailUrl: '/assets/work/atelier-verma-interiors.webp',
    screenshots: [
      {
        id: 'atelier-verma-s1',
        url: '/assets/work/atelier-verma-interiors.webp',
        caption: 'Editorial architecture & interiors showcase',
        device: 'desktop',
      },
    ],
  },
  {
    id: 'meridian-care-clinic',
    title: 'Meridian Dental & Ortho Clinic',
    type: 'Healthcare Clinic',
    category: 'websites',
    problem: 'Local clinics lose patients when mobile websites bury doctor profiles, clinic directions, and appointment booking behind complex menus.',
    solution: 'Created an accessible, mobile-first healthcare website with clear treatment explainers and instant WhatsApp appointment confirmation.',
    result: 'Fast, legible patient experience built for local search visibility and immediate mobile appointment requests.',
    visualTag: 'Live Site',
    accentColor: '#27C393',
    thumbnailUrl: '/assets/work/meridian-care-clinic.webp',
    screenshots: [
      {
        id: 'meridian-clinic-s1',
        url: '/assets/work/meridian-care-clinic.webp',
        caption: 'Patient-first clinic homepage & booking flow',
        device: 'desktop',
      },
    ],
  },
  {
    id: 'pulseflow-lead-desk',
    title: 'PulseFlow Booking & Lead Desk',
    type: 'Web App & Automation',
    category: 'automations',
    problem: 'Small business teams lose warm website leads when inquiries sit unnoticed in email inboxes or manual spreadsheets.',
    solution: 'Built a full-stack React + Supabase intake dashboard paired with instant WhatsApp and Telegram team alerts.',
    result: 'Every inquiry is logged centrally and routed to the right team member in seconds with 100% source code ownership.',
    visualTag: 'Concept Build',
    accentColor: '#38BDF8',
    thumbnailUrl: '/assets/work/pulseflow-lead-desk.webp',
    screenshots: [
      {
        id: 'pulseflow-s1',
        url: '/assets/work/pulseflow-lead-desk.webp',
        caption: 'Lead desk dashboard & automation overview',
        device: 'desktop',
      },
    ],
  }
];

export const TESTIMONIALS_DATA: Testimonial[] = [];

export const EDGE_BULLETS = [
  {
    title: "Demo-First Model",
    desc: "We do not believe in lengthy sales pitch PDFs. We show real execution, premium aesthetics, and visual structure before we talk about billing. You see real direction premium class first."
  },
  {
    title: "The 48-Hour Promise",
    desc: "When Indian businesses need momentum, waiting weeks is a failure. We deliver highly optimized, fully customized premium digital assets in under 48 hours for our standard builds."
  },
  {
    title: "Senior Team Execution",
    desc: "Your business presence is too important to be treated like an intern's coding practice. Our Senior Developer Wing and Design Studio construct your interface using elite coding principles."
  },
  {
    title: "Admin-Control Ready",
    desc: "Every website build has its data layers isolated and prepared, so mounting our premium 'Digital Remote Control' admin dashboard later is simple, secure, and dev-independent."
  },
  {
    title: "Pure Soft UI Craftsmanship",
    desc: "We avoid generic templates and template platforms that look basic. Our systems are built from scratch with custom pearl grids, gold trims, and eye-friendly, luxurious typography."
  }
];

export const CAREER_EXPECTATIONS = [
  {
    title: "Connect with Indian Founders",
    desc: "You will connect with business owners, service providers, and startup teams across India, helping them identify vulnerabilities in their current outdated websites and digital branding."
  },
  {
    title: "Explain the 48-Hour Advantage",
    desc: "Present SamaXon’s premium speed, design precision, and demo-first approach clearly. Help clients understand why speed combined with outstanding visual class is crucial for their growth."
  },
  {
    title: "Uncompromising Discipline",
    desc: "This is a remote-first role for self-motivated, high-integrity growth consultants who can maintain follow-up schedules, converse clearly, and represent a luxury brand with absolute decorum."
  }
];
