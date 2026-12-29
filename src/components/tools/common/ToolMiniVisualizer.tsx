'use client';

import React from 'react';

interface ToolMiniVisualizerProps {
  toolId: string;
  className?: string;
}

export const ToolMiniVisualizer: React.FC<ToolMiniVisualizerProps> = ({ toolId, className = '' }) => {
  const baseWell = `relative h-20 w-full rounded-2xl bg-[#E9ECF1] border border-slate-900/[0.05] shadow-[inset_0_2px_4px_rgba(23,26,36,0.05),0_1px_0_rgba(255,255,255,0.85)] p-2.5 overflow-hidden text-[10px] font-mono text-[#5B6475] ${className}`;

  switch (toolId) {
    case 'svg-optimizer':
      return (
        <div className={`${baseWell} flex items-center justify-between`}>
          <div className="flex flex-col items-center gap-0.5 z-10">
            <span className="text-[8px] text-[#EF5B5B] font-bold uppercase">Raw SVG</span>
            <svg viewBox="0 0 36 36" className="w-7 h-7 text-[#5B6475]" fill="none" stroke="currentColor" strokeWidth="1.5">
              <path d="M 6 30 C 6 12, 14 6, 24 14 S 32 30, 18 30 Z" strokeDasharray="2 2" />
              <circle cx="6" cy="30" r="1.5" fill="#EF5B5B" />
              <circle cx="14" cy="6" r="1.5" fill="#EF5B5B" />
              <circle cx="24" cy="14" r="1.5" fill="#EF5B5B" />
            </svg>
            <span className="text-[8px] text-[#8C95A6]">14 KB</span>
          </div>

          <div className="flex flex-col items-center gap-0.5 text-[#6355E8] z-10">
            <span className="text-[9px] font-bold tracking-wider">-62%</span>
            <span className="text-xs">→</span>
            <span className="text-[7.5px] px-1.5 py-0.2 rounded-full bg-white text-[#6355E8] border border-slate-900/[0.06] font-bold">
              CLEAN
            </span>
          </div>

          <div className="flex flex-col items-center gap-0.5 z-10">
            <span className="text-[8px] text-[#059669] font-bold uppercase">Optimized</span>
            <svg viewBox="0 0 36 36" className="w-7 h-7 text-[#10B981]" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M 6 30 C 8 14, 18 10, 24 14 S 30 30, 18 30 Z" />
              <circle cx="6" cy="30" r="1.5" fill="#10B981" />
              <circle cx="24" cy="14" r="1.5" fill="#10B981" />
            </svg>
            <span className="text-[8px] text-[#059669] font-bold">5 KB</span>
          </div>
        </div>
      );

    case 'regex-tester':
      return (
        <div className={`${baseWell} flex flex-col justify-between`}>
          <div className="flex items-center justify-between border-b border-slate-900/[0.06] pb-1">
            <div className="flex items-center gap-1 text-[#171A24]">
              <span className="text-[#8C95A6]">/</span>
              <span className="text-[#6355E8] font-bold">([a-z]+)</span>
              <span className="text-[#8C95A6]">:</span>
              <span className="text-[#0284C7] font-bold">\d+</span>
              <span className="text-[#8C95A6]">/g</span>
            </div>
            <span className="text-[7.5px] px-1.5 py-0.2 rounded-full bg-white text-[#5B6475] border border-slate-900/[0.06] font-bold">
              LIVE REGEX
            </span>
          </div>
          <div className="text-[9.5px] leading-relaxed text-[#5B6475] pt-0.5">
            port:
            <span className="bg-[#38BDF8]/20 text-[#0284C7] px-1 py-0.2 rounded font-bold">8080</span> host:
            <span className="bg-[#6355E8]/15 text-[#6355E8] px-1 py-0.2 rounded font-bold">api</span>
          </div>
          <div className="flex items-center justify-between text-[8px] text-[#8C95A6]">
            <span>Group: "api"</span>
            <span>Offset: [16, 20]</span>
          </div>
        </div>
      );

    case 'cron-generator':
      return (
        <div className={`${baseWell} flex flex-col justify-between`}>
          <div className="flex items-center justify-between">
            <span className="text-[#8C95A6] text-[8.5px] uppercase tracking-wider font-semibold">
              POSIX Schedule
            </span>
            <span className="text-[#6355E8] font-bold text-xs tracking-widest">*/15 09 * * 1-5</span>
          </div>
          <div className="relative w-full py-1">
            <div className="h-0.5 w-full bg-slate-900/10 absolute top-1/2 -translate-y-1/2" />
            <div className="flex justify-between relative z-10">
              {['09:00', '09:15', '09:30', '09:45', '10:00'].map((time, idx) => (
                <div key={idx} className="flex flex-col items-center">
                  <div
                    className={`w-2.5 h-2.5 rounded-full border ${
                      idx === 1
                        ? 'bg-[#6355E8] border-white shadow-sm'
                        : 'bg-white border-slate-300'
                    }`}
                  />
                  <span
                    className={`text-[7.5px] mt-0.5 ${
                      idx === 1 ? 'text-[#6355E8] font-bold' : 'text-[#8C95A6]'
                    }`}
                  >
                    {time}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      );

    case 'jwt-debugger':
      return (
        <div className={`${baseWell} flex flex-col justify-between`}>
          <div className="flex items-center gap-1 overflow-x-hidden">
            <span className="px-1.5 py-0.5 rounded-md bg-[#EF5B5B]/15 text-[#DC2626] text-[8px] font-bold">
              HEADER
            </span>
            <span className="text-[#8C95A6]">.</span>
            <span className="px-1.5 py-0.5 rounded-md bg-[#6355E8]/15 text-[#6355E8] text-[8px] font-bold">
              PAYLOAD
            </span>
            <span className="text-[#8C95A6]">.</span>
            <span className="px-1.5 py-0.5 rounded-md bg-[#38BDF8]/20 text-[#0284C7] text-[8px] font-bold">
              SIGNATURE
            </span>
          </div>
          <div className="bg-white rounded-xl px-2.5 py-1.5 text-[8.5px] text-[#171A24] flex items-center justify-between border border-slate-900/[0.05]">
            <span className="text-[#6355E8] font-semibold">"sub": "usr_9281"</span>
            <span className="text-[#059669] font-bold text-[7.5px] flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981]" />
              HS256 VALID
            </span>
          </div>
        </div>
      );

    case 'color-contrast-checker':
      return (
        <div className={`${baseWell} flex items-center justify-between`}>
          <div className="flex items-center gap-2.5">
            <div className="w-11 h-11 rounded-xl bg-white border border-slate-900/[0.06] shadow-xs flex items-center justify-center text-[#171A24] font-bold text-xs">
              Aa
            </div>
            <div className="space-y-0.5">
              <span className="text-[7.5px] text-[#8C95A6] uppercase block font-semibold">
                Contrast Ratio
              </span>
              <span className="text-sm font-bold text-[#171A24]">12.4 : 1</span>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1 text-[8.5px]">
            <span className="px-2 py-0.5 rounded-full bg-[#10B981]/15 text-[#059669] font-bold">
              WCAG AAA PASS
            </span>
            <span className="text-[7.5px] text-[#8C95A6]">APCA Ready</span>
          </div>
        </div>
      );

    case 'markdown-to-html':
      return (
        <div className={`${baseWell} grid grid-cols-2 gap-2`}>
          <div className="bg-white/70 rounded-xl p-1.5 border border-slate-900/[0.05] text-[#5B6475] flex flex-col justify-between">
            <span className="text-[8px] text-[#8C95A6] uppercase font-bold">Markdown</span>
            <div className="space-y-0.5 text-[8.5px]">
              <div className="text-[#6355E8] font-bold"># Heading</div>
              <div>**Bold** &amp; `code`</div>
            </div>
          </div>
          <div className="bg-white rounded-xl p-1.5 border border-slate-900/[0.06] text-[#171A24] flex flex-col justify-between shadow-2xs">
            <span className="text-[8px] text-[#059669] uppercase font-bold">Clean HTML</span>
            <div className="space-y-0.5">
              <div className="font-bold text-[10px] leading-none">Heading</div>
              <div className="text-[8.5px]">
                <strong>Bold</strong> &amp;{' '}
                <span className="bg-[#E9ECF1] px-1 rounded text-[8px]">code</span>
              </div>
            </div>
          </div>
        </div>
      );

    case 'favicon-generator':
      return (
        <div className={`${baseWell} flex items-center justify-between`}>
          <div className="flex flex-col items-center gap-0.5">
            <div className="w-8 h-8 rounded-xl bg-[#6355E8] flex items-center justify-center text-white font-bold text-xs shadow-xs">
              S
            </div>
            <span className="text-[7.5px] text-[#8C95A6]">Master</span>
          </div>
          <span className="text-[#8C95A6] text-xs">→</span>
          <div className="flex items-end gap-1.5">
            {[
              { size: 'w-3.5 h-3.5 text-[6px]', label: '16px' },
              { size: 'w-5 h-5 text-[8px]', label: '32px' },
              { size: 'w-7 h-7 text-[10px]', label: '180px' },
            ].map((item) => (
              <div key={item.label} className="flex flex-col items-center gap-0.5">
                <div
                  className={`${item.size} rounded-md bg-white border border-slate-900/[0.08] text-[#6355E8] font-bold flex items-center justify-center shadow-2xs`}
                >
                  S
                </div>
                <span className="text-[7px] text-[#8C95A6]">{item.label}</span>
              </div>
            ))}
          </div>
          <div className="text-right text-[8px] text-[#059669] font-bold">
            <div>.ICO + PWA</div>
            <div className="text-[#8C95A6] text-[7px]">All Sizes</div>
          </div>
        </div>
      );

    case 'whatsapp-link-generator':
      return (
        <div className={`${baseWell} flex items-center justify-between`}>
          <div className="space-y-1 max-w-[140px]">
            <span className="px-2 py-0.5 rounded-full bg-[#10B981]/15 text-[#059669] text-[7.5px] font-bold">
              wa.me/91...
            </span>
            <div className="text-[8.5px] text-[#171A24] bg-white rounded-lg px-2 py-1 border border-slate-900/[0.05] truncate">
              "Hi, I'd like a quote..."
            </div>
          </div>
          <div className="w-11 h-11 bg-white p-1.5 rounded-xl border border-slate-900/[0.06] flex items-center justify-center shadow-2xs">
            <svg viewBox="0 0 24 24" className="w-full h-full text-[#171A24]" fill="currentColor">
              <path d="M2 2h7v7H2zm2 2v3h3V4zm11-2h7v7h-7zm2 2v3h3V4zM2 15h7v7H2zm2 2v3h3v-3zm9-2h2v2h-2zm3 0h2v2h-2zm2 2h2v2h-2zm-4 2h2v2h-2zm4 2h2v2h-2z" />
            </svg>
          </div>
        </div>
      );

    case 'css-animation-builder':
      return (
        <div className={`${baseWell} flex flex-col justify-between`}>
          <div className="flex items-center justify-between text-[8px]">
            <span className="text-[#6355E8] font-bold">@keyframes soft-glide</span>
            <span className="text-[#8C95A6]">cubic-bezier(0.22, 1, 0.36, 1)</span>
          </div>
          <div className="flex items-center justify-between relative py-1">
            <div className="h-0.5 w-full bg-slate-900/10 absolute top-1/2 -translate-y-1/2" />
            {['0%', '25%', '50%', '75%', '100%'].map((pct, idx) => (
              <div key={idx} className="flex flex-col items-center z-10">
                <div
                  className={`w-2 h-2 rounded-full ${
                    idx % 2 === 0 ? 'bg-[#6355E8]' : 'bg-white border border-slate-300'
                  }`}
                />
                <span className="text-[7px] text-[#8C95A6] mt-0.5">{pct}</span>
              </div>
            ))}
          </div>
          <div className="flex items-center justify-between text-[8px]">
            <span className="text-[#5B6475]">transform &amp; opacity</span>
            <span className="text-[#059669] font-bold">60 FPS GPU</span>
          </div>
        </div>
      );

    case 'glassmorphism-neumorphism-generator':
      return (
        <div className={`${baseWell} flex items-center justify-center`}>
          <div className="w-full py-2 px-3 rounded-xl bg-white shadow-[0_6px_14px_-4px_rgba(23,26,36,0.08),inset_0_1px_0_0_rgba(255,255,255,1)] border border-slate-900/[0.06] flex items-center justify-between text-[8.5px]">
            <div className="flex items-center gap-1.5">
              <div className="w-2.5 h-2.5 rounded-full bg-[#6355E8]" />
              <span className="text-[#171A24] font-bold">Soft-3D &amp; Glass CSS</span>
            </div>
            <span className="text-[#6355E8] text-[7.5px] font-bold">LIVE TOKENS</span>
          </div>
        </div>
      );

    case 'json-formatter-validator':
      return (
        <div className={`${baseWell} flex flex-col justify-between leading-tight`}>
          <div className="flex items-center justify-between text-[8px] border-b border-slate-900/[0.06] pb-0.5">
            <span className="text-[#059669] font-bold">RFC 8259 VALID</span>
            <span className="text-[#8C95A6]">Tree &amp; Minify</span>
          </div>
          <div className="text-[8.5px] space-y-0.5 pl-1">
            <div>
              <span className="text-[#6355E8] font-semibold">"status"</span>:{' '}
              <span className="text-[#059669] font-semibold">"active"</span>,
            </div>
            <div>
              <span className="text-[#6355E8] font-semibold">"nodes"</span>: [
              <span className="text-[#0284C7]">1, 2, 3</span>]
            </div>
          </div>
        </div>
      );

    case 'password-generator':
      return (
        <div className={`${baseWell} flex flex-col justify-between`}>
          <div className="flex items-center justify-between text-[8px]">
            <span className="text-[#8C95A6]">Web Crypto Entropy</span>
            <span className="text-[#059669] font-bold">128-BIT STRONG</span>
          </div>
          <div className="bg-white border border-slate-900/[0.06] rounded-xl py-1 px-2 text-center text-xs tracking-wider text-[#171A24] font-bold">
            kX9#vM2$pQ8!wL4@
          </div>
          <div className="w-full bg-white h-1.5 rounded-full overflow-hidden">
            <div className="bg-[#10B981] h-full w-[94%]" />
          </div>
        </div>
      );

    case 'website-speed-checker':
      return (
        <div className={`${baseWell} flex items-center justify-between`}>
          <div className="space-y-0.5">
            <span className="text-[7.5px] text-[#8C95A6] uppercase block font-semibold">
              Server Latency
            </span>
            <span className="text-base font-bold text-[#059669]">118 ms</span>
            <span className="text-[7.5px] text-[#5B6475] block">TTFB &amp; CWV Scan</span>
          </div>
          <div className="text-right space-y-0.5 text-[8px] font-semibold">
            <div className="text-[#059669]">LCP: &lt;1.8s</div>
            <div className="text-[#059669]">CLS: 0.01</div>
            <div className="text-[#6355E8]">Brotli Active</div>
          </div>
        </div>
      );

    case 'calculator':
      return (
        <div className={`${baseWell} flex items-center justify-between`}>
          <div className="space-y-0.5">
            <span className="text-[7.5px] text-[#8C95A6] block font-semibold">
              Scientific &amp; Unit
            </span>
            <span className="text-sm font-bold text-[#171A24]">1,429.50</span>
            <span className="text-[7.5px] text-[#6355E8] font-bold block">Multi-Mode</span>
          </div>
          <div className="grid grid-cols-3 gap-1 w-16">
            {['7', '8', '9', '4', '5', '6'].map((k) => (
              <div
                key={k}
                className="h-4 bg-white border border-slate-900/[0.06] rounded text-center leading-4 text-[8px] font-bold text-[#171A24] shadow-2xs"
              >
                {k}
              </div>
            ))}
          </div>
        </div>
      );

    default:
      return (
        <div className={`${baseWell} flex flex-col justify-between`}>
          <div className="flex items-center justify-between text-[8px]">
            <span className="uppercase tracking-widest text-[#6355E8] font-bold">
              STUDIO WORKSPACE
            </span>
            <span className="text-[#059669] font-bold">READY</span>
          </div>
          <div className="flex items-center justify-between text-[10px] text-[#171A24]">
            <span className="font-bold">100% In-Browser Execution</span>
            <span className="w-2 h-2 rounded-full bg-[#10B981]" />
          </div>
          <div className="text-[8px] text-[#8C95A6] flex justify-between">
            <span>Zero Server Uploads</span>
            <span>Web API Native</span>
          </div>
        </div>
      );
  }
};
