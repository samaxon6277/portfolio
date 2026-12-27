import React, { useEffect, useState } from 'react';
import {
  KeyRound,
  ShieldCheck,
  Trash2,
  Save,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
  Lock,
} from 'lucide-react';
import { getAdminAuthHeaders } from '../../utils/supabaseSiteConfig';
import { fetchToolsStatusFromServer, ApiRequiredToolId } from '../../utils/toolsConfig';
import { useCustomUi } from '../../context/CustomUiContext';

interface ApiKeyRecord {
  toolId: ApiRequiredToolId;
  provider: string;
  endpointUrl: string;
  configured: boolean;
  maskedKey: string;
  updatedAt: string | null;
}

const TOOL_META: Record<
  ApiRequiredToolId,
  {
    name: string;
    route: string;
    description: string;
    providers: { id: string; label: string; hint: string }[];
  }
> = {
  'bg-remover': {
    name: 'Background Remover Studio',
    route: '/tools/bg-remover',
    description: 'Returns a real transparent PNG cutout using your chosen background-removal provider.',
    providers: [
      { id: 'remove.bg', label: 'remove.bg', hint: 'Uses X-Api-Key header against api.remove.bg' },
      { id: 'clipdrop', label: 'Clipdrop', hint: 'Uses x-api-key header against clipdrop-api.co' },
      { id: 'custom', label: 'Custom HTTPS Endpoint', hint: 'POST multipart image with Authorization: Bearer key' },
    ],
  },
  upscaler: {
    name: 'Image Upscaler & Enhancer',
    route: '/tools/upscaler',
    description: 'Returns a real enlarged and enhanced image via your chosen upscaling provider.',
    providers: [
      { id: 'clipdrop', label: 'Clipdrop Upscale', hint: 'Uses x-api-key header against clipdrop-api.co' },
      { id: 'stability', label: 'Stability AI Fast Upscale', hint: 'Uses Authorization: Bearer key against api.stability.ai' },
      { id: 'custom', label: 'Custom HTTPS Endpoint', hint: 'POST multipart image with Authorization: Bearer key' },
    ],
  },
  vectorizer: {
    name: 'Raster to SVG Vectorizer',
    route: '/tools/vectorizer',
    description: 'Returns a real smooth vector SVG trace via your chosen vectorization provider.',
    providers: [
      { id: 'vectorizer.ai', label: 'Vectorizer.ai', hint: 'Paste apiId:apiSecret for Basic Auth or Bearer token' },
      { id: 'custom', label: 'Custom HTTPS Endpoint', hint: 'POST multipart image with Authorization: Bearer key' },
    ],
  },
};

export default function ToolsApiKeysSection() {
  const { showConfirm } = useCustomUi();
  const [records, setRecords] = useState<ApiKeyRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<ApiRequiredToolId | null>(null);
  const [removingId, setRemovingId] = useState<ApiRequiredToolId | null>(null);
  const [testingId, setTestingId] = useState<ApiRequiredToolId | null>(null);
  const [drafts, setDrafts] = useState<
    Record<string, { provider: string; apiKey: string; endpointUrl: string }>
  >({});
  const [notice, setNotice] = useState<{ tone: 'success' | 'error'; text: string } | null>(null);

  const showNotice = (tone: 'success' | 'error', text: string) => {
    setNotice({ tone, text });
    window.setTimeout(() => setNotice(null), 4000);
  };

  const applyServerRecords = (list: ApiKeyRecord[]) => {
    setRecords(list);
    setDrafts((prev) => {
      const next = { ...prev };
      list.forEach((rec) => {
        next[rec.toolId] = {
          provider: rec.provider || TOOL_META[rec.toolId].providers[0].id,
          apiKey: '',
          endpointUrl: rec.endpointUrl || '',
        };
      });
      return next;
    });
  };

  const loadKeys = async () => {
    setLoading(true);
    try {
      const headers = await getAdminAuthHeaders();
      const resp = await fetch('/api/tools/api-keys', { headers, cache: 'no-store' });
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok || !json?.success) {
        showNotice('error', json?.error || 'Could not load saved API key status. Please sign in again.');
        return;
      }
      applyServerRecords(json.keys || []);
    } catch {
      showNotice('error', 'Could not reach the server to load API key status.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadKeys();
  }, []);

  const handleSave = async (toolId: ApiRequiredToolId) => {
    const draft = drafts[toolId];
    const current = records.find((r) => r.toolId === toolId);
    if (!draft) return;

    if (!draft.apiKey.trim() && !current?.configured) {
      showNotice('error', 'Please paste an API key before saving.');
      return;
    }

    setSavingId(toolId);
    try {
      const headers = await getAdminAuthHeaders();
      const resp = await fetch('/api/tools/api-keys', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          toolId,
          provider: draft.provider,
          apiKey: draft.apiKey.trim() || undefined,
          endpointUrl: draft.provider === 'custom' ? draft.endpointUrl.trim() : '',
        }),
      });
      const json = await resp.json().catch(() => ({}));
      if (!resp.ok || !json?.success) {
        showNotice('error', json?.error || 'Could not save the API key right now.');
        return;
      }
      applyServerRecords(json.keys || []);
      await fetchToolsStatusFromServer();
      showNotice('success', `${TOOL_META[toolId].name} key saved securely on the server.`);
    } catch {
      showNotice('error', 'Could not reach the server to save this API key.');
    } finally {
      setSavingId(null);
    }
  };

  const handleTestKey = async (toolId: ApiRequiredToolId) => {
    setTestingId(toolId);
    try {
      const headers = await getAdminAuthHeaders();
      const resp = await fetch('/api/tools/api-keys', { headers, cache: 'no-store' });
      const json = await resp.json().catch(() => ({}));
      const found = Array.isArray(json?.keys)
        ? json.keys.find((k: ApiKeyRecord) => k.toolId === toolId)
        : null;
      if (resp.ok && found?.configured) {
        showNotice('success', `Server verified masked key (${found.maskedKey}) stored for ${TOOL_META[toolId].name}.`);
      } else {
        showNotice('error', `No active server key found for ${TOOL_META[toolId].name}. Paste and save a key first.`);
      }
    } catch {
      showNotice('error', 'Could not reach the server to test this key.');
    } finally {
      setTestingId(null);
    }
  };

  const handleRemove = (toolId: ApiRequiredToolId) => {
    showConfirm({
      title: `Revoke ${TOOL_META[toolId].name} API key?`,
      message: 'This deletes the stored key from the server immediately and keeps the tool paused until a new key is saved.',
      confirmText: 'Revoke Key',
      onConfirm: async () => {
        setRemovingId(toolId);
        try {
          const headers = await getAdminAuthHeaders();
          const resp = await fetch('/api/tools/api-keys', {
            method: 'DELETE',
            headers,
            body: JSON.stringify({ toolId }),
          });
          const json = await resp.json().catch(() => ({}));
          if (!resp.ok || !json?.success) {
            showNotice('error', json?.error || 'Could not remove this API key.');
            return;
          }
          applyServerRecords(json.keys || []);
          await fetchToolsStatusFromServer();
          showNotice('success', `${TOOL_META[toolId].name} key revoked. Tool stays paused until a new key is added.`);
        } catch {
          showNotice('error', 'Could not reach the server to revoke this API key.');
        } finally {
          setRemovingId(null);
        }
      },
    });
  };

  return (
    <section className="space-y-5 text-left" id="admin-tools-api-keys">
      <div className="s3d-card p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="space-y-2 max-w-2xl">
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5146D6]">
            <KeyRound className="w-3.5 h-3.5" />
            <span>External Processing Services</span>
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#14171F] tracking-tight font-display">
            API Keys
          </h2>
          <p className="text-sm text-[#4A5264] leading-relaxed">
            Save provider keys for tools that need a real external image API. Keys are stored only on the server, never shown in full after saving, and never sent to visitor browsers. A tool stays paused in maintenance mode until both its key is saved here and its switch above is turned ON.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#ECFDF5] border border-[#10B981]/25 text-xs font-semibold text-[#065F46] shrink-0 self-start lg:self-center">
          <Lock className="w-4 h-4 text-[#10B981]" />
          <span>Server-Side Storage Only</span>
        </div>
      </div>

      {notice && (
        <div
          className={`flex items-center gap-2.5 px-5 py-3.5 rounded-2xl border text-xs font-semibold ${
            notice.tone === 'success'
              ? 'bg-[#ECFDF5] border-[#10B981]/30 text-[#065F46]'
              : 'bg-[#FEF2F2] border-[#EF4444]/30 text-[#991B1B]'
          }`}
        >
          {notice.tone === 'success' ? (
            <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
          ) : (
            <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0" />
          )}
          <span>{notice.text}</span>
        </div>
      )}

      {loading ? (
        <div className="s3d-card p-8 flex items-center justify-center gap-3 text-sm text-[#4A5264]">
          <RefreshCw className="w-4 h-4 animate-spin text-[#5146D6]" />
          <span>Loading saved API key status...</span>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {(['bg-remover', 'upscaler', 'vectorizer'] as ApiRequiredToolId[]).map((toolId) => {
            const meta = TOOL_META[toolId];
            const rec = records.find((r) => r.toolId === toolId);
            const draft = drafts[toolId] || {
              provider: meta.providers[0].id,
              apiKey: '',
              endpointUrl: '',
            };
            const selectedProviderInfo = meta.providers.find((p) => p.id === draft.provider);

            return (
              <div key={toolId} className="s3d-card p-6 flex flex-col justify-between gap-5">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-base font-bold text-[#14171F] font-display">{meta.name}</h3>
                      <code className="text-[11px] font-mono text-[#7C8598]">{meta.route}</code>
                    </div>
                    <span
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider shrink-0 ${
                        rec?.configured
                          ? 'bg-[#ECFDF5] text-[#059669] border border-[#10B981]/25'
                          : 'bg-[#FEF3C7] text-[#B45309] border border-[#F59E0B]/30'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          rec?.configured ? 'bg-[#10B981]' : 'bg-[#F59E0B]'
                        }`}
                      />
                      {rec?.configured ? 'Key Saved' : 'No Key'}
                    </span>
                  </div>

                  <p className="text-xs text-[#4A5264] leading-relaxed">{meta.description}</p>

                  {rec?.configured && (
                    <div className="px-3.5 py-2.5 rounded-xl bg-[#F6F7FA] border border-slate-200 flex items-center justify-between gap-2 text-xs">
                      <span className="text-[#5B6475] font-medium">Saved key:</span>
                      <code className="font-mono font-bold text-[#14171F]">{rec.maskedKey}</code>
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#374151] block">Provider</label>
                    <select
                      value={draft.provider}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [toolId]: { ...draft, provider: e.target.value },
                        }))
                      }
                      className="s3d-input w-full px-3.5 py-2.5 text-sm text-[#14171F]"
                    >
                      {meta.providers.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.label}
                        </option>
                      ))}
                    </select>
                    {selectedProviderInfo && (
                      <p className="text-[11px] text-[#6B7280]">{selectedProviderInfo.hint}</p>
                    )}
                  </div>

                  {draft.provider === 'custom' && (
                    <div className="space-y-1.5">
                      <label className="text-xs font-bold text-[#374151] block">
                        HTTPS Endpoint URL
                      </label>
                      <input
                        type="url"
                        value={draft.endpointUrl}
                        onChange={(e) =>
                          setDrafts((prev) => ({
                            ...prev,
                            [toolId]: { ...draft, endpointUrl: e.target.value },
                          }))
                        }
                        placeholder="https://api.example.com/process"
                        className="s3d-input w-full px-3.5 py-2.5 text-sm text-[#14171F] placeholder:text-[#9AA3B5]"
                      />
                    </div>
                  )}

                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-[#374151] block">
                      {rec?.configured ? 'Replace API Key' : 'API Key'}
                    </label>
                    <input
                      type="password"
                      autoComplete="new-password"
                      value={draft.apiKey}
                      onChange={(e) =>
                        setDrafts((prev) => ({
                          ...prev,
                          [toolId]: { ...draft, apiKey: e.target.value },
                        }))
                      }
                      placeholder={
                        rec?.configured ? 'Leave blank to keep saved key' : 'Paste API key here'
                      }
                      className="s3d-input w-full px-3.5 py-2.5 text-sm text-[#14171F] placeholder:text-[#9AA3B5]"
                    />
                  </div>
                </div>

                <div className="pt-3 border-t border-[#E2E6EE] flex flex-wrap items-center justify-between gap-2">
                  <button
                    type="button"
                    disabled={savingId === toolId || (!draft.apiKey.trim() && (!rec?.configured || draft.provider === rec.provider && draft.endpointUrl === (rec.endpointUrl || '')))}
                    onClick={() => handleSave(toolId)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#5146D6] hover:bg-[#4338CA] text-white text-xs font-bold cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                  >
                    {savingId === toolId ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Save className="w-3.5 h-3.5" />
                    )}
                    <span>{rec?.configured ? 'Update Key' : 'Save Key'}</span>
                  </button>

                  {rec?.configured && (
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        disabled={testingId === toolId}
                        onClick={() => handleTestKey(toolId)}
                        className="inline-flex items-center gap-1 px-3 py-2 rounded-xl bg-[#EEF2FF] hover:bg-indigo-100 text-[#4F46E5] border border-indigo-200/70 text-xs font-bold cursor-pointer disabled:opacity-50"
                      >
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>{testingId === toolId ? 'Checking...' : 'Test'}</span>
                      </button>
                      <button
                        type="button"
                        disabled={removingId === toolId}
                        onClick={() => handleRemove(toolId)}
                        className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#DC2626] border border-[#EF4444]/25 text-xs font-bold cursor-pointer disabled:opacity-60 transition-colors"
                      >
                        {removingId === toolId ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Trash2 className="w-3.5 h-3.5" />
                        )}
                        <span>Revoke</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="flex items-center gap-2 text-xs text-[#6B7280] px-1">
        <ShieldCheck className="w-4 h-4 text-[#10B981] shrink-0" />
        <span>
          Keys are saved inside Supabase server storage and accessed only by the backend tool proxy. Nothing is exposed in the client bundle.
        </span>
      </div>
    </section>
  );
}
