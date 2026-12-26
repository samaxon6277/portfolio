import React, { useState, useEffect, useMemo } from 'react';
import { 
  Sparkles, Heart, Copy, Check, RefreshCw, Download, 
  Search, Filter, Globe, BookOpen, Layers, ArrowRight, 
  ExternalLink, Share2, Tag, Compass, ShieldCheck, Info
} from 'lucide-react';
import CustomSelect from '../CustomSelect';
import FormField from '../ui/FormField';
import CustomInput from '../ui/CustomInput';
import CustomBadge from '../ui/CustomBadge';
import CustomLoadingState from '../ui/CustomLoadingState';
import CustomEmptyState from '../ui/CustomEmptyState';
import { useCustomUi } from '../../context/CustomUiContext';
import { safeParseJsonResponse } from '../../utils/friendlyError';

export interface BusinessNameItem {
  name: string;
  tagline: string;
  vibe: string[];
  rationale: string;
  domains: string[];
  pronunciation: string;
  style: string;
  length: number;
}

const INDUSTRY_PRESETS: Record<string, { label: string; defaultKeywords: string[] }> = {
  'Luxury': {
    label: 'Ultra-Luxury & Hospitality',
    defaultKeywords: ['Elegance', 'Prestige', 'Sanctuary', 'Bespoke', 'Heritage']
  },
  'Tech': {
    label: 'AI & Cloud Enterprise SaaS',
    defaultKeywords: ['Velocity', 'Intelligence', 'Scale', 'Neural', 'Flow']
  },
  'Agency': {
    label: 'Creative Agency & Design Studio',
    defaultKeywords: ['Craft', 'Vision', 'Aesthetic', 'Prism', 'Impact']
  },
  'Ecommerce': {
    label: 'High-End E-Commerce & DTC',
    defaultKeywords: ['Curation', 'Prime', 'Signature', 'Vogue', 'Artisan']
  },
  'RealEstate': {
    label: 'Architecture & Real Estate',
    defaultKeywords: ['Monolith', 'Habitat', 'Apex', 'Domain', 'Vista']
  },
  'Finance': {
    label: 'Fintech & Wealth Advisory',
    defaultKeywords: ['Equinox', 'Trust', 'Vanguard', 'Capital', 'Shield']
  },
  'Health': {
    label: 'Longevity, Wellness & Bio-Tech',
    defaultKeywords: ['Vitality', 'Biome', 'Zenith', 'Cellular', 'Pure']
  }
};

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

function generateClientFallbackNames(params: {
  industry: string;
  keywords: string;
  tone: string;
  nameStyle: string;
  lengthPreference: string;
}): BusinessNameItem[] {
  const rawKeywords = params.keywords
    .split(',')
    .map((k) => k.replace(/[^a-zA-Z0-9 ]/g, '').trim())
    .filter(Boolean);

  const seedWords = rawKeywords;
  if (seedWords.length === 0) return [];

  const styleRoots: Record<string, { prefixes: string[]; suffixes: string[] }> = {
    'Invented/Abstract': {
      prefixes: ['Vel', 'Aur', 'Kyn', 'Sol', 'Ver', 'Lum', 'Zyn', 'Orr', 'Cal', 'Nav', 'Elu', 'Tor', 'Brio', 'Cael', 'Nuv', 'Syr', 'Alv', 'Cor', 'Mir', 'Val'],
      suffixes: ['is', 'ra', 'on', 'ix', 'ea', 'va', 'os', 'um', 'en', 'ia', 'ar', 'ex', 'in', 'or', 'al', 'yn', 'es', 'o', 'a', 'i'],
    },
    Compound: {
      prefixes: ['True', 'Apex', 'Prime', 'Vela', 'Pure', 'Core', 'Aura', 'Lumen', 'Peak', 'Crest', 'Ever', 'High', 'Bright', 'Clear', 'First', 'Grand', 'North', 'Silver', 'Harbor', 'Crown'],
      suffixes: ['Flow', 'Mark', 'Grid', 'Vault', 'Craft', 'House', 'Labs', 'Desk', 'Works', 'Line', 'Pulse', 'Peak', 'Path', 'Base', 'Sync', 'Scale', 'Studio', 'Field', 'Forge', 'Gate'],
    },
    'Latin Roots': {
      prefixes: ['Aure', 'Vita', 'Veri', 'Lumi', 'Alti', 'Soli', 'Novi', 'Cael', 'Fort', 'Orbi', 'Clar', 'Pris', 'Sanc', 'Magn', 'Fide', 'Opti', 'Terra', 'Velo', 'Arde', 'Regi'],
      suffixes: ['um', 'is', 'ia', 'os', 'us', 'or', 'a', 'ex', 'en', 'ix', 'ta', 'ra', 'na', 'la', 'va', 'sa', 'ma', 'da', 'ka', 'za'],
    },
    Portmanteau: {
      prefixes: ['Aur', 'Vel', 'Syn', 'Lum', 'Nex', 'Fin', 'Str', 'Cre', 'Opt', 'Dyn', 'Kov', 'Mar', 'Zev', 'Bex', 'Qor', 'Trel', 'Vex', 'Hal', 'Nor', 'Pry'],
      suffixes: ['ora', 'ify', 'era', 'ist', 'ion', 'ity', 'vex', 'lux', 'arc', 'zen', 'net', 'hub', 'one', 'pro', 'lab', 'kit', 'box', 'way', 'bay', 'key'],
    },
    'Real Words': {
      prefixes: ['Beacon', 'Harbor', 'Monolith', 'Canopy', 'Summit', 'Alder', 'Cairn', 'Meridian', 'Quarry', 'Pillar', 'Atelier', 'Sanctuary', 'Solstice', 'Bastion', 'Archive', 'Horizon', 'Citadel', 'Emblem', 'Compass', 'Pavilion'],
      suffixes: ['House', 'Co', 'Group', 'Studio', 'Collective', 'Works', 'Foundry', 'Partners', 'Guild', 'Press', 'Lab', 'Room', 'Hall', 'Forge', 'Craft', 'Line', 'Mark', 'Club', 'Edit', 'Way'],
    },
  };

  const bank = styleRoots[params.nameStyle] || styleRoots['Invented/Abstract'];
  const shortOnly = params.lengthPreference === 'short';
  const mediumOnly = params.lengthPreference === 'medium';

  const vibesByTone: Record<string, string[]> = {
    'Modern & Minimalist': ['Minimal', 'Modern', 'Refined'],
    'Classic & Prestigious': ['Heritage', 'Prestigious', 'Timeless'],
    'Creative & Evocative': ['Artistic', 'Evocative', 'Bold'],
    'Tech & Innovative': ['Smart', 'Forward', 'Scalable'],
    'Short & Punchy': ['Crisp', 'Memorable', 'Direct'],
    'Ultra-Luxury': ['Bespoke', 'Architectural', 'Exclusive'],
  };
  const vibeSet = vibesByTone[params.tone] || ['Modern', 'Distinctive', 'Clean'];

  const results: BusinessNameItem[] = [];
  const seen = new Set<string>();
  const offset = Math.floor(Math.random() * 10);

  for (let attempt = 0; attempt < 80 && results.length < 20; attempt++) {
    const i = attempt + offset;
    const kw = seedWords[i % seedWords.length];
    const kwClean = kw.split(/\s+/)[0].replace(/[^a-zA-Z]/g, '') || 'Apex';
    const kwStem = kwClean.slice(0, shortOnly ? 3 : 4);
    const prefix = bank.prefixes[i % bank.prefixes.length];
    const suffix = bank.suffixes[(i * 3 + Math.floor(attempt / 5)) % bank.suffixes.length];

    let candidate = '';
    if (params.nameStyle === 'Real Words') {
      candidate = attempt % 2 === 0 && !shortOnly ? `${prefix} ${suffix}` : prefix;
    } else if (params.nameStyle === 'Compound') {
      const left = attempt % 3 === 0 ? kwStem.charAt(0).toUpperCase() + kwStem.slice(1).toLowerCase() : prefix;
      candidate = `${left}${suffix}`;
    } else if (attempt % 4 === 0) {
      candidate = `${kwStem.charAt(0).toUpperCase()}${kwStem.slice(1).toLowerCase()}${suffix}`;
    } else {
      candidate = `${prefix}${suffix}`;
    }

    const alphaLen = candidate.replace(/\s+/g, '').length;
    if (shortOnly && alphaLen > 6) {
      candidate = candidate.replace(/\s+/g, '').slice(0, 6);
    } else if (mediumOnly && (alphaLen < 7 || alphaLen > 10)) {
      if (alphaLen < 7) candidate = `${candidate}${suffix}`.slice(0, 9);
      else candidate = candidate.slice(0, 9);
    }

    candidate = candidate
      .split(' ')
      .map((part) => (part ? part[0].toUpperCase() + part.slice(1).toLowerCase() : ''))
      .join(' ')
      .trim();

    const key = candidate.toLowerCase();
    if (!candidate || seen.has(key) || candidate.length < 3 || isBlockedBrandName(candidate)) continue;
    seen.add(key);

    const slug = candidate.toLowerCase().replace(/[^a-z0-9]/g, '');
    const syll = candidate.length > 5 ? `${candidate.slice(0, 3).toUpperCase()}-${candidate.slice(3).toLowerCase()}` : candidate.toUpperCase();

    results.push({
      name: candidate,
      tagline: `${kwClean} clarity for ${params.industry.split('&')[0].trim().toLowerCase()}`,
      vibe: [vibeSet[attempt % vibeSet.length], kwClean.slice(0, 12)],
      rationale: `Built in the ${params.nameStyle.toLowerCase()} style with a ${params.tone.toLowerCase()} tone, drawing on "${kwClean}" for strong recall and clean domain fit.`,
      domains: ['.com', '.io', '.co'],
      pronunciation: syll,
      style: params.nameStyle,
      length: slug.length,
    });
  }

  return results;
}

export default function BusinessNameGenerator() {
  const { showToast } = useCustomUi();

  // Form Inputs — opens blank so results always match visitor's own keywords
  const [industry, setIndustry] = useState<string>('Luxury');
  const [keywords, setKeywords] = useState<string>('');
  const [keywordError, setKeywordError] = useState<string | null>(null);
  const [tone, setTone] = useState<string>('Modern & Minimalist');
  const [nameStyle, setNameStyle] = useState<string>('Invented/Abstract');
  const [lengthPreference, setLengthPreference] = useState<string>('any');

  // Generation & State
  const [isLoading, setIsLoading] = useState(false);
  const [names, setNames] = useState<BusinessNameItem[]>([]);
  const [favorites, setFavorites] = useState<BusinessNameItem[]>([]);
  const [activeTab, setActiveTab] = useState<'all' | 'favorites'>('all');

  // Filtering & Search
  const [searchQuery, setSearchQuery] = useState('');
  const [filterStyle, setFilterStyle] = useState<string>('all');
  const [filterLength, setFilterLength] = useState<string>('all');

  // Local Storage favorites persistence
  useEffect(() => {
    try {
      const saved = localStorage.getItem('samaxon_favorite_names');
      if (saved) {
        setFavorites(JSON.parse(saved));
      }
    } catch (e) {
      console.warn('Failed to parse saved names:', e);
    }
  }, []);

  const saveFavoritesToStorage = (updated: BusinessNameItem[]) => {
    setFavorites(updated);
    try {
      localStorage.setItem('samaxon_favorite_names', JSON.stringify(updated));
    } catch (e) {
      console.warn('Failed to save names to localStorage:', e);
    }
  };

  // Toggle Favorite
  const toggleFavorite = (item: BusinessNameItem) => {
    const isFav = favorites.some(f => f.name === item.name);
    let next: BusinessNameItem[];
    if (isFav) {
      next = favorites.filter(f => f.name !== item.name);
      showToast(`Removed "${item.name}" from favorites.`, 'info');
    } else {
      next = [...favorites, item];
      showToast(`Saved "${item.name}" to favorites!`, 'success');
    }
    saveFavoritesToStorage(next);
  };

  // Switch Industry tag click (do not overwrite visitor keywords)
  const handleIndustryChange = (indKey: string) => {
    setIndustry(indKey);
  };

  // Handle Tag Click to append
  const handleTagClick = (tag: string) => {
    const parts = keywords.split(',').map(s => s.trim()).filter(Boolean);
    if (!parts.includes(tag)) {
      setKeywords([...parts, tag].join(', '));
      setKeywordError(null);
    }
  };

  // Generate Names Handler
  const handleGenerate = async () => {
    const cleanKeywords = keywords
      .split(',')
      .map((k) => k.replace(/[^a-zA-Z0-9 ]/g, '').trim())
      .filter(Boolean);

    if (cleanKeywords.length === 0) {
      setKeywordError('Please enter at least one keyword or click a suggestion below first.');
      setNames([]);
      return;
    }

    setKeywordError(null);
    setIsLoading(true);
    setActiveTab('all');

    try {
      const res = await fetch('/api/tools/generate-business-names', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          industry: INDUSTRY_PRESETS[industry]?.label || industry,
          keywords: cleanKeywords.join(', '),
          tone,
          nameStyle,
          lengthPreference
        })
      });

      const parsed = await safeParseJsonResponse<{ success?: boolean; names?: BusinessNameItem[]; error?: string }>(
        res,
        'Could not reach the naming service. Using our built-in word combiner instead.'
      );
      if (parsed.ok && parsed.data?.success && Array.isArray(parsed.data.names) && parsed.data.names.length > 0) {
        setNames(parsed.data.names);
        showToast(`Created ${parsed.data.names.length} name ideas.`, 'success');
      } else {
        throw new Error(parsed.error || 'Using built-in word combiner');
      }
    } catch {
      const fallbackNames = generateClientFallbackNames({
        industry: INDUSTRY_PRESETS[industry]?.label || industry,
        keywords: cleanKeywords.join(', '),
        tone,
        nameStyle,
        lengthPreference,
      });
      setNames(fallbackNames);
      showToast(`Created ${fallbackNames.length} name ideas in your browser.`, 'info');
    } finally {
      setIsLoading(false);
    }
  };

  // Filtered names
  const displayedList = useMemo(() => {
    const source = activeTab === 'favorites' ? favorites : names;
    return source.filter(item => {
      // Search
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matches = 
          item.name.toLowerCase().includes(q) ||
          item.tagline.toLowerCase().includes(q) ||
          item.rationale.toLowerCase().includes(q) ||
          item.vibe.some(v => v.toLowerCase().includes(q));
        if (!matches) return false;
      }
      // Style
      if (filterStyle !== 'all' && item.style !== filterStyle) {
        return false;
      }
      // Length
      if (filterLength === 'short' && item.length > 6) return false;
      if (filterLength === 'medium' && (item.length < 7 || item.length > 10)) return false;
      if (filterLength === 'long' && item.length <= 10) return false;

      return true;
    });
  }, [names, favorites, activeTab, searchQuery, filterStyle, filterLength]);

  // Copy Single Name
  const handleCopyName = (nameStr: string) => {
    navigator.clipboard.writeText(nameStr);
    showToast(`"${nameStr}" copied to clipboard.`, 'success');
  };

  // Copy Brand Name Summary
  const handleCopyBrief = (item: BusinessNameItem) => {
    const text = `BRAND NAME SUMMARY: ${item.name}
---------------------------------
Tagline: ${item.tagline}
Pronunciation guide: ${item.pronunciation}
Style tags: ${item.vibe.join(', ')}
Notes: ${item.rationale}
Suggested domains (not checked for availability): ${item.domains.join(', ')}

Created via SamaXon Business Name Generator (https://samaxon.site/tools/business-name-generator)`;

    navigator.clipboard.writeText(text);
    showToast(`Summary for "${item.name}" copied to clipboard.`, 'success');
  };

  // Export Favorites JSON
  const handleExportFavoritesJson = () => {
    if (favorites.length === 0) return;
    const blob = new Blob([JSON.stringify(favorites, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `samaxon-saved-brand-names-${Date.now()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Saved names exported as JSON.', 'success');
  };

  return (
    <div className="space-y-10 text-left" id="business-name-generator-tool">
      {/* Tool Hero Header */}
      <div className="soft-bento-card p-8 sm:p-12 relative overflow-hidden">
        <div className="relative z-10 max-w-3xl space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <CustomBadge variant="gold" size="md" icon={<Sparkles className="w-3 h-3" />}>
              Word & Root Name Combiner
            </CustomBadge>
            <span className="text-[10px] font-mono text-[#6355E8] uppercase tracking-wider font-bold">
              Saved favorites stay in your browser
            </span>
          </div>

          <h2 className="font-display text-3xl sm:text-4xl lg:text-5xl font-black tracking-tight text-[#141720]">
            Business & Brand <span className="text-[#6355E8]">Name Generator</span>
          </h2>

          <p className="text-sm sm:text-base text-[#5C6475] leading-relaxed font-normal">
            Combine your own keywords with word roots, prefixes, and suffixes to brainstorm business name ideas. Your keywords are sent to our naming service (falling back to our browser word combiner if needed).
          </p>
          <div className="flex items-start gap-2 rounded-xl bg-amber-50 border border-amber-200 px-3.5 py-2.5 text-xs text-amber-900">
            <Info className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
            <span>
              <strong>Important:</strong> Names are generated combinations and may accidentally match or resemble existing businesses. Domain availability and trademark status are <strong>not</strong> checked here — always verify before registering.
            </span>
          </div>
        </div>
      </div>

      {/* Main Grid: Parameters vs Results */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column: Form Controls (5 cols) */}
        <div className="lg:col-span-5 soft-card-elevated p-6 sm:p-8 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-200/70 pb-4">
            <div>
              <span className="text-[10px] font-mono uppercase tracking-widest text-[#6355E8] font-bold">Brand Inputs</span>
              <h3 className="font-display text-lg font-bold text-[#141720]">Naming Strategy</h3>
            </div>
            <button
              type="button"
              onClick={handleGenerate}
              disabled={isLoading}
              className="soft-pill-secondary px-3.5 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <RefreshCw className={`w-3 h-3 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Regenerate</span>
            </button>
          </div>

          {/* Industry Selection */}
          <FormField
            label="Industry / Domain Category"
            description="Select category to seed domain-specific linguistic roots"
          >
            <CustomSelect
              value={industry}
              onChange={handleIndustryChange}
              options={Object.entries(INDUSTRY_PRESETS).map(([k, v]) => ({
                value: k,
                label: v.label
              }))}
            />
          </FormField>

          {/* Core Keywords */}
          <div className="space-y-2">
            <FormField
              label="Core Keywords & Concepts"
              required
              error={keywordError || undefined}
              description="Enter one or more comma-separated words"
            >
              <CustomInput
                value={keywords}
                onChange={(e) => {
                  setKeywords(e.target.value);
                  if (keywordError && e.target.value.trim()) setKeywordError(null);
                }}
                placeholder="e.g. Harbor, Craft, North"
              />
            </FormField>

            {/* Quick Keyword Tag Pills */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              <span className="text-[9.5px] font-mono text-[#8C94A6] self-center mr-1">Suggested:</span>
              {(INDUSTRY_PRESETS[industry]?.defaultKeywords || []).map(k => (
                <button
                  key={k}
                  type="button"
                  onClick={() => handleTagClick(k)}
                  className="px-2.5 py-0.5 bg-indigo-50 hover:bg-indigo-100 text-[#6355E8] border border-indigo-200/70 rounded-lg text-[10px] font-medium transition-colors cursor-pointer"
                >
                  +{k}
                </button>
              ))}
            </div>
          </div>

          {/* Tone & Style */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField label="Brand Tone">
              <CustomSelect
                value={tone}
                onChange={(val) => setTone(String(val))}
                options={[
                  { value: 'Modern & Minimalist', label: 'Modern & Minimalist' },
                  { value: 'Classic & Prestigious', label: 'Classic & Prestigious' },
                  { value: 'Creative & Evocative', label: 'Creative & Evocative' },
                  { value: 'Tech & Innovative', label: 'Tech & Forward-Looking' },
                  { value: 'Short & Punchy', label: 'Short & Punchy' },
                  { value: 'Ultra-Luxury', label: 'Ultra-Luxury Architectural' }
                ]}
              />
            </FormField>

            <FormField label="Linguistic Style">
              <CustomSelect
                value={nameStyle}
                onChange={(val) => setNameStyle(String(val))}
                options={[
                  { value: 'Invented/Abstract', label: 'Invented / Abstract (e.g. Veltis)' },
                  { value: 'Compound', label: 'Compound Blend (e.g. AuraScale)' },
                  { value: 'Latin Roots', label: 'Classical Latin Roots' },
                  { value: 'Portmanteau', label: 'Portmanteau Hybrid' },
                  { value: 'Real Words', label: 'Evocative Real English' }
                ]}
              />
            </FormField>
          </div>

          {/* Length Preference */}
          <FormField label="Character Length Constraint">
            <CustomSelect
              value={lengthPreference}
              onChange={(val) => setLengthPreference(String(val))}
              options={[
                { value: 'any', label: 'Any Balanced Length' },
                { value: 'short', label: 'Short & Punchy (≤ 6 Letters)' },
                { value: 'medium', label: 'Medium Cadence (7 – 10 Letters)' }
              ]}
            />
          </FormField>

          {/* Generate Primary Button */}
          <button
            type="button"
            onClick={handleGenerate}
            disabled={isLoading}
            className="soft-pill-primary w-full py-3.5 text-xs font-bold uppercase tracking-widest cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
          >
            {isLoading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>Creating Name Ideas...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Generate Brand Names</span>
              </>
            )}
          </button>
        </div>

        {/* Right Column: Names Display & Management (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* Top Bar: Tabs & Search Filter */}
          <div className="soft-card-elevated p-3 flex flex-wrap items-center justify-between gap-3">
            {/* Tabs */}
            <div className="flex items-center gap-1.5 bg-[#E9ECF1] p-1 rounded-xl border border-slate-200/70">
              <button
                type="button"
                onClick={() => setActiveTab('all')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                  activeTab === 'all'
                    ? 'bg-white text-[#6355E8] shadow-2xs'
                    : 'text-[#5C6475] hover:text-[#141720]'
                }`}
              >
                All Names ({names.length})
              </button>
              <button
                type="button"
                onClick={() => setActiveTab('favorites')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5 ${
                  activeTab === 'favorites'
                    ? 'bg-white text-[#6355E8] shadow-2xs'
                    : 'text-[#5C6475] hover:text-[#141720]'
                }`}
              >
                <Heart className={`w-3.5 h-3.5 ${favorites.length > 0 ? 'fill-[#6355E8] text-[#6355E8]' : ''}`} />
                <span>Saved ({favorites.length})</span>
              </button>
            </div>

            {/* Quick In-List Search */}
            <div className="relative min-w-[200px] flex-1 max-w-xs">
              <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#8C94A6] pointer-events-none" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Filter by name or keyword..."
                aria-label="Filter generated names by name or keyword"
                className="soft-input w-full text-xs pl-9 pr-3 py-1.5"
              />
            </div>

            {activeTab === 'favorites' && favorites.length > 0 && (
              <button
                type="button"
                onClick={handleExportFavoritesJson}
                aria-label="Export saved names as JSON"
                className="soft-pill-primary px-3 py-1.5 text-xs font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Export JSON</span>
              </button>
            )}
          </div>

          {/* Results Grid */}
          {isLoading ? (
            <CustomLoadingState
              title="Creating Name Ideas"
              stage="Combining your keywords with selected roots and styles"
              subtext="Results will appear here in a moment."
            />
          ) : displayedList.length === 0 ? (
            <CustomEmptyState
              icon={<Sparkles className="w-6 h-6" />}
              title={
                activeTab === 'favorites'
                  ? 'No Saved Names Yet'
                  : names.length === 0
                    ? 'Enter Keywords to Get Started'
                    : 'No Matching Brand Names'
              }
              description={
                activeTab === 'favorites'
                  ? 'Click the heart icon on any name card to save it here in your browser.'
                  : names.length === 0
                    ? 'Add at least one keyword or pick suggested words on the left, then click Generate Brand Names.'
                    : 'Try clearing your search filter or generate a fresh batch of names.'
              }
              actionText={activeTab === 'favorites' ? 'View All Names' : names.length === 0 ? undefined : 'Regenerate Names'}
              onAction={activeTab === 'favorites' ? () => setActiveTab('all') : names.length === 0 ? undefined : handleGenerate}
            />
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {displayedList.map((item) => {
                const isFav = favorites.some(f => f.name === item.name);
                return (
                  <div
                    key={item.name}
                    className="soft-card-elevated hover:border-indigo-300 p-5 transition-all duration-200 flex flex-col justify-between space-y-4 group relative"
                  >
                    {/* Card Header: Name, Phonetic & Favorite Button */}
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h4 className="font-display text-xl font-black tracking-tight text-[#141720] group-hover:text-[#6355E8] transition-colors">
                            {item.name}
                          </h4>
                          <span className="text-[10px] font-mono text-[#8C94A6]">
                            {item.pronunciation}
                          </span>
                        </div>
                        <p className="text-xs text-[#6355E8] font-semibold mt-0.5 italic">
                          "{item.tagline}"
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => toggleFavorite(item)}
                        aria-label={isFav ? 'Remove from favorites' : 'Save to favorites'}
                        className={`p-2 rounded-xl transition-all cursor-pointer ${
                          isFav
                            ? 'bg-indigo-50 text-[#6355E8] border border-indigo-200/70'
                            : 'bg-[#F6F7FA] text-[#8C94A6] hover:text-[#141720] border border-slate-200/80'
                        }`}
                      >
                        <Heart className={`w-4 h-4 ${isFav ? 'fill-[#6355E8]' : ''}`} />
                      </button>
                    </div>

                    {/* Vibe Badges */}
                    <div className="flex flex-wrap gap-1.5">
                      {item.vibe.map(v => (
                        <span
                          key={v}
                          className="px-2 py-0.5 bg-indigo-50 border border-indigo-200/70 text-[9px] font-mono font-bold uppercase rounded-md text-[#6355E8]"
                        >
                          {v}
                        </span>
                      ))}
                      <span className="px-2 py-0.5 bg-[#F6F7FA] border border-slate-200/80 text-[9px] font-mono rounded-md text-[#5C6475]">
                        {item.length} chars
                      </span>
                    </div>

                    {/* Linguistic Rationale */}
                    <p className="text-xs text-[#5C6475] leading-relaxed line-clamp-3 font-normal">
                      {item.rationale}
                    </p>

                    {/* Suggested Domain Extensions (Not Checked) */}
                    <div className="space-y-1.5 pt-2 border-t border-slate-200/70">
                      <span className="text-[9px] font-mono uppercase text-[#8C94A6] font-bold block">
                        Suggested Extensions (Availability Not Checked):
                      </span>
                      <div className="flex flex-wrap gap-1.5">
                        {item.domains.map(dom => (
                          <span
                            key={dom}
                            className="px-2 py-0.5 bg-emerald-50 text-emerald-700 border border-emerald-200/80 rounded-lg text-[10px] font-mono font-bold"
                          >
                            {item.name.toLowerCase()}{dom}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Action Footer: Copy Name & Copy Brief */}
                    <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70">
                      <button
                        type="button"
                        onClick={() => handleCopyName(item.name)}
                        className="text-xs font-bold text-[#141720] hover:text-[#6355E8] flex items-center gap-1 cursor-pointer"
                      >
                        <Copy className="w-3 h-3 text-[#8C94A6]" />
                        <span>Copy Name</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleCopyBrief(item)}
                        className="soft-pill-primary px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                      >
                        <span>Copy Summary</span>
                        <ArrowRight className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

