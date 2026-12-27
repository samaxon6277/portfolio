import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Settings, Image, BarChart2, ShieldAlert, Users, Radio, History, ClipboardList, Lock, Check, Copy, Upload, Trash2, ShieldCheck, RefreshCw, Eye, EyeOff, BookOpen, AlertCircle,
  Crown, Sparkles, Palette, RotateCcw, Monitor, Smartphone, Globe, Bell
} from 'lucide-react';
import { MediaAsset } from '../../types';
import { BotVisit, AutomationLog, ActivityLog, AdminUser, WebsiteSettings } from '../../utils/mockAdminData';
import { analytics } from '../../utils/analytics';
import CustomSelect from '../../components/CustomSelect';
import { useCustomUi } from '../../context/CustomUiContext';
import InteractiveLogoEditor from '../../components/admin/InteractiveLogoEditor';
import LeadAlertsSection from './LeadAlertsSection';
import {
  AnnouncementBarConfig,
  fetchAnnouncementConfig,
  getAnnouncementConfig,
  saveAnnouncementConfig,
} from '../../utils/announcementConfig';

interface SystemSettingsTabProps {
  initialSubTab?: 'media' | 'analytics' | 'botlogs' | 'team' | 'brand' | 'audit' | 'profile' | 'alerts';
  onSubTabChange?: (tab: 'media' | 'analytics' | 'botlogs' | 'team' | 'brand' | 'audit' | 'profile' | 'alerts') => void;
  mediaAssets: MediaAsset[];
  botVisits: BotVisit[];
  automationLogs: any[];
  activityLogs: ActivityLog[];
  adminUsers: AdminUser[];
  websiteSettings: WebsiteSettings;
  onUpdateMedia: (assets: MediaAsset[]) => void;
  onUpdateWebsiteSettings: (settings: WebsiteSettings) => void;
  onUpdateAdminUsers: (users: AdminUser[]) => void;
}

export default function SystemSettingsTab({
  initialSubTab, onSubTabChange,
  mediaAssets, botVisits, automationLogs, activityLogs, adminUsers, websiteSettings,
  onUpdateMedia, onUpdateWebsiteSettings, onUpdateAdminUsers
}: SystemSettingsTabProps) {
  const { showConfirm, showToast, showAlert } = useCustomUi();
  const [subTab, setSubTab] = useState<'media' | 'analytics' | 'botlogs' | 'team' | 'brand' | 'audit' | 'profile' | 'alerts'>(
    initialSubTab || 'brand'
  );
  const [localSettings, setLocalSettings] = useState<WebsiteSettings>(websiteSettings);

  useEffect(() => {
    if (websiteSettings) {
      setLocalSettings(websiteSettings);
    }
  }, [websiteSettings]);

  const [announcement, setAnnouncement] = useState<AnnouncementBarConfig>(() =>
    getAnnouncementConfig()
  );

  useEffect(() => {
    fetchAnnouncementConfig().then((remote) => setAnnouncement(remote));
  }, []);

  useEffect(() => {
    if (initialSubTab) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab]);

  const changeSubTab = (tab: 'media' | 'analytics' | 'botlogs' | 'team' | 'brand' | 'audit' | 'profile' | 'alerts') => {
    setSubTab(tab);
    if (onSubTabChange) {
      onSubTabChange(tab);
    }
  };
  const [copiedUrl, setCopiedUrl] = useState<string | null>(null);
  const [searchAudit, setSearchAudit] = useState('');
  const [auditEventFilter, setAuditEventFilter] = useState<'ALL' | 'LOGIN' | 'UPDATE' | 'LEAD' | 'PAGE_VIEW' | 'SETTINGS' | 'BOT'>('ALL');
  const [auditCurrentPage, setAuditCurrentPage] = useState(1);

  // Real-time custom states for Webhook Delivery systems & Bot tracking
  const [expandedWebhooks, setExpandedWebhooks] = useState<Record<string, boolean>>({});
  const [copiedWebhookId, setCopiedWebhookId] = useState<string | null>(null);

  const toggleExpandWebhook = (id: string) => {
    setExpandedWebhooks(prev => ({ ...prev, [id]: !prev[id] }));
  };

  const handleCopyPayload = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedWebhookId(id);
    setTimeout(() => setCopiedWebhookId(null), 2000);
    showToast('Webhook payload copied to clipboard!', 'success');
  };

  const renderPayload = (payload: any): string => {
    if (!payload) return 'No payload data';
    let formatted = '';
    try {
      if (typeof payload === 'object') {
        formatted = JSON.stringify(payload, null, 2);
      } else if (typeof payload === 'string') {
        const parsed = JSON.parse(payload);
        formatted = JSON.stringify(parsed, null, 2);
      } else {
        formatted = String(payload);
      }
    } catch (e) {
      formatted = String(payload);
    }
    return formatted;
  };
  
  const [analyticsData, setAnalyticsData] = useState(() => analytics.getStats());

  useEffect(() => {
    const handleUpdate = () => {
      setAnalyticsData(analytics.getStats());
    };
    window.addEventListener('samaxon_analytics_updated', handleUpdate);
    return () => {
      window.removeEventListener('samaxon_analytics_updated', handleUpdate);
    };
  }, []);

  // Team Management new member states
  const [newMemberName, setNewMemberName] = useState('');
  const [newMemberEmail, setNewMemberEmail] = useState('');
  const [newMemberRole, setNewMemberRole] = useState<'Super Admin' | 'Admin' | 'Content Editor' | 'Sales Manager' | 'Career Manager' | 'Viewer'>('Admin');
  const [newMemberPassword, setNewMemberPassword] = useState('');
  const [showNewMemberPassword, setShowNewMemberPassword] = useState(false);

  const handleAddNewMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemberName.trim() || !newMemberEmail.trim() || !newMemberPassword) {
      showAlert({
        title: 'Error creating user',
        message: 'Please fill out Member Name, Email, and Access Password to create this profile.',
        type: 'error'
      });
      return;
    }
    const emailPattern = /\S+@\S+\.\S+/;
    if (!emailPattern.test(newMemberEmail)) {
      showAlert({
        title: 'Invalid format',
        message: 'Please provide a valid active email address.',
        type: 'error'
      });
      return;
    }
    if (newMemberPassword.length < 8) {
      showAlert({
        title: 'Stronger password needed',
        message: 'Use at least 8 characters with letters and numbers to keep your admin account safe.',
        type: 'warning'
      });
      return;
    }
    const duplicate = adminUsers.find(u => u.email.toLowerCase() === newMemberEmail.trim().toLowerCase());
    if (duplicate) {
      showAlert({
        title: 'Error creating user',
        message: 'This email address is already registered as an active team member.',
        type: 'error'
      });
      return;
    }

    const newUser: AdminUser = {
      id: `usr-${Date.now()}`,
      name: newMemberName.trim(),
      email: newMemberEmail.trim(),
      role: newMemberRole,
      status: 'Active',
      lastLogin: 'Never',
      createdAt: new Date().toISOString(),
      password: newMemberPassword
    };

    onUpdateAdminUsers([...adminUsers, newUser]);
    setNewMemberName('');
    setNewMemberEmail('');
    setNewMemberPassword('');
    setNewMemberRole('Admin');
    showToast(`Successfully registered ${newUser.name} as ${newUser.role}!`, 'success');
  };

  // Media simulation
  const [newMediaName, setNewMediaName] = useState('');
  const [newMediaUrl, setNewMediaUrl] = useState('');

  const handleUploadMedia = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMediaName || !newMediaUrl) return;
    const item: MediaAsset = {
      id: `med-${Date.now()}`,
      fileName: newMediaName,
      url: newMediaUrl,
      mimeType: 'image/webp',
      uploadedAt: new Date().toISOString()
    };
    onUpdateMedia([item, ...mediaAssets]);
    setNewMediaName('');
    setNewMediaUrl('');
    showToast(`Upload successfully completed! Path added to public library.`, 'success');
  };

  const handleDeleteMedia = (id: string) => {
    showConfirm({
      title: 'Delete Media Asset?',
      message: 'Are you sure you want to permanently delete this media component? This can break visual placeholders if the file is in active use.',
      confirmText: 'Delete Asset',
      onConfirm: () => {
        onUpdateMedia(mediaAssets.filter(m => m.id !== id));
        showToast('Media file deleted.', 'success');
      }
    });
  };

  const currentSessionEmail = React.useMemo(() => {
    try {
      const raw = localStorage.getItem('samaxon_admin_user') || localStorage.getItem('samaxon_current_admin');
      if (raw) {
        const parsed = JSON.parse(raw);
        return String(parsed?.email || '').toLowerCase().trim();
      }
    } catch {}
    return '';
  }, []);

  const isCurrentUser = (u: AdminUser) =>
    (currentSessionEmail && u.email.toLowerCase().trim() === currentSessionEmail) ||
    (u.role === 'Super Admin' && adminUsers.filter((x) => x.role === 'Super Admin' && x.status === 'Active').length <= 1);

  const handleTeamMemberToggle = (id: string) => {
    const target = adminUsers.find((u) => u.id === id);
    if (!target) return;
    if (target.status === 'Active' && isCurrentUser(target)) {
      showToast('You cannot disable your own account or the last active Owner.', 'error');
      return;
    }
    onUpdateAdminUsers(adminUsers.map(u => {
      if (u.id === id) {
        const nextStatus = u.status === 'Active' ? 'Disabled' : 'Active';
        return { ...u, status: nextStatus };
      }
      return u;
    }));
  };

  const handleRoleChange = (id: string, role: any) => {
    const target = adminUsers.find((u) => u.id === id);
    if (!target) return;
    if (isCurrentUser(target) && role !== 'Super Admin') {
      showToast('You cannot demote yourself or the last active Owner.', 'error');
      return;
    }
    onUpdateAdminUsers(adminUsers.map(u => {
      if (u.id === id) {
        return { ...u, role };
      }
      return u;
    }));
  };

  // Copy helper
  const handleCopy = (url: string) => {
    navigator.clipboard.writeText(url);
    setCopiedUrl(url);
    setTimeout(() => setCopiedUrl(null), 1500);
  };

  // Filtering activity logs
  const filteredAudits = activityLogs.filter(log => {
    const matchesKeyword = 
      log.adminUserName.toLowerCase().includes(searchAudit.toLowerCase()) ||
      log.description.toLowerCase().includes(searchAudit.toLowerCase()) ||
      log.actionType.toLowerCase().includes(searchAudit.toLowerCase()) ||
      log.entityType.toLowerCase().includes(searchAudit.toLowerCase());

    if (!matchesKeyword) return false;

    if (auditEventFilter === 'ALL') return true;
    const action = (log.actionType || '').toUpperCase();
    if (auditEventFilter === 'LOGIN') return action.includes('LOGIN') || action.includes('AUTH') || action.includes('SESSION');
    if (auditEventFilter === 'UPDATE') return action.includes('UPDATE') || action.includes('EDIT') || action.includes('MODIFY') || action.includes('SERVICE') || action.includes('PORTFOLIO');
    if (auditEventFilter === 'LEAD') return action.includes('LEAD') || action.includes('APPLICANT') || action.includes('CAREER') || action.includes('SHORTLIST');
    if (auditEventFilter === 'PAGE_VIEW') return action.includes('PAGE_VIEW') || action.includes('VIEW') || action.includes('VISIT');
    if (auditEventFilter === 'SETTINGS') return action.includes('SETTING') || action.includes('CONFIG') || action.includes('BRAND');
    if (auditEventFilter === 'BOT') return action.includes('BOT') || action.includes('CRAWL') || action.includes('SECURITY');
    return true;
  });

  const AUDIT_PAGE_SIZE = 12;
  const auditTotalPages = Math.max(1, Math.ceil(filteredAudits.length / AUDIT_PAGE_SIZE));
  const paginatedAudits = filteredAudits.slice((auditCurrentPage - 1) * AUDIT_PAGE_SIZE, auditCurrentPage * AUDIT_PAGE_SIZE);

  return (
    <div className="space-y-6" id="system-settings-manager">
      
      {/* Title Subheader */}
      <div className="s3d-card p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-[10px] font-mono uppercase text-[#4F46E5] tracking-widest font-bold">Platform &amp; Identity Core</span>
          <h2 className="font-display text-2xl font-extrabold text-[#14171F] tracking-tight mt-0.5">Systems Remote Control</h2>
        </div>

        {/* System Subtab Navigator */}
        <div className="relative max-w-full overflow-x-auto scrollbar-none py-1">
          <div className="flex flex-nowrap items-center bg-[#E9ECF1] shadow-[var(--shadow-recessed)] p-1.5 rounded-2xl text-xs font-semibold gap-1 whitespace-nowrap" id="system-sub-navigator">
            {[
              { id: 'brand', label: 'Brand Contact & SEO', icon: Globe },
              { id: 'alerts', label: 'Lead Alerts', icon: Bell },
              { id: 'analytics', label: 'Real Analytics', icon: BarChart2 },
              { id: 'team', label: 'Team & Roles', icon: Users },
              { id: 'botlogs', label: 'Webhooks & Crawlers', icon: ShieldAlert },
              { id: 'audit', label: 'Activity Audit Log', icon: History },
              { id: 'media', label: 'Media Assets', icon: Image }
            ].map(tab => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => changeSubTab(tab.id as any)}
                  className={`px-3.5 py-2 rounded-xl transition-all shrink-0 cursor-pointer flex items-center gap-1.5 ${
                    subTab === tab.id 
                      ? 'bg-white text-[#14171F] shadow-sm border border-white' 
                      : 'text-[#4A5264] hover:text-[#14171F]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5 shrink-0 text-[#4F46E5]" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* --- MEDIA MODULE SUB --- */}
      {subTab === 'media' && (
        <div className="space-y-6 text-left" id="subtab-media-view">
          <form onSubmit={handleUploadMedia} className="s3d-card p-5 space-y-4">
            <h4 className="font-display font-bold text-sm text-[#14171F]">Register Media Asset Path</h4>
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-5">
                <label className="text-xs font-semibold text-[#5B6475] block mb-1">Asset Name</label>
                <input 
                  type="text" 
                  placeholder="branding_vector_asset.webp"
                  value={newMediaName}
                  onChange={e => setNewMediaName(e.target.value)}
                  className="s3d-input w-full px-3 py-2 text-xs" 
                />
              </div>
              <div className="md:col-span-5">
                <label className="text-xs font-semibold text-[#5B6475] block mb-1">Image Web URL Source</label>
                <input 
                  type="text" 
                  placeholder="/assets/media/hero-banner.webp"
                  value={newMediaUrl}
                  onChange={e => setNewMediaUrl(e.target.value)}
                  className="s3d-input w-full px-3 py-2 text-xs" 
                />
              </div>
              <div className="md:col-span-2">
                <button 
                  type="submit"
                  className="w-full px-4 py-2.5 rounded-[14px] bg-[#5146D6] hover:bg-[#4338CA] text-white text-xs font-semibold flex items-center justify-center gap-1.5 shadow-[0_8px_18px_-4px_rgba(81,70,214,0.45)] transition-all cursor-pointer"
                >
                  <Upload className="w-3.5 h-3.5" />
                  Add Asset
                </button>
              </div>
            </div>
          </form>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-6 p-1">
            {mediaAssets.map(asset => (
              <div key={asset.id} className="s3d-card overflow-hidden flex flex-col justify-between group">
                <div className="aspect-video w-full overflow-hidden bg-[#E9ECF1] relative">
                  <img src={asset.url} alt={asset.fileName} className="object-cover w-full h-full group-hover:scale-105 transition-transform duration-300" />
                </div>
                <div className="p-4 space-y-3">
                  <div className="space-y-0.5">
                    <span className="text-xs font-bold text-[#14171F] block truncate">{asset.fileName}</span>
                    <span className="text-[10px] font-mono text-[#7C8598] block">{asset.mimeType}</span>
                  </div>

                  <div className="flex gap-2 text-xs font-semibold">
                    <button 
                      onClick={() => handleCopy(asset.url)}
                      className="s3d-btn-secondary px-2 py-1.5 text-[11px] cursor-pointer inline-flex items-center gap-1 w-full justify-center"
                    >
                      {copiedUrl === asset.url ? 'Copied' : 'Copy Link'}
                    </button>
                    <button 
                      onClick={() => handleDeleteMedia(asset.id)}
                      className="p-1.5 bg-[#F6F7FA] hover:bg-rose-50 border border-white text-[#7C8598] hover:text-rose-600 rounded-xl cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* --- LEAD ALERTS SUBTAB --- */}
      {subTab === 'alerts' && <LeadAlertsSection />}

      {/* --- ANALYTICS MODULE SUB --- */}
      {subTab === 'analytics' && (
        <div className="space-y-6 text-left" id="subtab-analytics-view">
          <div className="s3d-card p-6 space-y-6">
            <div>
              <h4 className="font-display font-bold text-base text-[#14171F]">Clean Production Analytics (De-Duplicated)</h4>
              <p className="text-xs text-[#5B6475] mt-0.5">
                Counts ONLY real visitors on <span className="font-mono font-semibold">samaxon.site</span> — excludes <span className="font-mono">/admin</span>, localhost, preview URLs, and duplicate hits within 30 minutes.
              </p>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Real Page Views', count: analyticsData.pageViews, rate: 'Production & de-duped' },
                { label: 'Unique Sessions', count: analyticsData.breakdown?.uniqueSessions ?? 0, rate: 'Distinct visitors' },
                { label: 'Form Submits', count: analyticsData.formSubmits, rate: 'Leads + applications' },
                { label: 'WhatsApp Clicks', count: analyticsData.whatsappClickouts, rate: 'Direct WhatsApp chat' }
              ].map(event => (
                <div key={event.label} className="bg-[#F6F7FA] border border-white rounded-2xl p-4">
                  <span className="text-xs font-semibold text-[#5B6475] block">{event.label}</span>
                  <span className="text-2xl font-bold font-display text-[#14171F] block mt-1 tabular-nums">{event.count}</span>
                  <span className="text-[11px] text-emerald-600 font-semibold block mt-0.5">● {event.rate}</span>
                </div>
              ))}
            </div>

            {analyticsData.breakdown && (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-[#E2E6EE] text-xs">
                <div className="p-3 bg-amber-50/70 rounded-xl border border-amber-200/70">
                  <span className="text-amber-800 font-semibold block">Preview / Localhost Filtered Out</span>
                  <span className="text-lg font-bold font-mono text-amber-900 tabular-nums">{analyticsData.breakdown.previewOrLocalCount}</span>
                </div>
                <div className="p-3 bg-indigo-50/70 rounded-xl border border-indigo-200/70">
                  <span className="text-indigo-800 font-semibold block">Admin Activity Filtered Out</span>
                  <span className="text-lg font-bold font-mono text-indigo-900 tabular-nums">{analyticsData.breakdown.adminEventCount}</span>
                </div>
                <div className="p-3 bg-rose-50/70 rounded-xl border border-rose-200/70">
                  <span className="text-rose-800 font-semibold block">Duplicate Page Views Removed</span>
                  <span className="text-lg font-bold font-mono text-rose-900 tabular-nums">{analyticsData.breakdown.duplicatePageViewsRemoved}</span>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- WEBHOOK AUTOMATIONS & BOT LOGS --- */}
      {subTab === 'botlogs' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 text-left" id="subtab-botlogs-view">
          {/* Webhook Transaction Logs */}
          <div className="lg:col-span-6 s3d-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-display font-bold text-base text-[#14171F]">Webhook Delivery Systems</h4>
                <p className="text-xs text-[#5B6475] mt-0.5">Real-time external postback bridges active inside Supabase</p>
              </div>
              <span className="px-2.5 py-1 bg-[#EEF2FF] text-[#4F46E5] rounded-full font-mono font-bold text-xs">
                {automationLogs.length} Records
              </span>
            </div>

            {automationLogs.length === 0 ? (
              <div className="py-12 text-center text-[#5B6475] border border-slate-200/70 rounded-2xl bg-[#F6F7FA] space-y-2">
                <AlertCircle className="w-7 h-7 text-[#4F46E5] mx-auto" />
                <p className="text-xs font-medium">No webhook delivery events logged yet.</p>
              </div>
            ) : (
              <div className="space-y-3 max-h-[550px] overflow-y-auto pr-1">
                {automationLogs.map(log => {
                  const payloadStr = renderPayload(log.payload);
                  const isExpanded = !!expandedWebhooks[log.id];
                  const statusRaw = (log.status || '').toLowerCase();
                  let statusBg = 'bg-slate-100 text-slate-700';
                  let statusLabel = log.status || 'Success';

                  if (statusRaw === 'success') {
                    statusBg = 'bg-emerald-50 border-emerald-200 text-emerald-700';
                    statusLabel = 'Success';
                  } else if (statusRaw === 'failed' || statusRaw === 'error') {
                    statusBg = 'bg-rose-50 border-rose-200 text-rose-700';
                    statusLabel = 'Failed';
                  }

                  let dateStr = 'Recent';
                  if (log.created_at) {
                    try {
                      const d = new Date(log.created_at);
                      if (!isNaN(d.getTime())) {
                        dateStr = d.toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' });
                      }
                    } catch {}
                  }

                  return (
                    <div key={log.id} className="bg-[#F6F7FA] border border-white rounded-2xl p-4 text-xs space-y-3">
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <strong className="text-[#14171F] font-display text-xs block">
                            {log.webhook_type || 'Webhook Dispatch'}
                          </strong>
                          <span className="text-[11px] text-[#7C8598] font-mono">{dateStr}</span>
                        </div>
                        <span className={`px-2.5 py-0.5 text-[10px] font-mono uppercase font-bold rounded-full border ${statusBg}`}>
                          {statusLabel}
                        </span>
                      </div>

                      <div className="flex items-center justify-between gap-4 pt-1">
                        <button 
                          onClick={() => toggleExpandWebhook(log.id)}
                          className="text-[#4F46E5] hover:underline font-semibold text-xs cursor-pointer"
                        >
                          {isExpanded ? 'Hide Payload' : 'Inspect Payload'}
                        </button>
                        <button 
                          onClick={() => handleCopyPayload(log.id, payloadStr)}
                          className="s3d-btn-secondary px-2.5 py-1 text-[11px] font-semibold inline-flex items-center gap-1 cursor-pointer"
                        >
                          <Copy className="w-3 h-3" />
                          {copiedWebhookId === log.id ? 'Copied!' : 'Copy JSON'}
                        </button>
                      </div>

                      <AnimatePresence>
                        {isExpanded && (
                          <motion.div 
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            exit={{ opacity: 0, height: 0 }}
                            className="overflow-hidden"
                          >
                            <pre className="p-3 bg-[#E9ECF1] text-[#14171F] font-mono text-[11px] leading-relaxed rounded-xl overflow-x-auto max-h-[240px]">
                              {payloadStr}
                            </pre>
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Crawler user agents tracking logs */}
          <div className="lg:col-span-6 s3d-card p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-display font-bold text-base text-[#14171F]">Recorded Crawler Visits</h4>
                <p className="text-xs text-[#5B6475] mt-0.5">Logged visits matching Googlebot, Bingbot &amp; AI crawler user-agents (best-effort log)</p>
              </div>
              <span className="px-2.5 py-1 bg-[#EEF2FF] text-[#4F46E5] rounded-full font-mono font-bold text-xs">
                {botVisits.length} Hits
              </span>
            </div>

            {botVisits.length === 0 ? (
              <div className="py-12 text-center text-[#5B6475] border border-slate-200/70 rounded-2xl bg-[#F6F7FA] space-y-2">
                <AlertCircle className="w-7 h-7 text-[#4F46E5] mx-auto" />
                <p className="text-xs font-medium">No crawler activity recorded yet.</p>
              </div>
            ) : (
              <div className="divide-y divide-[#E2E6EE] max-h-[550px] overflow-y-auto pr-1">
                {botVisits.map(bot => {
                  let dateStr = 'Just now';
                  if (bot.lastSeenAt) {
                    try {
                      const d = new Date(bot.lastSeenAt);
                      if (!isNaN(d.getTime())) {
                        dateStr = d.toLocaleString('en-IN', { dateStyle: 'short', timeStyle: 'short' });
                      }
                    } catch {}
                  }

                  return (
                    <div key={bot.id} className="py-3.5 space-y-2 text-xs">
                      <div className="flex justify-between items-start gap-3">
                        <div>
                          <span className="font-bold text-[#14171F] text-sm flex items-center gap-1.5">
                            <span className="w-2 h-2 bg-emerald-500 rounded-full inline-block" />
                            {bot.botName || 'Crawler Agent'}
                          </span>
                          <span className="text-[11px] text-[#5B6475] font-mono block">{bot.pagePath || '/'}</span>
                        </div>
                        <span className="px-2.5 py-0.5 bg-[#EEF2FF] text-[#4F46E5] text-[10px] font-mono font-bold rounded-lg">
                          {bot.category || 'Indexer'}
                        </span>
                      </div>
                      <div className="flex justify-between text-[11px] text-[#7C8598] font-mono">
                        <span>IP Hash: {bot.ipHash || 'masked'}</span>
                        <span>Seen: {dateStr}</span>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- ADMINS MANAGEMENT ROLES SYSTEM --- */}
      {subTab === 'team' && (
        <div className="space-y-5 text-left" id="subtab-team-view">
          <div className="s3d-card p-6 space-y-4">
            <div>
              <h4 className="font-display font-bold text-base text-[#14171F]">Team Members &amp; Access</h4>
              <p className="text-xs text-[#5B6475] mt-0.5">Owner = full control · Admin = daily ops · Editor = content only · Sales = leads only · Hiring = careers only · Viewer = read only. Self-disable/demotion is locked for safety.</p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-[#E2E6EE] text-[#5B6475] text-[11px] font-semibold text-left">
                    <th className="py-3 px-4">Name &amp; Email</th>
                    <th className="py-3 px-4">Access Level</th>
                    <th className="py-3 px-4">Status</th>
                    <th className="py-3 px-4">Last Login</th>
                    <th className="py-3 px-4 text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {adminUsers.map(user => {
                    const lockedSelf = isCurrentUser(user);
                    return (
                    <tr key={user.id} className="border-b border-[#E2E6EE]/60 hover:bg-[#F6F7FA]/60 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-bold text-[#14171F] flex items-center gap-1.5">
                          <span>{user.name}</span>
                          {lockedSelf && (
                            <span className="text-[10px] px-2 py-0.5 rounded-full bg-indigo-50 text-[#4F46E5] font-semibold">Protected</span>
                          )}
                        </div>
                        <div className="text-[11px] text-[#5B6475] font-mono">{user.email}</div>
                      </td>
                      <td className="py-3 px-4">
                        <CustomSelect 
                          value={user.role}
                          onChange={(val) => handleRoleChange(user.id, val as any)}
                          options={['Super Admin', 'Admin', 'Content Editor', 'Sales Manager', 'Career Manager', 'Viewer']}
                          className="w-44"
                        />
                      </td>
                      <td className="py-3 px-4">
                        <span className={`px-2.5 py-0.5 text-[10px] font-mono uppercase font-bold rounded-full ${
                          user.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-600'
                        }`}>
                          {user.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-[#5B6475]">
                        {user.lastLogin === 'Never' ? 'Never' : new Date(user.lastLogin).toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' })}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button 
                          disabled={lockedSelf && user.status === 'Active'}
                          onClick={() => handleTeamMemberToggle(user.id)}
                          title={lockedSelf ? 'Cannot disable your own account or the last active Owner' : undefined}
                          className={`px-3 py-1 text-xs font-semibold rounded-xl transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                            user.status === 'Active' ? 'bg-rose-50 text-rose-700 border border-rose-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          }`}
                        >
                          {user.status === 'Active' ? 'Disable' : 'Enable'}
                        </button>
                      </td>
                    </tr>
                  );})}
                </tbody>
              </table>
            </div>
          </div>

          {/* Add Team Member Entry Module */}
          <div className="s3d-card p-6 space-y-4">
            <div>
              <h4 className="font-display font-bold text-base text-[#14171F]">Register Additional Team Operator</h4>
              <p className="text-xs text-[#5B6475] mt-0.5">Authorize team members with granular role permissions</p>
            </div>
            
            <form onSubmit={handleAddNewMember} className="grid grid-cols-1 md:grid-cols-12 gap-4 items-end">
              <div className="md:col-span-3 col-span-12">
                <label className="text-xs font-semibold text-[#4A5264] block mb-1.5">Operator Name</label>
                <input 
                  type="text" 
                  required
                  placeholder="Full Name"
                  value={newMemberName}
                  onChange={e => setNewMemberName(e.target.value)}
                  className="s3d-input w-full px-3.5 py-2.5 text-xs" 
                />
              </div>
              <div className="md:col-span-3 col-span-12">
                <label className="text-xs font-semibold text-[#4A5264] block mb-1.5">Email Address</label>
                <input 
                  type="email" 
                  required
                  placeholder="operator@samaxon.site"
                  value={newMemberEmail}
                  onChange={e => setNewMemberEmail(e.target.value)}
                  className="s3d-input w-full px-3.5 py-2.5 text-xs" 
                />
              </div>
              <div className="md:col-span-2 col-span-12">
                <label className="text-xs font-semibold text-[#4A5264] block mb-1.5">Access Password</label>
                <div className="relative">
                  <input 
                    type={showNewMemberPassword ? "text" : "password"} 
                    required
                    placeholder="Min 6 chars"
                    value={newMemberPassword}
                    onChange={e => setNewMemberPassword(e.target.value)}
                    className="s3d-input w-full pl-3 pr-8 py-2.5 text-xs" 
                  />
                  <button
                    type="button"
                    onClick={() => setShowNewMemberPassword(prev => !prev)}
                    className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-slate-400 hover:text-indigo-600"
                  >
                    {showNewMemberPassword ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                  </button>
                </div>
              </div>
              <div className="md:col-span-2 col-span-12">
                <label className="text-xs font-semibold text-[#4A5264] block mb-1.5">Role</label>
                <CustomSelect 
                  value={newMemberRole}
                  onChange={val => setNewMemberRole(val as any)}
                  options={['Super Admin', 'Admin', 'Content Editor', 'Sales Manager', 'Career Manager', 'Viewer']}
                />
              </div>
              <div className="md:col-span-2 col-span-12">
                <button 
                  type="submit"
                  className="s3d-btn-primary w-full py-2.5 text-xs font-semibold cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <Users className="w-3.5 h-3.5" />
                  Add Operator
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MASTER BRAND CONTACT, WHATSAPP & SEO CONFIGS --- */}
      {subTab === 'brand' && (
        <form 
          onSubmit={e => { 
            e.preventDefault(); 
            onUpdateWebsiteSettings(localSettings);
            showToast('Studio contact, WhatsApp routing & global SEO settings saved!', 'success'); 
          }} 
          className="space-y-6 text-left" 
          id="subtab-brand-view"
        >
          <div className="s3d-card p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E6EE] pb-3">
              <div>
                <h3 className="font-display font-bold text-base text-[#14171F]">Studio Contact, WhatsApp &amp; Regional Routing</h3>
                <p className="text-xs text-[#5B6475]">
                  Note: To customize the live Navbar logo mark, zoom, and X/Y offsets, open <strong>Brand &amp; Navbar Studio</strong> in the left sidebar.
                </p>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5 text-xs">
              <div>
                <label className="text-xs font-semibold text-[#4A5264] block mb-1">Studio Brand Name</label>
                <input 
                  type="text" 
                  value={localSettings.brandName || ''}
                  onChange={e => setLocalSettings({ ...localSettings, brandName: e.target.value })}
                  className="s3d-input w-full px-3.5 py-2.5 font-semibold" 
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#4A5264] block mb-1">Primary Contact &amp; Founder Email</label>
                <input 
                  type="email" 
                  value={localSettings.contactEmail || ''}
                  placeholder="samaxonofficial@gmail.com"
                  onChange={e => setLocalSettings({ ...localSettings, contactEmail: e.target.value })}
                  className="s3d-input w-full px-3.5 py-2.5 font-semibold" 
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#4A5264] block mb-1">WhatsApp Business Number</label>
                <input 
                  type="text" 
                  value={localSettings.phoneWhatsapp || ''}
                  placeholder="+91 80768 74034"
                  onChange={e => setLocalSettings({ ...localSettings, phoneWhatsapp: e.target.value })}
                  className="s3d-input w-full px-3.5 py-2.5 font-semibold" 
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#4A5264] block mb-1">Direct Call Phone Number</label>
                <input 
                  type="text" 
                  value={localSettings.directPhone || ''}
                  placeholder="+91 80768 74034"
                  onChange={e => setLocalSettings({ ...localSettings, directPhone: e.target.value })}
                  className="s3d-input w-full px-3.5 py-2.5 font-semibold" 
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#4A5264] block mb-1">City &amp; Delivery Region</label>
                <input 
                  type="text" 
                  value={localSettings.cityRegion || ''}
                  placeholder="Delhi-NCR, India · Global Remote Delivery"
                  onChange={e => setLocalSettings({ ...localSettings, cityRegion: e.target.value })}
                  className="s3d-input w-full px-3.5 py-2.5 font-semibold" 
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#4A5264] block mb-1">Studio Location Label</label>
                <input 
                  type="text" 
                  value={localSettings.address || ''}
                  onChange={e => setLocalSettings({ ...localSettings, address: e.target.value })}
                  className="s3d-input w-full px-3.5 py-2.5 font-semibold" 
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#4A5264] block mb-1">Telegram Channel / Handle Link</label>
                <input 
                  type="text" 
                  value={localSettings.telegramLink || ''}
                  onChange={e => setLocalSettings({ ...localSettings, telegramLink: e.target.value })}
                  className="s3d-input w-full px-3.5 py-2.5 font-semibold" 
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#4A5264] block mb-1">LinkedIn Profile / Company Link</label>
                <input 
                  type="text" 
                  value={localSettings.linkedinLink || ''}
                  onChange={e => setLocalSettings({ ...localSettings, linkedinLink: e.target.value })}
                  className="s3d-input w-full px-3.5 py-2.5 font-semibold" 
                />
              </div>
            </div>
          </div>

          <div className="s3d-card p-6 space-y-4">
            <span className="text-xs font-bold text-[#4F46E5] block border-b border-[#E2E6EE] pb-2">Global SEO Meta &amp; Maintenance Controls</span>

            <div className="grid grid-cols-1 gap-4 text-xs">
              <div>
                <label className="text-xs font-semibold text-[#4A5264] block mb-1">Default Meta Title (50–60 chars optimal)</label>
                <input 
                  type="text" 
                  value={localSettings.defaultSeoTitle || ''}
                  onChange={e => setLocalSettings({ ...localSettings, defaultSeoTitle: e.target.value })}
                  className="s3d-input w-full px-3.5 py-2.5 font-semibold" 
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#4A5264] block mb-1">Default Meta Description</label>
                <textarea 
                  rows={2}
                  value={localSettings.defaultSeoDescription || ''}
                  onChange={e => setLocalSettings({ ...localSettings, defaultSeoDescription: e.target.value })}
                  className="s3d-input w-full px-3.5 py-2.5 font-semibold leading-relaxed" 
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[#E2E6EE] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="text-xs text-[#5B6475]">
                <strong>Public Status:</strong> {localSettings.maintenanceMode ? 'Maintenance Mode Enabled' : 'Live Public Production'}
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <button 
                  type="button"
                  onClick={() => {
                    const nextMaintenance = !localSettings.maintenanceMode;
                    const updated = { ...localSettings, maintenanceMode: nextMaintenance };
                    setLocalSettings(updated);
                    onUpdateWebsiteSettings(updated);
                    showToast(`Maintenance Mode is now ${nextMaintenance ? 'Active' : 'Inactive'}`, 'info');
                  }}
                  className={`px-4 py-2 border rounded-xl text-xs font-semibold cursor-pointer transition-all ${
                    localSettings.maintenanceMode 
                      ? 'bg-amber-100 text-amber-800 border-amber-300' 
                      : 's3d-btn-secondary'
                  }`}
                >
                  Toggle Maintenance Mode
                </button>
                <button 
                  type="submit"
                  className="s3d-btn-primary px-5 py-2 text-xs font-semibold cursor-pointer flex items-center gap-1.5"
                >
                  Save Brand &amp; SEO Settings
                </button>
              </div>
            </div>
          </div>

          {/* Live Announcement Bar Control */}
          <div className="s3d-card p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E6EE] pb-3">
              <div>
                <h3 className="font-display font-bold text-base text-[#14171F]">Live Announcement Bar</h3>
                <p className="text-xs text-[#5B6475]">
                  Display a slim top banner across the public site for offers, 48h demo slots, or updates.
                </p>
              </div>
              <button
                type="button"
                onClick={async () => {
                  const next = { ...announcement, enabled: !announcement.enabled };
                  setAnnouncement(next);
                  const res = await saveAnnouncementConfig(next);
                  if (res.savedToServer) {
                    showToast(
                      next.enabled
                        ? 'Announcement bar turned ON and saved to Supabase!'
                        : 'Announcement bar hidden and saved to Supabase.',
                      'success'
                    );
                  } else {
                    showToast(
                      res.errorMessage || 'Could not save announcement bar to Supabase.',
                      'error'
                    );
                  }
                }}
                className={`px-4 py-2 rounded-full text-xs font-bold transition-all cursor-pointer border ${
                  announcement.enabled
                    ? 'bg-emerald-600 text-white border-emerald-600'
                    : 'bg-[#F6F7FA] text-[#4A5264] border-slate-300'
                }`}
              >
                {announcement.enabled ? 'ON — Live on Site' : 'OFF — Hidden'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="md:col-span-2">
                <label className="text-xs font-semibold text-[#4A5264] block mb-1">Announcement Text</label>
                <input
                  type="text"
                  value={announcement.text}
                  onChange={(e) => setAnnouncement({ ...announcement, text: e.target.value })}
                  placeholder="Book a free 48-hour live demo for your website, app, or AI automation."
                  className="s3d-input w-full px-3.5 py-2.5 font-semibold"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#4A5264] block mb-1">Button / Link Label (optional)</label>
                <input
                  type="text"
                  value={announcement.linkLabel}
                  onChange={(e) => setAnnouncement({ ...announcement, linkLabel: e.target.value })}
                  placeholder="Request Demo"
                  className="s3d-input w-full px-3.5 py-2.5 font-semibold"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#4A5264] block mb-1">Link URL (e.g. /contact or https://...)</label>
                <input
                  type="text"
                  value={announcement.linkUrl}
                  onChange={(e) => setAnnouncement({ ...announcement, linkUrl: e.target.value })}
                  placeholder="/contact"
                  className="s3d-input w-full px-3.5 py-2.5 font-semibold"
                />
              </div>

              <div>
                <label className="text-xs font-semibold text-[#4A5264] block mb-1">Background Colour</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={announcement.bgColor}
                    onChange={(e) => setAnnouncement({ ...announcement, bgColor: e.target.value })}
                    className="w-10 h-10 rounded-lg border border-slate-200 cursor-pointer bg-white p-0.5"
                  />
                  <input
                    type="text"
                    value={announcement.bgColor}
                    onChange={(e) => setAnnouncement({ ...announcement, bgColor: e.target.value })}
                    className="s3d-input flex-1 px-3 py-2 font-mono font-semibold"
                  />
                </div>
              </div>

              <div>
                <label className="text-xs font-semibold text-[#4A5264] block mb-1">Text Colour</label>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={announcement.textColor}
                    onChange={(e) => setAnnouncement({ ...announcement, textColor: e.target.value })}
                    className="w-10 h-10 rounded-lg border border-slate-200 cursor-pointer bg-white p-0.5"
                  />
                  <input
                    type="text"
                    value={announcement.textColor}
                    onChange={(e) => setAnnouncement({ ...announcement, textColor: e.target.value })}
                    className="s3d-input flex-1 px-3 py-2 font-mono font-semibold"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold text-[#5B6475] block">Live Preview</span>
              <div
                style={{
                  backgroundColor: announcement.bgColor || '#0C2560',
                  color: announcement.textColor || '#FFFFFF',
                }}
                className="rounded-xl px-4 py-2.5 text-center text-xs font-semibold flex flex-wrap items-center justify-center gap-2"
              >
                <span>{announcement.text || 'Announcement preview text'}</span>
                {announcement.linkLabel && (
                  <span className="underline underline-offset-2 font-bold">{announcement.linkLabel} →</span>
                )}
              </div>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-[#E2E6EE]">
              <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#4A5264] cursor-pointer">
                <input
                  type="checkbox"
                  checked={announcement.dismissible}
                  onChange={(e) => setAnnouncement({ ...announcement, dismissible: e.target.checked })}
                  className="rounded border-slate-300"
                />
                <span>Allow visitors to dismiss</span>
              </label>

              <button
                type="button"
                onClick={async () => {
                  const res = await saveAnnouncementConfig(announcement);
                  if (res.savedToServer) {
                    showToast('Announcement bar saved to Supabase and synced live!', 'success');
                  } else {
                    showToast(
                      res.errorMessage || 'Could not save announcement bar to Supabase.',
                      'error'
                    );
                  }
                }}
                className="s3d-btn-primary px-5 py-2 text-xs font-semibold cursor-pointer"
              >
                Save Announcement Bar
              </button>
            </div>
          </div>
        </form>
      )}

      {/* --- AUDIT TIMELINE EVENT LOG MATRIX --- */}
      {subTab === 'audit' && (
        <div className="space-y-4 text-left" id="subtab-audit-view">
          <div className="s3d-card p-5 sm:p-6 space-y-4">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E2E6EE] pb-4">
              <div>
                <h4 className="font-display font-bold text-base text-[#14171F]">Chronological Activity Audit Log</h4>
                <p className="text-xs text-[#5B6475] mt-0.5">Administrative saves, lead status transitions &amp; authentication events</p>
              </div>
              <div className="flex items-center gap-2.5">
                <input 
                  type="text" 
                  placeholder="Filter activity logs..."
                  value={searchAudit}
                  onChange={e => {
                    setSearchAudit(e.target.value);
                    setAuditCurrentPage(1);
                  }}
                  className="s3d-input px-3.5 py-2 text-xs w-full sm:w-64" 
                />
              </div>
            </div>

            {/* Event Category Filter Rail */}
            <div className="flex items-center gap-1.5 overflow-x-auto scrollbar-none pb-1 text-xs font-semibold">
              {[
                { id: 'ALL', label: 'All Events' },
                { id: 'LOGIN', label: 'Sessions & Auth' },
                { id: 'UPDATE', label: 'Content Updates' },
                { id: 'LEAD', label: 'Leads & Careers' },
                { id: 'PAGE_VIEW', label: 'Page Traffic' },
                { id: 'SETTINGS', label: 'Brand & Config' },
                { id: 'BOT', label: 'Bot & Security' }
              ].map(cat => (
                <button
                  key={cat.id}
                  onClick={() => {
                    setAuditEventFilter(cat.id as any);
                    setAuditCurrentPage(1);
                  }}
                  className={`px-3.5 py-1.5 rounded-xl shrink-0 transition-all cursor-pointer ${
                    auditEventFilter === cat.id
                      ? 's3d-pill-indigo text-white'
                      : 'bg-[#F6F7FA] text-[#4A5264] border border-white hover:text-[#14171F]'
                  }`}
                >
                  {cat.label}
                </button>
              ))}
            </div>

            <div className="border border-[#E2E6EE] rounded-2xl overflow-hidden bg-[#F6F7FA]/60">
              <div className="max-h-[420px] overflow-y-auto overflow-x-auto">
                <table className="w-full text-left text-xs whitespace-nowrap min-w-[600px]">
                  <thead className="sticky top-0 bg-[#E9ECF1] border-b border-[#E2E6EE] z-10">
                    <tr className="text-[#4A5264] font-semibold text-[11px]">
                      <th className="py-2.5 px-4">Operator</th>
                      <th className="py-2.5 px-4">Action Description</th>
                      <th className="py-2.5 px-4">Entity</th>
                      <th className="py-2.5 px-4 text-right">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedAudits.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="text-center py-12 text-[#5B6475]">
                          No audit records match the current filter.
                        </td>
                      </tr>
                    ) : (
                      paginatedAudits.map(log => (
                        <tr key={log.id} className="border-b border-[#E2E6EE]/60 hover:bg-white transition-colors">
                          <td className="py-3 px-4 font-bold text-[#14171F]">{log.adminUserName}</td>
                          <td className="py-3 px-4 text-[#4A5264] max-w-xs truncate pr-6">{log.description}</td>
                          <td className="py-3 px-4">
                            <span className="px-2.5 py-0.5 bg-[#EEF2FF] text-[#4F46E5] text-[10px] font-mono uppercase font-bold rounded-lg">
                              {log.entityType}
                            </span>
                          </td>
                          <td className="py-3 px-4 font-mono text-[#7C8598] text-right">
                            {new Date(log.createdAt).toLocaleString()}
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 text-xs text-[#5B6475]">
              <div>
                Showing <span className="font-bold text-[#14171F]">{paginatedAudits.length}</span> of{' '}
                <span className="font-bold text-[#14171F]">{filteredAudits.length}</span> logs
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  onClick={() => setAuditCurrentPage(p => Math.max(1, p - 1))}
                  disabled={auditCurrentPage <= 1}
                  className="s3d-btn-secondary px-3 py-1.5 text-xs font-semibold disabled:opacity-40 cursor-pointer"
                >
                  Previous
                </button>
                <span className="px-2 text-xs font-bold text-[#14171F]">
                  Page {auditCurrentPage} of {auditTotalPages}
                </span>
                <button
                  onClick={() => setAuditCurrentPage(p => Math.min(auditTotalPages, p + 1))}
                  disabled={auditCurrentPage >= auditTotalPages}
                  className="s3d-btn-secondary px-3 py-1.5 text-xs font-semibold disabled:opacity-40 cursor-pointer"
                >
                  Next
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
