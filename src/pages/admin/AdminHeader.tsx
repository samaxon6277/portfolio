import { useState } from 'react';
import {
  ExternalLink,
  Bell,
  RefreshCw,
  LogOut,
  AlertTriangle,
  Bot,
  FileSpreadsheet,
  Briefcase,
  X,
  Menu,
  Search,
} from 'lucide-react';
import { Lead, JobApplication } from '../../types';
import CustomTooltip from '../../components/ui/CustomTooltip';
import { classifyLeads } from '../../utils/leadClassification';

interface AdminHeaderProps {
  currentUser: {
    id: string;
    email: string;
    full_name: string;
    role: string;
  } | null;
  leads: Lead[];
  jobApplications: JobApplication[];
  botVisits: any[];
  unreadAuditLeadsCount?: number;
  maintenanceMode: boolean;
  onRefreshDatabase: () => Promise<void>;
  onLogout: () => void;
  onNavigateTab: (tabId: string) => void;
  onSearchChange?: (query: string) => void;
  searchQuery?: string;
  activeTab?: string;
  onOpenMobileDrawer?: () => void;
}

const SECTION_META: Record<string, { title: string; subtitle: string }> = {
  dashboard: {
    title: 'Overview & Analytics',
    subtitle: 'Executive KPIs, multi-series velocity & conversion funnel intelligence',
  },
  leads: {
    title: 'Inquiries & Leads',
    subtitle: 'Inbound project briefs, budget tiers & CRM pipeline triage',
  },
  'audit-leads': {
    title: 'Audit Leads',
    subtitle: 'Website diagnostic scans & 48h engineering fix requests',
  },
  careers: {
    title: 'Careers & Hiring',
    subtitle: 'Talent applications, portfolios & interview pipeline',
  },
  'navbar-studio': {
    title: 'Brand & Navbar Studio',
    subtitle: 'Live interactive logo proportions, X/Y offset loupe & Supabase header sync',
  },
  content: {
    title: 'Website Content',
    subtitle: 'Core services, portfolio projects, pricing plans, client reviews & legal pages',
  },
  services: {
    title: 'Website Content · Services',
    subtitle: 'Manage core engineering disciplines & deliverables',
  },
  portfolio: {
    title: 'Website Content · Portfolio',
    subtitle: 'Curate live client case studies & shipped systems',
  },
  testimonials: {
    title: 'Website Content · Client Reviews',
    subtitle: 'Verified client feedback & impact quotes',
  },
  legal: {
    title: 'Website Content · Legal & Policies',
    subtitle: 'Privacy policy, terms of service & compliance copy',
  },
  'tools-updates': {
    title: 'Tools & Updates',
    subtitle: 'Curated free engineering tools toggle & studio announcements',
  },
  tools: {
    title: 'Tools & Updates · Free Tools Control',
    subtitle: 'Enable, feature or configure public diagnostic & utility tools',
  },
  updates: {
    title: 'Tools & Updates · Studio Updates',
    subtitle: 'Publish engineering releases, milestones & studio news',
  },
  system: {
    title: 'System & Security',
    subtitle: 'Team roles, webhooks, crawler telemetry & administrative audit trail',
  },
  brand: {
    title: 'System & Security · Brand & Contact',
    subtitle: 'Global studio contact details, WhatsApp routing & maintenance controls',
  },
  team: {
    title: 'System & Security · Team & Roles',
    subtitle: 'Administrative operators & role permissions',
  },
  botlogs: {
    title: 'System & Security · Webhooks & Bots',
    subtitle: 'AI answer engine crawlers & search indexing telemetry',
  },
  audit: {
    title: 'System & Security · Activity Log',
    subtitle: 'Chronological security & administrative event trail',
  },
  'chat-faq': {
    title: 'Chat & FAQs',
    subtitle: 'Enable/disable public chat widget & manage English/Hinglish/Hindi Q&As',
  },
  alerts: {
    title: 'System & Security · Lead Alerts',
    subtitle: 'Instant new-lead notifications, sound chime & channel status',
  },
};

export default function AdminHeader({
  currentUser,
  leads = [],
  jobApplications = [],
  botVisits = [],
  unreadAuditLeadsCount = 0,
  maintenanceMode = false,
  onRefreshDatabase,
  onLogout,
  onNavigateTab,
  onSearchChange,
  searchQuery = '',
  activeTab = 'dashboard',
  onOpenMobileDrawer,
}: AdminHeaderProps) {
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [localSearch, setLocalSearch] = useState(searchQuery);
  const [readNotificationIds, setReadNotificationIds] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('samaxon_read_notifications');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      await onRefreshDatabase();
    } finally {
      setTimeout(() => setIsRefreshing(false), 500);
    }
  };

  const notifications: {
    id: string;
    type: 'lead' | 'job' | 'bot' | 'system';
    title: string;
    description: string;
    timestamp: string;
    tabTarget: string;
  }[] = [];

  const leadClassMap = classifyLeads(leads);
  const unreadRealLeads = leads.filter((l) => {
    const cls = leadClassMap.get(l.id);
    if (!cls || cls.isAuditTicket || cls.isTest || cls.isDuplicate || cls.isHidden) return false;
    return (l.status || 'new').toLowerCase() === 'new';
  });

  unreadRealLeads.slice(0, 3).forEach((lead) => {
    notifications.push({
      id: `notif-lead-${lead.id}`,
      type: 'lead',
      title: `Inquiry: ${lead.name || 'Prospect'}`,
      description: `${lead.serviceNeeded || 'Custom Project'} · ${lead.city || 'India'}`,
      timestamp: lead.createdAt || new Date().toISOString(),
      tabTarget: 'leads',
    });
  });

  const unreadJobs = jobApplications.filter(
    (job) => (job.status || 'new').toLowerCase() === 'new'
  );
  unreadJobs.slice(0, 2).forEach((job) => {
    notifications.push({
      id: `notif-job-${job.id}`,
      type: 'job',
      title: `Applicant: ${job.full_name || 'Candidate'}`,
      description: `${job.position || 'Engineering'} · New`,
      timestamp: job.created_at || new Date().toISOString(),
      tabTarget: 'careers',
    });
  });

  const aiBots = botVisits.filter(
    (b) =>
      (b.botName || '').toLowerCase().includes('gpt') ||
      (b.botName || '').toLowerCase().includes('claude') ||
      (b.botName || '').toLowerCase().includes('perplexity')
  );
  if (aiBots.length > 0) {
    const latestBot = aiBots[0];
    notifications.push({
      id: `notif-bot-${latestBot.id || 'ai-latest'}`,
      type: 'bot',
      title: `AI Crawler: ${latestBot.botName}`,
      description: `Scanned route ${latestBot.pagePath || latestBot.page_url || '/'}`,
      timestamp: latestBot.lastSeenAt || latestBot.createdAt || new Date().toISOString(),
      tabTarget: 'system',
    });
  }

  if (maintenanceMode) {
    notifications.unshift({
      id: 'notif-system-maintenance',
      type: 'system',
      title: 'Maintenance Mode Active',
      description: 'Public visitors currently see the maintenance notice.',
      timestamp: new Date().toISOString(),
      tabTarget: 'system',
    });
  }

  if (unreadAuditLeadsCount > 0) {
    notifications.unshift({
      id: `notif-audit-pending-${unreadAuditLeadsCount}`,
      type: 'lead',
      title: `${unreadAuditLeadsCount} New Audit Ticket${unreadAuditLeadsCount > 1 ? 's' : ''}`,
      description: 'Website audit remediation request awaiting triage.',
      timestamp: new Date().toISOString(),
      tabTarget: 'audit-leads',
    });
  }

  const unreadCount = notifications.filter((n) => !readNotificationIds.includes(n.id)).length;

  const markAllRead = () => {
    const allIds = notifications.map((n) => n.id);
    setReadNotificationIds(allIds);
    try {
      localStorage.setItem('samaxon_read_notifications', JSON.stringify(allIds));
    } catch {}
  };

  const markItemRead = (id: string, tabTarget: string) => {
    if (!readNotificationIds.includes(id)) {
      const next = [...readNotificationIds, id];
      setReadNotificationIds(next);
      try {
        localStorage.setItem('samaxon_read_notifications', JSON.stringify(next));
      } catch {}
    }
    setShowNotifications(false);
    onNavigateTab(tabTarget);
  };

  const initials = currentUser?.full_name
    ? currentUser.full_name
        .split(' ')
        .map((n) => n[0])
        .join('')
        .substring(0, 2)
        .toUpperCase()
    : 'SA';

  const currentMeta = SECTION_META[activeTab || 'dashboard'] || SECTION_META.dashboard;

  return (
    <header className="w-full px-3 sm:px-6 pt-3 pb-1 shrink-0 relative z-30">
      <div className="bg-white border border-white/95 rounded-[24px] px-4 sm:px-5 py-3 shadow-[0_12px_28px_-8px_rgba(23,26,36,0.06),0_2px_6px_-1px_rgba(23,26,36,0.03),inset_0_1px_0_0_rgba(255,255,255,1)] flex items-center justify-between gap-4">
        {/* ZONE 1 (Left): Mobile Drawer Toggle + Clean Active Section Title & Subtitle */}
        <div className="flex items-center gap-3 min-w-0">
          <button
            type="button"
            onClick={onOpenMobileDrawer}
            className="w-10 h-10 rounded-[14px] bg-[#E9ECF1] hover:bg-[#dfe3eb] text-[#171A24] flex items-center justify-center transition-colors cursor-pointer lg:hidden shrink-0 shadow-[inset_0_1px_2px_rgba(15,23,42,0.08)]"
            aria-label="Open Navigation Drawer"
          >
            <Menu className="w-4 h-4" strokeWidth={2} />
          </button>

          <div className="min-w-0 text-left">
            <h2 className="text-sm sm:text-base font-display font-bold text-[#171A24] tracking-tight truncate">
              {currentMeta.title}
            </h2>
            <p className="hidden sm:block text-[11px] text-[#5B6475] truncate">
              {currentMeta.subtitle}
            </p>
          </div>
        </div>

        {/* ZONE 2 & 3 (Center/Right): Recessed Search Input + Circular Refresh + View Live Site Pill + Notifications + Profile Pill */}
        <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
          {/* Recessed Global Search Input (min-w-[220px] max-w-[320px], zero overlap) */}
          <div className="hidden md:flex items-center gap-2 bg-[#E9ECF1] border border-slate-900/[0.05] rounded-full px-3.5 py-2 min-w-[220px] lg:min-w-[250px] max-w-[320px] shadow-[inset_0_2px_4px_0_rgba(15,23,42,0.06),0_1px_0_0_rgba(255,255,255,0.9)] focus-within:bg-white focus-within:border-[#6355E8] focus-within:shadow-[0_0_0_3px_rgba(99,85,232,0.12)] transition-all">
            <Search className="w-3.5 h-3.5 text-[#8C96A8] shrink-0" strokeWidth={1.85} />
            <input
              type="text"
              value={localSearch}
              onChange={(e) => {
                setLocalSearch(e.target.value);
                onSearchChange?.(e.target.value);
              }}
              placeholder="Filter navigation modules..."
              aria-label="Filter navigation modules"
              className="w-full bg-transparent border-none outline-none text-xs text-[#171A24] placeholder:text-[#8C96A8] font-medium p-0 shadow-none focus:ring-0"
            />
            {localSearch && (
              <button
                type="button"
                onClick={() => {
                  setLocalSearch('');
                  onSearchChange?.('');
                }}
                aria-label="Clear search"
                className="text-[#8C96A8] hover:text-[#171A24] cursor-pointer"
              >
                <X className="w-3 h-3" />
              </button>
            )}
          </div>

          {/* Circular Soft-3D Refresh Button */}
          <CustomTooltip content="Sync live Supabase records" position="bottom">
            <button
              type="button"
              onClick={handleRefresh}
              disabled={isRefreshing}
              aria-label="Sync database records"
              className="w-9 h-9 rounded-full bg-[#F6F7FA] hover:bg-[#E9ECF1] border border-slate-900/[0.06] text-[#171A24] shadow-[0_2px_6px_-1px_rgba(23,26,36,0.05),inset_0_1px_0_rgba(255,255,255,0.9)] flex items-center justify-center transition-all cursor-pointer disabled:opacity-50"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#6355E8] ${isRefreshing ? 'animate-spin' : ''}`}
                strokeWidth={1.85}
              />
            </button>
          </CustomTooltip>

          {/* "View Live Site ↗" Pill Button */}
          <CustomTooltip content="Open live public website" position="bottom">
            <a
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="hidden sm:inline-flex h-9 px-3.5 rounded-full bg-[#F6F7FA] hover:bg-[#E9ECF1] border border-slate-900/[0.07] text-xs font-semibold text-[#171A24] shadow-[0_3px_8px_-2px_rgba(23,26,36,0.05),inset_0_1px_0_#FFFFFF] items-center gap-1.5 transition-all whitespace-nowrap"
            >
              <span>View Live Site</span>
              <ExternalLink className="w-3.5 h-3.5 text-[#6355E8]" strokeWidth={1.85} />
            </a>
          </CustomTooltip>

          {/* Notifications Bell Popover */}
          <div className="relative">
            <button
              type="button"
              onClick={() => setShowNotifications((prev) => !prev)}
              aria-label="Notifications"
              className="w-9 h-9 rounded-full bg-[#F6F7FA] hover:bg-[#E9ECF1] border border-slate-900/[0.06] text-[#171A24] flex items-center justify-center relative transition-all cursor-pointer shadow-[0_2px_6px_-1px_rgba(23,26,36,0.04)]"
            >
              <Bell className="w-4 h-4" strokeWidth={1.85} />
              {unreadCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full bg-[#6355E8] text-white text-[10px] font-mono font-bold flex items-center justify-center tabular-nums">
                  {unreadCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 mt-2.5 w-[min(22rem,calc(100vw-2rem))] sm:w-96 bg-white border border-slate-900/[0.08] rounded-[22px] shadow-[0_22px_48px_-12px_rgba(23,26,36,0.14),0_4px_12px_-2px_rgba(23,26,36,0.05)] p-4 z-50 text-left">
                <div className="flex items-center justify-between pb-3 border-b border-slate-900/[0.06] mb-3">
                  <span className="text-xs font-bold text-[#171A24]">
                    Recent Workspace Activity
                  </span>
                  <div className="flex items-center gap-2">
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllRead}
                        className="text-[11px] font-semibold text-[#6355E8] hover:underline cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => setShowNotifications(false)}
                      aria-label="Close notifications"
                      className="w-6 h-6 rounded-full bg-[#E9ECF1] text-[#5B6475] hover:text-[#171A24] flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
                  {notifications.length === 0 ? (
                    <div className="py-6 text-center text-xs text-[#5B6475]">
                      No unread notifications right now.
                    </div>
                  ) : (
                    notifications.map((notif) => {
                      const isRead = readNotificationIds.includes(notif.id);
                      return (
                        <button
                          key={notif.id}
                          type="button"
                          onClick={() => markItemRead(notif.id, notif.tabTarget)}
                          className={`w-full text-left p-3 rounded-[16px] border transition-all cursor-pointer flex items-start gap-3 ${
                            isRead
                              ? 'bg-[#F6F7FA]/70 border-slate-900/[0.04] opacity-75 hover:opacity-100'
                              : 'bg-white border-[#6355E8]/25 shadow-[0_6px_16px_-4px_rgba(99,85,232,0.08)]'
                          }`}
                        >
                          <div className="w-8 h-8 rounded-[10px] bg-[#6355E8]/10 text-[#6355E8] flex items-center justify-center shrink-0 mt-0.5">
                            {notif.type === 'lead' && <FileSpreadsheet className="w-4 h-4" />}
                            {notif.type === 'job' && <Briefcase className="w-4 h-4" />}
                            {notif.type === 'bot' && <Bot className="w-4 h-4" />}
                            {notif.type === 'system' && (
                              <AlertTriangle className="w-4 h-4 text-amber-600" />
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center justify-between gap-2">
                              <h4 className="text-xs font-bold text-[#171A24] truncate">
                                {notif.title}
                              </h4>
                              <span className="text-[10px] font-mono text-[#8C96A8] shrink-0 tabular-nums">
                                {new Date(notif.timestamp).toLocaleTimeString([], {
                                  hour: '2-digit',
                                  minute: '2-digit',
                                })}
                              </span>
                            </div>
                            <p className="text-[11px] text-[#5B6475] line-clamp-2 mt-0.5">
                              {notif.description}
                            </p>
                          </div>
                        </button>
                      );
                    })
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Admin Profile & Logout Pill */}
          <div className="hidden lg:flex items-center gap-2 pl-1.5 pr-1.5 py-1 rounded-full bg-[#F6F7FA] border border-slate-900/[0.06] shadow-[inset_0_1px_0_#FFFFFF]">
            <div className="w-7 h-7 rounded-full bg-[linear-gradient(135deg,#7C6FF6_0%,#5B4CE4_100%)] text-white flex items-center justify-center font-display font-bold text-[11px] shrink-0 shadow-[0_4px_10px_-2px_rgba(99,85,232,0.35)]">
              {initials}
            </div>
            <div className="flex flex-col text-left max-w-[115px] pr-1">
              <span className="text-[11px] font-bold text-[#171A24] truncate leading-tight">
                {currentUser?.full_name || 'Studio Admin'}
              </span>
              <span className="text-[10.5px] font-sans font-medium tracking-normal text-[#5B6475] truncate">
                {currentUser?.role || 'Executive'}
              </span>
            </div>
            <CustomTooltip content="Sign out of Admin" position="bottom">
              <button
                type="button"
                onClick={onLogout}
                aria-label="Sign Out"
                className="w-7 h-7 rounded-full bg-white hover:bg-rose-50 text-[#5B6475] hover:text-rose-600 border border-slate-900/[0.06] flex items-center justify-center transition-colors cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" strokeWidth={1.85} />
              </button>
            </CustomTooltip>
          </div>
        </div>
      </div>
    </header>
  );
}
