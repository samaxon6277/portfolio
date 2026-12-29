'use client';

import React, { useEffect } from 'react';
import { triggerTopProgressStart, triggerTopProgressDone } from './TopRouteProgress';

export interface CustomLoadingStateProps {
  title?: string;
  stage?: string;
  subtext?: string;
  variant?:
    | 'spinner'
    | 'shimmer'
    | 'card'
    | 'page-hero'
    | 'tools-grid'
    | 'tool-workspace'
    | 'audit-dashboard'
    | 'admin-dashboard'
    | 'career-cards';
  className?: string;
}

/**
 * GPU-accelerated Soft-3D Shimmer Bone
 * - Uses transform: translate3d(-100%, 0, 0) -> translate3d(100%, 0, 0) via .sx-shimmer-bone in index.css
 * - Respects prefers-reduced-motion
 */
export const ShimmerBone: React.FC<{
  className?: string;
  onBento?: boolean;
}> = ({ className = '', onBento = false }) => (
  <div
    aria-hidden="true"
    className={`sx-shimmer-bone ${onBento ? 'sx-shimmer-bone-bento' : ''} ${className}`}
  />
);

/**
 * 1. <SkeletonPageHero /> — For lazy public pages
 */
export const SkeletonPageHero: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-16 space-y-6 ${className}`} aria-busy="true">
    <div className="soft-bento p-7 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
      <div className="lg:col-span-7 space-y-4">
        <ShimmerBone onBento className="h-7 w-44 rounded-full" />
        <div className="space-y-3 pt-1">
          <ShimmerBone onBento className="h-9 sm:h-11 w-11/12 rounded-[14px]" />
          <ShimmerBone onBento className="h-9 sm:h-11 w-4/5 rounded-[14px]" />
        </div>
        <div className="space-y-2.5 pt-2">
          <ShimmerBone onBento className="h-4 w-5/6 rounded-full" />
          <ShimmerBone onBento className="h-4 w-2/3 rounded-full" />
        </div>
        <div className="flex flex-wrap items-center gap-3 pt-3">
          <ShimmerBone className="h-11 w-44 rounded-full" />
          <ShimmerBone className="h-11 w-36 rounded-full" />
        </div>
      </div>
      <div className="lg:col-span-5 soft-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <ShimmerBone className="h-5 w-32 rounded-full" />
          <ShimmerBone className="h-6 w-20 rounded-full" />
        </div>
        <ShimmerBone className="h-20 w-full rounded-[14px]" />
        <ShimmerBone className="h-20 w-full rounded-[14px]" />
        <ShimmerBone className="h-14 w-full rounded-[14px]" />
      </div>
    </div>

    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
      {[0, 1, 2].map((i) => (
        <div key={i} className="soft-card p-6 space-y-3.5">
          <ShimmerBone className="h-11 w-11 rounded-[14px]" />
          <ShimmerBone className="h-5 w-2/3 rounded-full" />
          <ShimmerBone className="h-3.5 w-full rounded-full" />
          <ShimmerBone className="h-3.5 w-4/5 rounded-full" />
        </div>
      ))}
    </div>
  </div>
);

/**
 * 2. <SkeletonToolsGrid /> — For /tools hub (search bar bone + pill filter bones + 3-column elevated tool card skeletons)
 */
export const SkeletonToolsGrid: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`max-w-7xl mx-auto px-4 sm:px-6 pt-28 pb-16 space-y-6 ${className}`} aria-busy="true">
    {/* Header + Search Bar Bone + Pill Filter Bones */}
    <div className="soft-bento p-6 sm:p-8 space-y-5">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-2.5">
          <ShimmerBone onBento className="h-6 w-36 rounded-full" />
          <ShimmerBone onBento className="h-9 w-72 sm:w-96 rounded-[12px]" />
        </div>
        <ShimmerBone className="h-11 w-full md:w-80 rounded-full" />
      </div>
      <div className="flex flex-wrap items-center gap-2 pt-1">
        {[92, 118, 134, 108, 124, 98].map((w, idx) => (
          <div key={idx} style={{ width: `${w}px` }}>
            <ShimmerBone onBento className="h-9 w-full rounded-full" />
          </div>
        ))}
      </div>
    </div>

    {/* 3-Column Elevated Tool Card Skeletons */}
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
      {[0, 1, 2, 3, 4, 5].map((idx) => (
        <div key={idx} className="soft-card p-6 space-y-4">
          <div className="flex items-start justify-between gap-3">
            <ShimmerBone className="h-11 w-11 rounded-[14px]" />
            <ShimmerBone className="h-6 w-20 rounded-full" />
          </div>
          <div className="space-y-2">
            <ShimmerBone className="h-5 w-3/4 rounded-full" />
            <ShimmerBone className="h-3.5 w-full rounded-full" />
            <ShimmerBone className="h-3.5 w-4/5 rounded-full" />
          </div>
          <div className="pt-2 flex items-center justify-between border-t border-slate-900/[0.05]">
            <ShimmerBone className="h-4 w-24 rounded-full" />
            <ShimmerBone className="h-8 w-24 rounded-full" />
          </div>
        </div>
      ))}
    </div>
  </div>
);

/**
 * 3. <SkeletonToolWorkspace /> — For individual /tools/:slug lazy load (breadcrumb + 2-column Bento control/preview skeleton)
 */
export const SkeletonToolWorkspace: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`space-y-6 ${className}`} aria-busy="true">
    {/* Breadcrumb & Tool Header Bone */}
    <div className="soft-bento p-6 sm:p-7 space-y-3">
      <div className="flex items-center gap-2">
        <ShimmerBone onBento className="h-5 w-20 rounded-full" />
        <ShimmerBone onBento className="h-5 w-32 rounded-full" />
      </div>
      <ShimmerBone onBento className="h-8 w-72 sm:w-96 rounded-[12px]" />
      <ShimmerBone onBento className="h-4 w-full max-w-xl rounded-full" />
    </div>

    {/* 2-Column Bento Control / Preview Skeleton */}
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
      <div className="lg:col-span-5 soft-bento p-6 space-y-4">
        <ShimmerBone onBento className="h-5 w-40 rounded-full" />
        <div className="soft-card p-5 space-y-3.5">
          <ShimmerBone className="h-4 w-28 rounded-full" />
          <ShimmerBone className="h-11 w-full rounded-[14px]" />
          <ShimmerBone className="h-4 w-36 rounded-full" />
          <ShimmerBone className="h-24 w-full rounded-[14px]" />
          <ShimmerBone className="h-11 w-full rounded-full" />
        </div>
      </div>
      <div className="lg:col-span-7 soft-bento p-6 space-y-4">
        <div className="flex items-center justify-between">
          <ShimmerBone onBento className="h-5 w-44 rounded-full" />
          <div className="flex gap-2">
            <ShimmerBone className="h-8 w-24 rounded-full" />
            <ShimmerBone className="h-8 w-28 rounded-full" />
          </div>
        </div>
        <div className="soft-card p-6 space-y-4 min-h-[280px] flex flex-col justify-between">
          <div className="space-y-3">
            <ShimmerBone className="h-5 w-1/2 rounded-full" />
            <ShimmerBone className="h-36 w-full rounded-[16px]" />
          </div>
          <div className="grid grid-cols-3 gap-3">
            <ShimmerBone className="h-14 w-full rounded-[14px]" />
            <ShimmerBone className="h-14 w-full rounded-[14px]" />
            <ShimmerBone className="h-14 w-full rounded-[14px]" />
          </div>
        </div>
      </div>
    </div>
  </div>
);

/**
 * 4. <SkeletonAuditDashboard /> — For WebsiteAnalyzer, SeoAudit, SpeedChecker, and Compare Live
 *    (circular score ring bone + 4 KPI card bones + findings list bones)
 */
export const SkeletonAuditDashboard: React.FC<{
  title?: string;
  stage?: string;
  subtext?: string;
  className?: string;
}> = ({ title, stage, subtext, className = '' }) => (
  <div className={`soft-bento p-6 sm:p-8 space-y-6 ${className}`} aria-busy="true">
    {(title || stage || subtext) && (
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-900/[0.06]">
        <div className="space-y-1 text-left">
          {title && (
            <h4 className="font-display text-base sm:text-lg font-bold text-[#171A24] tracking-tight">
              {title}
            </h4>
          )}
          {subtext && <p className="text-xs text-[#5B6475]">{subtext}</p>}
        </div>
        {stage && (
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 bg-white text-[#3B2FD9] border border-slate-900/[0.06] shadow-2xs rounded-full text-xs font-mono font-semibold shrink-0">
            <span className="w-2 h-2 rounded-full bg-[#6355E8] animate-ping" />
            <span>{stage}</span>
          </div>
        )}
      </div>
    )}

    {/* Top Row: Circular Score Ring Bone + 4 KPI Card Bones */}
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
      <div className="lg:col-span-4 soft-card p-6 flex flex-col items-center justify-center gap-4">
        <ShimmerBone className="w-28 h-28 rounded-full" />
        <ShimmerBone className="h-5 w-36 rounded-full" />
        <ShimmerBone className="h-3.5 w-48 rounded-full" />
      </div>

      <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-4">
        {[0, 1, 2, 3].map((idx) => (
          <div key={idx} className="soft-card p-4 flex flex-col justify-between space-y-3">
            <div className="flex items-center justify-between">
              <ShimmerBone className="h-8 w-8 rounded-[10px]" />
              <ShimmerBone className="h-5 w-12 rounded-full" />
            </div>
            <div className="space-y-2">
              <ShimmerBone className="h-7 w-16 rounded-[10px]" />
              <ShimmerBone className="h-3.5 w-24 rounded-full" />
            </div>
          </div>
        ))}
        <div className="col-span-2 sm:col-span-4 soft-card p-4 flex items-center justify-between gap-4">
          <ShimmerBone className="h-4 w-48 rounded-full" />
          <ShimmerBone className="h-8 w-32 rounded-full" />
        </div>
      </div>
    </div>

    {/* Findings List Bones */}
    <div className="space-y-3">
      {[0, 1, 2].map((idx) => (
        <div
          key={idx}
          className="soft-card p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-center gap-3.5 flex-1">
            <ShimmerBone className="h-9 w-9 rounded-[12px] shrink-0" />
            <div className="space-y-2 flex-1">
              <ShimmerBone className="h-4 w-3/5 rounded-full" />
              <ShimmerBone className="h-3 w-4/5 rounded-full" />
            </div>
          </div>
          <ShimmerBone className="h-7 w-24 rounded-full shrink-0" />
        </div>
      ))}
    </div>
  </div>
);

/**
 * 5. <SkeletonAdminDashboard /> — For lazy AdminPanel & Supabase tabs
 *    (4 KPI stat card bones + 2 chart card bones + table row skeletons)
 */
export const SkeletonAdminDashboard: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`space-y-6 p-2 ${className}`} aria-busy="true">
    {/* 4 KPI Stat Card Bones */}
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {[0, 1, 2, 3].map((idx) => (
        <div key={idx} className="soft-card p-5 space-y-3.5">
          <div className="flex items-center justify-between">
            <ShimmerBone className="h-10 w-10 rounded-[14px]" />
            <ShimmerBone className="h-6 w-16 rounded-full" />
          </div>
          <ShimmerBone className="h-8 w-28 rounded-[10px]" />
          <ShimmerBone className="h-3.5 w-36 rounded-full" />
        </div>
      ))}
    </div>

    {/* 2 Chart Card Bones */}
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
      <div className="lg:col-span-7 soft-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <ShimmerBone className="h-5 w-48 rounded-full" />
          <ShimmerBone className="h-7 w-28 rounded-full" />
        </div>
        <ShimmerBone className="h-56 w-full rounded-[16px]" />
      </div>
      <div className="lg:col-span-5 soft-card p-6 space-y-4">
        <div className="flex items-center justify-between">
          <ShimmerBone className="h-5 w-40 rounded-full" />
          <ShimmerBone className="h-7 w-20 rounded-full" />
        </div>
        <ShimmerBone className="h-56 w-full rounded-[16px]" />
      </div>
    </div>

    {/* Table Row Skeletons */}
    <div className="soft-card p-6 space-y-3.5">
      <div className="flex items-center justify-between pb-2">
        <ShimmerBone className="h-5 w-44 rounded-full" />
        <ShimmerBone className="h-8 w-32 rounded-full" />
      </div>
      {[0, 1, 2, 3].map((row) => (
        <div
          key={row}
          className="py-3 border-t border-slate-900/[0.05] flex items-center justify-between gap-4"
        >
          <div className="flex items-center gap-3 flex-1">
            <ShimmerBone className="h-9 w-9 rounded-full shrink-0" />
            <div className="space-y-1.5 flex-1">
              <ShimmerBone className="h-4 w-48 rounded-full" />
              <ShimmerBone className="h-3 w-32 rounded-full" />
            </div>
          </div>
          <ShimmerBone className="h-6 w-24 rounded-full" />
          <ShimmerBone className="h-8 w-20 rounded-full" />
        </div>
      ))}
    </div>
  </div>
);

/**
 * 6. <SkeletonCareerCards /> — For /careers open positions while Supabase loads
 *    (eliminates any (1) -> (0) count flicker!)
 */
export const SkeletonCareerCards: React.FC<{ className?: string }> = ({ className = '' }) => (
  <div className={`grid grid-cols-1 md:grid-cols-2 gap-5 ${className}`} aria-busy="true">
    {[0, 1].map((idx) => (
      <div key={idx} className="soft-card p-6 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <ShimmerBone className="h-6 w-28 rounded-full" />
          <ShimmerBone className="h-6 w-24 rounded-full" />
        </div>
        <ShimmerBone className="h-6 w-3/4 rounded-[10px]" />
        <div className="space-y-2">
          <ShimmerBone className="h-3.5 w-full rounded-full" />
          <ShimmerBone className="h-3.5 w-5/6 rounded-full" />
        </div>
        <div className="pt-2 flex items-center justify-between">
          <ShimmerBone className="h-4 w-28 rounded-full" />
          <ShimmerBone className="h-9 w-32 rounded-full" />
        </div>
      </div>
    ))}
  </div>
);

export default function CustomLoadingState({
  title,
  stage,
  subtext,
  variant = 'shimmer',
  className = '',
}: CustomLoadingStateProps) {
  // Automatically trigger top hairline progress bar while any loading state is mounted
  useEffect(() => {
    triggerTopProgressStart();
    return () => {
      triggerTopProgressDone();
    };
  }, []);

  if (variant === 'page-hero') return <SkeletonPageHero className={className} />;
  if (variant === 'tools-grid') return <SkeletonToolsGrid className={className} />;
  if (variant === 'tool-workspace') return <SkeletonToolWorkspace className={className} />;
  if (variant === 'audit-dashboard') {
    return (
      <SkeletonAuditDashboard
        title={title}
        stage={stage}
        subtext={subtext}
        className={className}
      />
    );
  }
  if (variant === 'admin-dashboard') return <SkeletonAdminDashboard className={className} />;
  if (variant === 'career-cards') return <SkeletonCareerCards className={className} />;

  // Default: YouTube-style Soft-3D Shimmer Skeleton (Zero generic spinner!)
  return (
    <SkeletonAuditDashboard
      title={title}
      stage={stage}
      subtext={subtext}
      className={className}
    />
  );
}
