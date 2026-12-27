export type ChecklistCategory =
  | 'Core Functionality'
  | 'Responsive Design'
  | 'SEO'
  | 'Performance'
  | 'Accessibility'
  | 'Security'
  | 'Analytics & Operations'
  | 'Legal & Content';

export type CheckItemStatus = 'passed' | 'failed' | 'needs_review' | 'not_checked' | 'not_applicable';

export type CheckItemPriority = 'critical' | 'high' | 'medium' | 'low';

export interface ChecklistItem {
  id: string;
  title: string;
  description: string;
  category: ChecklistCategory;
  status: CheckItemStatus;
  priority: CheckItemPriority;
  suggestedFix: string;
  notes?: string;
  evidence?: string;
}

export const DEFAULT_LAUNCH_CHECKLIST: ChecklistItem[] = [
  // A. Core Functionality
  {
    id: 'func-nav',
    title: 'Navigation & Internal Routing',
    description: 'All primary and secondary navigation links, mobile drawer links, and dropdown menus route to existing pages without 404 errors.',
    category: 'Core Functionality',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Run an automated link scan and manually test all desktop and mobile navigation routes.'
  },
  {
    id: 'func-buttons',
    title: 'Interactive Buttons & CTA Triggers',
    description: 'Every call-to-action button produces a tangible user-facing event (modal, anchor scroll, or navigation) with no silent clicks.',
    category: 'Core Functionality',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Verify click listeners on all CTA buttons and ensure disabled states reflect pending operations.'
  },
  {
    id: 'func-forms',
    title: 'Form Submission & Lead Routing',
    description: 'Inquiry and contact forms validate client inputs, handle server errors gracefully, and deliver notifications to the intended mailbox/CRM.',
    category: 'Core Functionality',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Submit a live test lead and verify delivery in email inboxes and database tables.'
  },
  {
    id: 'func-search',
    title: 'Search & Filtering Functionality',
    description: 'Search inputs return accurate results, highlight keywords, and display an intuitive empty state when no results match.',
    category: 'Core Functionality',
    status: 'not_checked',
    priority: 'medium',
    suggestedFix: 'Test fuzzy search queries, empty strings, and special characters.'
  },
  {
    id: 'func-auth',
    title: 'User Authentication & Session Recovery',
    description: 'Login, registration, password reset, and logout flows function securely across devices with appropriate session timeouts.',
    category: 'Core Functionality',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Execute sign-up and password reset tests using disposable email accounts.'
  },
  {
    id: 'func-booking',
    title: 'Booking & Scheduling Engine',
    description: 'Calendar pickers, time-slot selectors, and automated confirmation dispatches operate without timezone conflicts.',
    category: 'Core Functionality',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Confirm appointment triggers across multiple browser timezones.'
  },
  {
    id: 'func-checkout',
    title: 'Checkout & Payment Processing',
    description: 'Online payment checkout works smoothly with clear currency display, confirmation notices, and a secure connection.',
    category: 'Core Functionality',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Run a test payment before launch and verify order confirmation emails arrive properly.'
  },
  {
    id: 'func-errors',
    title: 'Custom Error Pages (404 & 500 Handling)',
    description: 'Branded 404 and 500 error boundaries exist with clear navigation paths back to the home page or help center.',
    category: 'Core Functionality',
    status: 'not_checked',
    priority: 'medium',
    suggestedFix: 'Navigate to an intentional non-existent URL (e.g. /broken-route-test) to verify the 404 view.'
  },
  {
    id: 'func-success',
    title: 'Success Feedback & Confirmation Banners',
    description: 'Successful actions trigger unambiguous visual feedback without leaving the user questioning transaction status.',
    category: 'Core Functionality',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Review all submission states to ensure success modals or banners are displayed.'
  },
  {
    id: 'func-contact',
    title: 'Direct Contact Details & Click-to-Call',
    description: 'Phone numbers (tel:), emails (mailto:), WhatsApp links, and physical addresses are verified and active.',
    category: 'Core Functionality',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Tap all tel: and mailto: links on mobile to verify dialing and mailing apps open properly.'
  },

  // B. Responsive Design
  {
    id: 'resp-mobile',
    title: 'Mobile Viewport Usability (320px–428px)',
    description: 'Layout renders flawlessly on compact mobile screens without text clipping, overlap, or broken layouts.',
    category: 'Responsive Design',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Test on physical iOS and Android devices or Chrome DevTools device mode.'
  },
  {
    id: 'resp-tablet',
    title: 'Tablet Viewport Layout (768px–1024px)',
    description: 'Grid systems adapt cleanly between portrait and landscape tablet orientations without awkward whitespace.',
    category: 'Responsive Design',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Audit layouts at 768px and 1024px to check column breaks.'
  },
  {
    id: 'resp-desktop',
    title: 'Ultra-Wide Desktop Constraints (1440px+)',
    description: 'Content is constrained with max-width wrappers preventing typography from stretching uncontrollably across wide displays.',
    category: 'Responsive Design',
    status: 'not_checked',
    priority: 'medium',
    suggestedFix: 'Limit wide desktop content widths so lines of text stay comfortable to read across large monitors.'
  },
  {
    id: 'resp-overflow',
    title: 'No Horizontal Scroll Overflow',
    description: 'Pages never force visitors to scroll sideways or accidentally pan horizontally on any screen size.',
    category: 'Responsive Design',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Check for wide images, tables, or buttons that push past the edge of a phone screen and shrink or wrap them.'
  },
  {
    id: 'resp-touch',
    title: 'Touch Target Sizing (Min 44x44px)',
    description: 'All tap targets, buttons, and navigation icons are large enough to tap comfortably on phones (at least 44 × 44 pixels).',
    category: 'Responsive Design',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Add comfortable spacing around small icons and buttons so mobile visitors do not mis-tap.'
  },
  {
    id: 'resp-text',
    title: 'Base Font Legibility & Contrast',
    description: 'Body text and form fields are at least 16px on mobile so they stay readable and stop phones from auto-zooming on inputs.',
    category: 'Responsive Design',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Keep mobile body and form-field text at least 16px so visitors can read and type without zooming.'
  },
  {
    id: 'resp-images',
    title: 'Responsive Images & Fluid Aspect Ratios',
    description: 'Images scale smoothly to fit phones, tablets, and desktops without stretching or jumping the layout while loading.',
    category: 'Responsive Design',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Reserve space for each image before it loads and make sure images resize cleanly with the screen width.'
  },

  // C. SEO
  {
    id: 'seo-title',
    title: 'Unique Page Titles & Title Tags',
    description: 'Each public route features an accurate, descriptive <title> tag between 30 and 60 characters with primary brand keywords.',
    category: 'SEO',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Check page titles across all routes to make sure each is unique and descriptive.'
  },
  {
    id: 'seo-desc',
    title: 'Descriptive Meta Descriptions',
    description: 'Compelling meta descriptions (120–160 characters) present on every indexable page summarizing core offerings.',
    category: 'SEO',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Provide concise summaries encouraging search click-through.'
  },
  {
    id: 'seo-h1',
    title: 'Single H1 Heading Per Page',
    description: 'Exactly one logical <h1> heading exists per page reflecting the primary topic of the document.',
    category: 'SEO',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Ensure main hero headings use <h1> and subsequent section headers use <h2> and <h3> in hierarchy.'
  },
  {
    id: 'seo-canonical',
    title: 'Preferred Web Address Set on Every Page',
    description: 'Each page tells search engines its single official web address so duplicate links do not split your search rankings.',
    category: 'SEO',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Make sure every page points to its main secure web address (starting with https://).'
  },
  {
    id: 'seo-sitemap',
    title: 'Page Directory & Search Engine Guide Files',
    description: 'Your site includes a complete list of public pages (sitemap.xml) and clear instructions for search engines (robots.txt).',
    category: 'SEO',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Open /sitemap.xml and /robots.txt in your browser to confirm both load cleanly.'
  },
  {
    id: 'seo-alt',
    title: 'Short Descriptions on Every Important Image',
    description: 'Photos and graphics include brief descriptions so screen readers and search engines understand what they show.',
    category: 'SEO',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Check images across your pages and add plain, concise descriptions to every meaningful photo.'
  },
  {
    id: 'seo-og',
    title: 'WhatsApp, LinkedIn & Social Share Previews',
    description: 'Sharing a link shows the right title, short summary, and crisp preview image (1200×630px).',
    category: 'SEO',
    status: 'not_checked',
    priority: 'medium',
    suggestedFix: 'Paste your website link into WhatsApp or a social preview tool to verify the title, text, and photo.'
  },
  {
    id: 'seo-schema',
    title: 'Business Details for Rich Search Results',
    description: 'Search engines can read your business name, hours, contact info, and FAQs cleanly for enhanced search listings.',
    category: 'SEO',
    status: 'not_checked',
    priority: 'medium',
    suggestedFix: 'Check your live page in Google’s Rich Results Test to confirm your business details appear without errors.'
  },

  // D. Performance
  {
    id: 'perf-images',
    title: 'Modern Image Formats (WebP/AVIF)',
    description: 'Heavy photographic assets are compressed and served in WebP or AVIF formats under 200KB per image.',
    category: 'Performance',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Run batch compression on hero and gallery images using modern encoders.'
  },
  {
    id: 'perf-lazy',
    title: 'Deferred Loading for Below-the-Fold Media',
    description: 'Images and embedded videos lower down the page wait to load until a visitor scrolls near them, helping the page open faster.',
    category: 'Performance',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Load off-screen images and embeds on scroll so the top of the page appears immediately.'
  },
  {
    id: 'perf-fonts',
    title: 'Optimized Font Loading & Preconnect',
    description: 'Web fonts use font-display: swap, preconnect origins, and only load necessary weights.',
    category: 'Performance',
    status: 'not_checked',
    priority: 'medium',
    suggestedFix: 'Add <link rel="preconnect"> for font CDNs and eliminate unused font families.'
  },
  {
    id: 'perf-cwv',
    title: 'Fast Loading & Steady Layout on Phones',
    description: 'Main content appears quickly on mobile (under 2.5 seconds) and buttons or text do not jump while the page finishes loading.',
    category: 'Performance',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Compress large top-of-page images, trim unused scripts, and reserve space for media so nothing shifts.'
  },
  {
    id: 'perf-console',
    title: 'No Uncaught Browser Errors',
    description: 'Browser console reports no uncaught errors, crashes, or missing file (404) warnings.',
    category: 'Performance',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Open Developer Tools Console and navigate through the app to confirm clean execution.'
  },

  // E. Accessibility
  {
    id: 'a11y-keyboard',
    title: 'Keyboard Navigation & Tab Order',
    description: 'All interactive elements are reachable via Tab key in a logical visual sequence without keyboard traps.',
    category: 'Accessibility',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Navigate through entire pages using Tab, Shift+Tab, Enter, and Spacebar only.'
  },
  {
    id: 'a11y-focus',
    title: 'Visible Focus Ring Indicators',
    description: 'Buttons and links show a clear outline when visitors move through the page using a keyboard.',
    category: 'Accessibility',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Make sure every button and link displays a clear, high-contrast highlight when selected with the Tab key.'
  },
  {
    id: 'a11y-contrast',
    title: 'Color Contrast Compliance (WCAG AA 4.5:1)',
    description: 'All body text achieves at least 4.5:1 contrast against backgrounds; large text achieves at least 3:1.',
    category: 'Accessibility',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Verify foreground text color against container backgrounds using contrast checkers.'
  },
  {
    id: 'a11y-lang',
    title: 'Page Language Identified for Screen Readers',
    description: 'Your site declares its main language (for example, English) so voice readers pronounce words accurately.',
    category: 'Accessibility',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Confirm the site language is set to English (or your main audience language) in the page settings.'
  },
  {
    id: 'a11y-motion',
    title: 'Gentle Mode for Motion-Sensitive Visitors',
    description: 'Animations automatically tone down for visitors who have turned on reduced motion in their phone or computer settings.',
    category: 'Accessibility',
    status: 'not_checked',
    priority: 'medium',
    suggestedFix: 'Ensure moving banners and transitions pause or simplify when reduced motion is enabled on a device.'
  },

  // F. Security
  {
    id: 'sec-https',
    title: 'Enforced HTTPS & SSL/TLS Configuration',
    description: 'All HTTP traffic automatically redirects to HTTPS with an active, valid TLS 1.3 certificate.',
    category: 'Security',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Enable automatic HTTP-to-HTTPS redirect on web server and CDN settings.'
  },
  {
    id: 'sec-secrets',
    title: 'No Client-Side Secret Exposure',
    description: 'No private API keys (OpenAI, Stripe secret keys, database credentials) appear in frontend bundles or Git repositories.',
    category: 'Security',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Proxy third-party integrations through backend API routes (/api/*) and check client build chunks.'
  },
  {
    id: 'sec-headers',
    title: 'Built-In Browser Safety Protections',
    description: 'Your website tells browsers to stay on a secure connection, block unsafe framing by fake sites, and prevent file-type tricks.',
    category: 'Security',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Enable standard security rules in your hosting settings so browsers enforce safe connections and block clickjacking.'
  },
  {
    id: 'sec-input',
    title: 'Safe Handling of Visitor Form Messages',
    description: 'Anything a visitor types into forms (names, notes, comments) is treated strictly as plain text so it cannot run harmful code.',
    category: 'Security',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Verify that submitted messages display safely as plain text and never execute formatting or scripts.'
  },

  // G. Analytics and Operations
  {
    id: 'ops-analytics',
    title: 'Visitor & Inquiry Tracking Working',
    description: 'Website analytics tools track page visits and key inquiry actions accurately.',
    category: 'Analytics & Operations',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Open your analytics dashboard and send a quick test inquiry to confirm visits and leads are counted.'
  },
  {
    id: 'ops-gsc',
    title: 'Google Search Ownership Verified',
    description: 'Your website is verified in Google Search Console so you can see search visibility and fix indexing issues.',
    category: 'Analytics & Operations',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Complete the ownership check in Google Search Console using your domain settings or verification tag.'
  },
  {
    id: 'ops-backups',
    title: 'Automatic Backups of Data & Site Files',
    description: 'Your website code and saved customer records are backed up regularly so you can recover quickly if anything goes wrong.',
    category: 'Analytics & Operations',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Check that automatic backups are turned on in your hosting and database dashboard.'
  },
  {
    id: 'ops-env',
    title: 'Live Hosting Keys & Settings Complete',
    description: 'All required service settings (email alerts, database links, and API keys) are filled in safely on your live host.',
    category: 'Analytics & Operations',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Double-check every required setting in your hosting dashboard before launching.'
  },

  // H. Legal and Content
  {
    id: 'legal-privacy',
    title: 'Published Privacy Policy & Contact',
    description: 'Compliant privacy policy published detailing data collection, cookie usage, user rights, and contact details.',
    category: 'Legal & Content',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Link an updated Privacy Policy in the website footer.'
  },
  {
    id: 'legal-terms',
    title: 'Terms of Service / Terms & Conditions',
    description: 'Standard terms governing platform usage, intellectual property, liability, and dispute jurisdiction are accessible.',
    category: 'Legal & Content',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Link Terms of Service from site footer and checkout/inquiry touchpoints.'
  },
  {
    id: 'legal-copyright',
    title: 'Dynamic Copyright Year & Business Identity',
    description: 'Footer displays correct registered legal entity name and current year without outdated hardcoded timestamps.',
    category: 'Legal & Content',
    status: 'not_checked',
    priority: 'medium',
    suggestedFix: 'Configure the footer copyright year to update automatically each year so it never looks outdated.'
  },
  {
    id: 'legal-claims',
    title: 'Content Accuracy & Fact Verification',
    description: 'All pricing figures, deliverable promises, team credentials, and case study statistics are verified as accurate.',
    category: 'Legal & Content',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Perform an editorial pass over all public pages to verify claims.'
  }
];
