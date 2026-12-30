import { useState, useEffect } from 'react';
import { Layers } from 'lucide-react';
import { ALL_SERVICES, ServiceItem } from '../data/services';
import {
  SHOWCASE_PROJECTS,
  ShowcaseCategory,
  ShowcaseProject,
  ProjectScreenshotItem,
  getValidImageUrl,
  getValidLiveUrl,
  resolveProjectStatusLabel,
  resolveDemoHeroBanner,
} from '../data/projects';
import { PortfolioProject, PricingPlan, Service } from '../types';
import { supabaseService } from './supabaseService';
import { DEFAULT_PRICING } from './defaultData';
import {
  ConfigSaveResult,
  readSiteSettingFromSupabase,
  writeSiteSettingToSupabase,
} from './supabaseSiteConfig';

export const SERVICES_UPDATED_EVENT = 'samaxon_services_updated';
export const PORTFOLIO_UPDATED_EVENT = 'samaxon_portfolio_updated';
export const PRICING_UPDATED_EVENT = 'samaxon_pricing_updated';
export const PRICING_STORAGE_KEY = 'samaxon_pricing_plans';
export const PRICING_CACHE_VERSION_KEY = 'samaxon_pricing_cache_version';
export const PRICING_CACHE_VERSION = 'v3-official-15-35-80';
export const SERVICES_STORAGE_KEY = 'samaxon_services';
export const SERVICES_CACHE_VERSION_KEY = 'samaxon_services_cache_version';
export const SERVICES_CACHE_VERSION = 'v3-clean-labels';
export const PORTFOLIO_STORAGE_KEY = 'samaxon_portfolio_projects';

function normalizeServiceLabel(raw?: string): string {
  if (!raw) return '';
  return raw.replace(/\bGraphic Designing\b/gi, 'Graphic Design').trim();
}

function truncateWithEllipsis(text: string, maxLen: number): string {
  const clean = (text || '').replace(/\s+/g, ' ').trim();
  if (clean.length <= maxLen) return clean;
  const sliced = clean.slice(0, maxLen);
  const lastSpace = sliced.lastIndexOf(' ');
  const safe = lastSpace > maxLen * 0.55 ? sliced.slice(0, lastSpace) : sliced;
  return `${safe.replace(/[.,;:\-–—]+$/, '')}…`;
}

function isLegacyBadPricing(plans: PricingPlan[]): boolean {
  return plans.some((p) =>
    /28,?000|55,?000|45,?000|Starter Package|Professional Package|Bot Suite/i.test(
      `${p?.name || ''} ${p?.price || ''} ${p?.priceRange || ''} ${p?.subtitle || ''}`
    )
  );
}

function mapAdminCategoryToLive(cat?: string): ServiceItem['category'] {
  const c = (cat || '').toLowerCase();
  if (c.includes('auto')) return 'Automate';
  if (c.includes('audit')) return 'Audit';
  if (c.includes('seo') || c.includes('map') || c.includes('grow')) return 'SEO & Maps';
  if (c.includes('design')) return 'Design';
  if (c.includes('end')) return 'End-to-End';
  return 'Build';
}

function mapAdminPortfolioCategory(cat?: string): ShowcaseCategory {
  const c = (cat || '').toLowerCase();
  if (c === 'automations' || c === 'bots') {
    return 'automations';
  }
  if (c === 'web-apps' || c === 'apps' || c === 'admin-ready') {
    return 'web-apps';
  }
  if (c === 'concept-demos' || c === 'brand-identity' || c === 'graphics') {
    return 'concept-demos';
  }
  return 'websites';
}

export function defaultServicesAsAdmin(): Service[] {
  return ALL_SERVICES.map((s) => ({
    id: s.id,
    title: s.title,
    headline: s.benefit,
    category: s.category,
    painPoint: s.bestFor,
    solutionCopy: s.summary,
    deliverables: [...s.included],
    ctaText: s.ctaLabel,
    benefitPoints: [s.priceLabel, s.priceNote || '', s.timeline].filter(Boolean),
    image: s.image,
    priceLabel: s.priceLabel,
    priceNote: s.priceNote,
    timeline: s.timeline,
    ctaUrl: `/contact?service=${encodeURIComponent(s.ctaService)}`,
  }));
}

export function defaultPortfolioAsAdmin(): PortfolioProject[] {
  return SHOWCASE_PROJECTS.map((p) => {
    const validLive = getValidLiveUrl(p.liveUrl);
    return {
      id: p.id,
      title: p.title,
      type: p.sector,
      category: p.category,
      problem: p.summary,
      solution: p.highlights.join('\n'),
      result: p.mockup.metrics.map((m) => `${m.label}: ${m.value}`).join(' · '),
      visualTag: p.mockup.primaryBadge,
      accentColor:
        p.accentTheme === 'sky'
          ? '#0284C7'
          : p.accentTheme === 'mint'
          ? '#0D8A65'
          : p.accentTheme === 'amber'
          ? '#D97706'
          : '#6355E8',
      thumbnailUrl: p.image,
      desktopHeroUrl: p.desktopHeroUrl || '',
      pageCount: typeof p.pageCount === 'number' && p.pageCount > 0 ? p.pageCount : undefined,
      pages: Array.isArray(p.pages) && p.pages.length > 0 ? [...p.pages] : undefined,
      screenshots: (p.screenshots && p.screenshots.length > 0
        ? p.screenshots
        : p.image
        ? [{ id: `${p.id}-s1`, url: p.image, caption: `${p.title} — Overview`, device: 'desktop' as const }]
        : []
      ).map((s) => ({ ...s })),
      liveUrl: validLive || '',
      statusLabel: p.statusLabel,
      sector: p.sector,
      techStack: [...p.techStack],
      highlights: [...p.highlights],
    };
  });
}

function mergeServicesWithDefaults(adminServices: Service[]): ServiceItem[] {
  if (!adminServices || adminServices.length === 0) {
    return ALL_SERVICES;
  }

  const defaultById = new Map<string, ServiceItem>(ALL_SERVICES.map((s) => [s.id, s]));
  const result: ServiceItem[] = [];
  const usedIds = new Set<string>();

  for (const srv of adminServices) {
    if (!srv || !srv.id) continue;
    const lookupId = srv.id === 'end-to-end-solutions' ? 'digital-solutions' : srv.id;
    const base = defaultById.get(lookupId);
    if (usedIds.has(lookupId)) continue;
    usedIds.add(lookupId);

    const bp = Array.isArray(srv.benefitPoints) ? srv.benefitPoints.filter(Boolean) : [];
    const delivs = Array.isArray(srv.deliverables) ? srv.deliverables.filter(Boolean) : [];

    if (base) {
      const cleanTitle = normalizeServiceLabel(srv.title) || base.title;
      result.push({
        ...base,
        title: cleanTitle,
        shortTitle: cleanTitle,
        category: srv.category ? mapAdminCategoryToLive(srv.category) : base.category,
        benefit: normalizeServiceLabel(srv.headline) || base.benefit,
        summary: normalizeServiceLabel(srv.solutionCopy) || base.summary,
        bestFor: normalizeServiceLabel(srv.painPoint) || base.bestFor,
        included: delivs.length > 0 ? delivs : base.included,
        ctaLabel: srv.ctaText || base.ctaLabel,
        priceLabel: srv.priceLabel || bp[0] || base.priceLabel,
        priceNote: srv.priceNote !== undefined ? srv.priceNote : bp.length > 1 ? bp[1] : base.priceNote,
        timeline: srv.timeline || (bp.length > 2 ? bp[2] : base.timeline),
        image: srv.image && srv.image.trim() ? srv.image.trim() : base.image,
        featuredWide: false,
      });
    } else {
      const idx = result.length + 1;
      const cleanCustomTitle = normalizeServiceLabel(srv.title) || 'Custom Service';
      result.push({
        id: srv.id,
        number: idx < 10 ? `0${idx}` : String(idx),
        category: mapAdminCategoryToLive(srv.category),
        title: cleanCustomTitle,
        shortTitle: cleanCustomTitle,
        benefit: normalizeServiceLabel(srv.headline || srv.solutionCopy) || 'Custom digital engineering service.',
        summary: normalizeServiceLabel(srv.solutionCopy || srv.headline) || 'Tailored digital engineering scope.',
        priceLabel: srv.priceLabel || bp[0] || 'Custom quote',
        priceNote: srv.priceNote !== undefined ? srv.priceNote : bp.length > 1 ? bp[1] : undefined,
        icon: Layers,
        pillStyle: 'soft-pill-indigo',
        accent: 'var(--accent-indigo)',
        shadow: 'var(--shadow-accent-indigo)',
        image: srv.image && srv.image.trim() ? srv.image.trim() : '/assets/services/digital-solutions.jpg',
        imageAlt: srv.title || 'SamaXon Digital Service',
        bestFor: srv.painPoint || 'Growing businesses looking for custom engineering.',
        included: delivs.length > 0 ? delivs : ['48-hour live preview', '100% ownership'],
        timeline: srv.timeline || (bp.length > 2 ? bp[2] : 'Custom timeline'),
        ctaLabel: srv.ctaText || 'Request Quote',
        ctaService: srv.title || 'Custom Service',
        featuredWide: false,
      });
    }
  }

  return result.length > 0 ? result : ALL_SERVICES;
}

function mapAdminPortfolioToShowcase(adminProjects: PortfolioProject[]): ShowcaseProject[] {
  if (!adminProjects || adminProjects.length === 0) {
    return SHOWCASE_PROJECTS;
  }

  const defaultById = new Map<string, ShowcaseProject>(SHOWCASE_PROJECTS.map((p) => [p.id, p]));
  const defaultByTitle = new Map<string, ShowcaseProject>(
    SHOWCASE_PROJECTS.map((p) => [p.title.trim().toLowerCase().replace(/\s+/g, ' '), p])
  );
  const findCuratedFallback = (cleanId: string, normTitle: string): ShowcaseProject | undefined => {
    const exact = defaultById.get(cleanId) || defaultByTitle.get(normTitle);
    if (exact) return exact;
    const hay = `${cleanId} ${normTitle}`.toLowerCase();
    if (hay.includes('kasauli')) return defaultById.get('kasauli-crest-retreat');
    if (hay.includes('atelier') || hay.includes('verma')) return defaultById.get('atelier-verma-interiors');
    if (hay.includes('meridian') || (hay.includes('dental') && hay.includes('clinic'))) {
      return defaultById.get('meridian-care-clinic');
    }
    if (hay.includes('pulseflow') || hay.includes('lead desk')) {
      return defaultById.get('pulseflow-lead-desk');
    }
    return undefined;
  };

  const extractRawScreenshotEntries = (rawProj: Record<string, any>): ProjectScreenshotItem[] => {
    const candidates: unknown[] = [
      rawProj.screenshots,
      rawProj.gallery,
      rawProj.images,
      rawProj.screenshotUrls,
      rawProj.media,
    ];
    const items: ProjectScreenshotItem[] = [];
    for (const candidate of candidates) {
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
          items.push({ id: '', url: trimmed, device: 'auto' });
          continue;
        } else {
          continue;
        }
      }
      if (!Array.isArray(parsed)) continue;
      for (const entry of parsed) {
        if (typeof entry === 'string') {
          const url = entry.trim();
          if (url) items.push({ id: '', url, device: 'auto' });
        } else if (entry && typeof entry === 'object') {
          const obj = entry as Record<string, unknown>;
          const rawUrl = obj.url ?? obj.src ?? obj.imageUrl ?? obj.publicUrl ?? obj.image;
          if (typeof rawUrl === 'string' && rawUrl.trim()) {
            const dev =
              obj.device === 'mobile' || obj.device === 'desktop' ? obj.device : 'auto';
            items.push({
              id: typeof obj.id === 'string' ? obj.id : '',
              url: rawUrl.trim(),
              caption: typeof obj.caption === 'string' ? obj.caption : undefined,
              device: dev,
            });
          }
        }
      }
    }
    return items;
  };

  const accentThemes: ShowcaseProject['accentTheme'][] = ['indigo', 'amber', 'mint', 'sky'];
  const seenIds = new Set<string>();
  const seenTitles = new Set<string>();
  const result: ShowcaseProject[] = [];

  for (let idx = 0; idx < adminProjects.length; idx++) {
    const p = adminProjects[idx];
    if (!p || !p.id || !p.title || !p.title.trim()) continue;

    const cleanId = p.id.trim();
    const normTitle = p.title.trim().toLowerCase().replace(/\s+/g, ' ');
    // Strict deduplication so every project appears strictly once
    if (seenIds.has(cleanId) || seenTitles.has(normTitle)) continue;
    seenIds.add(cleanId);
    seenTitles.add(normTitle);

    const base = findCuratedFallback(cleanId, normTitle);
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
    const sectorLabel =
      rawSector
        .replace(/\s*(?:Concept\s*Build|Live\s*Demo|Concept)\s*$/i, '')
        .trim() || rawSector;
    const validLiveUrl = getValidLiveUrl(p.liveUrl);
    const displayDomain = validLiveUrl
      ? (() => {
          try {
            return new URL(validLiveUrl).hostname.replace(/^www\./i, '');
          } catch {
            return sectorLabel;
          }
        })()
      : sectorLabel;
    const resolvedStatus = resolveProjectStatusLabel(
      p.statusLabel || base?.statusLabel,
      validLiveUrl
    );

    const parsedHighlights =
      Array.isArray(p.highlights) && p.highlights.filter(Boolean).length > 0
        ? p.highlights.map((s) => s.trim()).filter(Boolean)
        : p.solution
        ? p.solution
            .split(/\s*·\s*|\n+/)
            .map((s) => s.replace(/^[-*•]\s*/, '').trim())
            .filter(Boolean)
            .slice(0, 8)
        : base?.highlights || [];

    const parsedStack =
      Array.isArray(p.techStack) && p.techStack.filter(Boolean).length > 0
        ? p.techStack.map((s) => s.trim()).filter(Boolean)
        : base?.techStack || [];

    // Build deduplicated screenshot list — uploaded gallery first, then thumbnailUrl, then curated asset fallback
    const gallery: ProjectScreenshotItem[] = [];
    const seenUrls = new Set<string>();
    const usedIds = new Set<string>();
    const addShot = (shot: ProjectScreenshotItem) => {
      const url = (shot.url || '').trim();
      if (!url || seenUrls.has(url)) return;
      seenUrls.add(url);
      let uniqueId = (shot.id || '').trim() || `${cleanId}-shot-${gallery.length + 1}`;
      if (usedIds.has(uniqueId)) {
        uniqueId = `${uniqueId}-${gallery.length + 1}`;
      }
      usedIds.add(uniqueId);
      gallery.push({
        id: uniqueId,
        url,
        caption: shot.caption?.trim() || undefined,
        device: shot.device || 'auto',
      });
    };

    extractRawScreenshotEntries(p as unknown as Record<string, any>).forEach(addShot);

    if (p.thumbnailUrl && p.thumbnailUrl.trim()) {
      const thumb = p.thumbnailUrl.trim();
      if (!seenUrls.has(thumb)) {
        // Prepend thumbnailUrl as cover if screenshots did not already include it
        seenUrls.add(thumb);
        const coverId = `${cleanId}-cover`;
        usedIds.add(coverId);
        gallery.unshift({
          id: coverId,
          url: thumb,
          caption: undefined,
          device: 'auto',
        });
      }
    }

    if (gallery.length === 0 && base?.screenshots?.length) {
      base.screenshots.forEach(addShot);
    }
    if (gallery.length === 0 && base?.image) {
      addShot({
        id: `${cleanId}-base`,
        url: base.image,
        caption: base.imageAlt || p.title,
        device: 'desktop',
      });
    }

    const validDesktopHeroUrl =
      resolveDemoHeroBanner(validLiveUrl) ||
      getValidImageUrl(
        (p as unknown as Record<string, unknown>).desktopHeroUrl as string | undefined
      );
    const rawPageCount = (p as unknown as Record<string, unknown>).pageCount;
    const parsedPageCount = (() => {
      if (typeof rawPageCount === 'number' && Number.isFinite(rawPageCount) && rawPageCount > 0) {
        return Math.floor(rawPageCount);
      }
      if (typeof rawPageCount === 'string' && rawPageCount.trim()) {
        const n = Number.parseInt(rawPageCount.trim(), 10);
        if (Number.isFinite(n) && n > 0) return n;
      }
      return undefined;
    })();

    const rawPages = (p as unknown as Record<string, unknown>).pages;
    const parsedPages: string[] = [];
    const seenPages = new Set<string>();
    const addPage = (entry: unknown) => {
      if (typeof entry !== 'string') return;
      const clean = entry.replace(/^[-*•]\s*/, '').trim();
      if (!clean) return;
      const key = clean.toLowerCase();
      if (seenPages.has(key)) return;
      seenPages.add(key);
      parsedPages.push(clean);
    };
    if (Array.isArray(rawPages)) {
      rawPages.forEach(addPage);
    } else if (typeof rawPages === 'string' && rawPages.trim()) {
      rawPages.split(/[\n,]+/).forEach(addPage);
    }

    const coverImage = validDesktopHeroUrl || gallery[0]?.url || undefined;
    const summaryText = (p.problem || base?.summary || '').trim();

    result.push({
      id: cleanId,
      title: p.title.trim(),
      sector: sectorLabel,
      category: mapAdminPortfolioCategory(p.category),
      statusLabel: resolvedStatus,
      summary: summaryText,
      solution: (p.solution || '').trim() || undefined,
      result: (p.result || '').trim() || undefined,
      highlights: parsedHighlights,
      techStack: parsedStack,
      accentTheme: theme,
      previewRoute: validLiveUrl || `/projects/${encodeURIComponent(cleanId)}`,
      liveUrl: validLiveUrl,
      desktopHeroUrl: validDesktopHeroUrl,
      pageCount: parsedPageCount,
      pages: parsedPages.length > 0 ? parsedPages : undefined,
      image: coverImage,
      imageAlt: `${p.title.trim()} preview`,
      screenshots: gallery,
      mockup: {
        domain: displayDomain,
        heroHeading: p.title.trim(),
        heroSub: truncateWithEllipsis(summaryText || p.result || 'Custom digital build', 92),
        primaryBadge: resolvedStatus,
        metrics: base?.mockup.metrics || [
          { label: 'Category', value: sectorLabel },
          { label: 'Screens', value: gallery.length > 0 ? `${gallery.length}` : 'Preview' },
          { label: 'Status', value: resolvedStatus },
        ],
        ctaLabel: validLiveUrl ? 'Live Site' : 'View Details',
      },
    });
  }

  return result.length > 0 ? result : SHOWCASE_PROJECTS;
}

function getCachedAdminServices(): Service[] {
  if (typeof window === 'undefined') return [];
  try {
    const version = localStorage.getItem(SERVICES_CACHE_VERSION_KEY);
    if (version !== SERVICES_CACHE_VERSION) {
      localStorage.removeItem(SERVICES_STORAGE_KEY);
      localStorage.setItem(SERVICES_CACHE_VERSION_KEY, SERVICES_CACHE_VERSION);
      return [];
    }
    const raw = localStorage.getItem(SERVICES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function getCachedAdminPortfolio(): PortfolioProject[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem(PORTFOLIO_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export async function fetchServicesFromSupabase(): Promise<Service[]> {
  const remote = await readSiteSettingFromSupabase<Service[]>('services', {
    apiPath: '/api/site-config/services',
  });
  if (remote.found && Array.isArray(remote.data) && remote.data.length > 0) {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(SERVICES_STORAGE_KEY, JSON.stringify(remote.data));
        localStorage.setItem(SERVICES_CACHE_VERSION_KEY, SERVICES_CACHE_VERSION);
      } catch {}
    }
    return remote.data;
  }
  const rows = await supabaseService.getServices().catch(() => []);
  if (rows && rows.length > 0) {
    return rows;
  }
  return defaultServicesAsAdmin();
}

export async function saveServicesEverywhere(
  services: Service[]
): Promise<ConfigSaveResult<Service[]>> {
  const result = await writeSiteSettingToSupabase<Service[]>('services', services, {
    apiPath: '/api/site-config/services',
  });
  // Best-effort mirror to legacy table
  void supabaseService.upsertServices(services).catch(() => false);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(SERVICES_STORAGE_KEY, JSON.stringify(services));
      window.dispatchEvent(new CustomEvent(SERVICES_UPDATED_EVENT, { detail: services }));
    } catch {}
  }
  return result;
}

export async function fetchPortfolioFromSupabase(): Promise<PortfolioProject[]> {
  const remote = await readSiteSettingFromSupabase<PortfolioProject[]>('portfolio', {
    apiPath: '/api/site-config/portfolio',
  });
  if (remote.found && Array.isArray(remote.data) && remote.data.length > 0) {
    if (typeof window !== 'undefined') {
      try {
        localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(remote.data));
      } catch {}
    }
    return remote.data;
  }
  const rows = await supabaseService.getPortfolioProjects().catch(() => []);
  if (rows && rows.length > 0) {
    return rows;
  }
  return defaultPortfolioAsAdmin();
}

export async function savePortfolioEverywhere(
  projects: PortfolioProject[]
): Promise<ConfigSaveResult<PortfolioProject[]>> {
  const result = await writeSiteSettingToSupabase<PortfolioProject[]>('portfolio', projects, {
    apiPath: '/api/site-config/portfolio',
  });
  // Best-effort mirror to legacy table
  void supabaseService.upsertPortfolioProjects(projects).catch(() => false);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(projects));
      window.dispatchEvent(new CustomEvent(PORTFOLIO_UPDATED_EVENT, { detail: projects }));
    } catch {}
  }
  return result;
}

export function useLiveServices(): ServiceItem[] {
  const [services, setServices] = useState<ServiceItem[]>(() => {
    const cached = getCachedAdminServices();
    return cached.length > 0 ? mergeServicesWithDefaults(cached) : ALL_SERVICES;
  });

  useEffect(() => {
    let active = true;

    const loadFromSource = async () => {
      try {
        const remote = await readSiteSettingFromSupabase<Service[]>('services', {
          apiPath: '/api/site-config/services',
        });
        if (!active) return;
        if (remote.found && Array.isArray(remote.data) && remote.data.length > 0) {
          setServices(mergeServicesWithDefaults(remote.data));
          try {
            localStorage.setItem(SERVICES_STORAGE_KEY, JSON.stringify(remote.data));
          } catch {}
          return;
        }
        const rows = await supabaseService.getServices();
        if (!active) return;
        if (rows && rows.length > 0) {
          setServices(mergeServicesWithDefaults(rows));
        } else {
          setServices(ALL_SERVICES);
        }
      } catch {
        // Keep current cached/default list
      }
    };

    const handleLocalUpdate = (e: Event) => {
      const custom = e as CustomEvent<Service[]>;
      if (Array.isArray(custom.detail) && custom.detail.length > 0) {
        setServices(mergeServicesWithDefaults(custom.detail));
        return;
      }
      const cached = getCachedAdminServices();
      setServices(cached.length > 0 ? mergeServicesWithDefaults(cached) : ALL_SERVICES);
    };

    loadFromSource();
    window.addEventListener(SERVICES_UPDATED_EVENT, handleLocalUpdate);
    window.addEventListener('storage', handleLocalUpdate);
    return () => {
      active = false;
      window.removeEventListener(SERVICES_UPDATED_EVENT, handleLocalUpdate);
      window.removeEventListener('storage', handleLocalUpdate);
    };
  }, []);

  return services;
}

export function useLiveShowcaseProjects(): ShowcaseProject[] {
  const [projects, setProjects] = useState<ShowcaseProject[]>(() => {
    const cached = getCachedAdminPortfolio();
    return cached.length > 0 ? mapAdminPortfolioToShowcase(cached) : SHOWCASE_PROJECTS;
  });

  useEffect(() => {
    let active = true;

    const loadFromSource = async () => {
      try {
        const remote = await readSiteSettingFromSupabase<PortfolioProject[]>('portfolio', {
          apiPath: '/api/site-config/portfolio',
        });
        if (!active) return;
        if (remote.found && Array.isArray(remote.data) && remote.data.length > 0) {
          setProjects(mapAdminPortfolioToShowcase(remote.data));
          try {
            localStorage.setItem(PORTFOLIO_STORAGE_KEY, JSON.stringify(remote.data));
          } catch {}
          return;
        }
        const rows = await supabaseService.getPortfolioProjects();
        if (!active) return;
        if (rows && rows.length > 0) {
          setProjects(mapAdminPortfolioToShowcase(rows));
        } else {
          setProjects(SHOWCASE_PROJECTS);
        }
      } catch {
        // Keep current cached/default list
      }
    };

    const handleLocalUpdate = (e: Event) => {
      const custom = e as CustomEvent<PortfolioProject[]>;
      if (Array.isArray(custom.detail) && custom.detail.length > 0) {
        setProjects(mapAdminPortfolioToShowcase(custom.detail));
        return;
      }
      const cached = getCachedAdminPortfolio();
      setProjects(cached.length > 0 ? mapAdminPortfolioToShowcase(cached) : SHOWCASE_PROJECTS);
    };

    loadFromSource();
    window.addEventListener(PORTFOLIO_UPDATED_EVENT, handleLocalUpdate);
    window.addEventListener('storage', handleLocalUpdate);
    return () => {
      active = false;
      window.removeEventListener(PORTFOLIO_UPDATED_EVENT, handleLocalUpdate);
      window.removeEventListener('storage', handleLocalUpdate);
    };
  }, []);

  return projects;
}

function normalizePricingPlans(plans: PricingPlan[]): PricingPlan[] {
  const defaultById = new Map<string, PricingPlan>(DEFAULT_PRICING.map((p) => [p.id, p]));
  return [...plans]
    .sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0))
    .map((plan, idx) => {
      const base = defaultById.get(plan.id) || DEFAULT_PRICING[idx];
      return {
        ...plan,
        eyebrow: plan.eyebrow ?? base?.eyebrow,
        priceRange: plan.priceRange ?? base?.priceRange,
        ctaLabel: plan.ctaLabel ?? base?.ctaLabel,
        budgetParam: plan.budgetParam ?? base?.budgetParam,
      };
    });
}

export function getStoredPricingPlans(): PricingPlan[] {
  if (typeof window === 'undefined') return DEFAULT_PRICING;
  try {
    const cachedVersion = localStorage.getItem(PRICING_CACHE_VERSION_KEY);
    if (cachedVersion !== PRICING_CACHE_VERSION) {
      localStorage.removeItem(PRICING_STORAGE_KEY);
      localStorage.setItem(PRICING_CACHE_VERSION_KEY, PRICING_CACHE_VERSION);
      return DEFAULT_PRICING;
    }
    const raw = localStorage.getItem(PRICING_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0 && !isLegacyBadPricing(parsed)) {
        return normalizePricingPlans(parsed);
      }
      localStorage.removeItem(PRICING_STORAGE_KEY);
    }
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_PRICING;
}

export function savePricingPlansLocal(plans: PricingPlan[]): PricingPlan[] {
  const sorted = normalizePricingPlans(plans);
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(PRICING_STORAGE_KEY, JSON.stringify(sorted));
      localStorage.setItem(PRICING_CACHE_VERSION_KEY, PRICING_CACHE_VERSION);
      window.dispatchEvent(new CustomEvent(PRICING_UPDATED_EVENT, { detail: sorted }));
    } catch {
      // Ignore quota errors
    }
  }
  return sorted;
}

export async function fetchPricingPlansFromSupabase(): Promise<PricingPlan[]> {
  const remote = await readSiteSettingFromSupabase<PricingPlan[]>('pricing', {
    dedicatedTable: 'pricing_plans',
    dedicatedRowId: 'active_plans',
    apiPath: '/api/site-config/pricing',
  });
  if (remote.found && Array.isArray(remote.data) && remote.data.length > 0 && !isLegacyBadPricing(remote.data)) {
    return savePricingPlansLocal(remote.data);
  }
  return getStoredPricingPlans();
}

export async function savePricingPlansEverywhere(
  plans: PricingPlan[]
): Promise<ConfigSaveResult<PricingPlan[]>> {
  const sorted = normalizePricingPlans(plans);
  const result = await writeSiteSettingToSupabase<PricingPlan[]>('pricing', sorted, {
    dedicatedTable: 'pricing_plans',
    dedicatedRowId: 'active_plans',
    dedicatedTitle: 'Active Pricing Plans',
    apiPath: '/api/site-config/pricing',
  });
  if (result.savedToServer) {
    savePricingPlansLocal(sorted);
  }
  return result;
}

export function useLivePricingPlans(): PricingPlan[] {
  const [plans, setPlans] = useState<PricingPlan[]>(() => getStoredPricingPlans());

  useEffect(() => {
    let active = true;

    const loadRemote = async () => {
      const remotePlans = await fetchPricingPlansFromSupabase();
      if (active && Array.isArray(remotePlans) && remotePlans.length > 0) {
        setPlans(remotePlans);
      }
    };

    const handleUpdate = (e: Event) => {
      const custom = e as CustomEvent<PricingPlan[]>;
      if (Array.isArray(custom.detail) && custom.detail.length > 0) {
        setPlans(custom.detail);
      } else {
        setPlans(getStoredPricingPlans());
      }
    };

    loadRemote();
    window.addEventListener(PRICING_UPDATED_EVENT, handleUpdate);
    window.addEventListener('storage', handleUpdate);
    return () => {
      active = false;
      window.removeEventListener(PRICING_UPDATED_EVENT, handleUpdate);
      window.removeEventListener('storage', handleUpdate);
    };
  }, []);

  return plans;
}
