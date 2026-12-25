import React, { useState, useEffect } from 'react';
import { 
  Search, ExternalLink, MessageSquare, Phone, Mail, Globe, 
  Trash2, RefreshCw, Check, User, X
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { WebsiteAuditLead } from '../../types';
import { supabaseService } from '../../utils/supabaseService';
import { useCustomUi } from '../../context/CustomUiContext';
import CustomSelect from '../ui/CustomSelect';
import SlidingPillTrack from '../ui/SlidingPillTrack';

interface AuditLeadsTabProps {
  onLeadCountChange?: (count: number) => void;
}

export default function AuditLeadsTab({ onLeadCountChange }: AuditLeadsTabProps) {
  const { showConfirm, showToast } = useCustomUi();
  const [leads, setLeads] = useState<WebsiteAuditLead[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState<'all' | 'new' | 'contacted' | 'in_progress' | 'fixed'>('all');
  const [priorityFilter, setPriorityFilter] = useState<'all' | 'urgent_48h' | 'high' | 'standard'>('all');
  const [selectedLead, setSelectedLead] = useState<WebsiteAuditLead | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);

  const fetchLeads = async () => {
    setLoading(true);
    try {
      const data = await supabaseService.getWebsiteAuditLeads();

      try {
        const { getAdminAuthHeaders } = await import('../../utils/supabaseSiteConfig');
        const headers = await getAdminAuthHeaders();
        const res = await fetch('/api/admin/audit-leads', { headers });
        const json = await res.json();
        if (json.success && Array.isArray(json.leads)) {
          const map = new Map<string, WebsiteAuditLead>();
          data.forEach(d => map.set(d.id, d));
          json.leads.forEach((l: any) => {
            const mapped: WebsiteAuditLead = {
              id: l.id,
              ticketNumber: l.ticket_number || l.ticketNumber || 'AUDIT-000',
              clientName: l.client_name || l.clientName || 'Prospect',
              businessName: l.business_name || l.businessName,
              email: l.email,
              phone: l.phone,
              websiteUrl: l.website_url || l.websiteUrl,
              auditType: l.audit_type || l.auditType || 'Full SEO, Speed & Security Audit',
              overallScore: l.overall_score || l.overallScore || 50,
              securityScore: l.security_score || l.securityScore || 50,
              seoScore: l.seo_score || l.seoScore || 50,
              codeScore: l.code_score || l.codeScore || 50,
              performanceScore: l.performance_score || l.performanceScore || 50,
              criticalIssuesCount: l.critical_issues_count || l.criticalIssuesCount || 0,
              warningIssuesCount: l.warning_issues_count || l.warningIssuesCount || 0,
              topIssues: l.top_issues || l.topIssues || [],
              missingKeywords: l.missing_keywords || l.missingKeywords || [],
              animationIssues: l.animation_issues || l.animationIssues || [],
              internalPages: l.internal_pages || l.internalPages || [],
              clientNotes: l.client_notes || l.clientNotes,
              priority: l.priority || 'standard',
              status: l.status || 'new',
              createdAt: l.created_at || l.createdAt || new Date().toISOString()
            };
            map.set(mapped.id, mapped);
          });
          const merged = Array.from(map.values()).sort(
            (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
          setLeads(merged);
          if (onLeadCountChange) onLeadCountChange(merged.filter(m => m.status === 'new').length);
          setLoading(false);
          return;
        }
      } catch {}

      setLeads(data);
      if (onLeadCountChange) onLeadCountChange(data.filter(m => m.status === 'new').length);
    } catch (err) {
      console.warn('Failed fetching audit leads:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLeads();
    const handleUpdate = () => fetchLeads();
    window.addEventListener('samaxon_audit_leads_updated', handleUpdate);
    return () => window.removeEventListener('samaxon_audit_leads_updated', handleUpdate);
  }, []);

  const handleUpdateStatus = async (lead: WebsiteAuditLead, nextStatus: WebsiteAuditLead['status']) => {
    setIsUpdating(true);
    const updated = { ...lead, status: nextStatus };
    try {
      await supabaseService.upsertWebsiteAuditLead(updated);
      try {
        const { getAdminAuthHeaders } = await import('../../utils/supabaseSiteConfig');
        const headers = await getAdminAuthHeaders();
        await fetch(`/api/admin/audit-leads/${lead.id}`, {
          method: 'PATCH',
          headers,
          body: JSON.stringify({ status: nextStatus })
        });
      } catch {}

      setLeads(prev => prev.map(l => l.id === lead.id ? updated : l));
      if (selectedLead?.id === lead.id) {
        setSelectedLead(updated);
      }
      showToast(`Ticket status updated to ${nextStatus.replace('_', ' ')}.`, 'success');
    } catch (err) {
      console.error('Failed to update lead status:', err);
    } finally {
      setIsUpdating(false);
    }
  };

  const handleDelete = (leadId: string) => {
    showConfirm({
      title: 'Delete Audit Ticket',
      message: 'Are you sure you want to delete this website audit ticket? This action cannot be undone.',
      confirmText: 'Delete Ticket',
      cancelText: 'Cancel',
      onConfirm: async () => {
        try {
          await supabaseService.deleteWebsiteAuditLead(leadId);
          try {
            const { getAdminAuthHeaders } = await import('../../utils/supabaseSiteConfig');
            const headers = await getAdminAuthHeaders();
            await fetch(`/api/admin/audit-leads/${leadId}`, { method: 'DELETE', headers });
          } catch {}
          setLeads(prev => prev.filter(l => l.id !== leadId));
          if (selectedLead?.id === leadId) setSelectedLead(null);
          showToast('Audit ticket removed.', 'success');
        } catch (err) {
          console.error('Failed to delete lead:', err);
        }
      }
    });
  };

  const filteredLeads = leads.filter(lead => {
    const matchesSearch = 
      (lead.clientName || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (lead.websiteUrl || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (lead.ticketNumber || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (lead.email || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
      (lead.phone || '').toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === 'all' || lead.status === statusFilter;
    const matchesPriority = priorityFilter === 'all' || lead.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesPriority;
  });

  const urgentCount = leads.filter(l => l.priority === 'urgent_48h' && l.status !== 'fixed').length;
  const newCount = leads.filter(l => l.status === 'new').length;
  const fixedCount = leads.filter(l => l.status === 'fixed').length;

  const getStatusBadge = (status: string) => {
    switch ((status || 'new').toLowerCase()) {
      case 'new':
        return 'bg-[linear-gradient(135deg,#7CC4FA_0%,#38BDF8_100%)] text-sky-950 shadow-[0_4px_10px_-2px_rgba(56,189,248,0.28)]';
      case 'contacted':
        return 'bg-[linear-gradient(135deg,#7C6FF6_0%,#5B4CE4_100%)] text-white shadow-[0_4px_10px_-2px_rgba(99,85,232,0.3)]';
      case 'in_progress':
        return 'bg-[linear-gradient(135deg,#FBBF24_0%,#F59E0B_100%)] text-amber-950 shadow-[0_4px_10px_-2px_rgba(245,158,11,0.28)]';
      case 'fixed':
        return 'bg-[linear-gradient(135deg,#34D399_0%,#10B981_100%)] text-white shadow-[0_4px_10px_-2px_rgba(16,185,129,0.3)]';
      default:
        return 'bg-[#E9ECF1] text-[#5B6475]';
    }
  };

  const statusTabs = [
    { id: 'all', label: 'All Tickets', count: leads.length },
    { id: 'new', label: 'New', count: newCount },
    { id: 'contacted', label: 'Contacted', count: leads.filter(l => l.status === 'contacted').length },
    { id: 'in_progress', label: 'In Progress', count: leads.filter(l => l.status === 'in_progress').length },
    { id: 'fixed', label: 'Resolved', count: fixedCount },
  ] as const;

  return (
    <div className="space-y-5 text-left" id="audit-leads-tab">
      {/* Top Executive Bento Header */}
      <div className="bg-[#F6F7FA] border border-white/90 rounded-[28px] p-5 sm:p-6 shadow-[0_18px_38px_-10px_rgba(23,26,36,0.06),inset_0_1px_0_0_rgba(255,255,255,0.95)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs font-semibold text-[#6355E8] tracking-tight block">
            Diagnostic Funnel Submissions
          </span>
          <h2 className="font-display font-bold text-2xl sm:text-3xl text-[#171A24] tracking-tight flex items-center gap-2.5 mt-0.5">
            <span>Website Audit &amp; 48h Fix Requests</span>
            {newCount > 0 && (
              <span className="px-3 py-0.5 bg-[#6355E8] text-white rounded-full text-xs font-mono font-bold tabular-nums">
                {newCount} New
              </span>
            )}
          </h2>
          <p className="text-xs text-[#5B6475] mt-1">
            Live diagnostic tickets submitted from the Website Analyzer, SEO, Speed, and AEO/GEO Audit tools.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchLeads}
          disabled={loading}
          className="self-start sm:self-auto px-4 py-2 rounded-full bg-white hover:bg-[#E9ECF1] border border-slate-900/[0.08] text-[#171A24] text-xs font-semibold shadow-[0_4px_10px_-2px_rgba(23,26,36,0.05)] transition-all flex items-center gap-2 cursor-pointer"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-[#6355E8] ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Queue</span>
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-900/[0.06] p-4 rounded-[22px] shadow-[0_10px_24px_-6px_rgba(23,26,36,0.05)]">
          <span className="text-xs font-semibold text-[#5B6475] block">Total Tickets</span>
          <div className="text-2xl font-bold font-display text-[#171A24] my-1 tabular-nums">{leads.length}</div>
          <span className="text-[11px] text-[#8C96A8]">Audit diagnostic leads</span>
        </div>

        <div className="bg-white border border-slate-900/[0.06] p-4 rounded-[22px] shadow-[0_10px_24px_-6px_rgba(23,26,36,0.05)]">
          <span className="text-xs font-semibold text-rose-600 block">48-Hour Urgent SLA</span>
          <div className="text-2xl font-bold font-display text-rose-600 my-1 tabular-nums">{urgentCount}</div>
          <span className="text-[11px] text-[#5B6475]">Priority turnarounds</span>
        </div>

        <div className="bg-white border border-slate-900/[0.06] p-4 rounded-[22px] shadow-[0_10px_24px_-6px_rgba(23,26,36,0.05)]">
          <span className="text-xs font-semibold text-sky-600 block">Pending Triage</span>
          <div className="text-2xl font-bold font-display text-sky-600 my-1 tabular-nums">{newCount}</div>
          <span className="text-[11px] text-[#5B6475]">Awaiting engineer outreach</span>
        </div>

        <div className="bg-white border border-slate-900/[0.06] p-4 rounded-[22px] shadow-[0_10px_24px_-6px_rgba(23,26,36,0.05)]">
          <span className="text-xs font-semibold text-emerald-600 block">Resolved &amp; Fixed</span>
          <div className="text-2xl font-bold font-display text-emerald-600 my-1 tabular-nums">{fixedCount}</div>
          <span className="text-[11px] text-[#5B6475]">Completed remediations</span>
        </div>
      </div>

      {/* Zero-Glitch Sliding Soft-3D Status Filter Pill Bar */}
      <SlidingPillTrack
        items={statusTabs.map((tab) => {
          const isActive = statusFilter === tab.id;
          return {
            id: tab.id,
            label: tab.label,
            badge: (
              <span
                className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold tabular-nums ${
                  isActive ? 'bg-[#6355E8] text-white' : 'bg-white/80 text-[#5B6475]'
                }`}
              >
                {tab.count}
              </span>
            ),
          };
        })}
        activeId={statusFilter}
        onChange={setStatusFilter}
        ariaLabel="Filter audit leads by status"
        insetY={6}
        trackClassName="inline-flex w-fit max-w-full items-center gap-1.5 overflow-x-auto p-1.5 bg-[#E9ECF1] rounded-full border border-slate-900/[0.05] shadow-[inset_0_2px_4px_rgba(15,23,42,0.05)]"
        pillClassName="rounded-full bg-white shadow-[0_4px_12px_-2px_rgba(23,26,36,0.08)]"
        buttonClassName="px-4 py-2 rounded-full text-xs font-semibold gap-2"
        activeButtonClassName="text-[#171A24]"
        inactiveButtonClassName="text-[#5B6475] hover:text-[#171A24]"
      />

      {/* Search & Priority Filter Bar */}
      <div className="bg-white border border-slate-900/[0.06] p-4 rounded-[22px] shadow-[0_10px_24px_-6px_rgba(23,26,36,0.05)] flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#8C96A8] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by client name, website URL, phone, or ticket #..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-[#E9ECF1] focus:bg-white border border-slate-900/[0.06] focus:border-[#6355E8] rounded-[14px] text-xs font-semibold text-[#171A24] placeholder:text-[#8C96A8] outline-none"
          />
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          <div className="w-44">
            <CustomSelect
              value={priorityFilter}
              onChange={val => setPriorityFilter(val as any)}
              options={[
                { value: 'all', label: 'All Priorities' },
                { value: 'urgent_48h', label: 'Urgent 48h SLA' },
                { value: 'high', label: 'High Priority' },
                { value: 'standard', label: 'Standard Priority' }
              ]}
              placeholder="Priority"
            />
          </div>
        </div>
      </div>

      {/* Tickets Bento Cards Grid */}
      <div>
        {loading ? (
          <div className="p-12 text-center text-xs font-semibold text-[#5B6475] bg-white rounded-[26px] border border-slate-900/[0.06]">
            <RefreshCw className="w-5 h-5 animate-spin mx-auto mb-2 text-[#6355E8]" />
            Loading audit diagnostic tickets...
          </div>
        ) : filteredLeads.length === 0 ? (
          <div className="p-12 text-center bg-white rounded-[26px] border border-slate-900/[0.06] space-y-2">
            <p className="font-display font-bold text-base text-[#171A24]">
              {leads.length === 0
                ? 'No audit fix tickets submitted yet'
                : 'No tickets match your current filters'}
            </p>
            <p className="text-xs text-[#5B6475] max-w-md mx-auto">
              {leads.length === 0
                ? 'Tickets submitted from the Website Analyzer, SEO, Speed, or AEO/GEO Audit tools will appear in this queue automatically.'
                : 'Try switching back to All Tickets or clearing your search and priority filter.'}
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {filteredLeads.map(lead => {
              const isSelected = selectedLead?.id === lead.id;
              const isUrgent = lead.priority === 'urgent_48h';

              return (
                <div
                  key={lead.id}
                  onClick={() => setSelectedLead(lead)}
                  className={`p-5 rounded-[22px] border transition-all cursor-pointer bg-white text-left flex flex-col justify-between space-y-4 shadow-[0_10px_24px_-6px_rgba(23,26,36,0.05)] hover:-translate-y-0.5 ${
                    isSelected 
                      ? 'border-[#6355E8] ring-2 ring-[#6355E8]/20' 
                      : 'border-slate-900/[0.06] hover:border-[#6355E8]/40'
                  }`}
                >
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2 border-b border-slate-900/[0.05] pb-2.5">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono font-bold text-xs text-[#171A24] tabular-nums">
                          #{lead.ticketNumber}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold uppercase ${
                          isUrgent ? 'bg-rose-500/15 text-rose-700' : 'bg-[#E9ECF1] text-[#5B6475]'
                        }`}>
                          {lead.priority.replace('_', ' ')}
                        </span>
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold capitalize ${getStatusBadge(lead.status)}`}>
                          {lead.status.replace('_', ' ')}
                        </span>
                      </div>

                      <span className="text-[11px] font-mono text-[#8C96A8] tabular-nums shrink-0">
                        {new Date(lead.createdAt).toLocaleString('en-IN', {
                          dateStyle: 'short',
                          timeStyle: 'short'
                        })}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-display font-bold text-sm text-[#171A24]">
                          {lead.clientName}
                        </span>
                        {lead.businessName && (
                          <span className="text-xs text-[#5B6475]">
                            ({lead.businessName})
                          </span>
                        )}
                      </div>

                      <div className="text-[11px] font-semibold text-[#5B6475]">
                        {lead.auditType || 'Full SEO, Speed & Security Audit'}
                      </div>

                      <div className="flex items-center gap-1.5 text-xs text-[#6355E8] font-mono break-all font-semibold">
                        <Globe className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{lead.websiteUrl}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-slate-900/[0.05]">
                    <div className="flex items-center gap-4">
                      <div>
                        <span className="text-[10px] text-[#5B6475] block">Health Score</span>
                        <span className={`font-display font-bold text-sm tabular-nums ${
                          lead.overallScore >= 80 ? 'text-emerald-600' : lead.overallScore >= 60 ? 'text-amber-600' : 'text-rose-600'
                        }`}>
                          {lead.overallScore}/100
                        </span>
                      </div>
                      {lead.criticalIssuesCount !== undefined && (
                        <div>
                          <span className="text-[10px] text-rose-600 block">Critical</span>
                          <span className="font-display font-bold text-sm text-rose-600 tabular-nums">
                            {lead.criticalIssuesCount}
                          </span>
                        </div>
                      )}
                    </div>

                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedLead(lead);
                      }}
                      className="px-3.5 py-1.5 rounded-full bg-[#F6F7FA] hover:bg-[#E9ECF1] border border-slate-900/[0.07] text-[#171A24] text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Inspect Ticket
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Elevated Slide-Over Audit Ticket Inspector Drawer */}
      <AnimatePresence>
        {selectedLead && (
          <div className="fixed inset-0 z-50 flex justify-end p-2 sm:p-4">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setSelectedLead(null)}
              className="absolute inset-0 bg-slate-950/35 backdrop-blur-xs"
            />
            <motion.div
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 28, stiffness: 280 }}
              data-lenis-prevent
              className="relative w-full max-w-2xl bg-white border border-slate-900/[0.08] rounded-[28px] p-6 sm:p-8 shadow-[0_24px_64px_-12px_rgba(23,26,36,0.22)] h-full text-left space-y-6 overflow-y-auto"
            >
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-900/[0.06] pb-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-xs font-semibold text-[#6355E8]">
                      Website Audit Ticket
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold uppercase ${
                      selectedLead.priority === 'urgent_48h' ? 'bg-rose-500/15 text-rose-700' : 'bg-[#E9ECF1] text-[#5B6475]'
                    }`}>
                      {selectedLead.priority.replace('_', ' ')}
                    </span>
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold capitalize ${getStatusBadge(selectedLead.status)}`}>
                      {selectedLead.status.replace('_', ' ')}
                    </span>
                  </div>
                  <h3 className="font-display font-bold text-2xl text-[#171A24] tabular-nums">
                    Ticket #{selectedLead.ticketNumber}
                  </h3>
                </div>

                <button
                  type="button"
                  onClick={() => setSelectedLead(null)}
                  aria-label="Close details"
                  className="w-9 h-9 rounded-full bg-[#F6F7FA] hover:bg-[#E9ECF1] text-[#5B6475] hover:text-[#171A24] flex items-center justify-center cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Client Coordinates & Website Property */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 bg-[#F6F7FA] rounded-[20px] border border-slate-900/[0.05] space-y-2">
                  <span className="text-xs font-semibold text-[#5B6475] block">
                    Client Coordinates
                  </span>
                  <div className="space-y-1.5 text-xs">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-[#6355E8] shrink-0" />
                      <span className="font-bold text-[#171A24] text-sm">{selectedLead.clientName}</span>
                      {selectedLead.businessName && <span className="text-[#5B6475]">({selectedLead.businessName})</span>}
                    </div>
                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-[#6355E8] shrink-0" />
                      <a href={`mailto:${selectedLead.email}`} className="text-[#171A24] hover:text-[#6355E8] font-mono">
                        {selectedLead.email}
                      </a>
                    </div>
                    <div className="flex items-center gap-2">
                      <Phone className="w-4 h-4 text-[#6355E8] shrink-0" />
                      <a href={`tel:${selectedLead.phone}`} className="text-[#171A24] hover:text-[#6355E8] font-mono tabular-nums">
                        {selectedLead.phone}
                      </a>
                    </div>
                  </div>
                </div>

                <div className="p-4 bg-[#F6F7FA] rounded-[20px] border border-slate-900/[0.05] space-y-2">
                  <span className="text-xs font-semibold text-[#5B6475] block">
                    Audited Web Property
                  </span>
                  <div className="space-y-2">
                    <a 
                      href={selectedLead.websiteUrl} 
                      target="_blank" 
                      rel="noopener noreferrer" 
                      className="text-xs text-[#6355E8] hover:underline font-mono font-bold flex items-center gap-1.5 break-all"
                    >
                      <Globe className="w-4 h-4 shrink-0" />
                      <span>{selectedLead.websiteUrl}</span>
                      <ExternalLink className="w-3.5 h-3.5 shrink-0" />
                    </a>
                    <div className="text-xs font-semibold text-[#171A24]">
                      Audit Type: <span className="text-[#6355E8]">{selectedLead.auditType || 'Full SEO, Speed & Security Audit'}</span>
                    </div>
                    <div className="text-[11px] font-mono text-[#5B6475] tabular-nums">
                      Submitted: {new Date(selectedLead.createdAt).toLocaleString('en-IN', {
                        dateStyle: 'medium',
                        timeStyle: 'short'
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Diagnostic Score Cards */}
              <div>
                <span className="text-xs font-bold text-[#171A24] block mb-2.5">
                  Diagnostic Category Scores
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-center">
                  {[
                    { label: 'Overall', val: selectedLead.overallScore },
                    { label: 'Security', val: selectedLead.securityScore },
                    { label: 'SEO', val: selectedLead.seoScore },
                    { label: 'Code', val: selectedLead.codeScore },
                    { label: 'Speed', val: selectedLead.performanceScore },
                  ].map((item) => (
                    <div key={item.label} className="p-3 bg-[#F6F7FA] rounded-[16px] border border-slate-900/[0.05]">
                      <span className="text-[11px] text-[#5B6475] block">{item.label}</span>
                      <span className={`font-display font-bold text-lg tabular-nums ${
                        item.val >= 80 ? 'text-emerald-600' : item.val >= 60 ? 'text-amber-600' : 'text-rose-600'
                      }`}>
                        {item.val}/100
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Remediations / Issues Checklist */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#171A24]">
                    Detected Issues ({selectedLead.topIssues?.length || 0})
                  </span>
                  <span className="text-xs font-mono text-rose-600 font-semibold tabular-nums">
                    {selectedLead.criticalIssuesCount || 0} Critical · {selectedLead.warningIssuesCount || 0} Warnings
                  </span>
                </div>
                <div data-lenis-prevent className="space-y-2.5 max-h-64 overflow-y-auto pr-1 border border-slate-900/[0.06] rounded-[18px] p-3 bg-[#F6F7FA]">
                  {selectedLead.topIssues && selectedLead.topIssues.length > 0 ? (
                    selectedLead.topIssues.map((issue: any, iIdx: number) => (
                      <div key={iIdx} className="p-3.5 bg-white rounded-[14px] border border-slate-900/[0.05] text-xs space-y-1.5">
                        <div className="flex items-center justify-between gap-2 flex-wrap">
                          <span className="font-bold text-[#171A24]">{issue.title}</span>
                          <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono uppercase font-semibold ${
                            issue.severity === 'critical' ? 'bg-rose-500/15 text-rose-700' : 'bg-amber-500/15 text-amber-800'
                          }`}>
                            {issue.severity}
                          </span>
                        </div>
                        {issue.description && (
                          <p className="text-xs text-[#5B6475] leading-relaxed">
                            {issue.description}
                          </p>
                        )}
                        {issue.recommendation && (
                          <p className="text-xs font-mono text-[#6355E8] bg-[#F6F7FA] p-2.5 rounded-[10px]">
                            Fix: {issue.recommendation}
                          </p>
                        )}
                      </div>
                    ))
                  ) : (
                    <div className="text-xs text-[#5B6475] p-4 text-center">
                      General performance and SEO optimization requested.
                    </div>
                  )}
                </div>
              </div>

              {selectedLead.clientNotes && (
                <div className="space-y-1.5">
                  <span className="text-xs font-bold text-[#171A24] block">
                    Client Notes
                  </span>
                  <p className="text-xs text-[#171A24] bg-[#F6F7FA] p-4 rounded-[18px] border border-slate-900/[0.05] leading-relaxed">
                    {selectedLead.clientNotes}
                  </p>
                </div>
              )}

              {/* Actions & WhatsApp Outreach */}
              <div className="pt-4 border-t border-slate-900/[0.06] space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <span className="text-xs font-bold text-[#171A24] block">
                      Update Workflow State
                    </span>
                    <div className="flex items-center gap-2 flex-wrap">
                      {[
                        { id: 'new', label: 'New' },
                        { id: 'contacted', label: 'Contacted' },
                        { id: 'in_progress', label: 'In Progress' },
                        { id: 'fixed', label: 'Resolved' }
                      ].map(st => (
                        <button
                          key={st.id}
                          type="button"
                          disabled={isUpdating}
                          onClick={() => handleUpdateStatus(selectedLead, st.id as any)}
                          className={`py-2 px-3.5 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                            selectedLead.status === st.id
                              ? 'bg-[#6355E8] text-white shadow-[0_6px_14px_-4px_rgba(99,85,232,0.4)]'
                              : 'bg-[#E9ECF1] hover:bg-[#dfe3eb] text-[#171A24]'
                          }`}
                        >
                          {st.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleDelete(selectedLead.id)}
                    className="py-2 px-4 text-rose-600 hover:bg-rose-50 border border-rose-200 text-xs font-semibold rounded-full transition-all flex items-center gap-1.5 cursor-pointer self-start sm:self-end"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Ticket</span>
                  </button>
                </div>

                <a
                  href={`https://wa.me/${(selectedLead.phone || '').replace(/[^0-9]/g, '')}?text=${encodeURIComponent(
                    `Hello ${selectedLead.clientName}, this is SamaXon Engineering regarding your Website Audit Request #${selectedLead.ticketNumber} for ${selectedLead.websiteUrl}. We have reviewed your diagnostic report and are ready to walk through the 48-hour remediation plan.`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3.5 rounded-full bg-[linear-gradient(135deg,#34D399_0%,#10B981_100%)] text-white font-semibold text-xs flex items-center justify-center gap-2 shadow-[0_12px_24px_-6px_rgba(16,185,129,0.4)] hover:-translate-y-0.5 transition-all"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Contact Client on WhatsApp</span>
                </a>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
