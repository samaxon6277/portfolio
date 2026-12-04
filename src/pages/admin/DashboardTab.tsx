import { useState, useMemo, useEffect } from 'react';
import { motion } from 'motion/react';
import { 
  Users, Bot, Briefcase, ArrowUpRight, Activity, Calendar, 
  Smartphone, Globe, Monitor, TrendingUp, Layers, Sparkles, Clock
} from 'lucide-react';
import { Lead, JobApplication } from '../../types';
import { analytics } from '../../utils/analytics';

interface DashboardTabProps {
  leads: Lead[];
  careers: JobApplication[];
  botVisits: any[];
  activityLogs: any[];
  onNavigateTo: (targetTab: string) => void;
}

function AnimatedCounter({ value, prefix = '', suffix = '' }: { value: number; prefix?: string; suffix?: string }) {
  const [display, setDisplay] = useState(0);
  useEffect(() => {
    let frame: number;
    const duration = 550;
    const start = performance.now();
    const step = (now: number) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(Math.round(value * eased));
      if (progress < 1) frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value]);

  return (
    <span className="tabular-nums">
      {prefix}
      {display.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}

export default function DashboardTab({ 
  leads = [], 
  careers = [], 
  botVisits = [], 
  activityLogs = [], 
  onNavigateTo 
}: DashboardTabProps) {
  const [timelineView, setTimelineView] = useState<'all' | 'human' | 'bot'>('all');

  const analyticsData = useMemo(() => {
    const rawEvents = (activityLogs || []).map(l => ({
      ...l,
      event_type: (l.actionType || '').toLowerCase(),
      created_at: l.createdAt || l.timestamp
    }));
    const rawBots = (botVisits || []).map(b => ({
      ...b,
      created_at: b.lastSeenAt || b.createdAt
    }));
    return analytics.computeStatsFromDatabase(rawEvents, rawBots, leads.length, careers.length);
  }, [leads.length, careers.length, botVisits, activityLogs]);

  const totalLeads = leads.length;
  const newLeads = leads.filter(l => ((l.status as string) || '').toLowerCase() === 'new').length;
  const contactedLeads = leads.filter(l => ((l.status as string) || '').toLowerCase() === 'contacted').length;
  const qualifiedLeads = leads.filter(l => {
    const s = ((l.status as string) || '').toLowerCase();
    return s === 'negotiating' || s === 'won' || s === 'qualified' || s === 'demo sent';
  }).length;
  const wonLeads = leads.filter(l => ((l.status as string) || '').toLowerCase() === 'won').length;

  const pipelineValuation = useMemo(() => {
    let totalEst = 0;
    leads.forEach(l => {
      if (l.estimated_min_price && l.estimated_min_price > 0) {
        totalEst += l.estimated_min_price;
        return;
      }
      const budget = (l.budgetRange || '').toLowerCase();
      if (budget.includes('2,50,000') || budget.includes('3,00,000') || budget.includes('enterprise')) {
        totalEst += 250000;
      } else if (budget.includes('1,00,000') || budget.includes('1,50,000') || budget.includes('premium')) {
        totalEst += 100000;
      } else if (budget.includes('50,000') || budget.includes('70,000')) {
        totalEst += 50000;
      } else if (budget.includes('25,000')) {
        totalEst += 25000;
      }
    });
    return totalEst;
  }, [leads]);

  const totalApplicants = careers.length;
  const pendingCareers = careers.filter(c => {
    const s = ((c.status as string) || '').toLowerCase();
    return s === 'new' || s === 'submitted' || s === 'reviewing' || s === 'shortlisted';
  }).length;

  const deviceStats = useMemo(() => {
    let mobile = 0;
    let desktop = 0;
    let tablet = 0;
    let other = 0;

    activityLogs.forEach(log => {
      const desc = (log.description || '').toLowerCase();
      if (desc.includes('mobile')) mobile++;
      else if (desc.includes('tablet') || desc.includes('ipad')) tablet++;
      else if (desc.includes('desktop')) desktop++;
      else other++;
    });

    const total = mobile + desktop + tablet + other;
    if (total === 0) {
      return { mobile: 0, desktop: 0, tablet: 0, total: 0, mobilePct: 0, desktopPct: 0, tabletPct: 0 };
    }
    return {
      mobile,
      desktop,
      tablet,
      total,
      mobilePct: Math.round((mobile / total) * 100),
      desktopPct: Math.round((desktop / total) * 100),
      tabletPct: Math.round((tablet / total) * 100),
    };
  }, [activityLogs]);

  const browserStats = useMemo(() => {
    let chrome = 0;
    let safari = 0;
    let firefox = 0;
    let edge = 0;
    let other = 0;

    activityLogs.forEach(log => {
      const desc = (log.description || '').toLowerCase();
      if (desc.includes('chrome')) chrome++;
      else if (desc.includes('safari')) safari++;
      else if (desc.includes('firefox')) firefox++;
      else if (desc.includes('edge')) edge++;
      else other++;
    });

    const total = chrome + safari + firefox + edge + other;
    return { chrome, safari, firefox, edge, other, total };
  }, [activityLogs]);

  const totalHumanImpressions = analyticsData.pageViews || activityLogs.length;
  const totalSubmissions = totalLeads + totalApplicants;
  const conversionRate = totalHumanImpressions > 0 
    ? Number(((totalSubmissions / totalHumanImpressions) * 100).toFixed(1))
    : 0;

  const botBreakdown = useMemo(() => {
    let aiBotsCount = 0;
    let searchBotsCount = 0;
    let socialBotsCount = 0;
    let otherBotsCount = 0;

    botVisits.forEach(b => {
      const cat = (b.category || '').toLowerCase();
      const name = (b.botName || '').toLowerCase();
      if (cat.includes('ai') || name.includes('gpt') || name.includes('claude') || name.includes('perplexity')) {
        aiBotsCount++;
      } else if (cat.includes('google') || cat.includes('bing') || name.includes('spider')) {
        searchBotsCount++;
      } else if (cat.includes('social') || name.includes('whatsapp') || name.includes('telegram') || name.includes('twitter')) {
        socialBotsCount++;
      } else {
        otherBotsCount++;
      }
    });

    return {
      ai: aiBotsCount,
      search: searchBotsCount,
      social: socialBotsCount,
      other: otherBotsCount,
      total: botVisits.length
    };
  }, [botVisits]);

  const chartData = analyticsData.chartData;
  const chartBots = analyticsData.chartBots;
  const days = ['6d ago', '5d ago', '4d ago', '3d ago', '2d ago', 'Yesterday', 'Today'];
  const isChartEmpty = chartData.reduce((a, b) => a + b, 0) === 0 && chartBots.reduce((a, b) => a + b, 0) === 0;

  const maxVal = Math.max(8, ...chartData, ...chartBots);
  const width = 640;
  const height = 190;
  const padding = 24;

  const pointsHuman = chartData.map((val, idx) => {
    const x = padding + (idx * (width - padding * 2)) / (chartData.length - 1);
    const y = height - padding - (val * (height - padding * 2)) / maxVal;
    return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
  }).join(' ');

  const pointsBot = chartBots.map((val, idx) => {
    const x = padding + (idx * (width - padding * 2)) / (chartBots.length - 1);
    const y = height - padding - (val * (height - padding * 2)) / maxVal;
    return `${idx === 0 ? 'M' : 'L'} ${x} ${y}`;
  }).join(' ');

  const kpis = [
    {
      title: 'Client Inquiries',
      numericValue: totalLeads,
      prefix: '',
      suffix: '',
      meta: newLeads > 0 ? `${newLeads} new awaiting triage` : 'All inquiries reviewed',
      icon: Users,
      tintClass: 'bg-[#6355E8]/10 text-[#6355E8]',
      pillClass: 'bg-[#6355E8]/10 text-[#6355E8]',
      linkTo: 'leads',
      trend: `${contactedLeads} in discussion`
    },
    {
      title: 'Estimated Pipeline',
      numericValue: Math.round(pipelineValuation / 1000),
      prefix: '₹',
      suffix: pipelineValuation > 0 ? 'k' : '',
      meta: totalLeads > 0 ? `${qualifiedLeads} qualified of ${totalLeads} inquiries` : 'No active pipeline yet',
      icon: TrendingUp,
      tintClass: 'bg-emerald-500/10 text-emerald-600',
      pillClass: 'bg-emerald-500/10 text-emerald-700',
      linkTo: 'leads',
      trend: `${wonLeads} won deals`
    },
    {
      title: 'Conversion Rate',
      numericValue: conversionRate,
      prefix: '',
      suffix: '%',
      meta: `${totalSubmissions} submissions · ${totalHumanImpressions} sessions`,
      icon: Activity,
      tintClass: 'bg-sky-500/10 text-sky-600',
      pillClass: 'bg-sky-500/10 text-sky-700',
      linkTo: 'leads',
      trend: 'Session to inquiry'
    },
    {
      title: 'Talent Applications',
      numericValue: totalApplicants,
      prefix: '',
      suffix: '',
      meta: pendingCareers > 0 ? `${pendingCareers} candidates awaiting review` : 'All candidates triaged',
      icon: Briefcase,
      tintClass: 'bg-amber-500/10 text-amber-600',
      pillClass: 'bg-amber-500/10 text-amber-700',
      linkTo: 'careers',
      trend: 'Active hiring pipeline'
    },
    {
      title: 'Crawler Visits',
      numericValue: botVisits.length,
      prefix: '',
      suffix: '',
      meta: `${botBreakdown.ai} AI engines · ${botBreakdown.search} search bots`,
      icon: Bot,
      tintClass: 'bg-[#6355E8]/10 text-[#6355E8]',
      pillClass: 'bg-[#E9ECF1] text-[#5B6475]',
      linkTo: 'bot-logs',
      trend: 'AEO & search indexers'
    },
    {
      title: 'Workspace Events',
      numericValue: activityLogs.length,
      prefix: '',
      suffix: '',
      meta: 'Synchronized with Supabase',
      icon: Layers,
      tintClass: 'bg-slate-500/10 text-[#171A24]',
      pillClass: 'bg-[#E9ECF1] text-[#5B6475]',
      linkTo: 'activity-logs',
      trend: 'Audit log records'
    }
  ];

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
      
      {/* Top Executive Bento Header Card */}
      <div className="bg-[#F6F7FA] border border-white/90 rounded-[28px] p-5 sm:p-6 shadow-[0_18px_38px_-10px_rgba(23,26,36,0.06),inset_0_1px_0_0_rgba(255,255,255,0.95)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-[#6355E8] tracking-tight block">
            SamaXon Studio Operations
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#171A24] tracking-tight mt-0.5">
            Executive Overview & Pipeline
          </h2>
        </div>
        
        <div className="flex flex-wrap items-center gap-2.5">
          <div className="bg-white border border-slate-900/[0.06] rounded-full px-4 py-2 flex items-center gap-2 text-xs font-semibold text-[#171A24] shadow-[0_4px_10px_-2px_rgba(23,26,36,0.04)]">
            <Calendar className="w-3.5 h-3.5 text-[#6355E8]" strokeWidth={1.85} />
            <span>{new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</span>
          </div>

          <button 
            type="button"
            onClick={() => onNavigateTo('leads')}
            className="px-4 py-2 rounded-full bg-[linear-gradient(135deg,#7C6FF6_0%,#5B4CE4_100%)] text-white text-xs font-semibold shadow-[0_10px_22px_-6px_rgba(99,85,232,0.4),inset_0_1px_0_rgba(255,255,255,0.3)] hover:-translate-y-0.5 active:scale-[0.98] transition-all cursor-pointer flex items-center gap-1.5"
          >
            <span>Open Client Pipeline</span>
            <ArrowUpRight className="w-3.5 h-3.5" strokeWidth={2} />
          </button>
        </div>
      </div>

      {/* Primary KPI Bento Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {kpis.map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={kpi.title}
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04, duration: 0.25 }}
              onClick={() => onNavigateTo(kpi.linkTo)}
              className="bg-white border border-slate-900/[0.06] rounded-[22px] p-5 shadow-[0_10px_24px_-6px_rgba(23,26,36,0.05),0_2px_6px_-1px_rgba(23,26,36,0.03),inset_0_1px_0_0_rgba(255,255,255,1)] hover:-translate-y-0.5 hover:shadow-[0_18px_36px_-8px_rgba(23,26,36,0.08)] transition-all duration-200 cursor-pointer flex flex-col justify-between"
            >
              <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-900/[0.05]">
                <span className="text-xs font-semibold text-[#5B6475]">
                  {kpi.title}
                </span>
                <div className={`w-9 h-9 rounded-[12px] flex items-center justify-center ${kpi.tintClass}`}>
                  <Icon className="w-4 h-4" strokeWidth={1.85} />
                </div>
              </div>

              <div>
                <div className="flex items-baseline justify-between gap-2">
                  <span className="text-3xl font-bold text-[#171A24] font-display tracking-tight tabular-nums">
                    <AnimatedCounter value={kpi.numericValue} prefix={kpi.prefix} suffix={kpi.suffix} />
                  </span>
                  <span className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${kpi.pillClass}`}>
                    {kpi.trend}
                  </span>
                </div>
                <p className="text-xs text-[#5B6475] mt-2">
                  {kpi.meta}
                </p>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* 4-Stage Acquisition & Conversion Pipeline Bento */}
      <div className="bg-[#F6F7FA] border border-white/90 rounded-[28px] p-5 sm:p-6 shadow-[0_18px_38px_-10px_rgba(23,26,36,0.06),inset_0_1px_0_0_rgba(255,255,255,0.95)]">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 mb-5 border-b border-slate-900/[0.06]">
          <div>
            <h3 className="font-display text-base font-bold text-[#171A24]">
              Client Acquisition Funnel
            </h3>
            <p className="text-xs text-[#5B6475]">
              Real-time progression from initial visit to qualified engagement
            </p>
          </div>
          <span className="text-xs font-mono text-[#5B6475] bg-white px-3 py-1 rounded-full border border-slate-900/[0.06] tabular-nums">
            {totalSubmissions} active conversions
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="p-4 rounded-[20px] bg-white border border-slate-900/[0.06] shadow-[0_8px_20px_-6px_rgba(23,26,36,0.04)] flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-mono font-semibold text-[#8C96A8] block">01 · Ingress</span>
              <h4 className="text-xs font-bold text-[#171A24] mt-1">Page Sessions</h4>
              <p className="text-2xl font-bold font-display text-[#171A24] mt-2 tabular-nums">{totalHumanImpressions}</p>
            </div>
            <div className="pt-3 border-t border-slate-900/[0.05] mt-3 text-[11px] text-[#5B6475]">
              Top-of-funnel visitors
            </div>
          </div>

          <div className="p-4 rounded-[20px] bg-white border border-slate-900/[0.06] shadow-[0_8px_20px_-6px_rgba(23,26,36,0.04)] flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-mono font-semibold text-[#6355E8] block">02 · Intent</span>
              <h4 className="text-xs font-bold text-[#171A24] mt-1">CTA & WhatsApp Clicks</h4>
              <p className="text-2xl font-bold font-display text-[#6355E8] mt-2 tabular-nums">
                {analyticsData.formStarts + analyticsData.whatsappClickouts}
              </p>
            </div>
            <div className="pt-3 border-t border-slate-900/[0.05] mt-3 text-[11px] text-[#5B6475]">
              {totalHumanImpressions > 0 
                ? `${Math.round(((analyticsData.formStarts + analyticsData.whatsappClickouts) / Math.max(1, totalHumanImpressions)) * 100)}% engagement rate`
                : 'Direct interactions'}
            </div>
          </div>

          <div className="p-4 rounded-[20px] bg-white border border-slate-900/[0.06] shadow-[0_8px_20px_-6px_rgba(23,26,36,0.04)] flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-mono font-semibold text-sky-600 block">03 · Submissions</span>
              <h4 className="text-xs font-bold text-[#171A24] mt-1">Inquiries & Applicants</h4>
              <p className="text-2xl font-bold font-display text-sky-600 mt-2 tabular-nums">{totalSubmissions}</p>
            </div>
            <div className="pt-3 border-t border-slate-900/[0.05] mt-3 text-[11px] text-[#5B6475]">
              {totalLeads} inquiries · {totalApplicants} applicants
            </div>
          </div>

          <div className="p-4 rounded-[20px] bg-[linear-gradient(135deg,#7C6FF6_0%,#5B4CE4_100%)] text-white shadow-[0_12px_26px_-6px_rgba(99,85,232,0.38)] flex flex-col justify-between">
            <div>
              <span className="text-[11px] font-mono font-semibold text-white/80 block">04 · Qualified</span>
              <h4 className="text-xs font-bold text-white mt-1">Qualified & Won Deals</h4>
              <p className="text-2xl font-bold font-display text-white mt-2 tabular-nums">{qualifiedLeads}</p>
            </div>
            <div className="pt-3 border-t border-white/15 mt-3 text-[11px] text-white/85">
              {wonLeads > 0 ? `${wonLeads} contracts closed` : 'Active deal pipeline'}
            </div>
          </div>
        </div>
      </div>

      {/* Traffic Timeline & Device/Welcome Bento Row */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* 7-Day Traffic Curve */}
        <div className="lg:col-span-8 bg-white border border-slate-900/[0.06] rounded-[24px] p-5 sm:p-6 shadow-[0_10px_24px_-6px_rgba(23,26,36,0.05)] flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 mb-5 border-b border-slate-900/[0.06]">
              <div>
                <h3 className="font-display text-base font-bold text-[#171A24]">
                  7-Day Traffic & Crawler Activity
                </h3>
                <p className="text-xs text-[#5B6475]">
                  Visitor sessions vs. search and AI engine crawlers
                </p>
              </div>

              <div className="flex items-center gap-1.5 bg-[#E9ECF1] p-1 rounded-full">
                {(['all', 'human', 'bot'] as const).map((view) => (
                  <button
                    key={view}
                    type="button"
                    onClick={() => setTimelineView(view)}
                    className={`px-3 py-1 text-xs font-semibold rounded-full transition-all cursor-pointer capitalize ${
                      timelineView === view
                        ? 'bg-white text-[#171A24] shadow-[0_2px_6px_rgba(23,26,36,0.08)]'
                        : 'text-[#5B6475] hover:text-[#171A24]'
                    }`}
                  >
                    {view === 'all'
                      ? `All (${chartData.reduce((a, b) => a + b, 0) + chartBots.reduce((a, b) => a + b, 0)})`
                      : view === 'human'
                      ? `Visitors (${chartData.reduce((a, b) => a + b, 0)})`
                      : `Crawlers (${chartBots.reduce((a, b) => a + b, 0)})`}
                  </button>
                ))}
              </div>
            </div>

            <div className="relative w-full h-[200px]" id="traffic-curve-display">
              {isChartEmpty && (
                <div className="absolute inset-0 bg-[#F6F7FA]/90 rounded-[18px] flex flex-col items-center justify-center p-4 text-center z-10">
                  <Activity className="w-6 h-6 text-[#6355E8] mb-2" />
                  <h4 className="text-xs font-bold text-[#171A24]">Awaiting Session Telemetry</h4>
                  <p className="text-xs text-[#5B6475] mt-1 max-w-xs">
                    Live visitor and crawler activity will populate across the 7-day timeline automatically.
                  </p>
                </div>
              )}
              
              <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-full overflow-visible">
                <line x1={padding} y1={padding} x2={width - padding} y2={padding} stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3,3" />
                <line x1={padding} y1={height / 2} x2={width - padding} y2={height / 2} stroke="#CBD5E1" strokeWidth="1" strokeDasharray="3,3" />
                <line x1={padding} y1={height - padding} x2={width - padding} y2={height - padding} stroke="#CBD5E1" strokeWidth="1" />

                {(timelineView === 'all' || timelineView === 'human') && (
                  <>
                    <path 
                      d={pointsHuman} 
                      fill="none" 
                      stroke="#6355E8" 
                      strokeWidth="3" 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                    />
                    {chartData.map((val, idx) => {
                      const x = padding + (idx * (width - padding * 2)) / (chartData.length - 1);
                      const y = height - padding - (val * (height - padding * 2)) / maxVal;
                      return (
                        <circle key={`h-${idx}`} cx={x} cy={y} r="4.5" fill="#FFFFFF" stroke="#6355E8" strokeWidth="2.5" />
                      );
                    })}
                  </>
                )}

                {(timelineView === 'all' || timelineView === 'bot') && (
                  <>
                    <path 
                      d={pointsBot} 
                      fill="none" 
                      stroke="#38BDF8" 
                      strokeWidth="2.5" 
                      strokeDasharray="4,4" 
                    />
                    {chartBots.map((val, idx) => {
                      const x = padding + (idx * (width - padding * 2)) / (chartBots.length - 1);
                      const y = height - padding - (val * (height - padding * 2)) / maxVal;
                      return (
                        <circle key={`b-${idx}`} cx={x} cy={y} r="3.5" fill="#38BDF8" />
                      );
                    })}
                  </>
                )}

                {days.map((d, idx) => {
                  const x = padding + (idx * (width - padding * 2)) / (days.length - 1);
                  return (
                    <text key={d} x={x} y={height - 4} textAnchor="middle" className="text-[10px] font-mono fill-[#5B6475]">
                      {d}
                    </text>
                  );
                })}
              </svg>
            </div>
          </div>

          <div className="border-t border-slate-900/[0.06] pt-3 mt-4 flex flex-wrap items-center justify-between text-xs text-[#5B6475] gap-2">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#6355E8]" />
                <span className="text-[#171A24] font-semibold tabular-nums">Visitors ({chartData[6]} today)</span>
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#38BDF8]" />
                <span className="text-[#171A24] font-semibold tabular-nums">Crawlers ({chartBots[6]} today)</span>
              </span>
            </div>
            <span className="font-mono text-[11px] text-[#6355E8] font-semibold tabular-nums">
              {activityLogs.length} total recorded events
            </span>
          </div>
        </div>

        {/* Device Distribution & Quick Actions Bento */}
        <div className="lg:col-span-4 space-y-5 flex flex-col justify-between">
          <div className="bg-white border border-slate-900/[0.06] rounded-[24px] p-5 shadow-[0_10px_24px_-6px_rgba(23,26,36,0.05)] flex-1 flex flex-col justify-between">
            <div>
              <div className="pb-3 mb-4 border-b border-slate-900/[0.06]">
                <h3 className="font-display text-base font-bold text-[#171A24]">
                  Device Breakdown
                </h3>
                <p className="text-xs text-[#5B6475]">
                  Session split across viewport types
                </p>
              </div>

              {deviceStats.total === 0 ? (
                <div className="py-6 text-center text-xs text-[#5B6475]">
                  No device telemetry recorded yet.
                </div>
              ) : (
                <div className="space-y-4 my-2">
                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <div className="flex items-center gap-2 text-[#171A24] font-semibold">
                        <Smartphone className="w-3.5 h-3.5 text-[#6355E8]" />
                        <span>Mobile</span>
                      </div>
                      <span className="font-mono text-[#6355E8] font-bold tabular-nums">
                        {deviceStats.mobilePct}% ({deviceStats.mobile})
                      </span>
                    </div>
                    <div className="w-full bg-[#E9ECF1] h-2 rounded-full overflow-hidden">
                      <div className="bg-[#6355E8] h-full rounded-full" style={{ width: `${deviceStats.mobilePct}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <div className="flex items-center gap-2 text-[#171A24] font-semibold">
                        <Monitor className="w-3.5 h-3.5 text-sky-500" />
                        <span>Desktop</span>
                      </div>
                      <span className="font-mono text-[#171A24] font-bold tabular-nums">
                        {deviceStats.desktopPct}% ({deviceStats.desktop})
                      </span>
                    </div>
                    <div className="w-full bg-[#E9ECF1] h-2 rounded-full overflow-hidden">
                      <div className="bg-sky-500 h-full rounded-full" style={{ width: `${deviceStats.desktopPct}%` }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex items-center justify-between text-xs mb-1.5">
                      <div className="flex items-center gap-2 text-[#171A24] font-semibold">
                        <Globe className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Tablet & Other</span>
                      </div>
                      <span className="font-mono text-emerald-600 font-bold tabular-nums">
                        {deviceStats.tabletPct}% ({deviceStats.tablet})
                      </span>
                    </div>
                    <div className="w-full bg-[#E9ECF1] h-2 rounded-full overflow-hidden">
                      <div className="bg-emerald-500 h-full rounded-full" style={{ width: `${deviceStats.tabletPct}%` }} />
                    </div>
                  </div>
                </div>
              )}
            </div>

            <div className="pt-3 border-t border-slate-900/[0.06] mt-4 flex items-center justify-between text-[11px] font-mono text-[#5B6475] tabular-nums">
              <span>Chrome: {browserStats.chrome} · Safari: {browserStats.safari}</span>
              <span className="text-[#6355E8] font-bold">{deviceStats.total} sessions</span>
            </div>
          </div>

          {/* AI & Search Crawler Radar Card */}
          <div className="bg-white border border-slate-900/[0.06] rounded-[24px] p-5 shadow-[0_10px_24px_-6px_rgba(23,26,36,0.05)]">
            <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-900/[0.06]">
              <div className="flex items-center gap-2">
                <Bot className="w-4 h-4 text-[#6355E8]" />
                <span className="font-display text-sm font-bold text-[#171A24]">
                  AI & Search Indexers
                </span>
              </div>
              <button
                type="button"
                onClick={() => onNavigateTo('bot-logs')}
                className="text-xs font-semibold text-[#6355E8] hover:underline cursor-pointer"
              >
                Inspect Logs
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-[16px] bg-[#F6F7FA] border border-slate-900/[0.05]">
                <span className="text-[11px] text-[#5B6475] font-semibold block">AI Answer Bots</span>
                <span className="text-lg font-bold text-[#171A24] font-display tabular-nums">{botBreakdown.ai} hits</span>
                <span className="text-[10px] text-[#8C96A8] block mt-0.5">GPT, Claude, Perplexity</span>
              </div>
              <div className="p-3 rounded-[16px] bg-[#F6F7FA] border border-slate-900/[0.05]">
                <span className="text-[11px] text-[#5B6475] font-semibold block">Search Crawlers</span>
                <span className="text-lg font-bold text-[#171A24] font-display tabular-nums">{botBreakdown.search} hits</span>
                <span className="text-[10px] text-[#8C96A8] block mt-0.5">Googlebot & Bingbot</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Row: Recent Client Inquiries & Live Audit Trail */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        
        {/* Recent Client Inquiries CRM Preview */}
        <div className="lg:col-span-7 bg-white border border-slate-900/[0.06] rounded-[24px] p-5 sm:p-6 shadow-[0_10px_24px_-6px_rgba(23,26,36,0.05)]">
          <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-900/[0.06]">
            <div>
              <h3 className="font-display text-base font-bold text-[#171A24]">
                Recent Inbound Inquiries
              </h3>
              <p className="text-xs text-[#5B6475]">
                Latest client briefs awaiting triage or follow-up
              </p>
            </div>
            <button
              type="button"
              onClick={() => onNavigateTo('leads')}
              className="px-3.5 py-1.5 rounded-full bg-[#F6F7FA] hover:bg-[#E9ECF1] text-xs font-semibold text-[#171A24] transition-colors flex items-center gap-1 cursor-pointer"
            >
              <span>View all ({totalLeads})</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {leads.length === 0 ? (
            <div className="py-10 text-center text-xs text-[#5B6475] bg-[#F6F7FA] rounded-[18px]">
              No client inquiries recorded yet. New website and WhatsApp submissions appear here automatically.
            </div>
          ) : (
            <div className="space-y-2.5">
              {leads.slice(0, 4).map((lead) => (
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
                        <span className="text-xs text-[#5B6475]">
                          · {lead.businessName}
                        </span>
                      )}
                      <span className={`text-[10px] font-semibold px-2.5 py-0.5 rounded-full ${getStatusBadgeStyle(lead.status || 'New')}`}>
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
            </div>
          )}
        </div>

        {/* Recent Activity Audit Table */}
        <div className="lg:col-span-5 bg-white border border-slate-900/[0.06] rounded-[24px] p-5 sm:p-6 shadow-[0_10px_24px_-6px_rgba(23,26,36,0.05)] flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-900/[0.06]">
              <div>
                <h3 className="font-display text-base font-bold text-[#171A24]">
                  Workspace Audit Trail
                </h3>
                <p className="text-xs text-[#5B6475]">
                  Chronological administrative & visitor events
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
              <div className="py-10 text-center text-xs text-[#5B6475] bg-[#F6F7FA] rounded-[18px]">
                No activity events logged yet.
              </div>
            ) : (
              <div className="space-y-3">
                {activityLogs.slice(0, 4).map((log) => (
                  <div key={log.id} className="p-3 rounded-[16px] bg-[#F6F7FA] border border-slate-900/[0.04] text-xs">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-[#171A24] truncate">
                        {log.adminUserName || 'Visitor Session'}
                      </span>
                      <span className="text-[10px] font-mono text-[#8C96A8] shrink-0 flex items-center gap-1 tabular-nums">
                        <Clock className="w-3 h-3" />
                        {new Date(log.createdAt || log.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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

          <div className="pt-3 border-t border-slate-900/[0.06] mt-4 flex items-center justify-between text-[11px] font-mono text-[#5B6475]">
            <span>Supabase event log</span>
            <span className="text-[#6355E8] font-semibold">Live Sync Active</span>
          </div>
        </div>

      </div>
    </div>
  );
}
