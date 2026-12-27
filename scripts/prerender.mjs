import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const BASE_HTML_PATH = path.join(DIST_DIR, 'index.html');
const DOMAIN = 'https://samaxon.site';

function getDynamicVisibleToolCount() {
  try {
    const configPath = path.resolve(process.cwd(), 'src/utils/toolsConfig.ts');
    const source = fs.readFileSync(configPath, 'utf8');
    const arrayStart = source.indexOf('export const DEFAULT_TOOLS_CONFIG');
    if (arrayStart === -1) return 26;
    const arraySlice = source.slice(arrayStart);
    const arrayEnd = arraySlice.indexOf('];');
    const block = arrayEnd !== -1 ? arraySlice.slice(0, arrayEnd) : arraySlice;
    const matches = block.match(/\benabled:\s*true\b/g);
    return matches && matches.length > 0 ? matches.length : 26;
  } catch {
    return 26;
  }
}

const VISIBLE_TOOLS_COUNT = getDynamicVisibleToolCount();

function wrapSoftShell(badge, title, subtitle, contentHtml = '') {
  return `
      <main class="sx-prerender-shell">
        <div class="sx-prerender-bento">
          <div class="sx-prerender-card">
            <span class="sx-prerender-pill">${badge}</span>
            <h1>${title}</h1>
            <p>${subtitle}</p>
            ${contentHtml}
          </div>
        </div>
      </main>`;
}

const ROUTES = [
  {
    route: '/',
    title: 'SamaXon Digital Solutions — 48h Demo Web, App & AI Studio',
    description:
      'Founder-led custom web, app, and AI automation studio in Delhi-NCR, India. See your clickable live demo in 48 hours.',
    canonical: `${DOMAIN}/`,
    bodyHtml: wrapSoftShell(
      'Delhi-NCR Digital Engineering Studio',
      'Custom websites, apps &amp; AI tools — see a live demo in 48 hours.',
      'We design and engineer fast, conversion-ready websites, web apps, and AI workflows for growing businesses — with a clickable staging demo before you commit.',
      `<h2>Core Engineering Capabilities</h2><p style="margin-top:16px;"><a href="/contact">Request Free 48h Demo</a> &middot; <a href="/projects">Explore Live Demos</a> &middot; <a href="/services">Services</a> &middot; <a href="/pricing">Pricing</a> &middot; <a href="/tools">${VISIBLE_TOOLS_COUNT} Free Power Tools</a> &middot; <a href="/about">About</a> &middot; <a href="/partner">Partner (15–20%)</a> &middot; <a href="/careers">Careers</a></p>`
    )
  },
  {
    route: '/projects',
    title: 'Work & Live Demos | SamaXon Digital Solutions',
    description:
      'Explore interactive live demos and concept builds for hospitality, architecture, healthcare, and custom business web apps engineered by SamaXon.',
    canonical: `${DOMAIN}/projects`,
    bodyHtml: wrapSoftShell(
      'Work & Live Demos',
      'Live demos &amp; concept builds.',
      'Honest examples of the interfaces, booking flows, and automation systems we build at SamaXon Digital Solutions in Delhi-NCR, India.'
    )
  },
  {
    route: '/work',
    title: 'Work & Live Demos | SamaXon Digital Solutions',
    description:
      'Explore interactive live demos and concept builds for hospitality, architecture, healthcare, and custom business web apps engineered by SamaXon.',
    canonical: `${DOMAIN}/projects`,
    bodyHtml: wrapSoftShell(
      'Work & Live Demos',
      'Live demos &amp; concept builds.',
      'Honest examples of the interfaces, booking flows, and automation systems we build at SamaXon Digital Solutions in Delhi-NCR, India.'
    )
  },
  {
    route: '/services',
    title: 'Services | Custom Websites, Apps & AI Automation — SamaXon',
    description:
      'Focused digital engineering for growing businesses: custom business websites, web & mobile app development, and AI workflow automation in Delhi-NCR, India.',
    canonical: `${DOMAIN}/services`,
    bodyHtml: wrapSoftShell(
      'Studio Capabilities',
      'Focused digital engineering for growing businesses.',
      'Three core capabilities engineered end to end with 100% source code ownership and a 48-hour live demo.'
    )
  },
  {
    route: '/pricing',
    title: 'Pricing | Transparent Website & App Tiers — SamaXon',
    description:
      'Transparent INR starting tiers for custom business websites (starting at ₹15,000), custom web systems (₹35,000), and web/mobile apps & AI automation. Zero hidden fees.',
    canonical: `${DOMAIN}/pricing`,
    bodyHtml: wrapSoftShell(
      'Transparent Pricing',
      'Transparent starting tiers. Zero hidden fees.',
      'Every build includes mobile-first engineering, built-in technical SEO, and 100% source code ownership — starting at ₹15,000.'
    )
  },
  {
    route: '/about',
    title: 'About SamaXon Digital Solutions | Founder-Led Studio in Delhi-NCR',
    description:
      'Learn how SamaXon Digital Solutions in Delhi-NCR builds fast custom websites, web apps, and AI workflow automations with direct founder execution and 48-hour live demos.',
    canonical: `${DOMAIN}/about`,
    bodyHtml: wrapSoftShell(
      'About SamaXon',
      'A founder-led studio built on speed and honest craft.',
      'Based in Delhi-NCR, India, SamaXon Digital Solutions replaces slow generic templates and padded agency timelines with a 48-hour clickable live demo model.'
    )
  },
  {
    route: '/contact',
    title: 'Contact & Request 48h Live Demo | SamaXon Digital Solutions',
    description:
      'Start a short project brief or message SamaXon directly on WhatsApp (+91 80768 74034). Founder-led digital engineering in Delhi-NCR, India.',
    canonical: `${DOMAIN}/contact`,
    bodyHtml: wrapSoftShell(
      '48-Hour Live Demo',
      'Request your free 48-hour live demo.',
      'Share a short brief or message us directly on WhatsApp (+91 80768 74034) or email samaxonofficial@gmail.com.'
    )
  },
  {
    route: '/partner',
    title: 'Partner & Affiliate Program | SamaXon Digital Solutions',
    description:
      'Join the SamaXon Partner & Referral Program. Earn 15% to 20% project referral commission on verified web, app, and AI automation builds.',
    canonical: `${DOMAIN}/partner`,
    bodyHtml: wrapSoftShell(
      'Partner Program · 15–20% Commission',
      'Partner with SamaXon &amp; earn transparent referral payouts.',
      'Refer founders, agencies, and businesses needing custom websites, web apps, or workflow automations and earn 15%–20% commission per closed project.'
    )
  },
  {
    route: '/careers',
    title: 'Careers & Talent Network | SamaXon Digital Solutions',
    description:
      'Apply to join SamaXon Digital Solutions in Delhi-NCR or remote across India. Open roles in frontend engineering, UI/UX design, full-stack development, and growth.',
    canonical: `${DOMAIN}/careers`,
    bodyHtml: wrapSoftShell(
      'Careers & Talent Network',
      'Build high-craft web systems with SamaXon.',
      'Explore engineering, product design, and client growth opportunities with our Delhi-NCR and remote India team.'
    )
  },
  {
    route: '/tools',
    title: `${VISIBLE_TOOLS_COUNT} Free Web, SEO, PDF, Image & Business Power Tools | SamaXon`,
    description:
      `Access ${VISIBLE_TOOLS_COUNT} curated web utilities for founders, marketers, and developers: Website Analyzer, SEO & AEO/GEO Auditor, Image Compressor, PDF Suite, GST Invoice Generator, and more.`,
    canonical: `${DOMAIN}/tools`,
    bodyHtml: wrapSoftShell(
      `${VISIBLE_TOOLS_COUNT} Curated Power Tools`,
      `${VISIBLE_TOOLS_COUNT} Free Power Tools for Builders, Marketers &amp; Founders.`,
      'File, image, PDF, and business utilities run in your browser; website diagnostic checks send the URL you enter to our server to fetch live page data.'
    )
  },
  {
    route: '/guides',
    title: 'Website Cost Guide & Founder Checklists | SamaXon Digital Solutions',
    description:
      'Practical buyer guides on custom website development costs in India, technical SEO checklists, and evaluating web development partners.',
    canonical: `${DOMAIN}/guides`,
    bodyHtml: wrapSoftShell(
      'Founder Guides',
      'Practical engineering &amp; buyer guides for founders.',
      'Transparent breakdowns of website and web app costs, technical SEO standards, and project delivery checklists.'
    )
  },
  {
    route: '/case-studies',
    title: 'Case Studies & Engineering Architecture | SamaXon Digital Solutions',
    description:
      'Deep-dive engineering case studies and live demo breakdowns across hospitality, architecture, healthcare, and B2B workflow automation.',
    canonical: `${DOMAIN}/case-studies`,
    bodyHtml: wrapSoftShell(
      'Architecture Breakdowns',
      'Engineering case studies &amp; system breakdowns.',
      'Explore how SamaXon designs and builds conversion-ready web platforms, booking engines, and automated lead pipelines.'
    )
  },
  {
    route: '/privacy',
    title: 'Privacy Policy | SamaXon Digital Solutions',
    description:
      'How SamaXon Digital Solutions handles inquiry details, browser tools, server-side page fetches, AI features, local storage, and data deletion requests.',
    canonical: `${DOMAIN}/privacy`,
    bodyHtml: wrapSoftShell(
      'Legal',
      'Privacy Policy',
      'How SamaXon Digital Solutions handles inquiry records, browser-local utilities, website-checking requests, AI features, and deletion requests.'
    )
  },
  {
    route: '/terms',
    title: 'Terms of Service | SamaXon Digital Solutions',
    description:
      'Project terms, 48-hour live preview scope, source code ownership, partner terms, and free tool usage terms for SamaXon Digital Solutions.',
    canonical: `${DOMAIN}/terms`,
    bodyHtml: wrapSoftShell(
      'Legal',
      'Terms of Service',
      'Clear milestone terms, 48-hour live demo scope, 100% source code ownership, partner terms, and free browser tool guidance.'
    )
  },
  {
    route: '/refund-policy',
    title: 'Refund Policy | SamaXon Digital Solutions',
    description:
      'Demo-first protection and transparent milestone refund terms at SamaXon Digital Solutions.',
    canonical: `${DOMAIN}/refund-policy`,
    bodyHtml: wrapSoftShell(
      'Legal',
      'Refund Policy',
      'You review a clickable live preview before paying a kickoff milestone, and unfulfilled milestone commitments are covered by our transparent refund policy.'
    )
  },
  {
    route: '/admin',
    title: 'Studio Operations Console | SamaXon Digital Solutions',
    description: 'Protected SamaXon Studio administrative workspace.',
    canonical: `${DOMAIN}/admin`,
    noindex: true,
    bodyHtml: wrapSoftShell(
      'Studio Operations Console',
      'Loading Executive Dashboard...',
      'Initializing protected SamaXon administrative workspace.'
    )
  }
];

function escapeAttr(str) {
  return str.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function renderHtml(template, page) {
  let html = template;
  const safeTitle = escapeAttr(page.title);
  const safeDesc = escapeAttr(page.description);
  const safeCanonical = escapeAttr(page.canonical);

  html = html.replace(/<title>[\s\S]*?<\/title>/i, `<title>${page.title}</title>`);
  html = html.replace(
    /<meta\s+name="description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="description" content="${safeDesc}">`
  );
  html = html.replace(
    /<link\s+rel="canonical"\s+href="[^"]*"(\s+id="[^"]*")?\s*\/?>/i,
    `<link rel="canonical" href="${safeCanonical}" id="canonical-link">`
  );
  html = html.replace(
    /<meta\s+property="og:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:title" content="${safeTitle}">`
  );
  html = html.replace(
    /<meta\s+property="og:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:description" content="${safeDesc}">`
  );
  html = html.replace(
    /<meta\s+property="og:url"\s+content="[^"]*"\s*\/?>/i,
    `<meta property="og:url" content="${safeCanonical}">`
  );
  html = html.replace(
    /<meta\s+name="twitter:title"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:title" content="${safeTitle}">`
  );
  html = html.replace(
    /<meta\s+name="twitter:description"\s+content="[^"]*"\s*\/?>/i,
    `<meta name="twitter:description" content="${safeDesc}">`
  );

  if (page.noindex) {
    html = html.replace(
      /<meta\s+name="robots"\s+content="[^"]*"\s*\/?>/i,
      '<meta name="robots" content="noindex, nofollow">'
    );
  }

  html = html.replace(/<div\s+id="root">[\s\S]*?<\/div>\s*(?=<script)/i, `<div id="root">${page.bodyHtml.trim()}</div>\n    `);
  return html;
}

if (!fs.existsSync(BASE_HTML_PATH)) {
  console.error('[prerender] dist/index.html not found. Run vite build first.');
  process.exit(1);
}

const baseTemplate = fs.readFileSync(BASE_HTML_PATH, 'utf8');

for (const page of ROUTES) {
  const rendered = renderHtml(baseTemplate, page);
  if (page.route === '/') {
    fs.writeFileSync(BASE_HTML_PATH, rendered, 'utf8');
  } else {
    const outDir = path.join(DIST_DIR, page.route.replace(/^\//, ''));
    fs.mkdirSync(outDir, { recursive: true });
    fs.writeFileSync(path.join(outDir, 'index.html'), rendered, 'utf8');
  }
}

console.log(`[prerender] Successfully generated static HTML for ${ROUTES.length} routes.`);
