import fs from 'node:fs';
import path from 'node:path';

const DIST_DIR = path.resolve(process.cwd(), 'dist');
const BASE_HTML_PATH = path.join(DIST_DIR, 'index.html');
const DOMAIN = 'https://samaxon.site';

const ROUTES = [
  {
    route: '/',
    title: 'Custom Websites, Apps & AI Automations | SamaXon Digital Solutions',
    description:
      'Founder-led custom web, app, and AI automation studio in Delhi-NCR, India. See your clickable live demo in 48 hours.',
    canonical: `${DOMAIN}/`,
    bodyHtml: `
      <main style="max-width:1120px;margin:0 auto;padding:96px 24px 64px;font-family:'Plus Jakarta Sans',Inter,system-ui,sans-serif;color:#14171F;background:#EEF0F4;">
        <header style="margin-bottom:40px;">
          <p style="font-size:13px;font-weight:600;color:#4F46E5;margin:0 0 12px;">Delhi-NCR Digital Engineering Studio</p>
          <h1 style="font-size:44px;line-height:1.1;margin:0 0 16px;font-weight:700;">Custom websites &amp; apps built fast. See your live demo in 48 hours.</h1>
          <p style="font-size:17px;line-height:1.65;color:#4A5264;max-width:640px;">We design and engineer fast, conversion-ready websites, web apps, and AI workflows for growing businesses — with a clickable staging demo before you commit.</p>
          <p style="margin-top:20px;"><a href="/contact">Request Free 48h Demo</a> &middot; <a href="/projects">Explore Live Demos</a> &middot; <a href="/services">Services</a> &middot; <a href="/pricing">Pricing</a> &middot; <a href="/tools">51 Free Tools</a> &middot; <a href="/about">About</a> &middot; <a href="/partner">Partner</a> &middot; <a href="/careers">Careers</a></p>
        </header>
        <section>
          <h2>Core Studio Standards</h2>
          <ul>
            <li>48-Hour Live Demo — Inspect a clickable staging preview before committing.</li>
            <li>Direct Founder Execution — Speak directly with the engineers writing your code.</li>
            <li>Zero Template Bloat — Clean React &amp; TypeScript builds with 100% source code ownership.</li>
            <li>Mobile-First Performance — Built to load fast on Indian 4G and 5G networks.</li>
          </ul>
        </section>
        <section>
          <h2>Core Capabilities</h2>
          <p>01. Custom Websites &middot; 02. Web &amp; Mobile Apps &middot; 03. Business &amp; AI Automations.</p>
          <p>Direct Contact: +91 80768 74034 &middot; samaxon.official@gmail.com &middot; Delhi-NCR, India.</p>
        </section>
      </main>`
  },
  {
    route: '/projects',
    title: 'Work & Live Demos | SamaXon Digital Solutions',
    description:
      'Explore interactive live demos and concept builds for hospitality, architecture, healthcare, and custom business web apps engineered by SamaXon.',
    canonical: `${DOMAIN}/projects`,
    bodyHtml: `
      <main style="max-width:1120px;margin:0 auto;padding:96px 24px 64px;font-family:'Plus Jakarta Sans',Inter,system-ui,sans-serif;color:#14171F;background:#EEF0F4;">
        <h1>Live demos &amp; concept builds.</h1>
        <p>Honest examples of the interfaces, booking flows, and automation systems we build at SamaXon Digital Solutions in Delhi-NCR, India.</p>
        <ul>
          <li><strong>Kasauli Crest Hotel &amp; Retreat</strong> (Live Demo) — Direct-booking hospitality website with suite comparison and WhatsApp reservation handoff.</li>
          <li><strong>Atelier Verma Architecture &amp; Interiors</strong> (Concept Build) — Editorial architecture portfolio with spatial filters and consultation brief capture.</li>
          <li><strong>Meridian Dental &amp; Ortho Clinic</strong> (Live Demo) — Mobile-first clinic website with specialist profiles and instant appointment scheduling.</li>
          <li><strong>PulseFlow Booking &amp; Lead Desk</strong> (Concept Build) — Full-stack lead capture and automated WhatsApp/Telegram routing web app.</li>
        </ul>
        <p><a href="/contact">Request Free 48h Demo</a></p>
      </main>`
  },
  {
    route: '/work',
    title: 'Work & Live Demos | SamaXon Digital Solutions',
    description:
      'Explore interactive live demos and concept builds for hospitality, architecture, healthcare, and custom business web apps engineered by SamaXon.',
    canonical: `${DOMAIN}/projects`,
    bodyHtml: `
      <main style="max-width:1120px;margin:0 auto;padding:96px 24px 64px;font-family:'Plus Jakarta Sans',Inter,system-ui,sans-serif;color:#14171F;background:#EEF0F4;">
        <h1>Live demos &amp; concept builds.</h1>
        <p>Honest examples of the interfaces, booking flows, and automation systems we build at SamaXon Digital Solutions in Delhi-NCR, India.</p>
        <p><a href="/projects">View Showcase</a> &middot; <a href="/contact">Request Free 48h Demo</a></p>
      </main>`
  },
  {
    route: '/services',
    title: 'Services | Custom Websites, Apps & AI Automation — SamaXon',
    description:
      'Focused digital engineering for growing businesses: custom business websites, web & mobile app development, and AI workflow automation in Delhi-NCR, India.',
    canonical: `${DOMAIN}/services`,
    bodyHtml: `
      <main style="max-width:1120px;margin:0 auto;padding:96px 24px 64px;font-family:'Plus Jakarta Sans',Inter,system-ui,sans-serif;color:#14171F;background:#EEF0F4;">
        <h1>Focused digital engineering for growing businesses.</h1>
        <p>Three core capabilities engineered end to end with 100% source code ownership and a 48-hour live demo.</p>
        <section>
          <h2>01. Custom Business Websites</h2>
          <p>Hand-crafted responsive websites with technical SEO, Schema.org markup, and direct WhatsApp inquiry routing. 48h live demo, 1-2 weeks to launch.</p>
        </section>
        <section>
          <h2>02. Web &amp; Mobile App Development</h2>
          <p>Full-stack React, TypeScript, and Node.js dashboards, booking engines, client portals, and SaaS MVPs with real authentication.</p>
        </section>
        <section>
          <h2>03. AI &amp; Workflow Automation</h2>
          <p>Automated lead alerts to WhatsApp, Telegram, CRM, and Google Sheets plus custom AI inquiry qualifiers.</p>
        </section>
        <p><a href="/pricing">View Pricing</a> &middot; <a href="/contact">Request 48h Demo</a></p>
      </main>`
  },
  {
    route: '/pricing',
    title: 'Pricing | Transparent Website & App Tiers — SamaXon',
    description:
      'Transparent INR starting tiers for custom business websites (starting at ₹25,000), custom web systems (₹55,000), and web/mobile apps & AI automation. Zero hidden fees.',
    canonical: `${DOMAIN}/pricing`,
    bodyHtml: `
      <main style="max-width:1120px;margin:0 auto;padding:96px 24px 64px;font-family:'Plus Jakarta Sans',Inter,system-ui,sans-serif;color:#14171F;background:#EEF0F4;">
        <h1>Transparent starting tiers. Zero hidden fees.</h1>
        <p>Every build includes mobile-first engineering, built-in technical SEO, and 100% source code ownership.</p>
        <ul>
          <li><strong>Starter Business Website — Starting at ₹25,000</strong>: Up to 5 responsive pages, technical SEO &amp; schema, WhatsApp routing, and full code ownership.</li>
          <li><strong>Growth / Custom Web System — Starting at ₹55,000</strong>: Up to 12 custom pages, interactive booking or estimator flows, automated lead alerts, and CMS/admin controls.</li>
          <li><strong>Web App / Mobile App / AI Automation — Custom Scope</strong>: Custom React/TypeScript web apps, database &amp; auth architecture, API integrations, and AI workflow pipelines.</li>
        </ul>
        <p><a href="/contact">Start a Project Brief</a></p>
      </main>`
  },
  {
    route: '/about',
    title: 'About SamaXon Digital Solutions | Founder-Led Studio in Delhi-NCR',
    description:
      'Learn how SamaXon Digital Solutions in Delhi-NCR builds fast custom websites, web apps, and AI workflow automations with direct founder execution and 48-hour live demos.',
    canonical: `${DOMAIN}/about`,
    bodyHtml: `
      <main style="max-width:1120px;margin:0 auto;padding:96px 24px 64px;font-family:'Plus Jakarta Sans',Inter,system-ui,sans-serif;color:#14171F;background:#EEF0F4;">
        <h1>A founder-led studio built on speed and honest craft.</h1>
        <p>Based in Delhi-NCR, India, SamaXon Digital Solutions replaces slow generic templates and padded agency timelines with a 48-hour clickable live demo model.</p>
        <h2>Engineering Standards</h2>
        <ul>
          <li>Clean UI — Calm readability and clear visual hierarchy.</li>
          <li>Fast Load Times — Lean bundles engineered for Indian mobile networks.</li>
          <li>Transparent Ownership — 100% repository and domain ownership.</li>
          <li>Direct Communication — Speak directly with the founder and engineers building your product.</li>
        </ul>
      </main>`
  },
  {
    route: '/contact',
    title: 'Contact & Request 48h Live Demo | SamaXon Digital Solutions',
    description:
      'Start a short project brief or message SamaXon directly on WhatsApp (+91 80768 74034). Founder-led digital engineering in Delhi-NCR, India.',
    canonical: `${DOMAIN}/contact`,
    bodyHtml: `
      <main style="max-width:1120px;margin:0 auto;padding:96px 24px 64px;font-family:'Plus Jakarta Sans',Inter,system-ui,sans-serif;color:#14171F;background:#EEF0F4;">
        <h1>Request your free 48-hour live demo.</h1>
        <p>Share a short brief or message us directly on WhatsApp (+91 80768 74034) or email samaxon.official@gmail.com. Based in Delhi-NCR, India — usually replies within 2 hours (10 AM – 8 PM IST).</p>
      </main>`
  },
  {
    route: '/partner',
    title: 'Partner & Affiliate Program | SamaXon Digital Solutions',
    description:
      'Join the SamaXon Partner & Referral Program. Earn 10% to 15% recurring or project referral commission on verified web, app, and AI automation builds.',
    canonical: `${DOMAIN}/partner`,
    bodyHtml: `
      <main style="max-width:1120px;margin:0 auto;padding:96px 24px 64px;font-family:'Plus Jakarta Sans',Inter,system-ui,sans-serif;color:#14171F;background:#EEF0F4;">
        <h1>Partner with SamaXon &amp; earn transparent referral payouts.</h1>
        <p>Refer founders, agencies, and businesses needing custom websites, web apps, or workflow automations and earn 10%–15% commission per closed project.</p>
        <p><a href="/contact">Apply as a Partner</a></p>
      </main>`
  },
  {
    route: '/careers',
    title: 'Careers & Talent Network | SamaXon Digital Solutions',
    description:
      'Apply to join SamaXon Digital Solutions in Delhi-NCR or remote across India. Open roles in frontend engineering, UI/UX design, full-stack development, and growth.',
    canonical: `${DOMAIN}/careers`,
    bodyHtml: `
      <main style="max-width:1120px;margin:0 auto;padding:96px 24px 64px;font-family:'Plus Jakarta Sans',Inter,system-ui,sans-serif;color:#14171F;background:#EEF0F4;">
        <h1>Build high-craft web systems with SamaXon.</h1>
        <p>Explore engineering, product design, and client growth opportunities with our Delhi-NCR and remote India team.</p>
      </main>`
  },
  {
    route: '/tools',
    title: '51 Free Web, SEO, PDF, Image & Business Tools | SamaXon',
    description:
      'Access 51 free browser-based utilities for founders, marketers, and developers: SEO & AEO/GEO Auditor, Image Compressor, PDF Suite, GST Invoice Generator, and more.',
    canonical: `${DOMAIN}/tools`,
    bodyHtml: `
      <main style="max-width:1120px;margin:0 auto;padding:96px 24px 64px;font-family:'Plus Jakarta Sans',Inter,system-ui,sans-serif;color:#14171F;background:#EEF0F4;">
        <h1>51 Free Browser Utilities for Builders, Marketers &amp; Founders.</h1>
        <p>100% client-side tools across 6 categories: Image Studio, PDF &amp; Docs, Business &amp; GST, Marketing &amp; Growth, Dev &amp; SEO, and Security &amp; Privacy.</p>
      </main>`
  },
  {
    route: '/guides',
    title: 'Website Cost Guide & Founder Checklists | SamaXon Digital Solutions',
    description:
      'Practical buyer guides on custom website development costs in India, technical SEO checklists, and evaluating web development partners.',
    canonical: `${DOMAIN}/guides`,
    bodyHtml: `
      <main style="max-width:1120px;margin:0 auto;padding:96px 24px 64px;font-family:'Plus Jakarta Sans',Inter,system-ui,sans-serif;color:#14171F;background:#EEF0F4;">
        <h1>Practical engineering &amp; buyer guides for founders.</h1>
        <p>Transparent breakdowns of website and web app costs, technical SEO standards, and project delivery checklists.</p>
      </main>`
  },
  {
    route: '/case-studies',
    title: 'Case Studies & Engineering Architecture | SamaXon Digital Solutions',
    description:
      'Deep-dive engineering case studies and live demo breakdowns across hospitality, architecture, healthcare, and B2B workflow automation.',
    canonical: `${DOMAIN}/case-studies`,
    bodyHtml: `
      <main style="max-width:1120px;margin:0 auto;padding:96px 24px 64px;font-family:'Plus Jakarta Sans',Inter,system-ui,sans-serif;color:#14171F;background:#EEF0F4;">
        <h1>Engineering case studies &amp; system breakdowns.</h1>
        <p>Explore how SamaXon designs and builds conversion-ready web platforms, booking engines, and automated lead pipelines.</p>
      </main>`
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

  html = html.replace(/<div\s+id="root"><\/div>/i, `<div id="root">${page.bodyHtml.trim()}</div>`);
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
