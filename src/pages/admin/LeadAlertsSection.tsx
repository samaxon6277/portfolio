import React, { useState, useEffect } from 'react';
import { Bell, Mail, MessageSquare, Send, Volume2, Save, CheckCircle2, AlertCircle, Webhook } from 'lucide-react';
import {
  DEFAULT_LEAD_ALERT_CONFIG,
  LeadAlertChannelStatus,
  LeadAlertConfig,
  fetchLeadAlertConfig,
  saveLeadAlertConfig,
} from '../../utils/leadAlertConfig';
import { playLeadAlertChime } from '../../utils/leadClassification';
import { useCustomUi } from '../../context/CustomUiContext';

export default function LeadAlertsSection() {
  const { showToast } = useCustomUi();
  const [config, setConfig] = useState<LeadAlertConfig>(DEFAULT_LEAD_ALERT_CONFIG);
  const [channels, setChannels] = useState<LeadAlertChannelStatus>({
    inAdminRealtime: true,
    whatsAppOneTap: true,
    emailResendConfigured: false,
    telegramConfigured: false,
    webhookConfigured: false,
  });
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [lastTestResult, setLastTestResult] = useState<any>(null);

  useEffect(() => {
    let mounted = true;
    fetchLeadAlertConfig().then(({ config: cfg, channels: ch }) => {
      if (!mounted) return;
      setConfig(cfg);
      setChannels(ch);
    });
    return () => {
      mounted = false;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await saveLeadAlertConfig(config);
      setConfig(res.config);
      if (res.savedToServer) {
        showToast('Lead alert preferences saved to Supabase.', 'success');
      } else {
        showToast(res.errorMessage || 'Could not save lead alert preferences to server.', 'error');
      }
    } catch (err: any) {
      showToast(err?.message || 'Failed saving lead alert preferences.', 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSendTestAlert = async () => {
    setTesting(true);
    setLastTestResult(null);
    if (config.soundEnabled) {
      playLeadAlertChime();
    }
    try {
      const res = await fetch('/api/lead-alerts/test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
      });
      const json = await res.json().catch(() => null);
      setLastTestResult(json);
      if (json?.channels) {
        setChannels(json.channels);
      }
      showToast('Test lead alert triggered! Check delivery summary below.', 'success', 'Alert Test');
    } catch {
      showToast('In-admin alert & chime triggered locally.', 'info', 'Alert Test');
    } finally {
      setTesting(false);
    }
  };

  const statusBadge = (active: boolean, activeText = 'ACTIVE', inactiveText = 'ENV KEY NEEDED') => (
    <span
      className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold inline-flex items-center gap-1 ${
        active ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-800'
      }`}
    >
      {active ? <CheckCircle2 className="w-3 h-3" /> : <AlertCircle className="w-3 h-3" />}
      <span>{active ? activeText : inactiveText}</span>
    </span>
  );

  return (
    <div className="space-y-5 text-left" id="subtab-lead-alerts-view">
      {/* Live Channel Status Grid */}
      <div className="s3d-card p-5 sm:p-6 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h4 className="font-display font-bold text-base text-[#14171F] flex items-center gap-2">
              <Bell className="w-4 h-4 text-[#6355E8]" />
              <span>Instant New-Lead Alert Channels</span>
            </h4>
            <p className="text-xs text-[#5B6475] mt-0.5">
              Works immediately inside Admin + 1-tap WhatsApp with zero API keys. Connect Resend, Telegram, or Webhook via server env vars for off-screen delivery.
            </p>
          </div>
          <button
            type="button"
            onClick={handleSendTestAlert}
            disabled={testing}
            className="px-4 py-2.5 rounded-full bg-[linear-gradient(135deg,#7C6FF6_0%,#5B4CE4_100%)] text-white text-xs font-semibold flex items-center gap-1.5 shadow-sm cursor-pointer disabled:opacity-60 self-start sm:self-auto"
          >
            <Send className="w-3.5 h-3.5" />
            <span>{testing ? 'Sending Test...' : 'Send Test Alert'}</span>
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          <div className="p-3.5 bg-[#F6F7FA] rounded-2xl border border-white space-y-1.5">
            <div className="flex items-center justify-between">
              <Bell className="w-4 h-4 text-[#6355E8]" />
              {statusBadge(channels.inAdminRealtime, 'ACTIVE')}
            </div>
            <div className="font-bold text-[#14171F]">Admin Badge &amp; Toast</div>
            <div className="text-[11px] text-[#5B6475]">Live polling + optional chime</div>
          </div>

          <div className="p-3.5 bg-[#F6F7FA] rounded-2xl border border-white space-y-1.5">
            <div className="flex items-center justify-between">
              <MessageSquare className="w-4 h-4 text-emerald-600" />
              {statusBadge(channels.whatsAppOneTap, 'ACTIVE')}
            </div>
            <div className="font-bold text-[#14171F]">1-Tap WhatsApp Alert</div>
            <div className="text-[11px] text-[#5B6475]">Ready-to-send summary link</div>
          </div>

          <div className="p-3.5 bg-[#F6F7FA] rounded-2xl border border-white space-y-1.5">
            <div className="flex items-center justify-between">
              <Mail className="w-4 h-4 text-sky-600" />
              {statusBadge(channels.emailResendConfigured, 'ACTIVE', 'SETUP KEY')}
            </div>
            <div className="font-bold text-[#14171F]">Email (Resend)</div>
            <div className="text-[11px] text-[#5B6475] font-mono">RESEND_API_KEY</div>
          </div>

          <div className="p-3.5 bg-[#F6F7FA] rounded-2xl border border-white space-y-1.5">
            <div className="flex items-center justify-between">
              <Send className="w-4 h-4 text-indigo-600" />
              {statusBadge(channels.telegramConfigured, 'ACTIVE', 'SETUP KEY')}
            </div>
            <div className="font-bold text-[#14171F]">Telegram Bot</div>
            <div className="text-[11px] text-[#5B6475] font-mono">TELEGRAM_BOT_TOKEN</div>
          </div>

          <div className="p-3.5 bg-[#F6F7FA] rounded-2xl border border-white space-y-1.5">
            <div className="flex items-center justify-between">
              <Webhook className="w-4 h-4 text-amber-600" />
              {statusBadge(channels.webhookConfigured, 'ACTIVE', 'OPTIONAL')}
            </div>
            <div className="font-bold text-[#14171F]">Custom Webhook</div>
            <div className="text-[11px] text-[#5B6475] font-mono">LEAD_ALERT_WEBHOOK_URL</div>
          </div>
        </div>

        {lastTestResult && (
          <div className="p-4 rounded-2xl bg-[#EEF2FF] border border-indigo-200/70 text-xs space-y-2">
            <div className="font-bold text-[#14171F]">Last Test Alert Result</div>
            <div className="flex flex-wrap gap-3 font-mono text-[11px]">
              <span>Email: {lastTestResult.result?.delivered?.email ? 'Sent ✓' : lastTestResult.result?.errors?.email || 'Not configured'}</span>
              <span>Telegram: {lastTestResult.result?.delivered?.telegram ? 'Sent ✓' : lastTestResult.result?.errors?.telegram || 'Not configured'}</span>
              <span>Webhook: {lastTestResult.result?.delivered?.webhook ? 'Sent ✓' : lastTestResult.result?.errors?.webhook || 'Not configured'}</span>
            </div>
            {lastTestResult.result?.whatsappAlertUrl && (
              <a
                href={lastTestResult.result.whatsappAlertUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-emerald-600 text-white font-semibold"
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Open Test WhatsApp Alert</span>
              </a>
            )}
          </div>
        )}
      </div>

      {/* Alert Configuration Form */}
      <form onSubmit={handleSave} className="s3d-card p-5 sm:p-6 space-y-5 text-xs">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#E2E6EE] pb-3">
          <div>
            <h4 className="font-display font-bold text-base text-[#14171F]">Alert Preferences</h4>
            <p className="text-[#5B6475]">Configure destination address, chime sound, and which lead types trigger alerts.</p>
          </div>
          <label className="inline-flex items-center gap-2 font-bold text-[#14171F] cursor-pointer">
            <input
              type="checkbox"
              checked={config.enabled}
              onChange={(e) => setConfig({ ...config, enabled: e.target.checked })}
              className="w-4 h-4 accent-[#6355E8]"
            />
            <span>Alerts Enabled ({config.enabled ? 'ON' : 'OFF'})</span>
          </label>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="font-semibold text-[#4A5264] block mb-1">Destination Alert Email</label>
            <input
              type="email"
              value={config.destinationEmail}
              onChange={(e) => setConfig({ ...config, destinationEmail: e.target.value })}
              placeholder="samaxonofficial@gmail.com"
              className="s3d-input w-full px-3.5 py-2.5 font-semibold"
            />
          </div>
          <div>
            <label className="font-semibold text-[#4A5264] block mb-1">Destination WhatsApp Number</label>
            <input
              type="text"
              value={config.destinationWhatsApp}
              onChange={(e) => setConfig({ ...config, destinationWhatsApp: e.target.value })}
              placeholder="+91 80768 74034"
              className="s3d-input w-full px-3.5 py-2.5 font-semibold"
            />
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
          {[
            { key: 'notifyOnContact', label: 'Contact & 48h Demo' },
            { key: 'notifyOnAudit', label: 'Website Audit Requests' },
            { key: 'notifyOnService', label: 'Service Requests' },
            { key: 'notifyOnPartner', label: 'Partner Registrations' },
            { key: 'inAdminToastEnabled', label: 'In-Admin Toast Popups' },
            { key: 'soundEnabled', label: 'Alert Sound Chime' },
          ].map((item) => (
            <label
              key={item.key}
              className="flex items-center gap-2 p-3 bg-[#F6F7FA] rounded-xl border border-white cursor-pointer font-semibold text-[#14171F]"
            >
              <input
                type="checkbox"
                checked={Boolean((config as any)[item.key])}
                onChange={(e) =>
                  setConfig({ ...config, [item.key]: e.target.checked } as LeadAlertConfig)
                }
                className="w-4 h-4 accent-[#6355E8]"
              />
              <span>{item.label}</span>
            </label>
          ))}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#E2E6EE]">
          <button
            type="button"
            onClick={() => playLeadAlertChime()}
            className="s3d-btn-secondary px-4 py-2 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Volume2 className="w-3.5 h-3.5 text-[#6355E8]" />
            <span>Preview Sound</span>
          </button>

          <button
            type="submit"
            disabled={saving}
            className="s3d-btn-primary px-5 py-2.5 text-xs font-semibold flex items-center gap-1.5 cursor-pointer"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save Alert Settings'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
