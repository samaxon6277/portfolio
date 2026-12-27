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
  // A. Core Functionality (10)
  {
    id: 'func-nav',
    title: 'Every Menu Link Opens the Right Page',
    description: 'All top menu links, dropdown items, footer links, and mobile menu links open real pages without showing a "Page Not Found" error.',
    category: 'Core Functionality',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Click through every desktop and mobile menu link before launch and fix any broken destination.'
  },
  {
    id: 'func-buttons',
    title: 'All Buttons Respond Properly',
    description: 'Every main action button on the site does something clear when clicked — such as opening a form, scrolling to a section, or opening a page.',
    category: 'Core Functionality',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Tap each button on key pages and confirm it reacts immediately and shows a loading state when waiting.'
  },
  {
    id: 'func-forms',
    title: 'Contact & Inquiry Forms Deliver Messages',
    description: 'Forms check for missing details, show friendly error messages if something goes wrong, and send inquiries straight to your inbox or lead board.',
    category: 'Core Functionality',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Send one test inquiry on your live site and confirm it arrives in your email or admin dashboard.'
  },
  {
    id: 'func-search',
    title: 'Search & Filter Boxes Work Clearly',
    description: 'Search bars return matching items accurately, handle small typos or blank searches smoothly, and show a helpful message when nothing matches.',
    category: 'Core Functionality',
    status: 'not_checked',
    priority: 'medium',
    suggestedFix: 'Try searching normal words, short words, blank text, and nonsense text to verify helpful results.'
  },
  {
    id: 'func-auth',
    title: 'Sign-In & Password Reset Work Safely',
    description: 'If your site has accounts, signing up, logging in, resetting a forgotten password, and logging out all work smoothly on phones and computers.',
    category: 'Core Functionality',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Test creating an account, resetting the password, and signing back out with a test email address.'
  },
  {
    id: 'func-booking',
    title: 'Booking Calendar & Confirmations Are Accurate',
    description: 'Appointment pickers, available time slots, and confirmation messages show the correct dates and local times.',
    category: 'Core Functionality',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Book a sample slot and double-check that the confirmation time matches what you picked.'
  },
  {
    id: 'func-checkout',
    title: 'Online Payments Work End-to-End',
    description: 'Checkout displays the right currency and total, runs over a secure connection, and sends a clear receipt after payment.',
    category: 'Core Functionality',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Complete a small test payment before launch and verify the confirmation message and email receipt.'
  },
  {
    id: 'func-errors',
    title: 'Helpful Error Pages for Broken Links',
    description: 'If a visitor mistypes a web address or a page fails to load, they see a friendly branded page with a clear button back home.',
    category: 'Core Functionality',
    status: 'not_checked',
    priority: 'medium',
    suggestedFix: 'Visit a made-up address like /test-missing-page to confirm a clean "Page Not Found" screen appears.'
  },
  {
    id: 'func-success',
    title: 'Clear Confirmation Messages After Actions',
    description: 'Submitting a form, saving settings, or sending a request shows a clear confirmation notice so visitors know it worked.',
    category: 'Core Functionality',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Check every form and action button to make sure a clear success message appears when finished.'
  },
  {
    id: 'func-contact',
    title: 'Phone, Email & WhatsApp Links Work',
    description: 'Your phone number, email link, WhatsApp button, and business address are accurate and open the right app when tapped.',
    category: 'Core Functionality',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Tap your phone, email, and WhatsApp links on a real phone to make sure each one opens properly.'
  },

  // B. Responsive Design (7)
  {
    id: 'resp-mobile',
    title: 'Clean Layout on Small & Large Phones',
    description: 'Pages look crisp and readable on phone screens without cut-off words, overlapping buttons, or cramped spacing.',
    category: 'Responsive Design',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Open your site on an actual phone (both narrow and wide screens) and scroll every main page.'
  },
  {
    id: 'resp-tablet',
    title: 'Clean Layout on Tablets',
    description: 'Cards, menus, and columns adjust smoothly on tablets held upright or sideways without awkward gaps.',
    category: 'Responsive Design',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Check how grids and headings wrap at typical tablet widths (portrait and landscape).'
  },
  {
    id: 'resp-desktop',
    title: 'Comfortable Reading Width on Large Monitors',
    description: 'Text and sections stay neatly centered on wide laptop and desktop screens instead of stretching edge to edge.',
    category: 'Responsive Design',
    status: 'not_checked',
    priority: 'medium',
    suggestedFix: 'Limit wide content sections so paragraphs remain easy to scan on large monitors.'
  },
  {
    id: 'resp-overflow',
    title: 'No Sideways Scrolling on Any Screen',
    description: 'Pages never force visitors to scroll sideways or accidentally slide left and right on phones.',
    category: 'Responsive Design',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Check for wide images, tables, or buttons that push past the edge of a phone screen and shrink or wrap them.'
  },
  {
    id: 'resp-touch',
    title: 'Buttons Easy to Tap on Phones',
    description: 'All tap areas, buttons, and menu icons are large enough to press comfortably with a thumb (at least 44 by 44 pixels).',
    category: 'Responsive Design',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Add comfortable spacing around small icons and buttons so mobile visitors do not mis-tap.'
  },
  {
    id: 'resp-text',
    title: 'Readable Text Size Without Zooming',
    description: 'Body text and form boxes are at least 16px on phones so they stay comfortable to read and stop phones from auto-zooming while typing.',
    category: 'Responsive Design',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Keep mobile body and form-box text at least 16px so visitors can read and type without pinching to zoom.'
  },
  {
    id: 'resp-images',
    title: 'Images Resize Smoothly Without Jumping',
    description: 'Photos scale smoothly to fit phones, tablets, and desktops without stretching or shifting text around while loading.',
    category: 'Responsive Design',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Reserve space for each image before it loads and make sure photos keep their natural shape.'
  },

  // C. SEO (8)
  {
    id: 'seo-title',
    title: 'Unique Browser Tab Title on Every Page',
    description: 'Every public page has its own clear title (around 30–60 characters) describing what that page offers and including your business name.',
    category: 'SEO',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Check each page tab title to ensure no two pages repeat the same generic title.'
  },
  {
    id: 'seo-desc',
    title: 'Clear Search Summary on Every Page',
    description: 'Each public page has a short 1–2 sentence summary (around 120–160 characters) that encourages people on Google to click.',
    category: 'SEO',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Write a concise, honest summary for each main page explaining what visitors will find.'
  },
  {
    id: 'seo-h1',
    title: 'One Clear Main Headline Per Page',
    description: 'Each page has one main top headline that sums up the page topic, with smaller section headings underneath it in order.',
    category: 'SEO',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Keep one top-level page headline per page and use smaller subheadings for sections below.'
  },
  {
    id: 'seo-canonical',
    title: 'Official Web Address Set on Every Page',
    description: 'Each page tells search engines its single official web address so duplicate links do not split your search rankings.',
    category: 'SEO',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Make sure every page points to its main secure web address (starting with https://).'
  },
  {
    id: 'seo-sitemap',
    title: 'Page Directory & Search Guide Files Live',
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
    description: 'Sharing a link shows the right title, short summary, and a crisp preview image (1200 by 630 pixels).',
    category: 'SEO',
    status: 'not_checked',
    priority: 'medium',
    suggestedFix: 'Paste your website link into WhatsApp or a link preview tool to verify the title, summary, and photo.'
  },
  {
    id: 'seo-schema',
    title: 'Business Details Readable by Search Engines',
    description: 'Your site shares structured business details (name, opening hours, contact info, FAQs) so Google can show richer search results.',
    category: 'SEO',
    status: 'not_checked',
    priority: 'medium',
    suggestedFix: 'Check your live page in Google’s Rich Results Test to confirm your business details appear without errors.'
  },

  // D. Performance (5)
  {
    id: 'perf-images',
    title: 'Lightweight, Fast-Loading Photos',
    description: 'Large photos are compressed into modern fast formats (WebP or AVIF), ideally under 200 KB each so pages open quickly on mobile data.',
    category: 'Performance',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Compress oversized hero and gallery photos before uploading them to your site.'
  },
  {
    id: 'perf-lazy',
    title: 'Lower-Page Media Loads on Scroll',
    description: 'Images and embedded videos lower down the page wait to load until a visitor scrolls near them, helping the page open faster.',
    category: 'Performance',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Load off-screen images and embeds only when needed so the top of the page appears immediately.'
  },
  {
    id: 'perf-fonts',
    title: 'Fast Text Fonts Without Slow Blank Screens',
    description: 'Custom fonts load only the styles you need and let readable fallback text appear immediately while the font finishes loading.',
    category: 'Performance',
    status: 'not_checked',
    priority: 'medium',
    suggestedFix: 'Remove unused font weights so headlines and body text appear quickly on slower connections.'
  },
  {
    id: 'perf-cwv',
    title: 'Fast Loading & Steady Layout on Phones',
    description: 'Main content appears quickly on mobile (under 2.5 seconds) and buttons or text do not jump while the page finishes loading.',
    category: 'Performance',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Compress large top-of-page images, trim unused extras, and reserve space for media so nothing shifts.'
  },
  {
    id: 'perf-console',
    title: 'No Hidden Script Errors or Missing Files',
    description: 'The browser reports no unexpected errors, crashes, or missing file warnings while visitors browse your site.',
    category: 'Performance',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Open your browser’s inspection panel and click through main pages to check for red error warnings.'
  },

  // E. Accessibility (5)
  {
    id: 'a11y-keyboard',
    title: 'Site Works Using Only a Keyboard',
    description: 'Visitors can move through menus, buttons, and forms using the Tab and Enter keys without getting stuck anywhere.',
    category: 'Accessibility',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Try browsing a full page using only Tab, Shift+Tab, Enter, and Spacebar to make sure every control works.'
  },
  {
    id: 'a11y-focus',
    title: 'Visible Highlight When Tabbing',
    description: 'Buttons and links show a clear outline when visitors move through the page using a keyboard.',
    category: 'Accessibility',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Make sure every button and link displays a clear, high-contrast outline when selected with the Tab key.'
  },
  {
    id: 'a11y-contrast',
    title: 'Clear Text Contrast Against Backgrounds',
    description: 'Text stands out clearly from its background so it is easy to read outdoors, on dim screens, and for visitors with low vision.',
    category: 'Accessibility',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Darken pale grey text or lighten dark backgrounds wherever words feel faint or hard to read.'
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

  // F. Security (4)
  {
    id: 'sec-https',
    title: 'Secure Padlock Connection Always On',
    description: 'All visitors are automatically sent to the secure https:// version of your site with a valid security certificate.',
    category: 'Security',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Turn on automatic secure (HTTPS) redirect in your domain and hosting settings.'
  },
  {
    id: 'sec-secrets',
    title: 'No Private Passwords or Keys Exposed',
    description: 'Private service keys (email, payment, or database passwords) stay strictly on your server and never appear in public page files.',
    category: 'Security',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Keep secret keys in your hosting provider’s private settings — never paste them inside website code.'
  },
  {
    id: 'sec-headers',
    title: 'Built-In Browser Safety Protections',
    description: 'Your website tells browsers to stay on a secure connection, block unsafe framing by fake sites, and prevent file-type tricks.',
    category: 'Security',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Enable standard browser safety rules in your hosting settings to block fake framing and enforce secure connections.'
  },
  {
    id: 'sec-input',
    title: 'Safe Handling of Visitor Form Messages',
    description: 'Anything a visitor types into forms (names, notes, comments) is treated strictly as plain text so it cannot run harmful code.',
    category: 'Security',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Verify that submitted messages display safely as plain text and never run unexpected scripts.'
  },

  // G. Analytics and Operations (4)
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
    description: 'All required service settings (email alerts, database links, and secret keys) are filled in safely on your live host.',
    category: 'Analytics & Operations',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Double-check every required setting in your hosting dashboard before launching.'
  },

  // H. Legal and Content (4)
  {
    id: 'legal-privacy',
    title: 'Clear Privacy Policy & Contact Info',
    description: 'A real, up-to-date Privacy Policy explains what info you collect, how browser tools and forms handle data, and how to request deletion.',
    category: 'Legal & Content',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Link your updated Privacy Policy in the website footer and confirm the contact email works.'
  },
  {
    id: 'legal-terms',
    title: 'Clear Terms of Service Page',
    description: 'Your Terms of Service clearly explain project scope, ownership, tool usage limits, and refund rules in plain language.',
    category: 'Legal & Content',
    status: 'not_checked',
    priority: 'high',
    suggestedFix: 'Link Terms of Service and Refund Policy cleanly from the footer and inquiry pages.'
  },
  {
    id: 'legal-copyright',
    title: 'Up-to-Date Business Name & Copyright Year',
    description: 'The footer shows your accurate business name and the current year automatically so the site never looks outdated.',
    category: 'Legal & Content',
    status: 'not_checked',
    priority: 'medium',
    suggestedFix: 'Set the footer copyright year to update automatically each year.'
  },
  {
    id: 'legal-claims',
    title: 'Honest, Verified Pricing & Claims',
    description: 'All prices, delivery timelines, team details, reviews, and results listed on the site are true and match what you actually deliver.',
    category: 'Legal & Content',
    status: 'not_checked',
    priority: 'critical',
    suggestedFix: 'Read through every public page once more to remove outdated numbers, placeholder text, or exaggerated claims.'
  }
];
