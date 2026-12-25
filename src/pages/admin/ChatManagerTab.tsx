import React, { useState, useEffect } from 'react';
import {
  MessageSquare,
  Plus,
  Edit3,
  Trash2,
  Save,
  RotateCcw,
  Search,
  Check,
  X,
  Power,
  Sparkles,
} from 'lucide-react';
import {
  ChatConfig,
  ChatFaqItem,
  DEFAULT_CHAT_CONFIG,
  DEFAULT_CHAT_FAQS,
  fetchChatConfig,
  saveChatConfig,
} from '../../utils/chatFaqData';
import { useCustomUi } from '../../context/CustomUiContext';

const CATEGORIES: ChatFaqItem['category'][] = [
  'Services',
  'Pricing',
  'Demo & Timeline',
  'Payment & Ownership',
  'Support',
  'Contact',
  'General',
];

function createEmptyFaq(): ChatFaqItem {
  return {
    id: `faq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    category: 'General',
    question: '',
    keywords: [],
    answerEn: '',
    answerHinglish: '',
    answerHi: '',
    enabled: true,
    showAsQuickChip: false,
    quickChipLabel: '',
    ctaLabel: '',
    ctaPath: '',
    priority: 5,
  };
}

export default function ChatManagerTab() {
  const { showToast, showConfirm } = useCustomUi();
  const [config, setConfig] = useState<ChatConfig>(DEFAULT_CHAT_CONFIG);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [editingFaq, setEditingFaq] = useState<ChatFaqItem | null>(null);
  const [keywordsInput, setKeywordsInput] = useState('');
  const [showCopySettings, setShowCopySettings] = useState(false);
  const [expandedFaqIds, setExpandedFaqIds] = useState<string[]>([]);

  const toggleExpandFaq = (id: string) => {
    setExpandedFaqIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  useEffect(() => {
    let mounted = true;
    fetchChatConfig()
      .then((loaded) => {
        if (mounted) {
          setConfig(loaded);
          setLoading(false);
        }
      })
      .catch(() => {
        if (mounted) setLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const persistConfig = async (next: ChatConfig, toastMsg: string) => {
    setSaving(true);
    setConfig(next);
    try {
      const res = await saveChatConfig(next);
      setConfig(res.config);
      if (res.savedToServer) {
        showToast(`${toastMsg} (Saved to Supabase)`, 'success');
      } else {
        showToast(res.errorMessage || 'Could not save chat configuration to Supabase.', 'error');
      }
    } catch (err: any) {
      showToast(err?.message || 'Failed saving chat configuration to Supabase.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleWidget = () => {
    const nextEnabled = !config.enabled;
    void persistConfig(
      { ...config, enabled: nextEnabled },
      nextEnabled ? 'Public chat widget enabled on site.' : 'Public chat widget turned OFF and hidden.'
    );
  };

  const handleToggleFaqEnabled = (faqId: string) => {
    const nextFaqs = config.faqs.map((f) =>
      f.id === faqId ? { ...f, enabled: !f.enabled } : f
    );
    void persistConfig({ ...config, faqs: nextFaqs }, 'FAQ visibility updated.');
  };

  const openAddModal = () => {
    const blank = createEmptyFaq();
    setEditingFaq(blank);
    setKeywordsInput('');
  };

  const openEditModal = (faq: ChatFaqItem) => {
    setEditingFaq({ ...faq });
    setKeywordsInput((faq.keywords || []).join(', '));
  };

  const handleSaveFaq = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingFaq) return;
    if (!editingFaq.question.trim() || !editingFaq.answerEn.trim()) {
      showToast('Please enter both a question and an English answer.', 'error');
      return;
    }

    const parsedKeywords = keywordsInput
      .split(',')
      .map((k) => k.trim().toLowerCase())
      .filter(Boolean);

    const finalized: ChatFaqItem = {
      ...editingFaq,
      question: editingFaq.question.trim(),
      keywords: parsedKeywords,
      answerEn: editingFaq.answerEn.trim(),
      answerHinglish: editingFaq.answerHinglish.trim() || editingFaq.answerEn.trim(),
      answerHi: editingFaq.answerHi.trim() || editingFaq.answerEn.trim(),
      quickChipLabel: editingFaq.showAsQuickChip
        ? (editingFaq.quickChipLabel || editingFaq.question).trim().slice(0, 22)
        : '',
      ctaLabel: (editingFaq.ctaLabel || '').trim(),
      ctaPath: (editingFaq.ctaPath || '').trim(),
    };

    const exists = config.faqs.some((f) => f.id === finalized.id);
    const nextFaqs = exists
      ? config.faqs.map((f) => (f.id === finalized.id ? finalized : f))
      : [finalized, ...config.faqs];

    setEditingFaq(null);
    void persistConfig(
      { ...config, faqs: nextFaqs },
      exists ? 'Q&A updated and synced.' : 'New Q&A added and synced.'
    );
  };

  const handleDeleteFaq = (faq: ChatFaqItem) => {
    showConfirm({
      title: 'Delete FAQ Answer?',
      message: `Remove "${faq.question}" from the chat assistant?`,
      confirmText: 'Delete Q&A',
      cancelText: 'Cancel',
      onConfirm: () => {
        const nextFaqs = config.faqs.filter((f) => f.id !== faq.id);
        void persistConfig({ ...config, faqs: nextFaqs }, 'Q&A deleted.');
      },
    });
  };

  const handleResetDefaults = () => {
    showConfirm({
      title: 'Reset Chat FAQs to Defaults?',
      message: 'This restores the default 20 multilingual Q&As covering all 11 services, pricing, 48h demo, and contact info.',
      confirmText: 'Restore Defaults',
      cancelText: 'Cancel',
      onConfirm: () => {
        void persistConfig(
          { ...DEFAULT_CHAT_CONFIG, enabled: config.enabled, faqs: DEFAULT_CHAT_FAQS },
          'Default FAQ answers restored.'
        );
      },
    });
  };

  const filteredFaqs = config.faqs.filter((faq) => {
    const matchCat = categoryFilter === 'All' || faq.category === categoryFilter;
    const q = searchTerm.toLowerCase().trim();
    const matchSearch =
      !q ||
      faq.question.toLowerCase().includes(q) ||
      faq.answerEn.toLowerCase().includes(q) ||
      (faq.keywords || []).some((k) => k.toLowerCase().includes(q));
    return matchCat && matchSearch;
  });

  const activeCount = config.faqs.filter((f) => f.enabled).length;

  return (
    <div className="space-y-5 text-left" id="chat-faq-manager">
      {/* Header + Master ON/OFF Switch */}
      <div className="bg-[#F6F7FA] border border-white/90 rounded-[28px] p-5 sm:p-6 shadow-[0_18px_38px_-10px_rgba(23,26,36,0.06)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-1">
          <span className="text-xs font-semibold text-[#6355E8] flex items-center gap-1.5">
            <MessageSquare className="w-3.5 h-3.5" />
            <span>Prepared-Answer Chat Assistant (No AI API)</span>
          </span>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#171A24] tracking-tight">
            Chat Widget &amp; Multilingual FAQs
          </h2>
          <p className="text-xs text-[#5B6475]">
            Answers in English, Hinglish &amp; Hindi directly from the rules below. Turn OFF anytime to hide the widget completely from the live site.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={handleToggleWidget}
            disabled={saving}
            className={`px-5 py-3 rounded-full text-xs font-bold flex items-center gap-2 transition-all cursor-pointer shadow-sm disabled:opacity-60 ${
              config.enabled
                ? 'bg-[#059669] hover:bg-[#047857] text-white border border-[#059669] shadow-[0_10px_20px_-6px_rgba(5,150,105,0.45)]'
                : 'bg-white text-[#4A5264] border border-slate-300 hover:bg-[#F6F7FA]'
            }`}
          >
            <Power className="w-4 h-4" />
            <span>
              {loading
                ? 'Loading Widget Status...'
                : config.enabled
                ? 'Chat Widget: ON (Live)'
                : 'Chat Widget: OFF (Hidden)'}
            </span>
          </button>

          <button
            type="button"
            onClick={openAddModal}
            className="px-4 py-3 rounded-full bg-[linear-gradient(135deg,#7C6FF6_0%,#5B4CE4_100%)] text-white text-xs font-semibold flex items-center gap-1.5 shadow-[0_10px_20px_-6px_rgba(99,85,232,0.4)] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Q&amp;A</span>
          </button>
        </div>
      </div>

      {/* Summary & Widget Copy Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white border border-slate-900/[0.06] rounded-[22px] p-4 shadow-sm">
          <span className="text-xs font-semibold text-[#5B6475] block">Widget Status</span>
          <div className={`text-xl font-bold mt-1 ${config.enabled ? 'text-emerald-600' : 'text-slate-500'}`}>
            {config.enabled ? 'Live on Public Site' : 'Hidden Everywhere'}
          </div>
          <span className="text-[11px] text-[#8C96A8]">Updates instantly across site</span>
        </div>
        <div className="bg-white border border-slate-900/[0.06] rounded-[22px] p-4 shadow-sm">
          <span className="text-xs font-semibold text-[#5B6475] block">Active Prepared Q&amp;As</span>
          <div className="text-xl font-bold text-[#171A24] mt-1 tabular-nums">
            {activeCount} / {config.faqs.length}
          </div>
          <span className="text-[11px] text-[#8C96A8]">EN · Hinglish · हिंदी</span>
        </div>
        <div className="bg-white border border-slate-900/[0.06] rounded-[22px] p-4 shadow-sm flex items-center justify-between gap-3">
          <div>
            <span className="text-xs font-semibold text-[#5B6475] block">Header &amp; Welcome Copy</span>
            <span className="text-xs font-bold text-[#171A24] block mt-1 truncate">{config.widgetTitle}</span>
          </div>
          <button
            type="button"
            onClick={() => setShowCopySettings((prev) => !prev)}
            className="px-3.5 py-2 rounded-full bg-[#F6F7FA] hover:bg-[#E9ECF1] text-xs font-semibold text-[#171A24] border border-slate-900/[0.06] cursor-pointer shrink-0"
          >
            {showCopySettings ? 'Hide' : 'Edit Copy'}
          </button>
        </div>
      </div>

      {/* Collapsible Greeting / Fallback Editor */}
      {showCopySettings && (
        <div className="bg-white border border-slate-900/[0.06] rounded-[24px] p-5 space-y-4 shadow-sm">
          <h3 className="font-display font-bold text-sm text-[#171A24] flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#6355E8]" />
            <span>Widget Greeting &amp; Fallback Copy</span>
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
            <div>
              <label className="font-semibold text-[#5B6475] block mb-1">Header Title</label>
              <input
                type="text"
                value={config.widgetTitle}
                onChange={(e) => setConfig({ ...config, widgetTitle: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#E9ECF1] focus:bg-white rounded-[14px] border border-slate-900/[0.06] outline-none font-semibold"
              />
            </div>
            <div>
              <label className="font-semibold text-[#5B6475] block mb-1">Header Subtitle</label>
              <input
                type="text"
                value={config.widgetSubtitle}
                onChange={(e) => setConfig({ ...config, widgetSubtitle: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#E9ECF1] focus:bg-white rounded-[14px] border border-slate-900/[0.06] outline-none"
              />
            </div>
            <div>
              <label className="font-semibold text-[#5B6475] block mb-1">Welcome Message (English)</label>
              <textarea
                rows={2}
                value={config.welcomeEn}
                onChange={(e) => setConfig({ ...config, welcomeEn: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#E9ECF1] focus:bg-white rounded-[14px] border border-slate-900/[0.06] outline-none"
              />
            </div>
            <div>
              <label className="font-semibold text-[#5B6475] block mb-1">Fallback When Unmatched (English)</label>
              <textarea
                rows={2}
                value={config.fallbackEn}
                onChange={(e) => setConfig({ ...config, fallbackEn: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#E9ECF1] focus:bg-white rounded-[14px] border border-slate-900/[0.06] outline-none"
              />
            </div>
            <div>
              <label className="font-semibold text-[#5B6475] block mb-1">Fallback (Hinglish)</label>
              <textarea
                rows={2}
                value={config.fallbackHinglish}
                onChange={(e) => setConfig({ ...config, fallbackHinglish: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#E9ECF1] focus:bg-white rounded-[14px] border border-slate-900/[0.06] outline-none"
              />
            </div>
            <div>
              <label className="font-semibold text-[#5B6475] block mb-1">Fallback (Hindi / हिंदी)</label>
              <textarea
                rows={2}
                value={config.fallbackHi}
                onChange={(e) => setConfig({ ...config, fallbackHi: e.target.value })}
                className="w-full px-3.5 py-2.5 bg-[#E9ECF1] focus:bg-white rounded-[14px] border border-slate-900/[0.06] outline-none"
              />
            </div>
          </div>
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => void persistConfig(config, 'Widget copy saved.')}
              disabled={saving}
              className="px-5 py-2 rounded-full bg-[#6355E8] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Copy Changes</span>
            </button>
          </div>
        </div>
      )}

      {/* Search, Filter & Reset Bar */}
      <div className="bg-white border border-slate-900/[0.06] rounded-[22px] p-4 flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-sm">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#8C96A8] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search questions, answers, or trigger keywords..."
            className="w-full pl-10 pr-4 py-2.5 bg-[#E9ECF1] focus:bg-white rounded-[14px] border border-slate-900/[0.06] text-xs font-semibold outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3.5 py-2.5 bg-[#E9ECF1] rounded-[14px] text-xs font-semibold text-[#171A24] border border-slate-900/[0.06] outline-none cursor-pointer"
          >
            <option value="All">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
          <button
            type="button"
            onClick={handleResetDefaults}
            className="px-3.5 py-2.5 rounded-[14px] bg-[#F6F7FA] hover:bg-[#E9ECF1] text-xs font-semibold text-[#5B6475] border border-slate-900/[0.06] flex items-center gap-1.5 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>Reset Defaults</span>
          </button>
        </div>
      </div>

      {/* Q&A List */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {filteredFaqs.map((faq) => (
          <div
            key={faq.id}
            className={`bg-white border rounded-[22px] p-5 shadow-sm flex flex-col justify-between gap-3 transition-opacity ${
              faq.enabled ? 'border-slate-900/[0.06]' : 'border-dashed border-slate-300 opacity-65'
            }`}
          >
            <div className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="px-2.5 py-0.5 rounded-full bg-[#EEF2FF] text-[#4F46E5] text-[10px] font-bold">
                      {faq.category}
                    </span>
                    {faq.showAsQuickChip && (
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                        Quick Chip
                      </span>
                    )}
                    {!faq.enabled && (
                      <span className="px-2.5 py-0.5 rounded-full bg-slate-200 text-slate-600 text-[10px] font-bold">
                        Disabled
                      </span>
                    )}
                  </div>
                  <h4 className="font-display font-bold text-sm text-[#171A24]">{faq.question}</h4>
                </div>
                <button
                  type="button"
                  onClick={() => handleToggleFaqEnabled(faq.id)}
                  className={`px-3 py-1 rounded-full text-[11px] font-bold cursor-pointer shrink-0 ${
                    faq.enabled ? 'bg-emerald-500/15 text-emerald-700' : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {faq.enabled ? 'ON' : 'OFF'}
                </button>
              </div>

              {(() => {
                const isExpanded = expandedFaqIds.includes(faq.id);
                const isLong = faq.answerEn.length > 150 || faq.answerEn.split('\n').length > 3;
                return (
                  <div className="space-y-1">
                    <p
                      className={`text-xs text-[#5B6475] whitespace-pre-line leading-relaxed ${
                        isExpanded || !isLong ? '' : 'line-clamp-3'
                      }`}
                    >
                      {faq.answerEn}
                    </p>
                    {isLong && (
                      <button
                        type="button"
                        onClick={() => toggleExpandFaq(faq.id)}
                        className="text-[11px] font-semibold text-[#5146D6] hover:underline cursor-pointer"
                      >
                        {isExpanded ? 'Show less' : 'Show full answer'}
                      </button>
                    )}
                  </div>
                );
              })()}

              <div className="flex flex-wrap gap-1 pt-1">
                {(faq.keywords || []).slice(0, 7).map((kw) => (
                  <span
                    key={kw}
                    className="px-2 py-0.5 rounded-md bg-[#F6F7FA] border border-slate-900/[0.05] text-[10px] font-mono text-[#5B6475]"
                  >
                    {kw}
                  </span>
                ))}
                {(faq.keywords || []).length > 7 && (
                  <span className="text-[10px] text-[#8C96A8] self-center">
                    +{(faq.keywords || []).length - 7} more
                  </span>
                )}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-900/[0.05]">
              <button
                type="button"
                onClick={() => openEditModal(faq)}
                className="px-3.5 py-1.5 rounded-full bg-[#F6F7FA] hover:bg-[#E9ECF1] text-xs font-semibold text-[#171A24] flex items-center gap-1.5 cursor-pointer"
              >
                <Edit3 className="w-3.5 h-3.5 text-[#6355E8]" />
                <span>Edit</span>
              </button>
              <button
                type="button"
                onClick={() => handleDeleteFaq(faq)}
                className="px-3 py-1.5 rounded-full bg-rose-50 hover:bg-rose-100 text-xs font-semibold text-rose-600 flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Delete</span>
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Add / Edit FAQ Modal */}
      {editingFaq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-6">
          <div
            onClick={() => setEditingFaq(null)}
            className="absolute inset-0 bg-slate-950/40 backdrop-blur-xs"
          />
          <form
            onSubmit={handleSaveFaq}
            data-lenis-prevent
            className="relative w-full max-w-2xl max-h-[90vh] overflow-y-auto bg-white rounded-[28px] p-6 shadow-2xl border border-slate-900/[0.08] space-y-4 text-left"
          >
            <div className="flex items-center justify-between border-b border-slate-900/[0.06] pb-3">
              <h3 className="font-display font-bold text-lg text-[#171A24]">
                {config.faqs.some((f) => f.id === editingFaq.id) ? 'Edit Prepared Q&A' : 'Add New Prepared Q&A'}
              </h3>
              <button
                type="button"
                onClick={() => setEditingFaq(null)}
                className="w-8 h-8 rounded-full bg-[#E9ECF1] flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
              <div className="sm:col-span-2">
                <label className="font-semibold text-[#5B6475] block mb-1">Question / Topic *</label>
                <input
                  type="text"
                  required
                  value={editingFaq.question}
                  onChange={(e) => setEditingFaq({ ...editingFaq, question: e.target.value })}
                  placeholder="e.g. What is included in a Custom Website?"
                  className="w-full px-3.5 py-2.5 bg-[#E9ECF1] focus:bg-white rounded-[14px] border border-slate-900/[0.06] outline-none font-semibold"
                />
              </div>

              <div>
                <label className="font-semibold text-[#5B6475] block mb-1">Category</label>
                <select
                  value={editingFaq.category}
                  onChange={(e) =>
                    setEditingFaq({ ...editingFaq, category: e.target.value as ChatFaqItem['category'] })
                  }
                  className="w-full px-3.5 py-2.5 bg-[#E9ECF1] rounded-[14px] border border-slate-900/[0.06] outline-none font-semibold"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="font-semibold text-[#5B6475] block mb-1">Priority (1–10)</label>
                <input
                  type="number"
                  min={1}
                  max={10}
                  value={editingFaq.priority ?? 5}
                  onChange={(e) => setEditingFaq({ ...editingFaq, priority: Number(e.target.value) || 5 })}
                  className="w-full px-3.5 py-2.5 bg-[#E9ECF1] rounded-[14px] border border-slate-900/[0.06] outline-none font-semibold"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="font-semibold text-[#5B6475] block mb-1">
                  Trigger Keywords (comma-separated — EN, Hinglish, Hindi)
                </label>
                <input
                  type="text"
                  value={keywordsInput}
                  onChange={(e) => setKeywordsInput(e.target.value)}
                  placeholder="price, cost, kitna, कीमत, quote"
                  className="w-full px-3.5 py-2.5 bg-[#E9ECF1] focus:bg-white rounded-[14px] border border-slate-900/[0.06] outline-none font-mono"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="font-semibold text-[#5B6475] block mb-1">English Answer *</label>
                <textarea
                  rows={3}
                  required
                  value={editingFaq.answerEn}
                  onChange={(e) => setEditingFaq({ ...editingFaq, answerEn: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-[#E9ECF1] focus:bg-white rounded-[14px] border border-slate-900/[0.06] outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="font-semibold text-[#5B6475] block mb-1">Hinglish Answer</label>
                <textarea
                  rows={2}
                  value={editingFaq.answerHinglish}
                  onChange={(e) => setEditingFaq({ ...editingFaq, answerHinglish: e.target.value })}
                  placeholder="Optional — defaults to English if blank"
                  className="w-full px-3.5 py-2.5 bg-[#E9ECF1] focus:bg-white rounded-[14px] border border-slate-900/[0.06] outline-none"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="font-semibold text-[#5B6475] block mb-1">Hindi Answer (हिंदी)</label>
                <textarea
                  rows={2}
                  value={editingFaq.answerHi}
                  onChange={(e) => setEditingFaq({ ...editingFaq, answerHi: e.target.value })}
                  placeholder="Optional — defaults to English if blank"
                  className="w-full px-3.5 py-2.5 bg-[#E9ECF1] focus:bg-white rounded-[14px] border border-slate-900/[0.06] outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-[#5B6475] block mb-1">CTA Button Label (Optional)</label>
                <input
                  type="text"
                  value={editingFaq.ctaLabel || ''}
                  onChange={(e) => setEditingFaq({ ...editingFaq, ctaLabel: e.target.value })}
                  placeholder="e.g. See Pricing"
                  className="w-full px-3.5 py-2.5 bg-[#E9ECF1] rounded-[14px] border border-slate-900/[0.06] outline-none"
                />
              </div>

              <div>
                <label className="font-semibold text-[#5B6475] block mb-1">CTA Route Path (Optional)</label>
                <input
                  type="text"
                  value={editingFaq.ctaPath || ''}
                  onChange={(e) => setEditingFaq({ ...editingFaq, ctaPath: e.target.value })}
                  placeholder="e.g. /pricing or /contact"
                  className="w-full px-3.5 py-2.5 bg-[#E9ECF1] rounded-[14px] border border-slate-900/[0.06] outline-none font-mono"
                />
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  id="faq-enabled"
                  type="checkbox"
                  checked={editingFaq.enabled}
                  onChange={(e) => setEditingFaq({ ...editingFaq, enabled: e.target.checked })}
                  className="w-4 h-4 accent-[#6355E8]"
                />
                <label htmlFor="faq-enabled" className="font-semibold text-[#171A24] cursor-pointer">
                  Enabled in widget
                </label>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  id="faq-quickchip"
                  type="checkbox"
                  checked={Boolean(editingFaq.showAsQuickChip)}
                  onChange={(e) =>
                    setEditingFaq({ ...editingFaq, showAsQuickChip: e.target.checked })
                  }
                  className="w-4 h-4 accent-[#6355E8]"
                />
                <label htmlFor="faq-quickchip" className="font-semibold text-[#171A24] cursor-pointer">
                  Show as quick-reply chip
                </label>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-900/[0.06]">
              <button
                type="button"
                onClick={() => setEditingFaq(null)}
                className="px-4 py-2 rounded-full bg-[#F6F7FA] text-xs font-semibold text-[#5B6475] cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={saving}
                className="px-5 py-2 rounded-full bg-[#6355E8] text-white text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
              >
                <Check className="w-3.5 h-3.5" />
                <span>Save Q&amp;A</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
