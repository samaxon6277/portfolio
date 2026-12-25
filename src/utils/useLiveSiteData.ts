import { useState, useEffect } from 'react';
import { Layers } from 'lucide-react';
import { ALL_SERVICES, ServiceItem } from '../data/services';
import { PricingPlan, Service } from '../types';
import { supabaseService } from './supabaseService';
import { DEFAULT_PRICING } from './defaultData';
import {
  ConfigSaveResult,
  readSiteSettingFromSupabase,
  writeSiteSettingToSupabase,
} from './supabaseSiteConfig';

export const SERVICES_UPDATED_EVENT = 'samaxon_services_updated';
export const PRICING_UPDATED_EVENT = 'samaxon_pricing_updated';
export const PRICING_STORAGE_KEY = 'samaxon_pricing_plans';

function mapAdminCategoryToLive(cat?: string): ServiceItem['category'] {
  const c = (cat || '').toLowerCase();
  if (c.includes('auto')) return 'Automate';
  if (c.includes('grow') || c.includes('audit') || c.includes('seo')) return 'Grow & Audit';
  if (c.includes('design')) return 'Design';
  if (c.includes('end')) return 'End-to-End';
  return 'Build';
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
      result.push({
        ...base,
        title: srv.title || base.title,
        shortTitle: srv.title || base.shortTitle,
        category: srv.category ? mapAdminCategoryToLive(srv.category) : base.category,
        benefit: srv.headline || base.benefit,
        summary: srv.solutionCopy || base.summary,
        included: delivs.length > 0 ? delivs : base.included,
        ctaLabel: srv.ctaText || base.ctaLabel,
        priceLabel: bp[0] || base.priceLabel,
        priceNote: bp.length > 1 ? bp[1] : base.priceNote,
        timeline: bp.length > 2 ? bp[2] : base.timeline,
      });
    } else {
      const idx = result.length + 1;
      result.push({
        id: srv.id,
        number: idx < 10 ? `0${idx}` : String(idx),
        category: mapAdminCategoryToLive(srv.category),
        title: srv.title || 'Custom Service',
        shortTitle: srv.title || 'Custom Service',
        benefit: srv.headline || srv.solutionCopy || 'Custom digital engineering service.',
        summary: srv.solutionCopy || srv.headline || 'Tailored digital engineering scope.',
        priceLabel: bp[0] || 'Custom quote',
        priceNote: bp.length > 1 ? bp[1] : undefined,
        icon: Layers,
        pillStyle: 'soft-pill-indigo',
        accent: 'var(--accent-indigo)',
        shadow: 'var(--shadow-accent-indigo)',
        image: '/assets/services/digital-solutions.jpg',
        imageAlt: srv.title || 'SamaXon Digital Service',
        bestFor: 'Growing businesses looking for custom engineering.',
        included: delivs.length > 0 ? delivs : ['48-hour live preview', '100% ownership'],
        timeline: bp.length > 2 ? bp[2] : 'Custom timeline',
        ctaLabel: srv.ctaText || 'Request Quote',
        ctaService: srv.title || 'Custom Service',
      });
    }
  }

  return result.length > 0 ? result : ALL_SERVICES;
}

function getCachedAdminServices(): Service[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = localStorage.getItem('samaxon_services');
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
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

    const handleLocalUpdate = () => {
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

export function getStoredPricingPlans(): PricingPlan[] {
  if (typeof window === 'undefined') return DEFAULT_PRICING;
  try {
    const raw = localStorage.getItem(PRICING_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return [...parsed].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
      }
    }
  } catch {
    // Ignore storage read errors
  }
  return DEFAULT_PRICING;
}

export function savePricingPlansLocal(plans: PricingPlan[]): PricingPlan[] {
  const sorted = [...plans].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
  if (typeof window !== 'undefined') {
    try {
      localStorage.setItem(PRICING_STORAGE_KEY, JSON.stringify(sorted));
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
  if (remote.found && Array.isArray(remote.data) && remote.data.length > 0) {
    return savePricingPlansLocal(remote.data);
  }
  return getStoredPricingPlans();
}

export async function savePricingPlansEverywhere(
  plans: PricingPlan[]
): Promise<ConfigSaveResult<PricingPlan[]>> {
  const sorted = [...plans].sort((a, b) => (a.sortOrder || 0) - (b.sortOrder || 0));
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
