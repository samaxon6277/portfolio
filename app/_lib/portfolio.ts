import {
  SHOWCASE_PROJECTS,
  getValidImageUrl,
  getValidLiveUrl,
  resolveProjectStatusLabel,
  resolveDemoHeroBanner,
  type ProjectScreenshotItem,
  type ShowcaseCategory,
  type ShowcaseProject,
} from '../../src/data/projects';
import type { PortfolioProject } from '../../src/types';

/**
 * Admin portfolio rows (Supabase site_settings id='portfolio') -> showcase
 * cards. Mirrors mapAdminPortfolioToShowcase in src/utils/useLiveSiteData.ts
 * (not exported there); kept in app/ so /projects can server-render the real
 * project list instead of flashing the 4 concept builds, then swapping.
 */

function mapCategory(cat?: string): ShowcaseCategory {
  const c = (cat || '').toLowerCase();
  if (c === 'automations' || c === 'bots') return 'automations';
  if (c === 'web-apps' || c === 'apps' || c === 'admin-ready') return 'web-apps';
  if (c === 'concept-demos' || c === 'brand-identity' || c === 'graphics') return 'concept-demos';
  return 'websites';
}

function truncate(text: string, maxLen: number): string {
  const clean = (text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen);
  const lastSpace = sliced.lastIndexOf(' ');
  const safe = lastSpace > maxLen * 0.55 ? sliced.slice(0, lastSpace) : sliced;
  return `${safe.replace(/[.,;:\-–—]+$/, '')}…`;
}

export function mapAdminPortfolioToShowcase(adminProjects: unknown): ShowcaseProject[] {
  if (!Array.isArray(adminProjects) || adminProjects.length === 0) return SHOWCASE_PROJECTS;

  const defaultById = new Map(SHOWCASE_PROJECTS.map((p) => [p.id, p]));
  const defaultByTitle = new Map(
    SHOWCASE_PROJECTS.map((p) => [p.title.trim().toLowerCase().replace(/\s+/g, ' '), p])
  );
  const findBase = (cleanId: string, normTitle: string): ShowcaseProject | undefined => {
    const exact = defaultById.get(cleanId) || defaultByTitle.get(normTitle);
    if (exact) return exact;
    const hay = `${cleanId} ${normTitle}`.toLowerCase();
    if (hay.includes('kasauli')) return defaultById.get('kasauli-crest-retreat');
    if (hay.includes('atelier') || hay.includes('verma')) return defaultById.get('atelier-verma-interiors');
    if (hay.includes('meridian') || (hay.includes('dental') && hay.includes('clinic')))
      return defaultById.get('meridian-care-clinic');
    if (hay.includes('pulseflow') || hay.includes('lead desk')) return defaultById.get('pulseflow-lead-desk');
    return undefined;
  };

  const accentThemes: ShowcaseProject['accentTheme'][] = ['indigo', 'amber', 'mint', 'sky'];
  const seenIds = new Set<string>();
  const seenTitles = new Set<string>();
  const result: ShowcaseProject[] = [];

  (adminProjects as PortfolioProject[]).forEach((p, idx) => {
    if (!p || !p.id || !p.title || !p.title.trim()) return;
    const cleanId = String(p.id).trim();
    const normTitle = p.title.trim().toLowerCase().replace(/\s+/g, ' ');
    if (seenIds.has(cleanId) || seenTitles.has(normTitle)) return;
    seenIds.add(cleanId);
    seenTitles.add(normTitle);

    const base = findBase(cleanId, normTitle);
    const theme: ShowcaseProject['accentTheme'] = base
      ? base.accentTheme
      : p.accentColor?.includes('0284') || p.accentColor?.includes('38BD')
        ? 'sky'
        : p.accentColor?.includes('0D8A') || p.accentColor?.includes('27C3')
          ? 'mint'
          : p.accentColor?.includes('D977') || p.accentColor?.includes('F59E')
            ? 'amber'
            : accentThemes[idx % accentThemes.length];

    const rawSector = (p.sector || p.type || base?.sector || 'Custom Project').trim();
    const sectorLabel = rawSector.replace(/\s*(?:Concept\s*Build|Live\s*Demo|Concept)\s*$/i, '').trim() || rawSector;
    const validLiveUrl = getValidLiveUrl(p.liveUrl);
    let displayDomain = sectorLabel;
    if (validLiveUrl) {
      try {
        displayDomain = new URL(validLiveUrl).hostname.replace(/^www\./i, '');
      } catch {
        /* keep sector */
      }
    }
    const resolvedStatus = resolveProjectStatusLabel(p.statusLabel || base?.statusLabel, validLiveUrl);

    const highlights =
      Array.isArray(p.highlights) && p.highlights.filter(Boolean).length > 0
        ? p.highlights.map((s) => s.trim()).filter(Boolean)
        : p.solution
          ? p.solution
              .split(/\s*·\s*|\n+/)
              .map((s) => s.replace(/^[-*•]\s*/, '').trim())
              .filter(Boolean)
              .slice(0, 8)
          : base?.highlights || [];
    const techStack =
      Array.isArray(p.techStack) && p.techStack.filter(Boolean).length > 0
        ? p.techStack.map((s) => s.trim()).filter(Boolean)
        : base?.techStack || [];

    const gallery: ProjectScreenshotItem[] = [];
    const seenUrls = new Set<string>();
    const usedIds = new Set<string>();
    const addShot = (shot: ProjectScreenshotItem) => {
      const url = (shot.url || '').trim();
      if (!url || seenUrls.has(url)) return;
      seenUrls.add(url);
      let uniqueId = (shot.id || '').trim() || `${cleanId}-shot-${gallery.length + 1}`;
      if (usedIds.has(uniqueId)) uniqueId = `${uniqueId}-${gallery.length + 1}`;
      usedIds.add(uniqueId);
      gallery.push({ id: uniqueId, url, caption: shot.caption?.trim() || undefined, device: shot.device || 'auto' });
    };

    const raw = p as unknown as Record<string, unknown>;
    for (const candidate of [raw.screenshots, raw.gallery, raw.images, raw.screenshotUrls, raw.media]) {
      let parsed: unknown = candidate;
      if (typeof parsed === 'string') {
        const trimmed = parsed.trim();
        if (trimmed.startsWith('[') || trimmed.startsWith('{')) {
          try {
            parsed = JSON.parse(trimmed);
          } catch {
            continue;
          }
        } else if (/^(https?:\/\/|\/|data:image\/)/i.test(trimmed)) {
          addShot({ id: '', url: trimmed, device: 'auto' });
          continue;
        } else {
          continue;
        }
      }
      if (!Array.isArray(parsed)) continue;
      for (const entry of parsed) {
        if (typeof entry === 'string') {
          if (entry.trim()) addShot({ id: '', url: entry.trim(), device: 'auto' });
        } else if (entry && typeof entry === 'object') {
          const obj = entry as Record<string, unknown>;
          const rawUrl = obj.url ?? obj.src ?? obj.imageUrl ?? obj.publicUrl ?? obj.image;
          if (typeof rawUrl === 'string' && rawUrl.trim()) {
            addShot({
              id: typeof obj.id === 'string' ? obj.id : '',
              url: rawUrl.trim(),
              caption: typeof obj.caption === 'string' ? obj.caption : undefined,
              device: obj.device === 'mobile' || obj.device === 'desktop' ? obj.device : 'auto',
            });
          }
        }
      }
    }
    if (p.thumbnailUrl?.trim() && !seenUrls.has(p.thumbnailUrl.trim())) {
      const thumb = p.thumbnailUrl.trim();
      seenUrls.add(thumb);
      usedIds.add(`${cleanId}-cover`);
      gallery.unshift({ id: `${cleanId}-cover`, url: thumb, caption: undefined, device: 'auto' });
    }
    if (gallery.length === 0 && base?.screenshots?.length) base.screenshots.forEach(addShot);
    if (gallery.length === 0 && base?.image)
      addShot({ id: `${cleanId}-base`, url: base.image, caption: base.imageAlt || p.title, device: 'desktop' });

    const validDesktopHeroUrl =
      resolveDemoHeroBanner(validLiveUrl) ||
      getValidImageUrl(raw.desktopHeroUrl as string | undefined);
    const rawPageCount = raw.pageCount;
    const pageCount =
      typeof rawPageCount === 'number' && rawPageCount > 0
        ? Math.floor(rawPageCount)
        : typeof rawPageCount === 'string' && Number.parseInt(rawPageCount, 10) > 0
          ? Number.parseInt(rawPageCount, 10)
          : undefined;

    const pages: string[] = [];
    const seenPages = new Set<string>();
    const addPage = (entry: unknown) => {
      if (typeof entry !== 'string') return;
      const clean = entry.replace(/^[-*•]\s*/, '').trim();
      if (!clean || seenPages.has(clean.toLowerCase())) return;
      seenPages.add(clean.toLowerCase());
      pages.push(clean);
    };
    if (Array.isArray(raw.pages)) raw.pages.forEach(addPage);
    else if (typeof raw.pages === 'string') raw.pages.split(/[\n,]+/).forEach(addPage);

    const summaryText = (p.problem || base?.summary || '').trim();
    result.push({
      id: cleanId,
      title: p.title.trim(),
      sector: sectorLabel,
      category: mapCategory(p.category),
      statusLabel: resolvedStatus,
      summary: summaryText,
      solution: (p.solution || '').trim() || undefined,
      result: (p.result || '').trim() || undefined,
      highlights,
      techStack,
      accentTheme: theme,
      previewRoute: validLiveUrl || `/projects/${encodeURIComponent(cleanId)}`,
      liveUrl: validLiveUrl,
      desktopHeroUrl: validDesktopHeroUrl,
      pageCount,
      pages: pages.length > 0 ? pages : undefined,
      image: validDesktopHeroUrl || gallery[0]?.url || undefined,
      imageAlt: `${p.title.trim()} preview`,
      screenshots: gallery,
      mockup: {
        domain: displayDomain,
        heroHeading: p.title.trim(),
        heroSub: truncate(summaryText || p.result || 'Custom digital build', 92),
        primaryBadge: resolvedStatus,
        metrics: base?.mockup.metrics || [
          { label: 'Category', value: sectorLabel },
          { label: 'Screens', value: gallery.length > 0 ? `${gallery.length}` : 'Preview' },
          { label: 'Status', value: resolvedStatus },
        ],
        ctaLabel: validLiveUrl ? 'Live Site' : 'View Details',
      },
    });
  });

  return result.length > 0 ? result : SHOWCASE_PROJECTS;
}

/**
 * Server-side portfolio fetch: same query the client hook uses
 * (site_settings, id='portfolio', payload in value/settings/config/data).
 * Plain REST fetch so ISR (revalidate) applies; falls back to the built-in
 * concept builds when env is missing or the fetch fails.
 */
export async function fetchShowcaseProjectsServer(): Promise<ShowcaseProject[]> {
  const url = (process.env.NEXT_PUBLIC_SUPABASE_URL || '').trim().replace(/\/$/, '');
  const anon = (
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    ''
  ).trim();
  if (!url || !anon) return SHOWCASE_PROJECTS;
  try {
    const res = await fetch(`${url}/rest/v1/site_settings?select=*&id=eq.portfolio`, {
      headers: { apikey: anon, Authorization: `Bearer ${anon}` },
      next: { revalidate: 300 },
    });
    if (!res.ok) return SHOWCASE_PROJECTS;
    const rows = (await res.json()) as Array<Record<string, unknown>>;
    const row = Array.isArray(rows) ? rows[0] : null;
    if (!row) return SHOWCASE_PROJECTS;
    const payload = row.value ?? row.brand ?? row.settings ?? row.config ?? row.data ?? row.content ?? null;
    return mapAdminPortfolioToShowcase(payload);
  } catch {
    return SHOWCASE_PROJECTS;
  }
}
