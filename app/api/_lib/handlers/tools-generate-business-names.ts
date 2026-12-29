// Ported verbatim from portfolio-anim/server-lib/tools/tools-generate-business-names.ts
// Helper module (outside /api so Vercel counts zero extra serverless functions):
// Powers /api/tools/generate-business-names via api/tools.ts
import { GoogleGenAI } from '@google/genai';

function sanitize(input: unknown, maxLen = 150): string {
  if (!input || typeof input !== 'string') return '';
  return input.trim().replace(/[<>]/g, '').slice(0, maxLen);
}

export interface GeneratedBusinessName {
  name: string;
  tagline: string;
  vibe: string[];
  rationale: string;
  domains: string[];
  pronunciation: string;
  style: string;
  length: number;
}

const FAMOUS_BRAND_BLOCKLIST = new Set([
  'apple', 'google', 'amazon', 'meta', 'facebook', 'instagram', 'whatsapp', 'netflix', 'tesla',
  'microsoft', 'nvidia', 'openai', 'adobe', 'stripe', 'shopify', 'notion', 'figma', 'slack',
  'zoom', 'spotify', 'uber', 'airbnb', 'nike', 'adidas', 'gucci', 'prada', 'chanel', 'hermes',
  'rolex', 'cartier', 'dior', 'tiffany', 'louisvuitton', 'oracle', 'salesforce', 'ibm', 'intel',
  'samsung', 'sony', 'toyota', 'bmw', 'mercedes', 'porsche', 'ferrari', 'zara', 'uniqlo',
  'flipkart', 'zomato', 'swiggy', 'paytm', 'razorpay', 'infosys', 'wipro', 'tcs', 'reliance',
  'tata', 'airtel', 'jio', 'nykaa', 'meesho', 'ola', 'cred', 'groww', 'zerodha', 'canva',
  'velora', 'aura', 'apex', 'vanguard', 'zenith', 'lumina', 'nova', 'solaris', 'nexus',
  'vertex', 'prisma', 'aurora', 'veritas', 'equinox', 'monolith', 'horizon', 'summit'
]);

function isBlockedBrandName(name: string): boolean {
  const normalized = name.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (!normalized) return true;
  return FAMOUS_BRAND_BLOCKLIST.has(normalized);
}

const PREFIXES = ['Aur', 'Vel', 'Sol', 'Ver', 'Nov', 'Cael', 'Kyn', 'Alt', 'Mer', 'Val', 'Zyn', 'Lum', 'Orv', 'Cor', 'Syl', 'Nex', 'Evo', 'Aet', 'Lux', 'Arc'];
const SUFFIXES = ['on', 'is', 'ia', 'or', 'en', 'us', 'ex', 'ara', 'ora', 'iq', 'el', 'is', 'ov', 'an', 'ix'];
const SECOND_WORDS = ['Vault', 'House', 'Studio', 'Lab', 'Craft', 'Core', 'Forge', 'Line', 'Peak', 'Flow', 'Grid', 'Mark', 'Scale', 'North', 'Works'];

export function generateLocalBusinessNames(params: {
  industry?: string;
  keywords?: string;
  tone?: string;
  nameStyle?: string;
  lengthPreference?: string;
}): GeneratedBusinessName[] {
  const cleanIndustry = sanitize(params.industry, 80) || 'Modern Business';
  const cleanKeywords = sanitize(params.keywords, 200);
  const cleanTone = sanitize(params.tone, 60) || 'Modern & Minimalist';
  const cleanStyle = sanitize(params.nameStyle, 60) || 'Invented/Abstract';
  const lengthPref = sanitize(params.lengthPreference, 20) || 'any';

  const roots = cleanKeywords
    .split(',')
    .map((k) => k.trim().replace(/[^a-zA-Z]/g, ''))
    .filter((k) => k.length >= 2);
  if (roots.length === 0) return [];

  const domainExts = cleanIndustry.toLowerCase().includes('tech') || cleanIndustry.toLowerCase().includes('ai')
    ? ['.com', '.ai', '.io']
    : cleanIndustry.toLowerCase().includes('luxury')
    ? ['.com', '.co', '.studio']
    : ['.com', '.in', '.co'];

  const taglines = [
    `Crafted for leaders in ${cleanIndustry}`,
    `Quiet confidence meets ${cleanTone.toLowerCase()} design`,
    `Built to stand out in ${cleanIndustry}`,
    `Distinctive clarity for modern brands`,
    `Elevating expectations across ${cleanIndustry}`,
    `Timeless identity, effortless recall`,
  ];

  const toneWord = cleanTone.split('&')[0].trim() || 'Modern';
  const seen = new Set<string>();
  const results: GeneratedBusinessName[] = [];

  for (let i = 0; i < 48 && results.length < 20; i++) {
    const p = PREFIXES[(i * 3) % PREFIXES.length];
    const s = SUFFIXES[(i * 5 + 1) % SUFFIXES.length];
    const r = roots[i % roots.length];
    const rClean = r.charAt(0).toUpperCase() + r.slice(1).toLowerCase();
    const w2 = SECOND_WORDS[(i * 2) % SECOND_WORDS.length];

    let name = '';
    if (cleanStyle === 'Compound') {
      name = i % 2 === 0 ? `${rClean.slice(0, 5)}${w2}` : `${p}${rClean.slice(0, 5)}`;
    } else if (cleanStyle === 'Real Words') {
      name = i % 2 === 0 ? `${rClean}${w2}` : `${w2}${rClean.slice(0, 6)}`;
    } else if (cleanStyle === 'Portmanteau') {
      name = `${rClean.slice(0, 4)}${s}${i % 3 === 0 ? w2.slice(0, 3).toLowerCase() : ''}`;
    } else if (cleanStyle === 'Latin Roots') {
      name = `${p}${s}${i % 4 === 0 ? 'um' : ''}`;
    } else {
      // Invented / Abstract
      const mode = i % 3;
      if (mode === 0) name = `${p}${s}`;
      else if (mode === 1) name = `${rClean.slice(0, 4)}${s}`;
      else name = `${p}${rClean.slice(0, 3).toLowerCase()}`;
    }

    name = name.replace(/[^a-zA-Z]/g, '');
    if (!name) continue;
    name = name.charAt(0).toUpperCase() + name.slice(1);

    if (lengthPref === 'short' && name.length > 6) {
      name = name.slice(0, 5 + (i % 2));
    } else if (lengthPref === 'medium' && name.length < 7) {
      name = `${name}${SUFFIXES[(i + 2) % SUFFIXES.length]}`.slice(0, 10);
    } else if (lengthPref === 'medium' && name.length > 10) {
      name = name.slice(0, 9);
    }

    const key = name.toLowerCase();
    if (seen.has(key) || name.length < 3 || isBlockedBrandName(name)) continue;
    seen.add(key);

    results.push({
      name,
      tagline: taglines[i % taglines.length],
      vibe: [toneWord, cleanStyle.split('/')[0].trim(), 'Memorable'],
      rationale: `Blends clean phonetic rhythm with cues from "${rClean}" to project immediate trust and recall in ${cleanIndustry}.`,
      domains: domainExts,
      pronunciation: `/${name.toLowerCase()}/`,
      style: cleanStyle,
      length: name.length,
    });
  }

  return results;
}

export default async function handler(req: any, res: any) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');

  if (req.method === 'OPTIONS') return res.status(204).end();
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, error: 'Please submit this request using POST.' });
  }

  try {
    const body = typeof req.body === 'string' ? JSON.parse(req.body || '{}') : (req.body || {});
    const cleanIndustry = sanitize(body.industry, 80) || 'Luxury';
    const cleanKeywords = sanitize(body.keywords, 200) || '';
    const cleanTone = sanitize(body.tone, 60) || 'Modern & Minimalist';
    const cleanStyle = sanitize(body.nameStyle, 60) || 'Invented/Abstract';
    const cleanLength = sanitize(body.lengthPreference, 30) || 'any';

    const keywordTokens = cleanKeywords
      .split(',')
      .map((k) => k.trim().replace(/[^a-zA-Z]/g, ''))
      .filter((k) => k.length >= 2);
    if (keywordTokens.length === 0) {
      return res.status(400).json({ success: false, error: 'Please enter at least one keyword first.' });
    }

    let namesList: GeneratedBusinessName[] = [];
    const apiKey = process.env.GEMINI_API_KEY;

    if (apiKey) {
      try {
        const ai = new GoogleGenAI({
          apiKey,
          httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
        });

        const prompt = `Generate exactly 18 distinctive, brandable business names matching:
- Industry: ${cleanIndustry}
- Keywords: ${keywordTokens.join(', ')}
- Tone: ${cleanTone}
- Style: ${cleanStyle}
- Length Preference: ${cleanLength}
- Important: Avoid well-known major brands and invent original combinations based on the visitor's keywords.

Return ONLY a valid JSON array of objects with exact keys:
name (string), tagline (string), vibe (array of 3 short strings), rationale (1-2 sentences), domains (array of 3 extensions like [".com",".co",".io"]), pronunciation (string), style (string matching "${cleanStyle}"), length (number).`;

        const candidateModels = ['gemini-2.5-flash', 'gemini-2.0-flash'];
        for (const modelName of candidateModels) {
          try {
            const response = await ai.models.generateContent({
              model: modelName,
              contents: prompt,
              config: {
                temperature: 0.85,
                responseMimeType: 'application/json',
              },
            });
            const rawText = (response.text || '').trim().replace(/^```json\s*/i, '').replace(/\s*```$/i, '').trim();
            const parsed = JSON.parse(rawText);
            if (Array.isArray(parsed) && parsed.length > 0) {
              namesList = parsed
                .filter((item) => item && typeof item.name === 'string' && item.name.trim() && !isBlockedBrandName(String(item.name)))
                .map((item) => {
                  const name = String(item.name).trim();
                  return {
                    name,
                    tagline: String(item.tagline || `Built for leaders in ${cleanIndustry}`),
                    vibe: Array.isArray(item.vibe) ? item.vibe.slice(0, 3).map(String) : [cleanTone.split('&')[0].trim(), 'Modern', 'Memorable'],
                    rationale: String(item.rationale || 'Designed for crisp recall and brand distinction.'),
                    domains: Array.isArray(item.domains) ? item.domains.slice(0, 3).map(String) : ['.com', '.co', '.io'],
                    pronunciation: String(item.pronunciation || `/${name.toLowerCase()}/`),
                    style: String(item.style || cleanStyle),
                    length: Number(item.length) || name.length,
                  };
                });
              if (namesList.length > 0) break;
            }
          } catch {
            // Fall through to next model or deterministic engine
          }
        }
      } catch {
        // Fall through to deterministic linguistic generator
      }
    }

    if (!namesList.length) {
      namesList = generateLocalBusinessNames({
        industry: cleanIndustry,
        keywords: cleanKeywords,
        tone: cleanTone,
        nameStyle: cleanStyle,
        lengthPreference: cleanLength,
      });
    }

    return res.status(200).json({
      success: true,
      industry: cleanIndustry,
      keywords: keywordTokens.join(', '),
      tone: cleanTone,
      totalGenerated: namesList.length,
      names: namesList,
    });
  } catch {
    return res.status(500).json({
      success: false,
      error: 'Could not generate names right now. Please try again.',
    });
  }
}
