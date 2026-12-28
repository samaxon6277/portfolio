import { useState, useMemo, useEffect } from 'react';
import { motion } from 'motion/react';
import {
  Users,
  Briefcase,
  ArrowUpRight,
  Activity,
  Calendar,
  TrendingUp,
  Sparkles,
  Clock,
  Bug,
  Eye,
  BarChart3,
  PieChart as PieChartIcon,
  Radar as RadarIcon,
  IndianRupee,
  CheckCircle2,
  Layers,
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';
import { Lead, JobApplication } from '../../types';
import { getAuditHistory } from '../../utils/auditEngine/auditHistory';
import { classifyLeads } from '../../utils/leadClassification';
import RollingNumber from '../../components/ui/RollingNumber';
import { getVisibleToolsCount, fetchToolsStatusFromServer, getToolsConfig } from '../../utils/toolsConfig';

interface DashboardTabProps {
  leads: Lead[];
  careers: JobApplication[];
  botVisits: any[];
  activityLogs: any[];
  onNavigateTo: (targetTab: string) => void;
}

type TimeframeKey = '7d' | '30d' | '90d' | 'all';

function AnimatedCounter({
  value,
  prefix = '',
  suffix = '',
}: {
  value: number;
  prefix?: string;
  suffix?: string;
}) {
  return <RollingNumber value={value} prefix={prefix} suffix={suffix} />;
}

function MiniSparkline({ points, color }: { points: number[]; color: string }) {
  const max = Math.max(4, ...points);
  const min = Math.min(0, ...points);
  const w = 96;
  const h = 30;
  const path = points
    .map((v, i) => {
      const x = (i / Math.max(1, points.length - 1)) * (w - 6) + 3;
      const y = h - 4 - ((v - min) / Math.max(1, max - min)) * (h - 8);
      return `${i === 0 ? 'M' : 'L'}${x.toFixed(1)},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <svg width={w} height={h} viewBox={`0 0 ${w} ${h}`} className="overflow-visible shrink-0">
      <path
        d={path}
        fill="none"
        stroke={color}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function DashboardTab({
  leads = [],
  careers = [],
  botVisits = [],
  activityLogs = [],
  onNavigateTo,
}: DashboardTabProps) {
  const [timeframe, setTimeframe] = useState<TimeframeKey>('30d');
  const realLeads = useMemo(() => {
    const classMap = classifyLeads(leads);
    return leads.filter((l) => {
      const c = classMap.get(l.id);
      return c && !c.isAuditTicket && !c.isTest && !c.isDuplicate && !c.isHidden;
    });
  }, [leads]);

  const hiddenLeadsCount = Math.max(0, leads.length - realLeads.length);
  const [showPreviewData, setShowPreviewData] = useState<boolean>(false);
  const [liveToolsCount, setLiveToolsCount] = useState<number>(() => getVisibleToolsCount(getToolsConfig()));

  useEffect(() => {
    fetchToolsStatusFromServer().then((list) => setLiveToolsCount(getVisibleToolsCount(list)));
    const onToolsSync = () => setLiveToolsCount(getVisibleToolsCount(getToolsConfig()));
    window.addEventListener('samaxon_tools_status_updated', onToolsSync);
    return () => window.removeEventListener('samaxon_tools_status_updated', onToolsSync);
  }, []);

  const auditHistory = useMemo(() => getAuditHistory(), []);

  // Filter records by timeframe
  const cutoffMs = useMemo(() => {
    const now = Date.now();
    if (timeframe === '7d') return now - 7 * 86400 * 1000;
    if (timeframe === '30d') return now - 30 * 86400 * 1000;
    if (timeframe === '90d') return now - 90 * 86400 * 1000;
    return 0;
  }, [timeframe]);

  const filteredLeads = useMemo(() => {
    if (!cutoffMs) return realLeads;
    return realLeads.filter((l) => {
      const ts = l.createdAt ? new Date(l.createdAt).getTime() : Date.now();
      return ts >= cutoffMs;
    });
  }, [realLeads, cutoffMs]);

  const filteredCareers = useMemo(() => {
    if (!cutoffMs) return careers;
    return careers.filter((c) => {
      const ts = c.created_at ? new Date(c.created_at).getTime() : Date.now();
      return ts >= cutoffMs;
    });
  }, [careers, cutoffMs]);

  const auditFixLeadsCount = useMemo(() => {
    const classMap = classifyLeads(leads);
    return leads.filter((l) => {
      const c = classMap.get(l.id);
      if (!c || !c.isAuditTicket || c.isTest || c.isHidden) return false;
      if (!cutoffMs) return true;
      const ts = l.createdAt ? new Date(l.createdAt).getTime() : 0;
      return ts >= cutoffMs;
    }).length;
  }, [leads, cutoffMs]);

  const classifyLeadBudget = (l: Lead): { tier: 'starter' | 'growth' | 'custom'; valueInr: number } => {
    const budget = `${l.budgetRange || ''} ${l.serviceNeeded || ''}`.toLowerCase();
    const isCustom =
      budget.includes('80k') ||
      budget.includes('80,000') ||
      budget.includes('1,00,000') ||
      budget.includes('2,00,000') ||
      budget.includes('custom') ||
      budget.includes('enterprise') ||
      budget.includes('web app') ||
      budget.includes('mobile app');
    const isStarter =
      budget.includes('15k') ||
      budget.includes('15,000') ||
      budget.includes('25,000') ||
      budget.includes('30k') ||
      budget.includes('30,000') ||
      budget.includes('starter');
    const tier: 'starter' | 'growth' | 'custom' = isCustom
      ? 'custom'
      : isStarter
      ? 'starter'
      : 'growth';
    const defaultVal = tier === 'custom' ? 80000 : tier === 'starter' ? 15000 : 35000;
    const valueInr =
      l.estimated_min_price && l.estimated_min_price > 0 ? l.estimated_min_price : defaultVal;
    return { tier, valueInr };
  };

  const pipelineValuation = useMemo(() => {
    return filteredLeads.reduce((sum, l) => sum + classifyLeadBudget(l).valueInr, 0);
  }, [filteredLeads]);

  // KPI metrics (Honest Live vs Preview Mode)
  const kpiMetrics = useMemo(() => {
    if (showPreviewData && filteredLeads.length === 0) {
      const mult = timeframe === '7d' ? 1 : timeframe === '30d' ? 3 : timeframe === '90d' ? 7 : 10;
      return {
        totalLeads: 6 * mult,
        newLeads: 2 * mult,
        auditRequests: 4 * mult,
        careerApplicants: 3 * mult,
        pipelineInr: 245000 * mult,
        leadSpark: [2, 4, 3, 6, 5, 8, 9],
        auditSpark: [1, 3, 2, 5, 4, 6, 7],
        careerSpark: [1, 2, 2, 3, 4, 3, 5],
        pipelineSpark: [80, 115, 150, 185, 220, 260, 310],
      };
    }

    const newL = filteredLeads.filter(
      (l) => ((l.status as string) || 'new').toLowerCase() === 'new'
    ).length;
    const makeSpark = (count: number) =>
      count <= 0 ? [0, 0, 0, 0, 0, 0, 0] : [0, 0, 0, 0, 0, Math.max(0, count - 1), count];
    const pipelineK = Math.round(pipelineValuation / 1000);
    return {
      totalLeads: filteredLeads.length,
      newLeads: newL,
      auditRequests: auditFixLeadsCount,
      careerApplicants: filteredCareers.length,
      pipelineInr: pipelineValuation,
      leadSpark: makeSpark(filteredLeads.length),
      auditSpark: makeSpark(auditFixLeadsCount),
      careerSpark: makeSpark(filteredCareers.length),
      pipelineSpark: pipelineK <= 0 ? [0, 0, 0, 0, 0, 0, 0] : [0, 0, 0, 0, 0, Math.max(0, Math.round(pipelineK * 0.7)), pipelineK],
    };
  }, [
    showPreviewData,
    filteredLeads,
    filteredCareers.length,
    auditFixLeadsCount,
    pipelineValuation,
    timeframe,
  ]);

  // CHART 1: Growth & Lead Velocity (Multi-Series Smooth Area Chart)
  const velocitySeries = useMemo(() => {
    const labels =
      timeframe === '7d'
        ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
        : timeframe === '30d'
        ? ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4', 'Wk 5', 'Wk 6']
        : ['M1', 'M2', 'M3', 'M4', 'M5', 'M6'];

    if (showPreviewData && filteredLeads.length === 0) {
      return labels.map((label, idx) => ({
        period: label,
        inquiries: 3 + ((idx * 2) % 6) + idx,
        auditScans: 5 + ((idx * 3) % 7) + idx * 2,
        applicants: 1 + (idx % 4),
      }));
    }

    return labels.map((label, idx) => {
      const bucketLeads =
        idx === labels.length - 1 ? filteredLeads.length : Math.floor(filteredLeads.length / labels.length);
      const bucketAudits =
        idx === labels.length - 1 ? auditFixLeadsCount : Math.floor(auditFixLeadsCount / labels.length);
      const bucketCareers =
        idx === labels.length - 1 ? filteredCareers.length : Math.floor(filteredCareers.length / labels.length);
      return {
        period: label,
        inquiries: bucketLeads,
        auditScans: bucketAudits,
        applicants: bucketCareers,
      };
    });
  }, [timeframe, showPreviewData, filteredLeads.length, auditFixLeadsCount, filteredCareers.length]);

  // CHART 2: Lead Sources & Conversion Funnel (Donut + Horizontal Funnel)
  const leadSourceDistribution = useMemo(() => {
    if (showPreviewData && filteredLeads.length === 0) {
      return [
        { name: 'Direct Contact Form', value: 42, color: '#6355E8' },
        { name: 'Website Audit Fix Funnel', value: 31, color: '#0EA5E9' },
        { name: 'Pricing Calculator', value: 18, color: '#10B981' },
        { name: 'WhatsApp Direct', value: 9, color: '#F59E0B' },
      ];
    }

    let contactForm = 0;
    let auditFix = 0;
    let pricingCalc = 0;
    let whatsapp = 0;

    filteredLeads.forEach((l) => {
      const src = `${String((l as any).source || '')} ${l.serviceNeeded || ''}`.toLowerCase();
      if (src.includes('audit')) auditFix++;
      else if (src.includes('pricing') || src.includes('tier') || src.includes('starter') || src.includes('growth'))
        pricingCalc++;
      else if (src.includes('whatsapp')) whatsapp++;
      else contactForm++;
    });

    const total = contactForm + auditFix + pricingCalc + whatsapp;
    if (total === 0) {
      return [];
    }

    return [
      { name: 'Direct Contact Form', value: contactForm, color: '#6355E8' },
      { name: 'Website Audit Fix Funnel', value: auditFix, color: '#0EA5E9' },
      { name: 'Pricing Calculator', value: pricingCalc, color: '#10B981' },
      { name: 'WhatsApp Direct', value: whatsapp, color: '#F59E0B' },
    ];
  }, [showPreviewData, filteredLeads, auditHistory.length]);

  // CHART 3: Tool & Diagnostic Usage (Only real tool/audit events — never generic page views or admin saves)
  const toolEngagementData = useMemo(() => {
    if (showPreviewData && activityLogs.length === 0 && auditHistory.length === 0) {
      return [
        { tool: 'Website Analyzer & SEO Audit', runs: 34, fill: '#6355E8' },
        { tool: 'Image Compressor & WebP Studio', runs: 26, fill: '#4F46E5' },
        { tool: 'JSON Formatter & Schema Validator', runs: 21, fill: '#0EA5E9' },
        { tool: 'QR Code & Brand Badge Studio', runs: 17, fill: '#10B981' },
      ];
    }
    const counts = new Map<string, number>();
    activityLogs.forEach((log) => {
      const raw = `${log.entityType || ''} ${log.actionType || ''} ${log.description || ''}`;
      if (!/\b(tool|audit|analyz|scan|compressor|resizer|converter|invoice|qr|seo_audit|speed_check)\b/i.test(raw)) {
        return;
      }
      const label = String(log.entityType || log.actionType || 'Tool Run');
      counts.set(label, (counts.get(label) || 0) + 1);
    });
    if (auditHistory.length > 0) {
      counts.set('Website Analyzer & Audits', auditHistory.length);
    }
    const palette = ['#6355E8', '#4F46E5', '#0EA5E9', '#10B981', '#F59E0B', '#8B5CF6'];
    return Array.from(counts.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6)
      .map(([tool, runs], i) => ({ tool, runs, fill: palette[i % palette.length] }));
  }, [auditHistory.length, showPreviewData, activityLogs]);

  // CHART 4: Prospect Website Audit Intelligence (Real Audit Runs Only)
  const auditPillarRadarData = useMemo(() => {
    if (auditHistory.length > 0) {
      const count = auditHistory.length;
      const sum = auditHistory.reduce(
        (acc, item) => ({
          seo: acc.seo + (item.scores?.seo || 0),
          speed: acc.speed + (item.scores?.performance || 0),
          aeo: acc.aeo + (item.scores?.code || 0),
          geo: acc.geo + (item.scores?.accessibility || 0),
          security: acc.security + (item.scores?.security || 0),
          ux: acc.ux + (item.overallScore || 0),
        }),
        { seo: 0, speed: 0, aeo: 0, geo: 0, security: 0, ux: 0 }
      );
      return [
        { pillar: 'Technical SEO', prospectAvg: Math.round(sum.seo / count), studioTarget: 96 },
        { pillar: 'Core Speed', prospectAvg: Math.round(sum.speed / count), studioTarget: 95 },
        { pillar: 'AEO Readiness', prospectAvg: Math.round(sum.aeo / count), studioTarget: 94 },
        { pillar: 'GEO Signals', prospectAvg: Math.round(sum.geo / count), studioTarget: 92 },
        { pillar: 'Security Headers', prospectAvg: Math.round(sum.security / count), studioTarget: 98 },
        { pillar: 'Mobile UX', prospectAvg: Math.round(sum.ux / count), studioTarget: 96 },
      ];
    }

    return [
      { pillar: 'Technical SEO', prospectAvg: 0, studioTarget: 96 },
      { pillar: 'Core Speed', prospectAvg: 0, studioTarget: 95 },
      { pillar: 'AEO Readiness', prospectAvg: 0, studioTarget: 94 },
      { pillar: 'GEO Signals', prospectAvg: 0, studioTarget: 92 },
      { pillar: 'Security Headers', prospectAvg: 0, studioTarget: 98 },
      { pillar: 'Mobile UX', prospectAvg: 0, studioTarget: 96 },
    ];
  }, [auditHistory]);

  // CHART 5: Budget Tier & Pipeline Revenue Distribution (Synced 1:1 with KPI Card 4)
  const budgetTierData = useMemo(() => {
    if (showPreviewData && filteredLeads.length === 0) {
      return [
        { tier: 'Starter (₹15k)', leads: 5, valueInThousands: 75, color: '#0EA5E9' },
        { tier: 'Growth (₹35k)', leads: 8, valueInThousands: 280, color: '#6355E8' },
        { tier: 'Custom (₹80k+)', leads: 4, valueInThousands: 380, color: '#10B981' },
      ];
    }

    let starterCount = 0;
    let starterTotal = 0;
    let growthCount = 0;
    let growthTotal = 0;
    let customCount = 0;
    let customTotal = 0;

    filteredLeads.forEach((l) => {
      const { tier, valueInr } = classifyLeadBudget(l);
      if (tier === 'custom') {
        customCount++;
        customTotal += valueInr;
      } else if (tier === 'starter') {
        starterCount++;
        starterTotal += valueInr;
      } else {
        growthCount++;
        growthTotal += valueInr;
      }
    });

    return [
      {
        tier: 'Starter (₹15k)',
        leads: starterCount,
        valueInThousands: Math.round(starterTotal / 1000),
        color: '#0EA5E9',
      },
      {
        tier: 'Growth (₹35k)',
        leads: growthCount,
        valueInThousands: Math.round(growthTotal / 1000),
        color: '#6355E8',
      },
      {
        tier: 'Custom (₹80k+)',
        leads: customCount,
        valueInThousands: Math.round(customTotal / 1000),
        color: '#10B981',
      },
    ];
  }, [showPreviewData, filteredLeads]);

  const getStatusBadgeStyle = (status: string) => {
    const s = (status || 'new').toLowerCase();
    if (s === 'won' || s === 'qualified') {
      return 'bg-[linear-gradient(135deg,#34D399_0%,#10B981_100%)] text-white shadow-[0_4px_10px_-2px_rgba(16,185,129,0.3)]';
    }
    if (s === 'contacted' || s === 'demo sent') {
      return 'bg-[linear-gradient(135deg,#7C6FF6_0%,#5B4CE4_100%)] text-white shadow-[0_4px_10px_-2px_rgba(99,85,232,0.3)]';
    }
    if (s === 'negotiating' || s === 'follow-up') {
      return 'bg-[linear-gradient(135deg,#FBBF24_0%,#F59E0B_100%)] text-amber-950 shadow-[0_4px_10px_-2px_rgba(245,158,11,0.3)]';
    }
    return 'bg-[linear-gradient(135deg,#7CC4FA_0%,#38BDF8_100%)] text-sky-950 shadow-[0_4px_10px_-2px_rgba(56,189,248,0.28)]';
  };

  return (
    <div className="space-y-6 text-left" id="dashboard-tab-panel">
      {/* Top Executive Control Bar with Global Timeframe Filter Pill & Preview Toggle */}
      <div className="bg-[#F6F7FA] border border-white/95 rounded-[28px] p-5 sm:p-6 shadow-[0_18px_38px_-10px_rgba(23,26,36,0.06),inset_0_1px_0_0_rgba(255,255,255,0.95)] flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#E9ECF1] text-[#6355E8] text-xs font-semibold shadow-[inset_0_1px_2px_rgba(15,23,42,0.08)]">
            <Sparkles className="w-3.5 h-3.5" />
            <span>SamaXon Executive Analytics Suite</span>
            {showPreviewData && (
              <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                Preview Telemetry Active
              </span>
            )}
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#171A24] tracking-tight mt-1.5">
            Pipeline Velocity, Funnel &amp; Diagnostic Intelligence
          </h2>
          <p className="text-xs text-[#5B6475] mt-1 font-medium">
            Summary ({timeframe === 'all' ? 'All Time' : `Last ${timeframe}`}): <strong className="text-[#171A24]">{filteredLeads.length} real inquiries</strong> · <strong className="text-[#171A24]">{auditFixLeadsCount} audit scans</strong> · <strong className="text-[#171A24]">{filteredCareers.length} applicants</strong> · <strong className="text-[#171A24]">{botVisits.length} logged crawler visits</strong>{hiddenLeadsCount > 0 ? ` (${hiddenLeadsCount} test/duplicate segregated)` : ''}.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Global Timeframe Filter Pill Track */}
          <div className="inline-flex items-center p-1 rounded-2xl bg-[#E9ECF1] shadow-[inset_0_2px_4px_rgba(15,23,42,0.08)]">
            {(
              [
                { id: '7d', label: '7 Days' },
                { id: '30d', label: '30 Days' },
                { id: '90d', label: '90 Days' },
                { id: 'all', label: 'All Time' },
              ] as const
            ).map((tf) => (
              <button
                key={tf.id}
                type="button"
                onClick={() => setTimeframe(tf.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  timeframe === tf.id
                    ? 'bg-white text-[#171A24] shadow-[0_4px_10px_rgba(15,23,42,0.08),inset_0_1px_0_#FFFFFF]'
                    : 'text-[#5B6475] hover:text-[#171A24]'
                }`}
              >
                {tf.label}
              </button>
            ))}
          </div>

          {/* Honest Preview Data Toggle when database has 0 records */}
          <button
            type="button"
            onClick={() => setShowPreviewData((prev) => !prev)}
            className={`px-3.5 py-2 rounded-2xl text-xs font-semibold border transition-all flex items-center gap-1.5 cursor-pointer ${
              showPreviewData
                ? 'bg-indigo-50 text-indigo-700 border-indigo-200 shadow-sm'
                : 'bg-white text-slate-700 border-slate-200/80 hover:bg-slate-50'
            }`}
            title="Toggle sample telemetry visualization when live Supabase tables are empty"
          >
            <Eye className="w-3.5 h-3.5 text-[#6355E8]" />
            <span>{showPreviewData ? 'Showing Preview Data' : 'Show Preview Data'}</span>
          </button>

          <button
            type="button"
            onClick={() => onNavigateTo('leads')}
            className="px-4 py-2 rounded-2xl bg-[linear-gradient(135deg,#7C6FF6_0%,#5B4CE4_100%)] text-white text-xs font-semibold shadow-[0_10px_22px_-6px_rgba(99,85,232,0.4),inset_0_1px_0_rgba(255,255,255,0.3)] hover:brightness-105 active:scale-[0.98] transition-all cursor-pointer flex items-center gap-1.5"
          >
            <span>Open CRM Pipeline</span>
            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* TOP KPI BENTO ROW (4 Animated Cards with Sparklines) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 sm:gap-5">
        {/* Card 1: Total Leads & Inquiries */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.22 }}
          onClick={() => onNavigateTo('leads')}
          className="bg-white border border-white rounded-[24px] p-5 shadow-[0_12px_28px_-8px_rgba(23,26,36,0.06),inset_0_1px_0_#FFFFFF] hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5B6475]">Total Leads &amp; Inquiries</span>
            <div className="w-9 h-9 rounded-xl bg-[#6355E8]/10 text-[#6355E8] flex items-center justify-center">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-end justify-between gap-2 pt-1">
            <div className="min-w-0">
              <div className="text-3xl font-display font-bold text-[#171A24] tracking-tight tabular-nums">
                <AnimatedCounter value={kpiMetrics.totalLeads} />
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#5146D6] mt-1">
                {kpiMetrics.newLeads > 0
                  ? `${kpiMetrics.newLeads} new awaiting triage`
                  : hiddenLeadsCount > 0 && !showPreviewData
                  ? `${leads.length} stored (${hiddenLeadsCount} test/dup hidden)`
                  : 'No active inquiries in range'}
              </span>
            </div>
            {kpiMetrics.totalLeads > 0 && (
              <MiniSparkline points={kpiMetrics.leadSpark} color="#6355E8" />
            )}
          </div>
        </motion.div>

        {/* Card 2: Audit Fix Requests */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.04, duration: 0.22 }}
          onClick={() => onNavigateTo('audit-leads')}
          className="bg-white border border-white rounded-[24px] p-5 shadow-[0_12px_28px_-8px_rgba(23,26,36,0.06),inset_0_1px_0_#FFFFFF] hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5B6475]">Audit Fix Requests</span>
            <div className="w-9 h-9 rounded-xl bg-sky-500/10 text-sky-600 flex items-center justify-center">
              <Bug className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-end justify-between gap-2 pt-1">
            <div className="min-w-0">
              <div className="text-3xl font-display font-bold text-[#171A24] tracking-tight tabular-nums">
                <AnimatedCounter value={kpiMetrics.auditRequests} />
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sky-600 mt-1">
                {auditHistory.length > 0
                  ? `${auditHistory.length} local diagnostic scans`
                  : 'No audit requests yet'}
              </span>
            </div>
            {kpiMetrics.auditRequests > 0 && (
              <MiniSparkline points={kpiMetrics.auditSpark} color="#0EA5E9" />
            )}
          </div>
        </motion.div>

        {/* Card 3: Active Career Applicants */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.08, duration: 0.22 }}
          onClick={() => onNavigateTo('careers')}
          className="bg-white border border-white rounded-[24px] p-5 shadow-[0_12px_28px_-8px_rgba(23,26,36,0.06),inset_0_1px_0_#FFFFFF] hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5B6475]">Active Career Applicants</span>
            <div className="w-9 h-9 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
              <Briefcase className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-end justify-between gap-2 pt-1">
            <div className="min-w-0">
              <div className="text-3xl font-display font-bold text-[#171A24] tracking-tight tabular-nums">
                <AnimatedCounter value={kpiMetrics.careerApplicants} />
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-amber-600 mt-1">
                {kpiMetrics.careerApplicants > 0
                  ? 'Engineering & UI talent pool'
                  : 'No applications yet'}
              </span>
            </div>
            {kpiMetrics.careerApplicants > 0 && (
              <MiniSparkline points={kpiMetrics.careerSpark} color="#F59E0B" />
            )}
          </div>
        </motion.div>

        {/* Card 4: Estimated Pipeline Value (INR ₹) */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.22 }}
          onClick={() => onNavigateTo('leads')}
          className="bg-white border border-white rounded-[24px] p-5 shadow-[0_12px_28px_-8px_rgba(23,26,36,0.06),inset_0_1px_0_#FFFFFF] hover:-translate-y-0.5 transition-all cursor-pointer flex flex-col justify-between gap-4"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#5B6475]">
              Estimated Pipeline Value (INR ₹)
            </span>
            <div className="w-9 h-9 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-end justify-between gap-2 pt-1">
            <div className="min-w-0">
              <div className="text-3xl font-display font-bold text-[#171A24] tracking-tight tabular-nums">
                <AnimatedCounter value={kpiMetrics.pipelineInr} prefix="₹" />
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 mt-1">
                {kpiMetrics.pipelineInr > 0
                  ? 'Synced to ₹15k / ₹35k / ₹80k+ tiers'
                  : 'Populates from active lead budgets'}
              </span>
            </div>
            {kpiMetrics.pipelineInr > 0 && (
              <MiniSparkline points={kpiMetrics.pipelineSpark} color="#10B981" />
            )}
          </div>
        </motion.div>
      </div>

      {/* ROW 1 OF CHARTS: CHART 1 (Growth & Lead Velocity Multi-Series Area) + CHART 2 (Lead Sources & Funnel Donut) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* CHART 1: Growth & Lead Velocity (Multi-Series Smooth Area Chart) */}
        <div className="lg:col-span-7 bg-white border border-white rounded-[26px] p-5 sm:p-6 shadow-[0_14px_32px_-10px_rgba(23,26,36,0.06),inset_0_1px_0_#FFFFFF] flex flex-col justify-between">
          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 mb-4 border-b border-slate-100">
            <div>
              <h3 className="font-display text-base font-bold text-[#171A24] flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#6355E8]" />
                Growth &amp; Lead Velocity
              </h3>
              <p className="text-xs text-[#5B6475]">
                Multi-series comparison of Direct Inquiries, Audit Scans &amp; Career Applicants
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-3 text-xs font-semibold">
              <span className="inline-flex items-center gap-1.5 text-[#6355E8]">
                <span className="w-2.5 h-2.5 rounded-full bg-[#6355E8]" />
                Inquiries
              </span>
              <span className="inline-flex items-center gap-1.5 text-sky-600">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-500" />
                Audit Scans
              </span>
              <span className="inline-flex items-center gap-1.5 text-emerald-600">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
                Applicants
              </span>
            </div>
          </div>

          <div className="w-full h-64">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={velocitySeries} margin={{ top: 10, right: 12, left: -18, bottom: 0 }}>
                <defs>
                  <linearGradient id="gradInquiries" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6355E8" stopOpacity={0.32} />
                    <stop offset="95%" stopColor="#6355E8" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="gradAudits" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0EA5E9" stopOpacity={0.28} />
                    <stop offset="95%" stopColor="#0EA5E9" stopOpacity={0.0} />
                  </linearGradient>
                  <linearGradient id="gradApplicants" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.25} />
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0.0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="period"
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 11, fill: '#64748B' }}
                  axisLine={false}
                  tickLine={false}
                  allowDecimals={false}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '16px',
                    border: '1px solid rgba(15,23,42,0.08)',
                    boxShadow: '0 14px 28px -8px rgba(15,23,42,0.12)',
                    fontSize: '12px',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="auditScans"
                  name="Audit Scans"
                  stroke="#0EA5E9"
                  strokeWidth={2.4}
                  fillOpacity={1}
                  fill="url(#gradAudits)"
                />
                <Area
                  type="monotone"
                  dataKey="inquiries"
                  name="Direct Inquiries"
                  stroke="#6355E8"
                  strokeWidth={2.6}
                  fillOpacity={1}
                  fill="url(#gradInquiries)"
                />
                <Area
                  type="monotone"
                  dataKey="applicants"
                  name="Career Applicants"
                  stroke="#10B981"
                  strokeWidth={2.2}
                  fillOpacity={1}
                  fill="url(#gradApplicants)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* CHART 2: Lead Sources & Conversion Funnel (Donut + Horizontal Funnel Progress) */}
        <div className="lg:col-span-5 bg-white border border-white rounded-[26px] p-5 sm:p-6 shadow-[0_14px_32px_-10px_rgba(23,26,36,0.06),inset_0_1px_0_#FFFFFF] flex flex-col justify-between">
          <div className="pb-3 mb-3 border-b border-slate-100">
            <h3 className="font-display text-base font-bold text-[#171A24] flex items-center gap-2">
              <PieChartIcon className="w-4 h-4 text-[#6355E8]" />
              Lead Sources &amp; Conversion Mix
            </h3>
            <p className="text-xs text-[#5B6475]">
              Inbound attribution across Contact, Audit Fix Funnel &amp; Pricing
            </p>
          </div>

          {leadSourceDistribution.length === 0 ? (
            <div className="flex flex-col items-center justify-center text-center py-10 px-4 my-auto rounded-2xl bg-[#F6F7FA] border border-slate-900/[0.05]">
              <PieChartIcon className="w-7 h-7 text-[#8C96A8] mb-2" />
              <p className="text-xs font-semibold text-[#171A24]">No lead source data yet</p>
              <p className="text-[11.5px] text-[#5B6475] mt-1 max-w-xs">
                {hiddenLeadsCount > 0
                  ? `${leads.length} stored inquiries are currently filtered as test or duplicate. Toggle Show Preview Data or inspect all in Inquiries.`
                  : 'Real source attribution will appear here as soon as inbound leads arrive.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 items-center gap-4 my-auto">
              <div className="h-44 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={leadSourceDistribution}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="50%"
                      innerRadius={44}
                      outerRadius={68}
                      paddingAngle={4}
                    >
                      {leadSourceDistribution.map((entry) => (
                        <Cell key={entry.name} fill={entry.color} stroke="#FFFFFF" strokeWidth={2} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: '#FFFFFF',
                        borderRadius: '14px',
                        border: '1px solid rgba(15,23,42,0.08)',
                        fontSize: '12px',
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>

              <div className="space-y-2.5">
                {leadSourceDistribution.map((src) => {
                  const total = leadSourceDistribution.reduce((a, b) => a + b.value, 0) || 1;
                  const pct = Math.round((src.value / total) * 100);
                  return (
                    <div key={src.name} className="space-y-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-slate-700 truncate pr-2">{src.name}</span>
                        <span className="font-mono font-bold text-slate-900 tabular-nums">{pct}%</span>
                      </div>
                      <div className="h-2 rounded-full bg-[#E9ECF1] overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all duration-300"
                          style={{ width: `${pct}%`, backgroundColor: src.color }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          <div className="pt-3 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>48h Demo Prototype SLA</span>
            <span className="font-semibold text-[#6355E8]">Funnel Attribution Active</span>
          </div>
        </div>
      </div>

      {/* ROW 2 OF CHARTS: CHART 3 (Tool Engagement Ranking) + CHART 4 (Prospect Audit Intelligence Radar) + CHART 5 (Budget Tier Distribution) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* CHART 3: Tool & Page Engagement Ranking (Interactive Horizontal Pill Bar Chart) */}
        <div className="lg:col-span-4 bg-white border border-white rounded-[26px] p-5 sm:p-6 shadow-[0_14px_32px_-10px_rgba(23,26,36,0.06),inset_0_1px_0_#FFFFFF] flex flex-col justify-between">
          <div className="pb-3 mb-3 border-b border-slate-100">
            <h3 className="font-display text-base font-bold text-[#171A24] flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-[#6355E8]" />
              Tool &amp; Diagnostic Engagement
            </h3>
            <p className="text-xs text-[#5B6475]">
              Most-used curated engineering tools on samaxon.site
            </p>
          </div>

          <div className="space-y-3 my-auto">
            {toolEngagementData.length === 0 ? (
              <div className="py-8 px-4 text-center text-xs text-[#5B6475] bg-[#F6F7FA] rounded-[18px] border border-slate-200/60">
                <p className="font-semibold text-slate-800">No tool runs recorded yet</p>
                <p className="mt-1 text-slate-500">
                  Real audit scans and tool usage events appear here automatically (generic admin logs are excluded).
                </p>
              </div>
            ) : (
              toolEngagementData.map((item) => {
                const maxRuns = Math.max(1, ...toolEngagementData.map((t) => t.runs));
                const pct = Math.max(14, Math.round((item.runs / maxRuns) * 100));
                return (
                  <div key={item.tool} className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-slate-800 truncate pr-2">{item.tool}</span>
                      <span className="font-mono font-bold text-indigo-600 shrink-0">
                        {item.runs} runs
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-[#E9ECF1] p-0.5 shadow-[inset_0_1px_2px_rgba(15,23,42,0.08)]">
                      <div
                        className="h-full rounded-full transition-all duration-300"
                        style={{ width: `${pct}%`, backgroundColor: item.fill }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>

          <div className="pt-3 mt-4 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">{liveToolsCount} Live Free Tools</span>
            <button
              type="button"
              onClick={() => onNavigateTo('tools-updates')}
              className="font-semibold text-[#6355E8] hover:underline cursor-pointer"
            >
              Manage Tools →
            </button>
          </div>
        </div>

        {/* CHART 4: Prospect Website Audit Intelligence (Radar Chart across 6 Pillars) */}
        <div className="lg:col-span-4 bg-white border border-white rounded-[26px] p-5 sm:p-6 shadow-[0_14px_32px_-10px_rgba(23,26,36,0.06),inset_0_1px_0_#FFFFFF] flex flex-col justify-between">
          <div className="pb-3 mb-2 border-b border-slate-100">
            <h3 className="font-display text-base font-bold text-[#171A24] flex items-center gap-2">
              <RadarIcon className="w-4 h-4 text-[#6355E8]" />
              Prospect Audit Intelligence
            </h3>
            <p className="text-xs text-[#5B6475]">
              Scanned prospect average vs. SamaXon production benchmark
            </p>
          </div>

          <div className="w-full h-56 my-auto">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart cx="50%" cy="50%" outerRadius="70%" data={auditPillarRadarData}>
                <PolarGrid stroke="#CBD5E1" />
                <PolarAngleAxis dataKey="pillar" tick={{ fontSize: 10, fill: '#475569' }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar
                  name="SamaXon Benchmark"
                  dataKey="studioTarget"
                  stroke="#10B981"
                  fill="#10B981"
                  fillOpacity={0.15}
                  strokeWidth={2}
                />
                <Radar
                  name="Prospect Average"
                  dataKey="prospectAvg"
                  stroke="#6355E8"
                  fill="#6355E8"
                  fillOpacity={0.32}
                  strokeWidth={2.2}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '14px',
                    border: '1px solid rgba(15,23,42,0.08)',
                    fontSize: '12px',
                  }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>

          <div className="pt-3 mt-2 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#6355E8]">
              <span className="w-2.5 h-2.5 rounded-full bg-[#6355E8]" />
              Prospect Avg
            </span>
            <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-600">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
              SamaXon 95+ Target
            </span>
          </div>
        </div>

        {/* CHART 5: Budget Tier & Pipeline Revenue Distribution (Bar Chart) */}
        <div className="lg:col-span-4 bg-white border border-white rounded-[26px] p-5 sm:p-6 shadow-[0_14px_32px_-10px_rgba(23,26,36,0.06),inset_0_1px_0_#FFFFFF] flex flex-col justify-between">
          <div className="pb-3 mb-2 border-b border-slate-100">
            <h3 className="font-display text-base font-bold text-[#171A24] flex items-center gap-2">
              <Layers className="w-4 h-4 text-[#6355E8]" />
              Budget Tier &amp; Revenue Mix
            </h3>
            <p className="text-xs text-[#5B6475]">
              Pipeline value by tier (₹15k Starter · ₹35k Growth · ₹80k+ Custom)
            </p>
          </div>

          <div className="w-full h-52 my-auto">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={budgetTierData} margin={{ top: 10, right: 24, left: -12, bottom: 4 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                <XAxis
                  dataKey="tier"
                  interval={0}
                  padding={{ left: 14, right: 14 }}
                  tick={{ fontSize: 10, fill: '#475569' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  tick={{ fontSize: 10, fill: '#475569' }}
                  axisLine={false}
                  tickLine={false}
                  unit="k"
                />
                <Tooltip
                  formatter={(value: any) => [`₹${value}k`, 'Pipeline Value']}
                  contentStyle={{
                    backgroundColor: '#FFFFFF',
                    borderRadius: '14px',
                    border: '1px solid rgba(15,23,42,0.08)',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="valueInThousands" radius={[10, 10, 6, 6]}>
                  {budgetTierData.map((entry) => (
                    <Cell key={entry.tier} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>

          <div className="pt-3 mt-2 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
            <span>Synced with Public Pricing Page</span>
            <span className="font-mono font-bold text-emerald-600">
              ₹{budgetTierData.reduce((a, b) => a + b.valueInThousands, 0)}k est.
            </span>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Client Inquiries & Live Workspace Audit Trail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Recent Client Inquiries CRM Preview */}
        <div className="lg:col-span-7 bg-white border border-white rounded-[26px] p-5 sm:p-6 shadow-[0_12px_28px_-8px_rgba(23,26,36,0.05),inset_0_1px_0_#FFFFFF]">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
            <div>
              <h3 className="font-display text-base font-bold text-[#171A24]">
                Recent Inbound Inquiries
              </h3>
              <p className="text-xs text-[#5B6475]">
                Latest client briefs awaiting triage or 48h live prototype response
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTo('leads')}
              className="px-3.5 py-1.5 rounded-full bg-[#F6F7FA] hover:bg-[#E9ECF1] text-xs font-semibold text-[#171A24] transition-colors flex items-center gap-1 cursor-pointer"
            >
              <span>
                View all ({filteredLeads.length}
                {realLeads.length !== filteredLeads.length ? ` of ${realLeads.length}` : ''})
              </span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {realLeads.length === 0 ? (
            <div className="py-10 px-4 text-center text-xs text-[#5B6475] bg-[#F6F7FA] rounded-[20px] border border-slate-200/60">
              <CheckCircle2 className="w-6 h-6 text-[#6355E8] mx-auto mb-2" />
              <p className="font-semibold text-slate-800">No live client inquiries recorded yet</p>
              <p className="mt-1 text-slate-500">
                Submissions from the Contact form and Pricing tiers sync here automatically via Supabase.
                {hiddenLeadsCount > 0 ? ` (${hiddenLeadsCount} test/duplicate or audit record${hiddenLeadsCount === 1 ? '' : 's'} segregated.)` : ''}
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {realLeads.slice(0, 4).map((lead) => (
                <div
                  key={lead.id}
                  onClick={() => onNavigateTo('leads')}
                  className="p-3.5 rounded-[18px] border border-slate-900/[0.06] hover:border-[#6355E8]/30 bg-[#F6F7FA]/60 hover:bg-white transition-all cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-[#171A24]">
                        {lead.name || 'Prospect'}
                      </span>
                      {lead.businessName && (
                        <span className="text-xs text-[#5B6475]">· {lead.businessName}</span>
                      )}
                      <span
                        className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full ${getStatusBadgeStyle(
                          lead.status || 'New'
                        )}`}
                      >
                        {lead.status || 'New'}
                      </span>
                    </div>
                    <div className="text-[11px] text-[#5B6475] mt-1 flex flex-wrap items-center gap-1.5">
                      <span>{lead.serviceNeeded || 'Custom Build'}</span>
                      <span>·</span>
                      <span>{lead.city || 'India'}</span>
                      <span>·</span>
                      <span className="font-mono">{lead.desiredTimeline || '48h Demo'}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-xs font-bold font-mono text-[#171A24] bg-white px-3 py-1 rounded-full border border-slate-900/[0.06] tabular-nums">
                      {lead.budgetRange ? lead.budgetRange.split('(')[0] : 'Custom Scope'}
                    </span>
                  </div>
                </div>
              ))}
              {hiddenLeadsCount > 0 && (
                <p className="text-[11px] text-[#5B6475] pt-1">
                  {hiddenLeadsCount} test, duplicate, or audit record{hiddenLeadsCount === 1 ? '' : 's'} segregated from Recent Inquiries.
                </p>
              )}
            </div>
          )}
        </div>

        {/* Recent Activity Audit Table */}
        <div className="lg:col-span-5 bg-white border border-white rounded-[26px] p-5 sm:p-6 shadow-[0_12px_28px_-8px_rgba(23,26,36,0.05),inset_0_1px_0_#FFFFFF] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-100">
              <div>
                <h3 className="font-display text-base font-bold text-[#171A24]">
                  Workspace Audit Trail
                </h3>
                <p className="text-xs text-[#5B6475]">
                  Chronological administrative &amp; diagnostic events
                </p>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTo('activity-logs')}
                className="px-3.5 py-1.5 rounded-full bg-[#F6F7FA] hover:bg-[#E9ECF1] text-xs font-semibold text-[#171A24] transition-colors flex items-center gap-1 cursor-pointer"
              >
                <span>Full Log</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>

            {activityLogs.length === 0 ? (
              <div className="py-10 px-4 text-center text-xs text-[#5B6475] bg-[#F6F7FA] rounded-[20px] border border-slate-200/60">
                <Activity className="w-6 h-6 text-[#6355E8] mx-auto mb-2" />
                <p className="font-semibold text-slate-800">Workspace Event Log Clean</p>
                <p className="mt-1 text-slate-500">
                  Admin configuration saves, lead status updates, and security events appear here in real time.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {activityLogs.slice(0, 4).map((log) => (
                  <div
                    key={log.id}
                    className="p-3 rounded-[16px] bg-[#F6F7FA] border border-slate-900/[0.04] text-xs"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#171A24] truncate">
                        {log.adminUserName || 'Studio Operator'}
                      </span>
                      <span className="text-[10px] font-mono text-[#8C96A8] shrink-0 flex items-center gap-1 tabular-nums">
                        <Clock className="w-3 h-3" />
                        {new Date(log.createdAt || log.timestamp).toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#5B6475] line-clamp-1 mt-1">
                      {log.description}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="pt-3 border-t border-slate-100 mt-4 flex items-center justify-between text-[11px] font-mono text-[#5B6475]">
            <span>Supabase Telemetry</span>
            <span className="text-[#6355E8] font-semibold">Live Sync Active</span>
          </div>
        </div>
      </div>
    </div>
  );
}
