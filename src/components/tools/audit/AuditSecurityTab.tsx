'use client';

import React, { useState } from 'react';
import { 
  Shield, AlertTriangle, CheckCircle2, XCircle, 
  Copy, Check, Wrench, ShieldCheck
} from 'lucide-react';
import { ComprehensiveAuditReport, SecurityHeaderStatus } from '../../../utils/auditEngine/types';

interface AuditSecurityTabProps {
  report: ComprehensiveAuditReport;
  onRequestFix: (title: string) => void;
}

export const AuditSecurityTab: React.FC<AuditSecurityTabProps> = ({
  report,
  onRequestFix
}) => {
  const [copiedHeader, setCopiedHeader] = useState<string | null>(null);

  const sec = report.securityData || {
    isHttps: true,
    hsts: {
      name: 'Strict-Transport-Security',
      present: false,
      value: null,
      status: 'warn' as const,
      description: 'Forces modern browsers to only connect over HTTPS with SSL pinning.',
      recommendedHeader: 'max-age=31536000; includeSubDomains; preload'
    },
    csp: {
      name: 'Content-Security-Policy',
      present: false,
      value: null,
      status: 'warn' as const,
      description: 'Restricts script injection, XSS vectors, and unauthorized resource origins.',
      recommendedHeader: "default-src 'self'; script-src 'self' 'unsafe-inline'; object-src 'none';"
    },
    xFrameOptions: {
      name: 'X-Frame-Options',
      present: false,
      value: null,
      status: 'warn' as const,
      description: 'Prevents clickjacking attacks by forbidding iframe embedding.',
      recommendedHeader: 'DENY'
    },
    xContentTypeOptions: {
      name: 'X-Content-Type-Options',
      present: false,
      value: null,
      status: 'warn' as const,
      description: 'Disables MIME type sniffing by aggressive browsers.',
      recommendedHeader: 'nosniff'
    },
    referrerPolicy: {
      name: 'Referrer-Policy',
      present: false,
      value: null,
      status: 'warn' as const,
      description: 'Controls how much referrer information is sent along with requests.',
      recommendedHeader: 'strict-origin-when-cross-origin'
    },
    permissionsPolicy: {
      name: 'Permissions-Policy',
      present: false,
      value: null,
      status: 'warn' as const,
      description: 'Controls hardware API access such as camera, microphone, and geolocation.',
      recommendedHeader: 'camera=(), microphone=(), geolocation=()'
    },
    serverHeader: null,
    exposesServerVersion: false,
    mixedContentCount: 0,
    mixedContentSamples: [],
    unsafeBlankLinksCount: 0,
    inlineEventHandlersCount: 0,
    deprecatedTagsFound: []
  };

  const headersList: SecurityHeaderStatus[] = [
    sec.hsts,
    sec.csp,
    sec.xFrameOptions,
    sec.xContentTypeOptions,
    sec.referrerPolicy,
    sec.permissionsPolicy
  ].filter(Boolean);

  const copyConfigSnippet = (headerName: string, config: string) => {
    navigator.clipboard.writeText(config);
    setCopiedHeader(headerName);
    setTimeout(() => setCopiedHeader(null), 2000);
  };

  const presentCount = headersList.filter(h => h.present).length;

  return (
    <div className="space-y-6 text-left">
      <div className="soft-bento-card p-6 sm:p-8 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-900/[0.06] pb-4">
          <div className="space-y-1">
            <div className="inline-flex items-center gap-1.5 text-xs font-mono font-semibold uppercase text-[#6355E8]">
              <Shield className="w-4 h-4" />
              <span>Cryptographic Transport &amp; HTTP Security Headers</span>
            </div>
            <h3 className="font-display font-bold text-xl sm:text-2xl text-[#1A202C] tracking-tight">
              TLS Transport &amp; Defensive Header Telemetry
            </h3>
            <p className="text-xs text-[#5A6475]">
              Automated audit of SSL encryption, Strict-Transport-Security, Content Security Policy, Clickjacking defense, and server version leakage.
            </p>
          </div>

          <div className="text-right">
            <span className="text-[10px] uppercase font-mono text-[#7C8798] block">Security Score</span>
            <span className="font-display font-bold text-3xl text-[#1A202C]">
              {report.categoryStats?.security?.score ?? report.scores?.security ?? 0}
            </span>
            <span className="text-xs font-mono text-[#7C8798]">/100</span>
          </div>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-center">
          <div className="soft-card-elevated p-4 rounded-2xl">
            <span className="text-[10px] font-mono uppercase text-[#7C8798] block">HTTPS Encryption</span>
            <span className={`font-display font-bold text-2xl ${sec.isHttps ? 'text-[#059669]' : 'text-[#E11D48]'}`}>
              {sec.isHttps ? 'Enforced' : 'Plaintext'}
            </span>
          </div>

          <div className="soft-card-elevated p-4 rounded-2xl">
            <span className="text-[10px] font-mono uppercase text-[#7C8798] block">Security Headers</span>
            <span className={`font-display font-bold text-2xl ${presentCount >= 4 ? 'text-[#059669]' : 'text-[#D97706]'}`}>
              {presentCount} / {headersList.length}
            </span>
          </div>

          <div className="soft-card-elevated p-4 rounded-2xl">
            <span className="text-[10px] font-mono uppercase text-[#7C8798] block">Mixed Content</span>
            <span className={`font-display font-bold text-2xl ${sec.mixedContentCount > 0 ? 'text-[#E11D48]' : 'text-[#059669]'}`}>
              {sec.mixedContentCount}
            </span>
          </div>

          <div className="soft-card-elevated p-4 rounded-2xl">
            <span className="text-[10px] font-mono uppercase text-[#7C8798] block">Server Leakage</span>
            <span className={`font-display font-bold text-2xl ${sec.exposesServerVersion ? 'text-[#E11D48]' : 'text-[#059669]'}`}>
              {sec.exposesServerVersion ? 'Leaked' : 'Protected'}
            </span>
          </div>
        </div>
      </div>

      <div className="soft-bento-card p-6 space-y-4">
        <div className="space-y-0.5 border-b border-slate-900/[0.06] pb-3">
          <h4 className="font-display font-bold text-sm text-[#1A202C]">
            HTTP Response Header Defense Matrix
          </h4>
          <p className="text-xs text-[#5A6475]">
            Standard browser defensive headers required to mitigate XSS, Clickjacking, and MIME confusion.
          </p>
        </div>

        <div className="space-y-3">
          {headersList.map((header) => (
            <div
              key={header.name}
              className="soft-card-elevated p-4 rounded-2xl text-xs flex flex-col md:flex-row md:items-center justify-between gap-4"
            >
              <div className="space-y-2 flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  {header.present ? (
                    <CheckCircle2 className="w-4 h-4 text-[#10B981] shrink-0" />
                  ) : (
                    <XCircle className="w-4 h-4 text-[#EF5B5B] shrink-0" />
                  )}
                  <span className="font-mono font-bold text-[#1A202C] text-sm">
                    {header.name}
                  </span>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase border ${
                    header.present ? 'bg-[#ECFDF5] text-[#059669] border-[#10B981]/25' : 'bg-[#FFF1F2] text-[#E11D48] border-[#EF5B5B]/30'
                  }`}>
                    {header.present ? 'Present' : 'Missing'}
                  </span>
                </div>

                <p className="text-[#5A6475] text-xs leading-relaxed">
                  {header.description}
                </p>

                {header.present && header.value && (
                  <div className="font-mono text-[11px] soft-inset-well p-2.5 rounded-xl text-[#059669] truncate">
                    Current value: {header.value}
                  </div>
                )}

                {!header.present && (
                  <div className="font-mono text-[11px] soft-inset-well p-2.5 rounded-xl text-[#1A202C] flex items-center justify-between gap-2">
                    <span className="truncate">Recommended: {header.recommendedHeader}</span>
                    <button
                      type="button"
                      onClick={() => copyConfigSnippet(header.name, `${header.name}: ${header.recommendedHeader}`)}
                      className="shrink-0 text-[11px] font-mono text-[#6355E8] font-semibold hover:underline flex items-center gap-1 cursor-pointer"
                    >
                      {copiedHeader === header.name ? <Check className="w-3.5 h-3.5 text-[#10B981]" /> : <Copy className="w-3.5 h-3.5" />}
                      <span>{copiedHeader === header.name ? 'Copied' : 'Copy'}</span>
                    </button>
                  </div>
                )}
              </div>

              {!header.present && (
                <button
                  type="button"
                  onClick={() => onRequestFix(`Configure ${header.name} Security Header`)}
                  className="soft-pill-primary px-4 py-2 rounded-xl text-xs font-semibold text-white flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Wrench className="w-3.5 h-3.5" />
                  <span>Fix Header</span>
                </button>
              )}
            </div>
          ))}
        </div>
      </div>

      {(sec.mixedContentCount > 0 || sec.unsafeBlankLinksCount > 0 || sec.exposesServerVersion) && (
        <div className="soft-bento-card p-6 space-y-4">
          <div className="flex items-center gap-2 text-[#E11D48] font-bold font-display text-sm">
            <AlertTriangle className="w-4 h-4" />
            <span>Targeted Vulnerability Alerts</span>
          </div>

          <div className="space-y-2.5 text-xs">
            {sec.mixedContentCount > 0 && (
              <div className="p-3.5 soft-card-elevated rounded-xl space-y-1">
                <span className="font-bold text-[#1A202C] block">Mixed Content Detected ({sec.mixedContentCount} resources)</span>
                <p className="text-[#5A6475]">
                  Insecure HTTP resources loaded on an HTTPS document cause browser security warnings and script blocking.
                </p>
              </div>
            )}

            {sec.unsafeBlankLinksCount > 0 && (
              <div className="p-3.5 soft-card-elevated rounded-xl space-y-1">
                <span className="font-bold text-[#1A202C] block">Unsafe target="_blank" Links ({sec.unsafeBlankLinksCount} links)</span>
                <p className="text-[#5A6475]">
                  Links missing <code>rel="noopener noreferrer"</code> allow destination pages to manipulate the opener window location.
                </p>
              </div>
            )}

            {sec.exposesServerVersion && (
              <div className="p-3.5 soft-card-elevated rounded-xl space-y-1">
                <span className="font-bold text-[#1A202C] block">Server Software Fingerprinting ({sec.serverHeader})</span>
                <p className="text-[#5A6475]">
                  Discloses exact server software and version numbers to automated vulnerability scanners.
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => onRequestFix('Remediate Security Vulnerabilities & Headers')}
            className="w-full py-3 soft-pill-primary rounded-2xl text-xs font-semibold text-white flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Harden Server Security Configurations</span>
          </button>
        </div>
      )}
    </div>
  );
};
