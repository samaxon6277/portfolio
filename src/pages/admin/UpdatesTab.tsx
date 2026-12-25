import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Rocket,
  Sparkles,
  CheckCircle2,
  Clock,
  Layers,
  Code2,
  Zap,
  Shield,
  ArrowUpRight,
  Send,
  Plus,
  Trash2,
  Edit3,
  Check,
  X,
  AlertCircle,
  Terminal,
  Copy,
  MessageSquarePlus,
  Cpu,
  History,
  ListTodo,
  Wand2,
} from 'lucide-react';
import CustomSelect from '../../components/ui/CustomSelect';
import { CustomTooltip } from '../../components/ui/CustomTooltip';
import SlidingPillTrack from '../../components/ui/SlidingPillTrack';
import { getAllCatalogTools } from '../../data/toolsCatalog';

const ACTUAL_TOOLS_COUNT = getAllCatalogTools().length;

interface CompletedUpgrade {
  id: string;
  version: string;
  date: string;
  title: string;
  category: 'UI/UX' | 'Tools Hub' | 'Admin & CMS' | 'Backend & SEO' | 'Security';
  summary: string;
  highlights: string[];
  filesTouched: string[];
}

interface BacklogTask {
  id: string;
  title: string;
  priority: 'High' | 'Medium' | 'Low';
  category: 'Feature' | 'UI Polish' | 'Tool Upgrade' | 'SEO / Speed' | 'Bug Fix';
  notes: string;
  status: 'Queued' | 'In Progress' | 'Done';
  createdAt: string;
}

const COMPLETED_UPGRADES: CompletedUpgrade[] = [
  {
    id: 'v4.5',
    version: 'v4.5.0 — Tactile Soft-3D Executive Suite',
    date: 'Current Build',
    title: `Tactile Soft-3D Bento Light UI + ${ACTUAL_TOOLS_COUNT} Tools Hub + Executive Admin Suite`,
    category: 'Admin & CMS',
    summary:
      'Unified the entire platform around the Tactile Soft-3D Bento Light UI architecture (#EEF0F4 mist canvas, #F6F7FA bento containers, #FFFFFF elevated floating cards with specular top edge, and zero default browser inputs).',
    highlights: [
      `Upgraded all ${ACTUAL_TOOLS_COUNT} free browser tools and Admin Panel tabs to Tactile Soft-3D Bento Light UI.`,
      'Added real-time Free Tools Visibility Switchboard in Admin Panel -> Tools Control.',
      'Implemented strict React.lazy() route and tab bundle isolation for Admin Panel.',
      'Hardened build-time static SEO pre-rendering and single semantic H1 compliance.',
    ],
    filesTouched: [
      'src/pages/AdminPanel.tsx',
      'src/pages/admin/ToolsControlTab.tsx',
      'src/pages/Tools.tsx',
      'src/index.css',
    ],
  },
  {
    id: 'v4.4',
    version: `v4.4.0 — ${ACTUAL_TOOLS_COUNT} Free Tools Hub & Dedicated Categories`,
    date: 'Recent Release',
    title: `Expanded Free Tools Hub to ${ACTUAL_TOOLS_COUNT} Complete Client-Side Utilities`,
    category: 'Tools Hub',
    summary:
      `Built ${ACTUAL_TOOLS_COUNT} interactive browser-side utilities across organized categories (Image Studio, PDF & Docs, Business & GST, Marketing & Growth, Dev & SEO, Security & Privacy) with dedicated modular components.`,
    highlights: [
      `Currently shipping ${ACTUAL_TOOLS_COUNT} specialized client-side tools with zero server upload latency.`,
      'Created dedicated modular tool components for every single utility.',
      'Integrated Web Audio API acoustic feedback and unified ToolChrome wrapper.',
      'Added category tabs, instant search, and tool switcher drawer.',
    ],
    filesTouched: [
      'src/data/toolsCatalog.ts',
      'src/pages/Tools.tsx',
      'src/components/tools/*',
    ],
  },
  {
    id: 'v4.3',
    version: 'v4.3.0 — Editorial Typography & High-Key Responsive Polish',
    date: 'Previous Release',
    title: '60fps Inertia Motion & Diagnostic Audit Funnel Redesign',
    category: 'UI/UX',
    summary:
      'Refined typography, card padding, and mobile responsiveness across Home, Services, Projects, Pricing, About, Contact, and Diagnostic Audit funnels.',
    highlights: [
      'Silky 60fps desktop inertia scrolling and spring micro-interactions.',
      'Redesigned 6-pillar Website, SEO, Speed, AEO, and GEO diagnostic audit workspace.',
      'Replaced all native browser select, range, checkbox, and color controls with Soft-3D primitives.',
    ],
    filesTouched: [
      'src/index.css',
      'src/pages/Home.tsx',
      'src/components/ConversionAuditModal.tsx',
      'src/components/ui/*',
    ],
  },
  {
    id: 'v4.2',
    version: 'v4.2.0 — Technical SEO, Sitemap & Structured Data Architecture',
    date: 'Foundation Release',
    title: 'Full JSON-LD Schema Graph, Dynamic SEO Meta & Pre-rendered Routes',
    category: 'Backend & SEO',
    summary:
      'Engineered comprehensive technical SEO infrastructure including canonical tags, OpenGraph metadata, Organization/WebSite JSON-LD schemas, and clean sitemap generation.',
    highlights: [
      'Dynamic meta and schema injection via src/components/SEO.tsx.',
      'Server-side and build-time route pre-rendering for search and AI crawlers.',
      'Supabase cloud persistence with local fallback for inquiries, audit leads, and settings.',
    ],
    filesTouched: [
      'src/components/SEO.tsx',
      'server.ts',
      'public/sitemap.xml',
      'src/context/SiteSettingsContext.tsx',
    ],
  },
];

const INITIAL_BACKLOG: BacklogTask[] = [
  {
    id: 'task-1',
    title: 'Add bulk CSV export for Audit Leads & Contact Leads',
    priority: 'Medium',
    category: 'Feature',
    notes: 'Allow one-click CSV download directly from LeadsTab and AuditLeadsTab header.',
    status: 'Queued',
    createdAt: 'Active Roadmap',
  },
  {
    id: 'task-2',
    title: 'Add custom presets to Passport Photo Maker & ID Card Studio',
    priority: 'Low',
    category: 'Tool Upgrade',
    notes: 'Include US Visa (2x2 inch), Schengen Visa (35x45mm), and PAN Card dimensions.',
    status: 'Queued',
    createdAt: 'Active Roadmap',
  },
];

const STORAGE_KEY = 'samaxon_admin_roadmap_backlog_v1';

export default function UpdatesTab() {
  const [activeSubTab, setActiveSubTab] = useState<'changelog' | 'backlog' | 'prompt-builder'>('changelog');

  const [backlog, setBacklog] = useState<BacklogTask[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return INITIAL_BACKLOG;
  });

  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [newTaskPriority, setNewTaskPriority] = useState<BacklogTask['priority']>('High');
  const [newTaskCategory, setNewTaskCategory] = useState<BacklogTask['category']>('Feature');
  const [newTaskNotes, setNewTaskNotes] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  // Prompt Builder state
  const [promptTargetArea, setPromptTargetArea] = useState('Home / Hero Section');
  const [promptGoal, setPromptGoal] = useState('');
  const [promptVisualStyle, setPromptVisualStyle] = useState('Keep strict Tactile Soft-3D Bento Light UI (#EEF0F4 canvas, #FFFFFF elevated cards, #4F46E5 indigo accents)');
  const [promptConstraints, setPromptConstraints] = useState(`Do not break any existing routes, Supabase sync, or ${ACTUAL_TOOLS_COUNT} tools functionality.`);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const saveBacklog = (items: BacklogTask[]) => {
    setBacklog(items);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // ignore
    }
  };

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;
    const item: BacklogTask = {
      id: `task-${Date.now()}`,
      title: newTaskTitle.trim(),
      priority: newTaskPriority,
      category: newTaskCategory,
      notes: newTaskNotes.trim(),
      status: 'Queued',
      createdAt: new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' }),
    };
    saveBacklog([item, ...backlog]);
    setNewTaskTitle('');
    setNewTaskNotes('');
  };

  const handleStatusCycle = (id: string) => {
    const order: BacklogTask['status'][] = ['Queued', 'In Progress', 'Done'];
    const updated = backlog.map((t) => {
      if (t.id !== id) return t;
      const nextIdx = (order.indexOf(t.status) + 1) % order.length;
      return { ...t, status: order[nextIdx] };
    });
    saveBacklog(updated);
  };

  const handleDeleteTask = (id: string) => {
    saveBacklog(backlog.filter((t) => t.id !== id));
  };

  const generatedPrompt = `### UPGRADE REQUEST — SAMAXON DIGITAL SOLUTIONS
**Target Area / Module:** ${promptTargetArea}

**What to Build / Modify:**
${promptGoal || '[Describe the exact feature, layout update, or refinement needed...]'}

**Design System & Visual Rules:**
- ${promptVisualStyle}
- Ensure smooth 60fps animations and full mobile + desktop responsiveness.

**Preservation & Safety Constraints:**
- ${promptConstraints}
- Verify build passes cleanly with zero TypeScript errors.`;

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(generatedPrompt);
    setCopiedPrompt(true);
    setTimeout(() => setCopiedPrompt(false), 2500);
  };

  const handleSendBacklogToPrompt = (task: BacklogTask) => {
    setPromptTargetArea(`${task.category} (${task.priority} Priority)`);
    setPromptGoal(`${task.title}${task.notes ? `\n\nAdditional Context & Implementation Notes:\n${task.notes}` : ''}`);
    setActiveSubTab('prompt-builder');
  };

  return (
    <div className="space-y-6 pb-6">
      {/* Top Executive Header Card */}
      <div className="s3d-card p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#EEF2FF] text-[#4F46E5] border border-[#4F46E5]/15 text-[10px] font-bold uppercase tracking-widest">
            <Rocket className="w-3.5 h-3.5" />
            <span>Platform Evolution & Release Command</span>
          </div>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#14171F] tracking-tight font-display">
            Updates, Roadmap & Upgrade Studio
          </h2>
          <p className="text-sm text-[#4A5264] leading-relaxed">
            Review every completed engineering release across <strong className="text-[#14171F]">samaxon.site</strong>, manage your upcoming feature backlog, or generate structured engineering specs.
          </p>
        </div>

        {/* Zero-Glitch Sub-Tab Switcher Pills */}
        <SlidingPillTrack
          items={[
            {
              id: 'changelog' as const,
              label: 'Release Log',
              icon: <History className="w-3.5 h-3.5 text-[#4F46E5]" />,
            },
            {
              id: 'backlog' as const,
              label: `Roadmap (${backlog.length})`,
              icon: <ListTodo className="w-3.5 h-3.5 text-[#4F46E5]" />,
            },
            {
              id: 'prompt-builder' as const,
              label: 'Spec Builder',
              icon: <Wand2 className="w-3.5 h-3.5 text-[#4F46E5]" />,
            },
          ]}
          activeId={activeSubTab}
          onChange={setActiveSubTab}
          ariaLabel="Updates and roadmap tabs"
          insetY={6}
          trackClassName="inline-flex w-fit max-w-full items-center gap-1.5 p-1.5 rounded-2xl bg-[#E9ECF1] shadow-[var(--shadow-recessed)] shrink-0 overflow-x-auto scrollbar-none"
          pillClassName="rounded-xl bg-white shadow-sm border border-white"
          buttonClassName="px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider gap-2"
          activeButtonClassName="text-[#14171F]"
          inactiveButtonClassName="text-[#4A5264] hover:text-[#14171F]"
        />
      </div>

      {/* SUB-TAB 1: COMPLETED RELEASES & ARCHITECTURE LOG */}
      {activeSubTab === 'changelog' && (
        <div className="space-y-6">
          {/* System Health Metrics */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="s3d-card p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#7C8598]">Active Build</span>
                <Sparkles className="w-4 h-4 text-[#4F46E5]" />
              </div>
              <div className="text-2xl font-extrabold text-[#14171F] font-display">v4.5.0</div>
              <div className="text-xs text-[#059669] font-semibold mt-1">Production Ready</div>
            </div>

            <div className="s3d-card p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#7C8598]">Free Tools Suite</span>
                <Cpu className="w-4 h-4 text-[#4F46E5]" />
              </div>
              <div className="text-2xl font-extrabold text-[#14171F] font-display">12 Flagship</div>
              <div className="text-xs text-[#4A5264] mt-1">Curated Default + Live Switchboard</div>
            </div>

            <div className="s3d-card p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#7C8598]">Design System</span>
                <Layers className="w-4 h-4 text-[#10B981]" />
              </div>
              <div className="text-2xl font-extrabold text-[#14171F] font-display">Soft-3D Light</div>
              <div className="text-xs text-[#4A5264] mt-1">#EEF0F4 Mist + Elevated Bentos</div>
            </div>

            <div className="s3d-card p-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] font-bold uppercase tracking-widest text-[#7C8598]">Cloud & Persistence</span>
                <Shield className="w-4 h-4 text-[#0EA5E9]" />
              </div>
              <div className="text-2xl font-extrabold text-[#14171F] font-display">Supabase + Local</div>
              <div className="text-xs text-[#4A5264] mt-1">Dual-Layer Resilient Sync</div>
            </div>
          </div>

          {/* Release Timeline Cards */}
          <div className="space-y-4">
            {COMPLETED_UPGRADES.map((item, idx) => (
              <div
                key={item.id}
                className="s3d-card p-6 sm:p-7 transition-all"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E2E6EE]">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <span
                      className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                        idx === 0
                          ? 's3d-pill-indigo text-white'
                          : 'bg-[#E9ECF1] text-[#14171F]'
                      }`}
                    >
                      {item.version}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#EEF2FF] text-[#4F46E5] border border-[#4F46E5]/15 text-[10px] font-bold uppercase tracking-wider">
                      {item.category}
                    </span>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs font-mono text-[#7C8598]">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{item.date}</span>
                  </div>
                </div>

                <div className="mt-4 space-y-3">
                  <h3 className="text-lg sm:text-xl font-bold text-[#14171F] font-display">
                    {item.title}
                  </h3>
                  <p className="text-sm text-[#4A5264] leading-relaxed">{item.summary}</p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 pt-2">
                    {item.highlights.map((h, i) => (
                      <div
                        key={i}
                        className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F6F7FA] border border-white"
                      >
                        <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                        <span className="text-xs text-[#14171F] leading-relaxed">{h}</span>
                      </div>
                    ))}
                  </div>

                  <div className="pt-3 flex flex-wrap items-center gap-2">
                    <span className="text-[10px] font-bold uppercase tracking-widest text-[#7C8598] mr-1">
                      Key Modules:
                    </span>
                    {item.filesTouched.map((file) => (
                      <code
                        key={file}
                        className="px-2.5 py-1 rounded-lg bg-[#E9ECF1] text-[#4A5264] text-[11px] font-mono"
                      >
                        {file}
                      </code>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SUB-TAB 2: UPCOMING ROADMAP & FEATURE BACKLOG */}
      {activeSubTab === 'backlog' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Form: Add New Roadmap Item */}
          <div className="lg:col-span-5">
            <form
              onSubmit={handleAddTask}
              className="s3d-card p-6 space-y-4 sticky top-24"
            >
              <div className="flex items-center gap-2.5 pb-3 border-b border-[#E2E6EE]">
                <div className="w-9 h-9 rounded-xl bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center">
                  <Plus className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#14171F] font-display">Add Roadmap Item</h3>
                  <p className="text-xs text-[#7C8598]">Plan your next feature or refinement</p>
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#4A5264]">
                  Upgrade / Feature Title *
                </label>
                <input
                  type="text"
                  required
                  value={newTaskTitle}
                  onChange={(e) => setNewTaskTitle(e.target.value)}
                  placeholder="e.g., Add WhatsApp webhook trigger on Audit Modal"
                  className="s3d-input w-full px-3.5 py-2.5 text-sm text-[#14171F]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-[#4A5264]">
                    Priority
                  </label>
                  <CustomSelect
                    value={newTaskPriority}
                    onChange={(val) => setNewTaskPriority(val as BacklogTask['priority'])}
                    options={[
                      { value: 'High', label: 'High Priority' },
                      { value: 'Medium', label: 'Medium Priority' },
                      { value: 'Low', label: 'Low Priority' },
                    ]}
                  />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[11px] font-bold uppercase tracking-wider text-[#4A5264]">
                    Category
                  </label>
                  <CustomSelect
                    value={newTaskCategory}
                    onChange={(val) => setNewTaskCategory(val as BacklogTask['category'])}
                    options={[
                      { value: 'Feature', label: 'Feature' },
                      { value: 'UI Polish', label: 'UI Polish' },
                      { value: 'Tool Upgrade', label: 'Tool Upgrade' },
                      { value: 'SEO / Speed', label: 'SEO / Speed' },
                      { value: 'Bug Fix', label: 'Bug Fix' },
                    ]}
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[11px] font-bold uppercase tracking-wider text-[#4A5264]">
                  Implementation Notes
                </label>
                <textarea
                  rows={3}
                  value={newTaskNotes}
                  onChange={(e) => setNewTaskNotes(e.target.value)}
                  placeholder="Specify target pages, behavior, or visual details..."
                  className="s3d-input w-full px-3.5 py-2.5 text-sm text-[#14171F] resize-none"
                />
              </div>

              <button
                type="submit"
                className="s3d-btn-primary w-full py-3 px-4 text-xs font-bold uppercase tracking-widest flex items-center justify-center gap-2"
              >
                <Plus className="w-4 h-4" />
                <span>Add to Upgrade Queue</span>
              </button>
            </form>
          </div>

          {/* Right List: Queued Items */}
          <div className="lg:col-span-7 space-y-4">
            {backlog.length === 0 ? (
              <div className="s3d-card p-12 text-center space-y-3">
                <CheckCircle2 className="w-8 h-8 text-[#10B981] mx-auto" />
                <div className="text-base font-bold text-[#14171F]">Your upgrade backlog is clear!</div>
                <p className="text-xs text-[#7C8598]">Add any upcoming ideas using the panel on the left.</p>
              </div>
            ) : (
              backlog.map((task) => (
                <div
                  key={task.id}
                  className="s3d-card p-5 flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            task.priority === 'High'
                              ? 'bg-[#FEF2F2] text-[#DC2626] border border-[#EF4444]/20'
                              : task.priority === 'Medium'
                              ? 'bg-[#FFFBEB] text-[#D97706] border border-[#F59E0B]/20'
                              : 'bg-[#E9ECF1] text-[#4A5264]'
                          }`}
                        >
                          {task.priority}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-lg bg-[#F6F7FA] text-[#4A5264] border border-white text-[10px] font-bold uppercase tracking-wider">
                          {task.category}
                        </span>
                        <CustomTooltip content="Click to cycle status">
                          <button
                            type="button"
                            onClick={() => handleStatusCycle(task.id)}
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all ${
                              task.status === 'Done'
                                ? 'bg-[#ECFDF5] text-[#059669] border border-[#10B981]/25'
                                : task.status === 'In Progress'
                                ? 'bg-[#EEF2FF] text-[#4F46E5] border border-[#4F46E5]/25'
                                : 'bg-[#E9ECF1] text-[#4A5264]'
                            }`}
                          >
                            {task.status}
                          </button>
                        </CustomTooltip>
                      </div>
                      <h4
                        className={`text-base font-bold font-display ${
                          task.status === 'Done' ? 'line-through text-[#7C8598]' : 'text-[#14171F]'
                        }`}
                      >
                        {task.title}
                      </h4>
                      {task.notes && (
                        <p className="text-xs text-[#4A5264] leading-relaxed">{task.notes}</p>
                      )}
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                      <CustomTooltip content="Convert to AI Upgrade Prompt">
                        <button
                          type="button"
                          onClick={() => handleSendBacklogToPrompt(task)}
                          className="p-2 rounded-xl bg-[#EEF2FF] hover:bg-[#E0E7FF] text-[#4F46E5] transition-colors"
                          aria-label="Convert to Spec Prompt"
                        >
                          <Wand2 className="w-4 h-4" />
                        </button>
                      </CustomTooltip>
                      <CustomTooltip content="Delete item">
                        <button
                          type="button"
                          onClick={() => handleDeleteTask(task.id)}
                          className="p-2 rounded-xl bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#DC2626] transition-colors"
                          aria-label="Delete task"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </CustomTooltip>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* SUB-TAB 3: STRUCTURED SPEC PROMPT BUILDER */}
      {activeSubTab === 'prompt-builder' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6 s3d-card p-6 space-y-4">
            <div className="flex items-center gap-2.5 pb-3 border-b border-[#E2E6EE]">
              <div className="w-9 h-9 rounded-xl bg-[#EEF2FF] text-[#4F46E5] flex items-center justify-center">
                <Wand2 className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-base font-bold text-[#14171F] font-display">
                  Engineering Spec Generator
                </h3>
                <p className="text-xs text-[#7C8598]">
                  Build a structured specification that preserves your Tactile Soft-3D design system
                </p>
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#4A5264]">
                1. Target Section / Page / Tool
              </label>
              <CustomSelect
                value={promptTargetArea}
                onChange={(val) => setPromptTargetArea(val)}
                options={[
                  { value: 'Home / Hero Section', label: 'Home / Hero Section' },
                  { value: 'Free Tools Hub (/tools)', label: 'Free Tools Hub (/tools)' },
                  { value: 'Services & Pricing Pages', label: 'Services & Pricing Pages' },
                  { value: 'Projects / Case Studies', label: 'Projects / Case Studies' },
                  { value: 'Admin Panel & CMS Controls', label: 'Admin Panel & CMS Controls' },
                  { value: 'SEO, Schema & Performance', label: 'SEO, Schema & Performance' },
                  { value: 'Global Navbar / Footer / Theme', label: 'Global Navbar / Footer / Theme' },
                ]}
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#4A5264]">
                2. Exact Feature or Change Needed
              </label>
              <textarea
                rows={4}
                value={promptGoal}
                onChange={(e) => setPromptGoal(e.target.value)}
                placeholder="Describe what you want added, changed, or fixed..."
                className="s3d-input w-full px-3.5 py-2.5 text-sm text-[#14171F] resize-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#4A5264]">
                3. Visual & Design Guardrails
              </label>
              <input
                type="text"
                value={promptVisualStyle}
                onChange={(e) => setPromptVisualStyle(e.target.value)}
                className="s3d-input w-full px-3.5 py-2.5 text-sm text-[#14171F]"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-[11px] font-bold uppercase tracking-wider text-[#4A5264]">
                4. Safety & Preservation Rules
              </label>
              <input
                type="text"
                value={promptConstraints}
                onChange={(e) => setPromptConstraints(e.target.value)}
                className="s3d-input w-full px-3.5 py-2.5 text-sm text-[#14171F]"
              />
            </div>
          </div>

          <div className="lg:col-span-6 s3d-card p-6 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-[#4F46E5]" />
                  <span className="text-xs font-bold uppercase tracking-widest text-[#4A5264]">
                    Ready-to-Paste Specification
                  </span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyPrompt}
                  className="s3d-btn-primary inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold uppercase tracking-wider"
                >
                  {copiedPrompt ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#10B981]" />
                      <span>Copied!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy Spec</span>
                    </>
                  )}
                </button>
              </div>

              <pre className="p-4 rounded-2xl bg-[#E9ECF1] shadow-[var(--shadow-recessed)] border border-white/60 text-xs font-mono text-[#14171F] whitespace-pre-wrap leading-relaxed overflow-x-auto">
                {generatedPrompt}
              </pre>
            </div>

            <div className="p-4 rounded-2xl bg-[#EEF2FF] border border-[#4F46E5]/15 text-xs text-[#4A5264] leading-relaxed">
              <strong className="text-[#14171F]">Tip:</strong> Copy this structured specification whenever you want to request a new capability while guaranteeing that existing tools, routes, and Soft-3D design tokens remain untouched.
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
