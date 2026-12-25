import { Lead } from '../types';

export interface LeadClassification {
  isTest: boolean;
  isDuplicate: boolean;
  isAuditTicket: boolean;
  isHidden: boolean;
  testReason?: string;
  duplicateOfId?: string;
}

const KNOWN_TEST_IDS = new Set([
  'test_1789880032751',
  'test_lead_1789880078616',
  'test_lead_resilient_1789880093765',
  'lead-1789880159468-i6nmu',
  'test_upsert_lead_1789880167909',
  'lead-1789880421927',
  'lead-1789880422382-37cki',
  'lead-partner-1796815287478',
  'lead-1796815289477-1bn5f',
]);

const HIDDEN_LEADS_KEY = 'samaxon_hidden_lead_ids_v1';

export function getHiddenLeadIds(): Set<string> {
  if (typeof window === 'undefined') return new Set();
  try {
    const raw = localStorage.getItem(HIDDEN_LEADS_KEY);
    if (!raw) return new Set();
    const parsed = JSON.parse(raw);
    return new Set(Array.isArray(parsed) ? parsed : []);
  } catch {
    return new Set();
  }
}

export function setHiddenLeadId(id: string, hidden: boolean) {
  if (typeof window === 'undefined') return;
  const set = getHiddenLeadIds();
  if (hidden) set.add(id);
  else set.delete(id);
  try {
    localStorage.setItem(HIDDEN_LEADS_KEY, JSON.stringify(Array.from(set)));
  } catch {}
}

export function isAuditTicketRecord(raw: any): boolean {
  if (!raw) return false;
  const id = String(raw.id || '').toLowerCase();
  const service = String(raw.service_required || raw.serviceNeeded || '').toLowerCase();
  const notes = String(raw.notes || raw.internalNotes || '');
  return (
    id.startsWith('audit-') ||
    notes.includes('__AUDIT_META__:') ||
    service.includes('website audit fix request') ||
    service.includes('audit remediation ticket')
  );
}

export function isTestLeadRecord(lead: Partial<Lead>): { isTest: boolean; reason?: string } {
  const id = String(lead.id || '').toLowerCase();
  const name = String(lead.name || '').toLowerCase().trim();
  const email = String(lead.email || '').toLowerCase().trim();
  const phone = String(lead.phone || '').replace(/[^0-9]/g, '');
  const notes = String(lead.internalNotes || lead.message || '').toLowerCase();

  if (id.startsWith('test_') || id.startsWith('test-') || KNOWN_TEST_IDS.has(lead.id || '')) {
    if (email === 'samarkhan6277@gmail.com') {
      return { isTest: true, reason: 'Owner self-test submission' };
    }
    return { isTest: true, reason: 'Automated/seed test record' };
  }
  if (
    email === 'test@example.com' ||
    email.startsWith('testlead@') ||
    email === 'resort@example.com' ||
    email === 'direct@samaxon.site' ||
    email.includes('@example.com')
  ) {
    return { isTest: true, reason: 'Test email address' };
  }
  if (
    name === 'test lead' ||
    name.includes('integration test') ||
    name.includes('resilient lead') ||
    name.includes('direct upsert') ||
    name.startsWith('[test]') ||
    notes.includes('[test]')
  ) {
    return { isTest: true, reason: 'Labelled TEST entry' };
  }
  if (phone === '9999999999' || phone === '0000000000') {
    return { isTest: true, reason: 'Placeholder phone number' };
  }
  return { isTest: false };
}

export function classifyLeads(leads: Lead[]): Map<string, LeadClassification> {
  const hiddenIds = getHiddenLeadIds();
  const result = new Map<string, LeadClassification>();

  // Sort oldest-first so the earliest entry is treated as canonical and later copies within 60s are marked duplicates
  const sorted = [...leads].sort(
    (a, b) => new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime()
  );

  const seenFingerprints: Array<{ key: string; ts: number; id: string }> = [];

  for (const lead of sorted) {
    const auditTicket = isAuditTicketRecord(lead);
    const testCheck = isTestLeadRecord(lead);

    const normEmail = (lead.email || '').toLowerCase().trim();
    const normPhone = (lead.phone || '').replace(/[^0-9]/g, '');
    const normService = (lead.serviceNeeded || '').toLowerCase().trim();
    const fingerprint = `${normEmail || normPhone}|${normService}`;
    const ts = new Date(lead.createdAt || 0).getTime();

    let isDuplicate = false;
    let duplicateOfId: string | undefined;

    if (fingerprint !== '|') {
      const match = seenFingerprints.find(
        (fp) => fp.key === fingerprint && Math.abs(ts - fp.ts) <= 5 * 60 * 1000
      );
      if (match) {
        isDuplicate = true;
        duplicateOfId = match.id;
      } else {
        seenFingerprints.push({ key: fingerprint, ts, id: lead.id });
      }
    }

    result.set(lead.id, {
      isTest: testCheck.isTest,
      isDuplicate,
      isAuditTicket: auditTicket,
      isHidden: hiddenIds.has(lead.id),
      testReason: testCheck.reason,
      duplicateOfId,
    });
  }

  return result;
}

export function formatLeadAlertWhatsAppUrl(
  destinationPhone: string,
  payload: {
    type: 'Contact' | 'Demo' | 'Audit' | 'Service' | 'Partner';
    name: string;
    contact: string;
    email?: string;
    subject: string;
    website?: string;
    ticketNumber?: string;
    notes?: string;
  }
): string {
  const cleanPhone = (destinationPhone || '918076874034').replace(/[^0-9]/g, '') || '918076874034';
  const lines = [
    `🚨 New SamaXon ${payload.type} Lead`,
    payload.ticketNumber ? `Ticket: #${payload.ticketNumber}` : '',
    `Name: ${payload.name}`,
    `Contact: ${payload.contact}`,
    payload.email ? `Email: ${payload.email}` : '',
    `Topic: ${payload.subject}`,
    payload.website ? `Website: ${payload.website}` : '',
    payload.notes ? `Notes: ${payload.notes.slice(0, 220)}` : '',
    `Time: ${new Date().toLocaleString('en-IN')}`,
  ].filter(Boolean);
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(lines.join('\n'))}`;
}

export function playLeadAlertChime(): void {
  try {
    const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(660, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(880, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.08, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.36);
  } catch {
    // Ignore autoplay restriction or unsupported browser
  }
}
