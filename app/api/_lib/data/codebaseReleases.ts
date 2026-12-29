// Copied verbatim from portfolio-anim/src/data/codebaseReleases.ts;
// WebsiteUpdateLog inlined from portfolio-anim/src/types.ts (was a type-only import).
export interface WebsiteUpdateLog {
  id: string;
  version: string;
  title: string;
  category: 'Feature Release' | 'UI/UX Upgrade' | 'Performance & Speed' | 'Bug Fix' | 'Security Patch' | 'Core Architecture' | 'Platform Enhancement';
  timestamp: string;
  displayDate: string;
  displayDay: string;
  displayTime: string;
  exactHour: number;
  exactMinute: number;
  author: string;
  summary: string;
  changes: string[];
  affectedModules: string[];
  status: 'published' | 'draft' | 'internal';
}

/**
 * CODEBASE_RELEASES: Automated Code-Level Deployment & Changelog Registry
 * 
 * EVERY TIME new code is written or updated, an authoritative release entry 
 * is logged here. This guarantees that when the site is deployed live, 
 * the "Recent Updates & Changes" section and /updates page automatically 
 * display the exact timestamp, calendar date, hours, minutes, and granular feature notes.
 */
export const CODEBASE_RELEASES: WebsiteUpdateLog[] = [
  {
    id: 'rel-20250312-2245',
    version: 'v2.7.0',
    title: 'Multi-Page Deep Crawler, Homepage Analyzer Launchpad & 1,000+ Keyword Index',
    category: 'Feature Release',
    timestamp: '2025-03-12T17:15:00.000Z',
    displayDate: '12 March 2025',
    displayDay: 'Wednesday',
    displayTime: '10:45 PM (22:45:00)',
    exactHour: 22,
    exactMinute: 45,
    author: 'Salman Khan & SamaXon Engineering',
    summary: 'Shipped comprehensive deep multi-page crawler inspecting every subpage with page-by-page health metrics, integrated direct Homepage Website Analyzer trigger button and interactive diagnostic launchpad, added 1,000+ keyword taxonomy corpus, and deployed dual-vector Vercel serverless routing resilience.',
    changes: [
      'Added prominent "Free Website Analyzer" CTA button in Homepage Hero action row with direct route to /analyzer',
      'Engineered interactive "Is Your Website Leaking Clients?" diagnostic launchpad directly on Homepage with instant URL audit submission',
      'Rebuilt Deep Multi-Page Crawler with detailed page-by-page drawer view inspecting status codes, response times, title tags, meta descriptions, h1 headings, and broken image alts for every subpage',
      'Added Subpage Crawler Filter Matrix: All Pages, Issues Detected, Clean (100%), and Slow Response (>900ms) with instant path search',
      'Integrated 1,000+ SEO Diagnostic Keywords taxonomy directory with instant category filtering, real-time search, and 1-click clipboard copy',
      'Upgraded analyzer engine with triple-redundancy failover: POST /api/analyze-website -> GET /api/analyze-website fallback -> DOMParser browser client cascade (guaranteeing 100% uptime on Vercel live custom domains)'
    ],
    affectedModules: ['Homepage (/), Hero & Showcase', 'Website Health Analyzer (/analyzer)', 'Vercel Serverless API (/api/analyze-website)', 'Subpage Diagnostic Matrix', 'SEO Keywords Corpus'],
    status: 'published'
  },
  {
    id: 'rel-20250310-2200',
    version: 'v2.6.0',
    title: '48-Hour Delivery SLA Visualizer & Resilient Analyzer Architecture',
    category: 'Core Architecture',
    timestamp: '2025-03-10T16:30:00.000Z',
    displayDate: '10 March 2025',
    displayDay: 'Monday',
    displayTime: '10:00 PM (22:00:00)',
    exactHour: 22,
    exactMinute: 0,
    author: 'Salman Khan & SamaXon Engineering',
    summary: 'Deployed real-time 48-Hour Delivery Progress countdown in Client Control, fortified Website Analyzer with multi-tier failover and heuristic engine, and integrated automated codebase changelog synchronization.',
    changes: [
      'Implemented "48-Hour Delivery Progress" visual timeline in Client Control Center (/control) with live countdown and phased milestones (Requirement Phase -> Development -> QA/Test -> Deployment)',
      'Fortified Website Security & SEO Analyzer (/tools) with resilient HTTP/HTTPS dual-probe architecture and instant client heuristic fallback preventing blank reports on live domains',
      'Neutralized WAF & Cloudflare blocking by updating server-side audit user-agents to modern desktop Chrome signatures',
      'Created automated Codebase Release Registry (src/data/codebaseReleases.ts) that guarantees live update telemetry synchronizes immediately upon deployment',
      'Added GET /api/site-updates endpoint providing real-time deployment logs to clients and automated audit bots'
    ],
    affectedModules: ['Client Control (/control)', 'Website Health Analyzer', 'Server Core API', 'Live Updates Engine'],
    status: 'published'
  },
  {
    id: 'rel-20250308-0945',
    version: 'v2.5.2',
    title: "Partner Commission Engine & Buyer's Intelligence Suite",
    category: 'Feature Release',
    timestamp: '2025-03-08T04:15:00.000Z',
    displayDate: '08 March 2025',
    displayDay: 'Saturday',
    displayTime: '09:45 AM (09:45:10)',
    exactHour: 9,
    exactMinute: 45,
    author: 'Salman Khan (Lead Engineer)',
    summary: 'Integrated Partner & Affiliate commission hub with 20% tier calculations, plus full Buyer Intelligence guides with vendor checklists & estimators.',
    changes: [
      'Launched /partner portal with live tiered earnings calculator up to 20% on closed projects',
      "Built Buyer's Guide (/guides) featuring 10-Point Vendor Red-Flag Radar and cost estimators",
      'Integrated live Free Consultation card directly inside mobile navigation drawer',
      'Enhanced footer architectural guarantee banner with direct partner links'
    ],
    affectedModules: ['Partner Engine', 'Buyer Guides', 'Mobile Drawer', 'Footer Ecosystem'],
    status: 'published'
  },
  {
    id: 'rel-20250307-1615',
    version: 'v2.4.0',
    title: 'SamaXon Edge 48-Hour Engine & Client Control Terminal',
    category: 'Core Architecture',
    timestamp: '2025-03-07T10:45:00.000Z',
    displayDate: '07 March 2025',
    displayDay: 'Friday',
    displayTime: '04:15 PM (16:15:00)',
    exactHour: 16,
    exactMinute: 15,
    author: 'SamaXon Engineering',
    summary: 'Production release of the 48-hour turn-around sprint tracker and real-time Client Control portal for live milestone review.',
    changes: [
      'Integrated SamaXon Edge (/edge) with 48-hour countdown sprint visualizer',
      'Launched Client Control Terminal (/control) with proof-of-work asset downloads and direct engineer line',
      'Implemented automated Webhook telemetry and AI crawler bot categorization',
      'Refined navigation bar with smooth route transitions'
    ],
    affectedModules: ['SamaXon Edge', 'Client Control', 'Telemetry Engine', 'Navbar'],
    status: 'published'
  },
  {
    id: 'rel-20250305-1120',
    version: 'v2.3.0',
    title: 'Creator & Business Tools',
    category: 'Feature Release',
    timestamp: '2025-03-05T05:50:00.000Z',
    displayDate: '05 March 2025',
    displayDay: 'Wednesday',
    displayTime: '11:20 AM (11:20:00)',
    exactHour: 11,
    exactMinute: 20,
    author: 'SamaXon Engineering',
    summary: 'Deployed free web utilities suite including lossless image compressor, JSON-LD schema builder, and dynamic color studio.',
    changes: [
      'Released client-side Canvas-based Image Compressor with zero server storage overhead',
      'Added Schema Markup Generator for Organization, Product, and Article structures',
      'Integrated Color Palette Studio with contrast ratio accessibility checker',
      'Unified /tools route with instant tab-switching'
    ],
    affectedModules: ['Tools', 'Image Processing', 'SEO Tools'],
    status: 'published'
  },
  {
    id: 'rel-20250302-1830',
    version: 'v2.2.0',
    title: 'Executive Operations Terminal & Project Pipeline Automation',
    category: 'Platform Enhancement',
    timestamp: '2025-03-02T13:00:00.000Z',
    displayDate: '02 March 2025',
    displayDay: 'Sunday',
    displayTime: '06:30 PM (18:30:00)',
    exactHour: 18,
    exactMinute: 30,
    author: 'Studio Operations Team',
    summary: 'Streamlined executive terminal workflow, real-time client inquiry pipelines, and project delivery milestone synchronization.',
    changes: [
      'Built multi-department workflow management for Project Managers, Designers, and Content Leads',
      'Integrated real-time applicant tracking pipeline and inquiry dispatch counters',
      'Added automated performance telemetry and engagement analytics',
      'Optimized dashboard state synchronization for rapid multi-team review'
    ],
    affectedModules: ['Operations Terminal', 'Workflow Engine', 'Project Pipeline'],
    status: 'published'
  },
  {
    id: 'rel-20250228-1530',
    version: 'v2.0.0',
    title: 'Initial SamaXon Studio Production Launch',
    category: 'Feature Release',
    timestamp: '2025-02-28T10:00:00.000Z',
    displayDate: '28 February 2025',
    displayDay: 'Friday',
    displayTime: '03:30 PM (15:30:00)',
    exactHour: 15,
    exactMinute: 30,
    author: 'Salman Khan',
    summary: 'Official production launch of SamaXon Digital Solutions — custom web, app, and AI automation studio.',
    changes: [
      'Initial deployment of SamaXon Digital Solutions web platform',
      'Modular service catalog with interactive pricing calculator',
      'Instant WhatsApp and Telegram direct executive bridge integration',
      'Fully responsive mobile, tablet, and desktop optimization'
    ],
    affectedModules: ['Core Studio Framework', 'Brand System', 'Service Catalog'],
    status: 'published'
  }
];
