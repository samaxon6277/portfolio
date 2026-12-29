// Ported verbatim from portfolio-anim/server-lib/tools/tools-generate-brief.ts
// Helper module (outside /api so Vercel counts zero extra serverless functions):
// Powers /api/tools/generate-brief via api/tools.ts

import { GoogleGenAI } from '@google/genai';

function sanitize(input: unknown, maxLen = 150): string {
  if (!input || typeof input !== 'string') return '';
  return input.trim().replace(/[<>]/g, '').slice(0, maxLen);
}

function buildMilestones(timeline: string) {
  if (timeline.includes('48')) {
    return [
      { phase: 'Stage 1: Discovery & Initial Demo', timeline: '0–48 Hours', deliverables: ['Interactive preview layout', 'Page structure outline', 'Feedback review'] },
      { phase: 'Stage 2: Content & Feature Build', timeline: 'Days 3–5', deliverables: ['Selected features implemented', 'Mobile layout checks', 'Search-friendly metadata'] },
      { phase: 'Stage 3: Testing & Launch', timeline: 'Days 6–7', deliverables: ['Performance and link checks', 'SSL & security review', 'Domain connection & go-live'] }
    ];
  }
  if (timeline.includes('3–4')) {
    return [
      { phase: 'Stage 1: Planning & Design Direction', timeline: 'Week 1', deliverables: ['Sitemap & wireframes', 'Design direction preview', 'Content checklist'] },
      { phase: 'Stage 2: Full Build & Integrations', timeline: 'Weeks 2–3', deliverables: ['All selected pages and modules', 'Forms & integrations tested', 'Responsive checks across screens'] },
      { phase: 'Stage 3: QA, Revisions & Launch', timeline: 'Week 4', deliverables: ['Performance tuning & browser checks', 'Final client sign-off', 'Domain connection & launch'] }
    ];
  }
  if (timeline.includes('1–2')) {
    return [
      { phase: 'Stage 1: Design Preview', timeline: 'Days 1–3', deliverables: ['Interactive preview layout', 'Core page structure', 'Client review'] },
      { phase: 'Stage 2: Build & Content', timeline: 'Days 4–9', deliverables: ['Selected features & pages built', 'Forms & links tested', 'Mobile optimization'] },
      { phase: 'Stage 3: QA & Launch', timeline: 'Days 10–14', deliverables: ['Speed & accessibility checks', 'Final tweaks', 'Domain connection & launch'] }
    ];
  }
  return [
    { phase: 'Stage 1: Planning & Preview', timeline: 'Timeline not specified', deliverables: ['Confirm scope and required content', 'Interactive design preview'] },
    { phase: 'Stage 2: Build & Review', timeline: 'Timeline not specified', deliverables: ['Build selected pages and features', 'Review on phone, tablet, and desktop'] },
    { phase: 'Stage 3: Launch', timeline: 'Timeline not specified', deliverables: ['Final testing and sign-off', 'Domain connection & launch'] }
  ];
}

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(204).end();

  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Method not allowed. Use POST.' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const {
      businessName,
      industry,
      projectType,
      projectGoals,
      targetAudience,
      keyFeatures,
      designAesthetic,
      referenceWebsites,
      timeline,
      budgetRange,
      specialRequirements
    } = body;

    const cleanBusiness = sanitize(businessName, 100);
    const cleanIndustry = sanitize(industry, 80);
    const cleanType = sanitize(projectType, 80);
    const cleanAudience = sanitize(targetAudience, 200);
    const cleanAesthetic = sanitize(designAesthetic, 100);
    const cleanTimeline = sanitize(timeline, 80);
    const cleanBudget = sanitize(budgetRange, 80);
    const cleanSpecial = sanitize(specialRequirements, 1000);
    const cleanReferences = sanitize(referenceWebsites, 300);

    const goalsList = Array.isArray(projectGoals) ? projectGoals.map((g) => sanitize(g, 100)).filter(Boolean) : [];
    const featuresList = Array.isArray(keyFeatures) ? keyFeatures.map((f) => sanitize(f, 100)).filter(Boolean) : [];

    if (!cleanBusiness) {
      return res.status(400).json({ success: false, error: 'Please enter a business or project name.' });
    }
    if (!cleanIndustry) {
      return res.status(400).json({ success: false, error: 'Please select an industry.' });
    }
    if (!cleanType) {
      return res.status(400).json({ success: false, error: 'Please select a project type.' });
    }
    if (goalsList.length === 0) {
      return res.status(400).json({ success: false, error: 'Please select at least one primary goal.' });
    }

    const displayAudience = cleanAudience || 'Not specified';
    const displayAesthetic = cleanAesthetic || 'Not specified';
    const displayTimeline = cleanTimeline || 'Not specified';
    const displayBudget = cleanBudget || 'Not specified';

    let briefResult: any = null;
    let source: 'ai' | 'template' = 'template';

    const apiKey = process.env.GEMINI_API_KEY;
    if (apiKey) {
      try {
        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
        });

        const prompt = `Create a structured, honest website project brief using ONLY the details below. Do not invent features, guarantees, scores, emails, or client claims not provided. If an optional detail is "Not specified", keep it marked "Not specified". Never use guarantees like "95+ guarantee" or "sub-0.4s".

- Business / Project Name: ${cleanBusiness}
- Industry: ${cleanIndustry}
- Project Type: ${cleanType}
- Selected Goals: ${goalsList.join(', ')}
- Target Audience: ${displayAudience}
- Selected Features: ${featuresList.length > 0 ? featuresList.join(', ') : 'None selected'}
- Design Style: ${displayAesthetic}
- Reference Sites: ${cleanReferences || 'Not specified'}
- Timeline Target: ${displayTimeline}
- Investment Tier: ${displayBudget}
- Notes: ${cleanSpecial || 'None'}

Return ONLY valid JSON matching:
{
  "executiveSummary": "2 concise plain-language paragraphs summarizing only the provided goals and scope.",
  "targetPersonas": [{ "title": "Audience role", "needs": "Needs", "journey": "Simple journey" }],
  "sitemap": [{ "page": "Page Name", "path": "/path", "purpose": "Purpose", "keyElements": ["Element 1", "Element 2"] }],
  "techStack": {
    "frontend": "Suggested modern frontend (e.g. React + TypeScript)",
    "styling": "Suggested CSS framework (e.g. Tailwind CSS)",
    "backend": "Suggested backend if needed, or static hosting",
    "database": "Only if project needs stored records",
    "hosting": "Standard HTTPS cloud hosting",
    "security": "HTTPS, form validation, and safe input handling"
  },
  "features": [{ "name": "Selected feature name", "priority": "Must Have", "description": "Plain-language note" }],
  "designGuidelines": {
    "styleName": "${displayAesthetic}",
    "colorPalette": ["To be confirmed with client brand colors"],
    "typography": "Clean readable sans-serif fonts",
    "layoutPrinciples": ["Responsive across phone, tablet, and desktop", "Clear readable text contrast", "Simple navigation and clear actions"]
  },
  "milestones": [{ "phase": "Stage name", "timeline": "Matches target timeline", "deliverables": ["Item 1", "Item 2"] }],
  "conversionStrategy": ["Plain recommendation 1", "Plain recommendation 2", "Plain recommendation 3"]
}`;

        const candidateModels = ['gemini-2.5-flash', 'gemini-2.0-flash'];
        for (const modelName of candidateModels) {
          try {
            const response = await ai.models.generateContent({
              model: modelName,
              contents: prompt,
              config: {
                responseMimeType: 'application/json'
              }
            });

            if (response.text) {
              const parsed = JSON.parse(response.text);
              if (parsed && typeof parsed === 'object' && parsed.executiveSummary) {
                briefResult = parsed;
                source = 'ai';
                break;
              }
            }
          } catch {
            // Fall through to structured template
          }
        }
      } catch {
        // Fall through to structured template
      }
    }

    if (!briefResult) {
      briefResult = {
        executiveSummary: `${cleanBusiness} is planning a ${cleanType.toLowerCase()} for the ${cleanIndustry.toLowerCase()} sector. Selected goals: ${goalsList.join(', ')}.\n\nTarget audience: ${displayAudience}. Design style: ${displayAesthetic}. Target timeline: ${displayTimeline}. Investment tier: ${displayBudget}.${featuresList.length === 0 ? ' No optional feature modules were selected yet — confirm required features during discovery.' : ''}`,
        targetPersonas: cleanAudience
          ? [
              {
                title: `Primary Audience (${cleanIndustry})`,
                needs: cleanAudience,
                journey: 'Visits homepage -> Reviews services and proof -> Uses contact or inquiry option.'
              }
            ]
          : [
              {
                title: 'Target audience not specified',
                needs: 'Add details about your ideal customers so copy and layout can be tailored to them.',
                journey: 'Not defined yet — confirm during planning.'
              }
            ],
        sitemap: [
          { page: 'Homepage', path: '/', purpose: `Clear introduction to ${cleanBusiness} and main call to action.`, keyElements: ['Clear headline', 'Overview of services', 'Primary contact action'] },
          { page: 'Services / Offerings', path: '/services', purpose: `Detail what ${cleanBusiness} provides in ${cleanIndustry}.`, keyElements: ['Service descriptions', 'Process overview', 'Inquiry button'] },
          { page: 'About', path: '/about', purpose: 'Share background, team or founder story, and credibility.', keyElements: ['Company overview', 'How you work'] },
          { page: 'Contact', path: '/contact', purpose: 'Give visitors a simple way to reach out.', keyElements: ['Contact form', 'Direct phone / email / WhatsApp link'] }
        ],
        techStack: {
          frontend: 'To be confirmed (e.g. React + TypeScript or static HTML)',
          styling: 'Responsive CSS (e.g. Tailwind CSS)',
          backend: 'Only needed if dynamic forms, accounts, or dashboards are required',
          database: 'Not specified (add only if storing user or order records)',
          hosting: 'Standard HTTPS hosting with CDN',
          security: 'HTTPS, server-side form validation, and safe input handling'
        },
        features: featuresList.length > 0
          ? featuresList.map((f) => ({
              name: f,
              priority: 'Must Have' as const,
              description: `Selected for inclusion in the ${cleanType.toLowerCase()} scope.`
            }))
          : [
              {
                name: 'No feature modules selected',
                priority: 'Nice to Have' as const,
                description: 'Go back and select any optional modules you want included, or confirm them during your discovery call.'
              }
            ],
        designGuidelines: {
          styleName: displayAesthetic,
          colorPalette: ['To be confirmed from brand logo / preferences'],
          typography: 'Clean, legible sans-serif pairing (to be finalized in design preview)',
          layoutPrinciples: [
            'Responsive layouts tested on phone, tablet, and desktop widths',
            'Readable text contrast and clear button labels',
            'Focused pages with clear next steps'
          ]
        },
        milestones: buildMilestones(cleanTimeline),
        conversionStrategy: [
          'Keep the primary call to action clear and easy to find on every main page.',
          'Make contact options (form, email, or WhatsApp) simple and quick on mobile.',
          'Include real proof such as project examples, testimonials, or clear pricing.'
        ]
      };
    }

    const rawMarkdown = `# Project Brief: ${cleanBusiness}
**Industry:** ${cleanIndustry} | **Project Type:** ${cleanType}
**Target Audience:** ${displayAudience}
**Design Style:** ${displayAesthetic} | **Target Timeline:** ${displayTimeline}
**Investment Tier:** ${displayBudget}
**Reference Websites:** ${cleanReferences || 'Not specified'}
**Date Created:** ${new Date().toLocaleDateString('en-IN', { day: '2-digit', month: '2-digit', year: 'numeric' })}
**Prepared with:** SamaXon Project Brief Builder (${source === 'ai' ? 'AI-assisted draft' : 'structured template'})

---

## 1. Summary & Selected Goals
${briefResult.executiveSummary}

### Selected Goals
${goalsList.map((g) => `- ${g}`).join('\n')}

---

## 2. Target Audience
${briefResult.targetPersonas.map((p: any) => `### ${p.title}
- **Needs:** ${p.needs}
- **Suggested Journey:** ${p.journey}
`).join('\n')}

---

## 3. Suggested Pages
${briefResult.sitemap.map((s: any) => `### ${s.page} (\`${s.path}\`)
- **Purpose:** ${s.purpose}
- **Suggested Sections:** ${s.keyElements.join(', ')}
`).join('\n')}

---

## 4. Suggested Technical Approach
- **Frontend:** ${briefResult.techStack.frontend}
- **Styling:** ${briefResult.techStack.styling}
- **Backend:** ${briefResult.techStack.backend}
- **Database:** ${briefResult.techStack.database}
- **Hosting:** ${briefResult.techStack.hosting}
- **Security:** ${briefResult.techStack.security}

---

## 5. Selected Features
${briefResult.features.map((f: any) => `- **[${f.priority}] ${f.name}**: ${f.description}`).join('\n')}

---

## 6. Design Notes
- **Style:** ${briefResult.designGuidelines.styleName}
- **Colors:** ${briefResult.designGuidelines.colorPalette.join(', ')}
- **Fonts:** ${briefResult.designGuidelines.typography}
- **Layout Principles:**
${briefResult.designGuidelines.layoutPrinciples.map((l: string) => `  - ${l}`).join('\n')}

---

## 7. Suggested Timeline Stages
${briefResult.milestones.map((m: any) => `### ${m.phase} (${m.timeline})
${m.deliverables.map((d: string) => `- ${d}`).join('\n')}
`).join('\n')}

---

## 8. Recommendations
${briefResult.conversionStrategy.map((c: string) => `- ${c}`).join('\n')}

---
*Draft created with SamaXon Project Brief Builder (https://samaxon.site/tools/ai-project-brief-generator). Review and update any "Not specified" sections before sending.*
`;

    return res.status(200).json({
      success: true,
      source,
      businessName: cleanBusiness,
      industry: cleanIndustry,
      projectType: cleanType,
      generatedAt: new Date().toISOString(),
      brief: briefResult,
      rawMarkdown
    });

  } catch {
    return res.status(500).json({ success: false, error: 'Something went wrong while creating your brief. Please try again in a moment.' });
  }
}
