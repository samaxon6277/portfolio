import React, { useState, useEffect, useRef, Suspense, lazy } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Users, LayoutDashboard, FileSpreadsheet, Briefcase, LogOut, Lock, Mail,
  Shield, Home, RefreshCw, Eye, EyeOff, ExternalLink, X, Sliders, Crown,
  FolderEdit, Sparkles, Award, FileText, Globe, ShieldCheck, Image as ImageIcon,
  BarChart2, ShieldAlert, History, SearchCode, Bug, PanelLeftClose, PanelLeftOpen, Megaphone,
  MessageSquare
} from 'lucide-react';

import { Lead, CareerApplication, Service, PortfolioProject, Testimonial, BlogPost, MediaAsset, JobApplication } from '../types';
import { supabaseService, dbRoleToUi, uiRoleToDb } from '../utils/supabaseService';
import {
  supabase,
  isSupabaseConfigured,
  getMissingSupabaseEnvMessage,
  formatSupabaseAuthError,
} from '../utils/supabase';
import { useCustomUi } from '../context/CustomUiContext';
import { logger } from '../utils/logger';
import { SITE_CONFIG } from '../config/siteConfig';
import { DEFAULT_LEGAL_PAGES } from '../data/defaultLegalPages';
import CustomTooltip from '../components/ui/CustomTooltip';
import { SkeletonAdminDashboard } from '../components/ui/CustomLoadingState';
import SEO from '../components/SEO';
import AdminHeader from './admin/AdminHeader';
import { useScrollLock } from '../utils/useScrollLock';
import { classifyLeads, playLeadAlertChime } from '../utils/leadClassification';
import { getLocalLeadAlertConfig } from '../utils/leadAlertConfig';
import { analytics } from '../utils/analytics';
import {
  BrandNavbarConfig,
  BRAND_NAVBAR_UPDATED_EVENT,
  DEFAULT_BRAND_LOGO_URL,
  fetchBrandNavbarConfigFromSupabase,
  getBrandNavbarConfig,
  getResolvedPlacement,
  getLogoFrameStyles,
} from '../utils/brandNavbarConfig';
import {
  fetchServicesFromSupabase,
  saveServicesEverywhere,
  fetchPortfolioFromSupabase,
  savePortfolioEverywhere,
} from '../utils/useLiveSiteData';

// Strict Route-Level & Tab-Level Lazy Code Splitting for Admin Sub-Modules
const DashboardTab = lazy(() => import('./admin/DashboardTab'));
const LeadsTab = lazy(() => import('./admin/LeadsTab'));
const CareersTab = lazy(() => import('./admin/CareersTab'));
const ContentSettingsTab = lazy(() => import('./admin/ContentSettingsTab'));
const SystemSettingsTab = lazy(() => import('./admin/SystemSettingsTab'));
const ToolsControlTab = lazy(() => import('./admin/ToolsControlTab'));
const ToolsApiKeysSection = lazy(() => import('./admin/ToolsApiKeysSection'));
const UpdatesTab = lazy(() => import('./admin/UpdatesTab'));
const AuditLeadsTab = lazy(() => import('../components/admin/AuditLeadsTab'));
const NavbarStudio = lazy(() => import('../components/admin/NavbarStudio'));
const WebsiteAnalyzer = lazy(() => import('../components/tools/WebsiteAnalyzer'));
const ChatManagerTab = lazy(() => import('./admin/ChatManagerTab'));

function AdminTabSkeleton() {
  return <SkeletonAdminDashboard />;
}

export default function AdminPanel() {
  const navigate = useNavigate();
  const { showToast } = useCustomUi();
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [authLoading, setAuthLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [railCollapsed, setRailCollapsed] = useState(false);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);
  useScrollLock(mobileDrawerOpen);
  const [navSearchQuery, setNavSearchQuery] = useState('');
  const [systemSubTab, setSystemSubTab] = useState<'media' | 'analytics' | 'botlogs' | 'team' | 'brand' | 'audit' | 'profile' | 'alerts'>('brand');
  const [brandConfig, setBrandConfig] = useState<BrandNavbarConfig>(() => getBrandNavbarConfig());
  const seenLeadIdsRef = useRef<Set<string> | null>(null);
  const seenAuditIdsRef = useRef<Set<string> | null>(null);

  useEffect(() => {
    fetchBrandNavbarConfigFromSupabase().then((remote) => setBrandConfig(remote));
    const handleBrandUpdate = (e: Event) => {
      const custom = e as CustomEvent<BrandNavbarConfig>;
      setBrandConfig(custom.detail || getBrandNavbarConfig());
    };
    window.addEventListener(BRAND_NAVBAR_UPDATED_EVENT, handleBrandUpdate);
    window.addEventListener('storage', handleBrandUpdate);
    return () => {
      window.removeEventListener(BRAND_NAVBAR_UPDATED_EVENT, handleBrandUpdate);
      window.removeEventListener('storage', handleBrandUpdate);
    };
  }, []);
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState('');
  const [isSubmittingAuth, setIsSubmittingAuth] = useState(false);

  const [currentUser, setCurrentUser] = useState<{
    id: string;
    email: string;
    full_name: string;
    role: string;
  } | null>(null);

  const [leads, setLeads] = useState<Lead[]>([]);
  const [unreadAuditLeadsCount, setUnreadAuditLeadsCount] = useState<number>(0);
  const [jobApplications, setJobApplications] = useState<JobApplication[]>([]);
  const [services, setServices] = useState<Service[]>([]);
  const [portfolioProjects, setPortfolioProjects] = useState<PortfolioProject[]>([]);
  const [testimonials, setTestimonials] = useState<Testimonial[]>([]);
  const [blogs, setBlogs] = useState<BlogPost[]>([]);
  const [mediaAssets, setMediaAssets] = useState<MediaAsset[]>([]);
  const [botVisits, setBotVisits] = useState<any[]>([]);
  const [automationLogs, setAutomationLogs] = useState<any[]>([]);
  const [activityLogs, setActivityLogs] = useState<any[]>([]);
  const [adminUsers, setAdminUsers] = useState<any[]>([]);
  
  const [, setCareers] = useState<CareerApplication[]>([]);
  const [pageSections, setPageSections] = useState<any[]>([]);
  const [legalPages, setLegalPages] = useState<any>(() => {
    try {
      const saved = localStorage.getItem('samaxon_legal_pages_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        return {
          privacy: { ...DEFAULT_LEGAL_PAGES.privacy, ...(parsed?.privacy || {}), content: parsed?.privacy?.content?.trim() ? parsed.privacy.content : DEFAULT_LEGAL_PAGES.privacy.content },
          terms: { ...DEFAULT_LEGAL_PAGES.terms, ...(parsed?.terms || {}), content: parsed?.terms?.content?.trim() ? parsed.terms.content : DEFAULT_LEGAL_PAGES.terms.content },
          refund: { ...DEFAULT_LEGAL_PAGES.refund, ...(parsed?.refund || {}), content: parsed?.refund?.content?.trim() ? parsed.refund.content : DEFAULT_LEGAL_PAGES.refund.content },
        };
      }
    } catch {}
    return DEFAULT_LEGAL_PAGES;
  });
  const [websiteSettings, setWebsiteSettings] = useState<any>(() => {
    try {
      const stored = localStorage.getItem('samaxon_website_settings');
      if (stored) {
        return JSON.parse(stored);
      }
    } catch (e) {
      logger.warn('Failed to parse website settings from localStorage:', e);
    }
    return {
      brandName: SITE_CONFIG.name,
      logoUrl: '/assets/brand/samaxon-logo.webp?v=5',
      logoType: 'image',
      logoText: 'SamaXon',
      faviconUrl: '/favicon.ico?v=5',
      contactEmail: SITE_CONFIG.contactEmail,
      phoneWhatsapp: SITE_CONFIG.phoneWhatsapp,
      directPhone: SITE_CONFIG.phoneWhatsapp,
      cityRegion: 'Delhi-NCR, India · Global Delivery',
      telegramLink: SITE_CONFIG.social.telegram,
      linkedinLink: SITE_CONFIG.social.linkedin,
      instagramLink: SITE_CONFIG.social.instagram,
      address: `${SITE_CONFIG.address.street}, ${SITE_CONFIG.address.city}, ${SITE_CONFIG.address.region}, India`,
      defaultSeoTitle: `${SITE_CONFIG.name} | ${SITE_CONFIG.tagline}`,
      defaultSeoDescription: SITE_CONFIG.description,
      maintenanceMode: false,
      globalCtaText: 'Request 48h Live Demo',
      footerText: `© ${new Date().getFullYear()} ${SITE_CONFIG.legalName}. All rights reserved.`,
      statTotalProjects: '48h',
      statActiveClients: '95+',
      statTeamMembers: '51',
      statIndustriesServed: '100%',
      statYearsExperience: '24/7'
    };
  });

  const syncWithDatabase = async () => {
    try {
      const [
        dynamicProjects,
        dynamicServices,
        dynamicLeads,
        dynamicJobApps,
        dynamicTestimonials,
        dynamicBlogs,
        rawMembers,
        rawEvents,
        rawCrawlers,
        rawWebhooks
      ] = await Promise.all([
        fetchPortfolioFromSupabase(),
        fetchServicesFromSupabase(),
        supabaseService.getLeads(),
        supabaseService.getJobApplications(),
        supabaseService.getTestimonials(),
        supabaseService.getBlogs(),
        supabaseService.getTeamMembers(),
        supabaseService.fetchSiteEvents(),
        supabaseService.fetchCrawlerLogs(),
        supabaseService.fetchWebhookLogs()
      ]);

      setPortfolioProjects(dynamicProjects || []);
      setServices(
        (dynamicServices || []).map((srv) => ({
          ...srv,
          title: (srv.title || '').replace(/\bGraphic Designing\b/gi, 'Graphic Design').trim(),
        }))
      );
      setLeads(dynamicLeads || []);
      setJobApplications(dynamicJobApps || []);
      setTestimonials(dynamicTestimonials || []);
      setBlogs(dynamicBlogs || []);

      const leadClassMap = classifyLeads(dynamicLeads || []);
      const cleanLeadsCount = (dynamicLeads || []).filter(l => {
        const c = leadClassMap.get(l.id);
        return c && !c.isAuditTicket && !c.isTest && !c.isDuplicate && !c.isHidden;
      }).length;

      const alertCfg = getLocalLeadAlertConfig();
      const currentLeadIds = new Set((dynamicLeads || []).map(l => l.id));
      if (seenLeadIdsRef.current !== null && alertCfg.enabled) {
        const newArrivals = (dynamicLeads || []).filter(l => {
          const c = leadClassMap.get(l.id);
          return !seenLeadIdsRef.current!.has(l.id) && c && !c.isAuditTicket && !c.isTest && !c.isDuplicate;
        });
        if (newArrivals.length > 0) {
          const latest = newArrivals[0];
          const isPartner = (latest.serviceNeeded || '').toLowerCase().includes('partner');
          const shouldAlert = isPartner ? alertCfg.notifyOnPartner : alertCfg.notifyOnContact;
          if (shouldAlert) {
            if (alertCfg.inAdminToastEnabled) {
              showToast(
                `${latest.name} — ${latest.serviceNeeded || 'General Inquiry'}`,
                'success',
                'New Lead Received',
                7000
              );
            }
            if (alertCfg.soundEnabled) {
              playLeadAlertChime();
            }
          }
        }
      }
      seenLeadIdsRef.current = currentLeadIds;

      try {
        const auditLeads = await supabaseService.getWebsiteAuditLeads();
        const unreadCount = (auditLeads || []).filter(a => (a.status || 'new').toLowerCase() === 'new').length;
        setUnreadAuditLeadsCount(unreadCount);

        const currentAuditIds = new Set((auditLeads || []).map(a => a.id));
        if (seenAuditIdsRef.current !== null && alertCfg.enabled && alertCfg.notifyOnAudit) {
          const newAudits = (auditLeads || []).filter(a => !seenAuditIdsRef.current!.has(a.id));
          if (newAudits.length > 0) {
            const latestAudit = newAudits[0];
            if (alertCfg.inAdminToastEnabled) {
              showToast(
                `${latestAudit.clientName} — ${latestAudit.websiteUrl || 'Website Audit'}`,
                'success',
                'New Audit Ticket',
                7000
              );
            }
            if (alertCfg.soundEnabled) {
              playLeadAlertChime();
            }
          }
        }
        seenAuditIdsRef.current = currentAuditIds;
      } catch {}

      try {
        const { fetchWebsiteSettingsFromSupabase } = await import('../utils/websiteSettingsConfig');
        const remoteWs = await fetchWebsiteSettingsFromSupabase();
        if (remoteWs) {
          setWebsiteSettings((prev: any) => ({ ...prev, ...remoteWs }));
        }
      } catch {}

      try {
        const lpResp = await fetch('/api/site-config/legal_pages', { cache: 'no-store' });
        const lpJson = await lpResp.json().catch(() => null);
        if (lpJson?.data && typeof lpJson.data === 'object') {
          const remote = lpJson.data;
          const merged = {
            privacy: { ...DEFAULT_LEGAL_PAGES.privacy, ...(remote.privacy || {}), content: remote.privacy?.content?.trim() ? remote.privacy.content : DEFAULT_LEGAL_PAGES.privacy.content },
            terms: { ...DEFAULT_LEGAL_PAGES.terms, ...(remote.terms || {}), content: remote.terms?.content?.trim() ? remote.terms.content : DEFAULT_LEGAL_PAGES.terms.content },
            refund: { ...DEFAULT_LEGAL_PAGES.refund, ...(remote.refund || {}), content: remote.refund?.content?.trim() ? remote.refund.content : DEFAULT_LEGAL_PAGES.refund.content },
          };
          setLegalPages(merged);
          try { localStorage.setItem('samaxon_legal_pages_v1', JSON.stringify(merged)); } catch {}
        }
      } catch {}

      try {
        analytics.computeStatsFromDatabase(
          rawEvents || [],
          rawCrawlers || [],
          cleanLeadsCount,
          (dynamicJobApps || []).length
        );
      } catch {}

      const mappedAdmins = (rawMembers || []).map(m => ({
        id: m.id,
        name: m.full_name,
        email: m.email,
        role: dbRoleToUi(m.role),
        status: (m.status || '').toLowerCase() === 'active' ? 'Active' : 'Disabled',
        lastLogin: m.last_login || 'Never',
        createdAt: m.created_at
      }));
      setAdminUsers(mappedAdmins);

      const mappedBots = (rawCrawlers || []).map(l => {
        const botName = l.bot_name || 'Generic Bot';
        const userAgent = l.user_agent || 'Unknown';
        const normUA = userAgent.toLowerCase();
        const normName = botName.toLowerCase();
        let category = 'Unknown Bot';
        if (
          normName.includes('gptbot') || normUA.includes('gptbot') ||
          normName.includes('chatgpt') || normUA.includes('chatgpt') ||
          normName.includes('claude') || normUA.includes('claude') ||
          normName.includes('google-extended') || normUA.includes('google-extended') ||
          normName.includes('perplexity') || normUA.includes('perplexity')
        ) {
          category = 'AI Crawler Bot';
        } else if (normName.includes('google') || normUA.includes('google')) {
          category = 'Googlebot';
        } else if (normName.includes('bing') || normUA.includes('bing')) {
          category = 'Bingbot';
        } else if (normName.includes('telegram') || normName.includes('twitter') || normName.includes('facebook') || normUA.includes('whatsapp')) {
          category = 'Social Preview Bot';
        } else if (normName.includes('ahrefs') || normName.includes('semrush')) {
          category = 'SEO Tool Bot';
        }
        
        return {
          id: l.id,
          botName,
          category: category as any,
          userAgent,
          pagePath: l.page_url || '/',
          ipHash: l.ip_hash || 'unknown',
          visitCount: 1,
          lastSeenAt: l.created_at,
          createdAt: l.created_at
        };
      });
      setBotVisits(mappedBots);

      const mappedActivityLogs = (rawEvents || []).map(e => ({
        id: e.id,
        adminUserName: e.metadata?.name || e.metadata?.email || 'Visitor Session',
        adminUserRole: e.metadata?.role || 'Guest',
        actionType: (e.event_type || '').toUpperCase(),
        entityType: e.metadata?.page || 'Site Routing',
        entityId: e.id,
        description: `Triggered event: "${e.event_type}" from ${e.browser || 'Unknown'} Browser on ${e.device_type || 'Desktop'}. Ref: ${e.referrer || 'Direct'}. Path: ${e.page_url || '/'}`,
        createdAt: e.created_at,
        timestamp: e.created_at
      }));
      setActivityLogs(mappedActivityLogs);
      setAutomationLogs(rawWebhooks || []);
    } catch (err) {
      logger.warn('Sync failed to load real-time database elements:', err);
    }
  };

  useEffect(() => {
    const initializeAuth = async () => {
      setAuthLoading(true);
      try {
        const { data: { session } } = await supabase.auth.getSession();
        if (session && session.user) {
          const emailLower = session.user.email || '';
          const userId = session.user.id;

          const { data: match, error: fetchError } = await supabaseService.getTeamMemberByAuth(userId, emailLower);

          if (fetchError) {
            setLoginError('Authentication lookup failed. Please contact your system administrator.');
            await supabase.auth.signOut();
            return;
          }

          if (match) {
            const roleDb = (match.role || '').toLowerCase().trim();
            const allowedRoles = ['super_admin', 'admin', 'sales_manager', 'career_manager', 'content_editor', 'viewer'];
            
            if (!allowedRoles.includes(roleDb)) {
              setLoginError('Access denied: Admin role not authorized.');
              await supabase.auth.signOut();
            } else if (match.status && match.status.toLowerCase().trim() !== 'active') {
              setLoginError('Access denied: Account disabled.');
              await supabase.auth.signOut();
            } else {
              setCurrentUser({
                id: match.id,
                email: match.email,
                full_name: match.full_name,
                role: dbRoleToUi(match.role)
              });
              setIsAuthenticated(true);
              try {
                localStorage.setItem('samaxon_is_admin_browser', 'true');
              } catch {}
              
              await supabaseService.trackSiteEvent('admin_session_resume', {
                email: match.email,
                role: dbRoleToUi(match.role),
                name: match.full_name,
                is_admin: true
              });
            }
          } else {
            setLoginError('No authorized team member record found for this account.');
            await supabase.auth.signOut();
          }
        }
      } catch {
        logger.warn('Initial auth validation process encountered error');
      } finally {
        setAuthLoading(false);
      }
    };

    initializeAuth();

    const handleLocalTele = () => {
      syncWithDatabase();
    };
    window.addEventListener('samaxon_analytics_updated', handleLocalTele);
    return () => {
      window.removeEventListener('samaxon_analytics_updated', handleLocalTele);
    };
  }, []);

  useEffect(() => {
    if (!isAuthenticated) return;
    try {
      localStorage.setItem('samaxon_is_admin_browser', 'true');
    } catch {}
    syncWithDatabase();

    const handleRealtimeRefresh = () => {
      syncWithDatabase();
    };
    window.addEventListener('samaxon_leads_updated', handleRealtimeRefresh);
    window.addEventListener('samaxon_audit_leads_updated', handleRealtimeRefresh);
    const interval = window.setInterval(() => {
      syncWithDatabase();
    }, 30000);

    return () => {
      window.removeEventListener('samaxon_leads_updated', handleRealtimeRefresh);
      window.removeEventListener('samaxon_audit_leads_updated', handleRealtimeRefresh);
      window.clearInterval(interval);
    };
  }, [isAuthenticated]);

  const handleUpdateLead = async (updatedLead: Lead) => {
    const previousLead = leads.find((l) => l.id === updatedLead.id);
    // Instant optimistic UI update
    setLeads((prev) => prev.map((l) => (l.id === updatedLead.id ? updatedLead : l)));

    showToast(
      `Lead "${updatedLead.name}" updated to ${updatedLead.status}.`,
      'success',
      'Pipeline Updated',
      5000,
      previousLead
        ? {
            label: 'Undo change',
            onUndo: async () => {
              setLeads((prev) => prev.map((l) => (l.id === previousLead.id ? previousLead : l)));
              await supabaseService.upsertLead(previousLead);
              syncWithDatabase();
            },
          }
        : undefined
    );

    const success = await supabaseService.upsertLead(updatedLead);
    if (success) {
      await supabaseService.trackSiteEvent('update_lead_status', {
        email: currentUser?.email,
        name: currentUser?.full_name,
        role: currentUser?.role,
        leadId: updatedLead.id,
        nextStatus: updatedLead.status,
      });
      syncWithDatabase();
    } else if (previousLead) {
      setLeads((prev) => prev.map((l) => (l.id === previousLead.id ? previousLead : l)));
    }
  };

  const handleDeleteLead = async (leadId: string) => {
    const removedLead = leads.find((l) => l.id === leadId);
    // Instant optimistic removal
    setLeads((prev) => prev.filter((l) => l.id !== leadId));

    showToast(
      `Lead record removed from pipeline.`,
      'info',
      'Record Removed',
      5000,
      removedLead
        ? {
            label: 'Undo delete',
            onUndo: async () => {
              setLeads((prev) => [removedLead, ...prev]);
              await supabaseService.upsertLead(removedLead);
              syncWithDatabase();
            },
          }
        : undefined
    );

    const success = await supabaseService.deleteLead(leadId);
    if (success) {
      await supabaseService.trackSiteEvent('delete_lead', {
        email: currentUser?.email,
        name: currentUser?.full_name,
        role: currentUser?.role,
        leadId,
      });
      syncWithDatabase();
    } else if (removedLead) {
      setLeads((prev) => [removedLead, ...prev]);
    }
  };

  const handleUpdateJobApplication = async (updatedApp: JobApplication) => {
    const previousApp = jobApplications.find((c) => c.id === updatedApp.id);
    setJobApplications((prev) => prev.map((c) => (c.id === updatedApp.id ? updatedApp : c)));

    showToast(
      `Candidate "${updatedApp.full_name}" moved to ${updatedApp.status}.`,
      'success',
      'Application Updated',
      5000,
      previousApp
        ? {
            label: 'Undo change',
            onUndo: async () => {
              setJobApplications((prev) =>
                prev.map((c) => (c.id === previousApp.id ? previousApp : c))
              );
              await supabaseService.upsertJobApplication(previousApp);
              syncWithDatabase();
            },
          }
        : undefined
    );

    const success = await supabaseService.upsertJobApplication(updatedApp);
    if (success) {
      await supabaseService.trackSiteEvent('update_job_status', {
        email: currentUser?.email,
        name: currentUser?.full_name,
        role: currentUser?.role,
        appId: updatedApp.id,
        nextStatus: updatedApp.status,
      });
      syncWithDatabase();
    } else if (previousApp) {
      setJobApplications((prev) =>
        prev.map((c) => (c.id === previousApp.id ? previousApp : c))
      );
    }
  };

  const handleDeleteJobApplication = async (appId: string) => {
    const removedApp = jobApplications.find((c) => c.id === appId);
    setJobApplications((prev) => prev.filter((c) => c.id !== appId));

    showToast(
      `Candidate application archived.`,
      'info',
      'Application Removed',
      5000,
      removedApp
        ? {
            label: 'Undo delete',
            onUndo: async () => {
              setJobApplications((prev) => [removedApp, ...prev]);
              await supabaseService.upsertJobApplication(removedApp);
              syncWithDatabase();
            },
          }
        : undefined
    );

    const success = await supabaseService.deleteJobApplication(appId);
    if (success) {
      await supabaseService.trackSiteEvent('delete_job_application', {
        email: currentUser?.email,
        name: currentUser?.full_name,
        role: currentUser?.role,
        appId,
      });
      syncWithDatabase();
    } else if (removedApp) {
      setJobApplications((prev) => [removedApp, ...prev]);
    }
  };

  const handleUpdateServices = async (nextServices: Service[]) => {
    setServices(nextServices);
    const result = await saveServicesEverywhere(nextServices);
    if (result.savedToServer) {
      showToast('Services saved to Supabase and live on site.', 'success');
      await supabaseService.trackSiteEvent('update_all_services', {
        email: currentUser?.email,
        name: currentUser?.full_name,
        role: currentUser?.role
      });
    } else {
      showToast(
        result.errorMessage || 'Could not save services to Supabase right now. Please try again.',
        'error'
      );
    }
  };

  const handleUpdatePortfolio = async (nextPortfolio: PortfolioProject[]) => {
    setPortfolioProjects(nextPortfolio);
    const result = await savePortfolioEverywhere(nextPortfolio);
    if (result.savedToServer) {
      showToast('Portfolio items saved to Supabase and live on site.', 'success');
      await supabaseService.trackSiteEvent('update_all_portfolio', {
        email: currentUser?.email,
        name: currentUser?.full_name,
        role: currentUser?.role
      });
    } else {
      showToast(
        result.errorMessage || 'Could not save portfolio items to Supabase right now. Please try again.',
        'error'
      );
    }
  };

  const handleUpdateTestimonials = async (nextTest: Testimonial[]) => {
    const success = await supabaseService.upsertTestimonials(nextTest);
    if (success) {
      setTestimonials(nextTest);
      await supabaseService.trackSiteEvent('update_all_testimonials', {
        email: currentUser?.email,
        name: currentUser?.full_name,
        role: currentUser?.role
      });
      syncWithDatabase();
    }
  };

  const handleUpdatePageSections = (nextSections: any[]) => {
    setPageSections(nextSections);
  };

  const handleUpdateBlogs = async (nextBlogs: BlogPost[]) => {
    const success = await supabaseService.upsertBlogs(nextBlogs);
    if (success) {
      setBlogs(nextBlogs);
      await supabaseService.trackSiteEvent('update_all_blogs_and_insights', {
        email: currentUser?.email,
        name: currentUser?.full_name,
        role: currentUser?.role
      });
      syncWithDatabase();
    }
  };

  const handleUpdateLegalPages = async (nextPages: any) => {
    setLegalPages(nextPages);
    try {
      localStorage.setItem('samaxon_legal_pages_v1', JSON.stringify(nextPages));
    } catch {}
    try {
      const { getAdminAuthHeaders } = await import('../utils/supabaseSiteConfig');
      const headers = await getAdminAuthHeaders();
      const resp = await fetch('/api/site-config/legal_pages', {
        method: 'POST',
        headers,
        body: JSON.stringify(nextPages),
      });
      if (!resp.ok) {
        showToast('Saved locally, but could not sync legal policy to Supabase.', 'info');
      }
    } catch {}
  };

  const handleUpdateMedia = (nextMedia: MediaAsset[]) => {
    setMediaAssets(nextMedia);
  };

  const handleUpdateWebsiteSettings = async (nextSettings: any) => {
    setWebsiteSettings(nextSettings);
    try {
      const { saveWebsiteSettingsToSupabase } = await import('../utils/websiteSettingsConfig');
      const res = await saveWebsiteSettingsToSupabase(nextSettings);
      if (!res.savedToServer) {
        showToast(res.errorMessage || 'Could not save website settings to Supabase.', 'error');
      } else {
        showToast('Website settings saved to Supabase.', 'success');
      }
    } catch (e: any) {
      logger.warn('Failed to save website settings to Supabase:', e);
      showToast(e?.message || 'Failed to save website settings to Supabase.', 'error');
    }
  };

  const handleUpdateAdminUsers = async (nextUsers: any[]) => {
    try {
      for (const nextUser of nextUsers) {
        const found = adminUsers.find(u => u.id === nextUser.id);
        if (!found) {
          const passwordToUse = nextUser.password || 'SamaXonAdminSecurePassword123!';
          let finalId = nextUser.id;
          try {
            const { data: signUpData } = await supabase.auth.signUp({
              email: nextUser.email,
              password: passwordToUse
            });
            if (signUpData?.user?.id) {
              finalId = signUpData.user.id;
            }
          } catch {}

          const dbMemberObj = {
            id: finalId,
            full_name: nextUser.name,
            email: nextUser.email,
            role: uiRoleToDb(nextUser.role),
            status: nextUser.status === 'Active' ? 'active' : 'disabled',
            created_at: new Date().toISOString(),
            created_by: currentUser?.id
          };
          await supabaseService.upsertTeamMember(dbMemberObj);
        } else if (found.status !== nextUser.status || found.role !== nextUser.role) {
          const dbMemberObj = {
            id: nextUser.id,
            full_name: nextUser.name,
            email: nextUser.email,
            role: uiRoleToDb(nextUser.role),
            status: nextUser.status === 'Active' ? 'active' : 'disabled',
            created_at: found.createdAt || new Date().toISOString(),
            created_by: currentUser?.id
          };
          await supabaseService.upsertTeamMember(dbMemberObj);
        }
      }

      for (const oldUser of adminUsers) {
        const found = nextUsers.find(u => u.id === oldUser.id);
        if (!found) {
          await supabaseService.deleteTeamMember(oldUser.id);
        }
      }

      await supabaseService.trackSiteEvent('admin_rbac_matrix_changed', {
        email: currentUser?.email,
        name: currentUser?.full_name,
        role: currentUser?.role
      });
      
      const rawMembers = await supabaseService.getTeamMembers();
      const mappedAdmins = rawMembers.map(m => ({
        id: m.id,
        name: m.full_name,
        email: m.email,
        role: dbRoleToUi(m.role),
        status: (m.status || '').toLowerCase() === 'active' ? 'Active' : 'Disabled',
        lastLogin: m.last_login || 'Never',
        createdAt: m.created_at
      }));
      setAdminUsers(mappedAdmins);

      showToast('Team permissions updated in Supabase.', 'success');
    } catch {
      logger.error('Failed to update team members');
    }
  };

  const handleRefreshDatabase = async () => {
    try {
      await syncWithDatabase();
      showToast('Database synchronized with live Supabase records.', 'success');
    } catch {
      showToast('Failed to refresh data from Supabase.', 'error');
    }
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingAuth(true);
    setLoginError('');

    try {
      if (!isSupabaseConfigured) {
        throw new Error(getMissingSupabaseEnvMessage());
      }

      const emailLower = loginEmail.trim().toLowerCase();
      if (!emailLower || !loginPassword) {
        throw new Error('Please enter both your email address and password.');
      }

      const { data: signInData, error: signInError } = await supabase.auth.signInWithPassword({
        email: emailLower,
        password: loginPassword
      });

      if (signInError) {
        throw new Error(formatSupabaseAuthError(signInError));
      }

      const authUser = signInData?.user;
      if (!authUser) {
        throw new Error('Verification failed. Unable to establish session.');
      }

      const { data: match, error: fetchError } = await supabaseService.getTeamMemberByAuth(authUser.id, emailLower);

      if (fetchError) {
        await supabase.auth.signOut();
        throw new Error('Access verification failed. Check team_members RLS policy.');
      }

      if (!match) {
        await supabase.auth.signOut();
        throw new Error('No authorized team member record found for this user.');
      }

      const roleDb = (match.role || '').toLowerCase().trim();
      const allowedRoles = ['super_admin', 'admin', 'sales_manager', 'career_manager', 'content_editor', 'viewer'];
      
      if (!allowedRoles.includes(roleDb)) {
        await supabase.auth.signOut();
        throw new Error('Access denied: Unauthorized role.');
      }

      if (match.status && match.status.toLowerCase().trim() !== 'active') {
        await supabase.auth.signOut();
        throw new Error('Access denied: Account disabled.');
      }

      match.last_login = new Date().toISOString();
      await supabaseService.upsertTeamMember(match);

      setCurrentUser({
        id: match.id,
        email: match.email,
        full_name: match.full_name,
        role: dbRoleToUi(match.role)
      });
      setIsAuthenticated(true);
      try {
        localStorage.setItem('samaxon_is_admin_browser', 'true');
      } catch {}

      await supabaseService.trackSiteEvent('admin_completed_secure_login', {
        email: match.email,
        role: dbRoleToUi(match.role),
        name: match.full_name,
        is_admin: true
      });
    } catch (err: any) {
      setLoginError(formatSupabaseAuthError(err));
    } finally {
      setIsSubmittingAuth(false);
    }
  };

  const handleLogout = async () => {
    try {
      await supabaseService.trackSiteEvent('admin_disconnected_terminal', {
        email: currentUser?.email,
        name: currentUser?.full_name,
        role: currentUser?.role
      });
      await supabase.auth.signOut();
    } catch {
      logger.warn('Signout action failed');
    }
    setIsAuthenticated(false);
    setCurrentUser(null);
  };

  // Loading state — YouTube-style Soft-3D Executive Dashboard Skeleton (Zero Spinner)
  if (authLoading) {
    return (
      <div className="min-h-screen bg-[#EEF0F4] p-4 sm:p-6">
        <SEO 
          title="Administration Portal | SamaXon Digital Solutions" 
          description="Internal administrative control portal." 
          canonicalPath="/admin" 
          noindex={true} 
        />
        <SkeletonAdminDashboard />
      </div>
    );
  }

  // Auth Gate Screen — Calm Centered Soft-3D Floating White Card with Translucent 3D Glass Orb Accent
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#EEF0F4] flex items-center justify-center p-4 sm:p-6 relative overflow-hidden" id="admin-login-screen">
        <SEO 
          title="Executive Sign In | SamaXon Studio Admin" 
          description="Authenticated administrative gateway for SamaXon Digital Solutions." 
          canonicalPath="/admin" 
          noindex={true} 
        />

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
          className="w-full max-w-md bg-[#F6F7FA] border border-white/95 rounded-[32px] p-3 shadow-[0_24px_60px_-15px_rgba(23,26,36,0.1),0_4px_16px_-4px_rgba(23,26,36,0.04),inset_0_1px_0_0_rgba(255,255,255,1)] relative z-10 text-left"
        >
          <div className="bg-white rounded-[26px] p-7 sm:p-9 border border-slate-900/[0.06] shadow-[0_10px_24px_-6px_rgba(23,26,36,0.05),inset_0_1px_0_0_rgba(255,255,255,1)]">
            {/* Translucent 3D Glass Orb Accent (matching reference UI card right panel) */}
            <div className="flex flex-col items-center text-center mb-7">
              {(() => {
                const signInPlacement = getResolvedPlacement(brandConfig, 'signIn');
                const { containerStyle, imageStyle } = getLogoFrameStyles(signInPlacement);
                return (
                  <div
                    style={containerStyle}
                    className="mb-4 flex items-center justify-center relative shrink-0"
                  >
                    <img
                      src={brandConfig.logoUrl && brandConfig.logoUrl.length > 5 ? brandConfig.logoUrl : DEFAULT_BRAND_LOGO_URL}
                      alt={brandConfig.brandName || 'SamaXon'}
                      style={imageStyle}
                      onError={(e) => {
                        if (!e.currentTarget.src.endsWith(DEFAULT_BRAND_LOGO_URL)) {
                          e.currentTarget.src = DEFAULT_BRAND_LOGO_URL;
                        }
                      }}
                      className="w-full h-full object-contain"
                    />
                  </div>
                );
              })()}

              <span className="text-xs font-semibold text-[#6355E8] tracking-tight">
                SamaXon Digital Solutions
              </span>
              <h1 className="font-display text-2xl font-bold text-[#171A24] tracking-tight mt-1">
                Executive Workspace Sign In
              </h1>
              <p className="text-xs text-[#5B6475] mt-1">
                Sign in with your authorized studio credentials
              </p>
            </div>

            <form onSubmit={handleLoginSubmit} className="space-y-5">
              {!isSupabaseConfigured && !loginError && (
                <div className="p-3.5 bg-amber-50 border border-amber-200 text-amber-800 text-xs font-medium rounded-[16px] flex items-start gap-2.5">
                  <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-600" />
                  <span>{getMissingSupabaseEnvMessage()}</span>
                </div>
              )}

              {loginError && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.98 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold rounded-[16px] flex items-start gap-2.5"
                >
                  <Lock className="w-4 h-4 shrink-0 mt-0.5 text-rose-500" />
                  <span>{loginError}</span>
                </motion.div>
              )}

              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label htmlFor="admin-login-email" className="text-xs font-semibold text-[#171A24] block">
                    Studio Email
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8C96A8]">
                      <Mail className="w-4 h-4" strokeWidth={1.85} />
                    </span>
                    <input
                      id="admin-login-email"
                      type="email"
                      required
                      placeholder="name@samaxon.site"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full pl-10 pr-4 py-3 bg-[#E9ECF1] focus:bg-white border border-slate-900/[0.06] focus:border-[#6355E8] text-xs font-semibold text-[#171A24] rounded-[14px] outline-none transition-all placeholder:text-[#8C96A8]"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label htmlFor="admin-login-password" className="text-xs font-semibold text-[#171A24] block">
                    Password
                  </label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-[#8C96A8]">
                      <Lock className="w-4 h-4" strokeWidth={1.85} />
                    </span>
                    <input
                      id="admin-login-password"
                      type={showPassword ? 'text' : 'password'}
                      required
                      placeholder="••••••••"
                      value={loginPassword}
                      onChange={(e) => setLoginPassword(e.target.value)}
                      className="w-full pl-10 pr-10 py-3 bg-[#E9ECF1] focus:bg-white border border-slate-900/[0.06] focus:border-[#6355E8] text-xs font-semibold text-[#171A24] rounded-[14px] outline-none transition-all placeholder:text-[#8C96A8]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(prev => !prev)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                      className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-[#8C96A8] hover:text-[#171A24] cursor-pointer"
                    >
                      {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                    </button>
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={isSubmittingAuth}
                className="w-full py-3.5 rounded-full bg-[linear-gradient(135deg,#7C6FF6_0%,#5B4CE4_100%)] text-white text-xs font-semibold shadow-[0_12px_26px_-6px_rgba(99,85,232,0.45),inset_0_1px_0_rgba(255,255,255,0.35)] hover:-translate-y-0.5 active:scale-[0.98] transition-all cursor-pointer flex items-center justify-center gap-2 disabled:opacity-50"
              >
                <Shield className="w-4 h-4" strokeWidth={2} />
                <span>{isSubmittingAuth ? 'Signing In...' : 'Sign In to Dashboard'}</span>
              </button>

              <button
                type="button"
                onClick={() => navigate('/')}
                className="w-full py-2.5 rounded-full bg-[#F6F7FA] hover:bg-[#E9ECF1] text-[#5B6475] hover:text-[#171A24] text-xs font-semibold transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Home className="w-3.5 h-3.5 text-[#6355E8]" />
                <span>Return to Public Website</span>
              </button>
            </form>
          </div>
        </motion.div>
      </div>
    );
  }

  const leadClassifications = classifyLeads(leads);
  const unreadLeadsCount = leads.filter(l => {
    const cls = leadClassifications.get(l.id);
    if (!cls || cls.isAuditTicket || cls.isTest || cls.isDuplicate || cls.isHidden) return false;
    return (l.status || 'new').toLowerCase() === 'new';
  }).length;
  const unreadApplicantsCount = jobApplications.filter(j => (j.status || 'new').toLowerCase() === 'new').length;

  interface MenuItem {
    id: string;
    label: string;
    icon: any;
    badge?: number;
  }

  interface MenuGroup {
    category: string;
    items: MenuItem[];
  }

  const menuGroups: MenuGroup[] = [
    {
      category: 'Executive & Pipeline',
      items: [
        { id: 'dashboard', label: 'Overview & Analytics', icon: LayoutDashboard },
        { id: 'leads', label: 'Inquiries & Leads', icon: FileSpreadsheet, badge: unreadLeadsCount },
        { id: 'audit-leads', label: 'Audit Leads', icon: Bug, badge: unreadAuditLeadsCount },
        { id: 'careers', label: 'Careers & Hiring', icon: Briefcase, badge: unreadApplicantsCount },
      ]
    },
    {
      category: 'Brand, Content & Systems',
      items: [
        { id: 'navbar-studio', label: 'Brand & Navbar Studio', icon: Crown },
        { id: 'content', label: 'Website Content', icon: FolderEdit },
        { id: 'chat-faq', label: 'Chat & FAQs', icon: MessageSquare },
        { id: 'tools-updates', label: 'Tools & Updates', icon: Sliders },
        { id: 'system', label: 'System & Security', icon: ShieldCheck },
      ]
    }
  ];

  const filteredMenuGroups = navSearchQuery.trim()
    ? menuGroups
        .map(grp => ({
          ...grp,
          items: grp.items.filter(item =>
            item.label.toLowerCase().includes(navSearchQuery.toLowerCase())
          )
        }))
        .filter(grp => grp.items.length > 0)
    : menuGroups;

  const initials = currentUser?.full_name
    ? currentUser.full_name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase()
    : 'SA';

  const handleSelectNavTab = (tabId: string) => {
    if (tabId === 'logo-studio') {
      setActiveTab('navbar-studio');
      setMobileDrawerOpen(false);
      return;
    }
    if (['services', 'portfolio', 'testimonials', 'blogs', 'pages', 'legal'].includes(tabId)) {
      setActiveTab('content');
      setMobileDrawerOpen(false);
      return;
    }
    if (['tools', 'updates'].includes(tabId)) {
      setActiveTab('tools-updates');
      setMobileDrawerOpen(false);
      return;
    }
    if (['brand', 'media', 'analytics', 'botlogs', 'team', 'audit', 'bot-logs', 'activity-logs', 'alerts'].includes(tabId)) {
      const normalized =
        tabId === 'bot-logs' ? 'botlogs' : tabId === 'activity-logs' ? 'audit' : tabId;
      setSystemSubTab(normalized as any);
      setActiveTab('system');
      setMobileDrawerOpen(false);
      return;
    }
    setActiveTab(tabId);
    setMobileDrawerOpen(false);
  };

  return (
    <div className="min-h-screen lg:h-screen lg:overflow-hidden bg-[#EEF0F4] flex flex-col text-[#171A24] font-sans antialiased" id="admin-workspace-core">
      <SEO 
        title="Executive Dashboard | SamaXon Digital Solutions" 
        description="Internal administrative control portal." 
        canonicalPath="/admin" 
        noindex={true} 
      />

      {/* Hidden Semantic H1 for Accessibility & Screen Readers */}
      <h1 className="sr-only">SamaXon Digital Solutions Executive Admin Dashboard</h1>

      <div className="flex-1 flex min-h-0 overflow-hidden p-2 sm:p-3.5 gap-3.5">
        
        {/* Left Vertical Soft-3D Rail (Desktop >= 1024px) */}
        <aside
          className={`hidden lg:flex flex-col justify-between shrink-0 bg-white border border-white/95 rounded-[28px] shadow-[0_18px_38px_-10px_rgba(23,26,36,0.07),0_2px_6px_-1px_rgba(23,26,36,0.03),inset_0_1px_0_0_rgba(255,255,255,1)] transition-all duration-200 overflow-hidden ${
            railCollapsed ? 'w-[76px]' : 'w-64'
          }`}
        >
          {/* Rail Top Brand & Collapse Toggle */}
          <div className="p-3.5 border-b border-slate-900/[0.06] flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => handleSelectNavTab('navbar-studio')}
              className="flex items-center gap-2.5 min-w-0 text-left group cursor-pointer"
              title="Open Brand & Navbar Studio"
            >
              {(() => {
                const sidebarPlacement = getResolvedPlacement(brandConfig, 'adminSidebar');
                const { containerStyle, imageStyle } = getLogoFrameStyles(sidebarPlacement);
                return (
                  <div style={containerStyle} className="flex items-center justify-center shrink-0">
                    <img
                      src={brandConfig.logoUrl && brandConfig.logoUrl.length > 5 ? brandConfig.logoUrl : DEFAULT_BRAND_LOGO_URL}
                      alt={brandConfig.brandName || 'SamaXon'}
                      onError={(e) => {
                        if (!e.currentTarget.src.endsWith(DEFAULT_BRAND_LOGO_URL)) {
                          e.currentTarget.src = DEFAULT_BRAND_LOGO_URL;
                        }
                      }}
                      style={imageStyle}
                      className="w-full h-full object-contain"
                    />
                  </div>
                );
              })()}
              {!railCollapsed && (
                <div className="min-w-0 text-left">
                  <span className="font-display font-bold text-sm text-[#171A24] tracking-tight block truncate group-hover:text-[#6355E8] transition-colors">
                    {brandConfig.brandName || 'SamaXon'}
                  </span>
                  <span className="text-[11px] text-[#5B6475] block truncate">
                    Executive Studio
                  </span>
                </div>
              )}
            </button>

            <CustomTooltip content={railCollapsed ? 'Expand navigation rail' : 'Collapse to icon rail'} position="right">
              <button
                type="button"
                onClick={() => setRailCollapsed(prev => !prev)}
                aria-label={railCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
                className="w-8 h-8 rounded-full bg-[#F6F7FA] hover:bg-[#E9ECF1] text-[#5B6475] hover:text-[#171A24] flex items-center justify-center transition-colors cursor-pointer shrink-0"
              >
                {railCollapsed ? <PanelLeftOpen className="w-4 h-4" /> : <PanelLeftClose className="w-4 h-4" />}
              </button>
            </CustomTooltip>
          </div>

          {/* Scrollable 8-Item Consolidated Nav Rail */}
          <nav className="flex-1 overflow-y-auto p-2.5 space-y-4">
            {filteredMenuGroups.map(grp => (
              <div key={grp.category} className="space-y-1">
                {!railCollapsed && (
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8C96A8] px-3 block mb-1.5 text-left">
                    {grp.category}
                  </span>
                )}
                {grp.items.map(opt => {
                  const Icon = opt.icon;
                  const count = opt.badge || 0;
                  const isSelected = activeTab === opt.id;

                  const btn = (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => handleSelectNavTab(opt.id)}
                      aria-label={opt.label}
                      className={`w-full relative py-2.5 ${
                        railCollapsed ? 'px-0 justify-center' : 'px-3 justify-between'
                      } rounded-[16px] flex items-center text-xs font-semibold transition-all duration-150 cursor-pointer group ${
                        isSelected
                          ? 'text-[#171A24] bg-[#E9ECF1] border border-slate-900/[0.05] shadow-[inset_0_2px_4px_rgba(15,23,42,0.08),0_1px_0_rgba(255,255,255,0.9)]'
                          : 'text-[#5B6475] hover:text-[#171A24] hover:bg-[#F6F7FA]'
                      }`}
                    >
                      <div className="relative z-10 flex items-center gap-2.5 min-w-0">
                        <Icon
                          className={`w-4 h-4 shrink-0 transition-colors ${
                            isSelected ? 'text-[#6355E8]' : 'text-[#5B6475] group-hover:text-[#171A24]'
                          }`}
                          strokeWidth={1.85}
                        />
                        {!railCollapsed && (
                          <span className="truncate">{opt.label}</span>
                        )}
                      </div>
                      {!railCollapsed && count > 0 && (
                        <span
                          className={`relative z-10 px-2 py-0.5 rounded-full text-[10px] font-mono font-bold shrink-0 tabular-nums ${
                            isSelected
                              ? 'bg-[#6355E8] text-white'
                              : 'bg-[#6355E8]/10 text-[#6355E8]'
                          }`}
                        >
                          {count}
                        </span>
                      )}
                    </button>
                  );

                  return railCollapsed ? (
                    <CustomTooltip key={opt.id} content={opt.label} position="right" className="w-full">
                      {btn}
                    </CustomTooltip>
                  ) : (
                    btn
                  );
                })}
              </div>
            ))}
          </nav>
        </aside>

        {/* Mobile Slide-Out Soft-3D Navigation Drawer (< 1024px) */}
        <AnimatePresence>
          {mobileDrawerOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.2 }}
                onClick={() => setMobileDrawerOpen(false)}
                className="fixed inset-0 bg-slate-950/35 z-50 lg:hidden"
              />

              <motion.aside
                initial={{ x: '-100%' }}
                animate={{ x: 0 }}
                exit={{ x: '-100%' }}
                transition={{ type: 'spring', damping: 28, stiffness: 300 }}
                className="fixed inset-y-2 left-2 w-72 max-w-[86vw] bg-white rounded-[26px] border border-slate-900/[0.08] z-50 flex flex-col justify-between overflow-y-auto shadow-[0_24px_60px_-15px_rgba(23,26,36,0.22)] lg:hidden text-left"
              >
                <div>
                  <div className="p-4 border-b border-slate-900/[0.06] flex items-center justify-between">
                    <div className="flex items-center gap-2.5">
                      {(() => {
                        const drawerPlacement = getResolvedPlacement(brandConfig, 'adminSidebar');
                        const { containerStyle, imageStyle } = getLogoFrameStyles(drawerPlacement, {
                          sizeMultiplier: 0.9,
                        });
                        return (
                          <div style={containerStyle} className="flex items-center justify-center shrink-0">
                            <img
                              src={brandConfig.logoUrl && brandConfig.logoUrl.length > 5 ? brandConfig.logoUrl : DEFAULT_BRAND_LOGO_URL}
                              alt={brandConfig.brandName || 'SamaXon'}
                              style={imageStyle}
                              onError={(e) => {
                                if (!e.currentTarget.src.endsWith(DEFAULT_BRAND_LOGO_URL)) {
                                  e.currentTarget.src = DEFAULT_BRAND_LOGO_URL;
                                }
                              }}
                              className="w-full h-full object-contain"
                            />
                          </div>
                        );
                      })()}
                      <div>
                        <span className="font-display font-bold text-sm text-[#171A24] block">{brandConfig.brandName || 'SamaXon'}</span>
                        <span className="text-[10px] text-[#5B6475] block">Executive Studio</span>
                      </div>
                    </div>

                    <button
                      type="button"
                      onClick={() => setMobileDrawerOpen(false)}
                      aria-label="Close navigation drawer"
                      className="w-8 h-8 rounded-full bg-[#E9ECF1] text-[#171A24] flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="p-3 grid grid-cols-2 gap-2 border-b border-slate-900/[0.06]">
                    <a
                      href="/"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="py-2 px-3 rounded-full bg-[#F6F7FA] text-[#171A24] text-xs font-semibold flex items-center justify-center gap-1.5 border border-slate-900/[0.06]"
                    >
                      <ExternalLink className="w-3.5 h-3.5 text-[#6355E8]" />
                      <span>Live Site</span>
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileDrawerOpen(false);
                        navigate('/');
                      }}
                      className="py-2 px-3 rounded-full bg-[#F6F7FA] text-[#171A24] text-xs font-semibold flex items-center justify-center gap-1.5 border border-slate-900/[0.06] cursor-pointer"
                    >
                      <Home className="w-3.5 h-3.5 text-[#6355E8]" />
                      <span>Home</span>
                    </button>
                  </div>

                  <nav className="p-3 space-y-4">
                    {menuGroups.map(grp => (
                      <div key={grp.category} className="space-y-1">
                        <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8C96A8] px-2.5 block mb-1">
                          {grp.category}
                        </span>
                        {grp.items.map(opt => {
                          const Icon = opt.icon;
                          const count = opt.badge || 0;
                          const isSelected = activeTab === opt.id;
                          return (
                            <button
                              key={opt.id}
                              type="button"
                              onClick={() => handleSelectNavTab(opt.id)}
                              className={`w-full py-2.5 px-3 rounded-[14px] flex items-center justify-between text-xs font-semibold transition-all cursor-pointer ${
                                isSelected
                                  ? 'bg-[#E9ECF1] text-[#171A24] shadow-[inset_0_2px_4px_rgba(15,23,42,0.07)]'
                                  : 'text-[#5B6475] hover:text-[#171A24] hover:bg-[#F6F7FA]'
                              }`}
                            >
                              <div className="flex items-center gap-2.5">
                                <Icon className={`w-4 h-4 shrink-0 ${isSelected ? 'text-[#6355E8]' : ''}`} strokeWidth={1.85} />
                                <span>{opt.label}</span>
                              </div>
                              {count > 0 && (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-mono font-bold bg-[#6355E8] text-white tabular-nums">
                                  {count}
                                </span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    ))}
                  </nav>
                </div>

                <div className="p-4 border-t border-slate-900/[0.06] bg-[#F6F7FA] space-y-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-full bg-[#6355E8] text-white flex items-center justify-center font-display font-bold text-xs">
                      {initials}
                    </div>
                    <div className="min-w-0">
                      <span className="text-xs font-bold text-[#171A24] block truncate">{currentUser?.full_name}</span>
                      <span className="text-[10px] font-mono text-[#5B6475] block truncate">{currentUser?.role}</span>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setMobileDrawerOpen(false);
                      handleLogout();
                    }}
                    className="w-full py-2.5 rounded-full bg-rose-50 hover:bg-rose-100 text-rose-600 text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    <span>Sign Out</span>
                  </button>
                </div>
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Right Workspace Shell (Floating Top Bar + Scrollable Main Content Bento Canvas) */}
        <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden bg-[#F6F7FA]/85 border border-white/90 rounded-[30px] shadow-[0_18px_38px_-10px_rgba(23,26,36,0.06),inset_0_1px_0_0_rgba(255,255,255,0.95)]">
          <AdminHeader
            currentUser={currentUser}
            leads={leads}
            jobApplications={jobApplications}
            botVisits={botVisits}
            unreadAuditLeadsCount={unreadAuditLeadsCount}
            maintenanceMode={websiteSettings?.maintenanceMode || false}
            onRefreshDatabase={handleRefreshDatabase}
            onLogout={handleLogout}
            activeTab={activeTab}
            searchQuery={navSearchQuery}
            onSearchChange={setNavSearchQuery}
            onOpenMobileDrawer={() => setMobileDrawerOpen(true)}
            onNavigateTab={handleSelectNavTab}
          />

          <main className="flex-1 min-w-0 p-3.5 sm:p-6 w-full overflow-y-auto">
            <Suspense fallback={<AdminTabSkeleton />}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeTab}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                >
                  {activeTab === 'dashboard' && (
                    <DashboardTab
                      leads={leads}
                      careers={jobApplications as any}
                      botVisits={botVisits}
                      activityLogs={activityLogs}
                      onNavigateTo={handleSelectNavTab}
                    />
                  )}

                  {activeTab === 'leads' && (
                    <LeadsTab
                      leads={leads}
                      onUpdateLead={handleUpdateLead}
                      onDeleteLead={handleDeleteLead}
                    />
                  )}

                  {activeTab === 'audit-leads' && (
                    <AuditLeadsTab
                      onLeadCountChange={(count) => setUnreadAuditLeadsCount(count)}
                    />
                  )}

                  {activeTab === 'careers' && (
                    <CareersTab
                      jobApplications={jobApplications}
                      onUpdateJobApplication={handleUpdateJobApplication}
                      onDeleteJobApplication={handleDeleteJobApplication}
                    />
                  )}

                  {['navbar-studio', 'logo-studio'].includes(activeTab) && (
                    <NavbarStudio showToast={showToast} />
                  )}

                  {['services', 'portfolio', 'testimonials', 'blogs', 'pages', 'legal', 'content'].includes(activeTab) && (
                    <ContentSettingsTab
                      initialSubTab={
                        activeTab === 'blogs'
                          ? 'blog'
                          : activeTab === 'content'
                          ? 'services'
                          : (activeTab as any)
                      }
                      services={services}
                      portfolioProjects={portfolioProjects}
                      testimonials={testimonials}
                      pageSections={pageSections}
                      blogs={blogs}
                      legalPages={legalPages}
                      onUpdateServices={handleUpdateServices}
                      onUpdatePortfolio={handleUpdatePortfolio}
                      onUpdateTestimonials={handleUpdateTestimonials}
                      onUpdatePageSections={handleUpdatePageSections}
                      onUpdateBlogs={handleUpdateBlogs}
                      onUpdateLegalPages={handleUpdateLegalPages}
                    />
                  )}

                  {activeTab === 'chat-faq' && <ChatManagerTab />}

                  {['tools-updates', 'tools', 'updates'].includes(activeTab) && (
                    <div className="space-y-8">
                      <ToolsControlTab />
                      <ToolsApiKeysSection />
                      <UpdatesTab />
                    </div>
                  )}

                  {['brand', 'media', 'analytics', 'botlogs', 'team', 'audit', 'alerts', 'system'].includes(activeTab) && (
                    <SystemSettingsTab
                      initialSubTab={activeTab === 'system' ? systemSubTab : (activeTab as any)}
                      onSubTabChange={(st: any) => setSystemSubTab(st)}
                      mediaAssets={mediaAssets}
                      botVisits={botVisits}
                      automationLogs={automationLogs}
                      activityLogs={activityLogs}
                      adminUsers={adminUsers}
                      websiteSettings={websiteSettings}
                      onUpdateMedia={handleUpdateMedia}
                      onUpdateWebsiteSettings={handleUpdateWebsiteSettings}
                      onUpdateAdminUsers={handleUpdateAdminUsers}
                    />
                  )}

                  {activeTab === 'siteaudit' && <WebsiteAnalyzer />}
                </motion.div>
              </AnimatePresence>
            </Suspense>
          </main>
        </div>
      </div>
    </div>
  );
}
