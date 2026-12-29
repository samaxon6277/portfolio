'use client';

import React, { useState, useEffect } from 'react';
import { Users, Mail, Linkedin, Award, ChevronRight } from 'lucide-react';
import SEO from '../components/SEO';
import PageHeroBanner from '../components/ui/PageHeroBanner';
import { DEFAULT_TEAM } from '../utils/defaultData';
import { SITE_CONFIG } from '../config/siteConfig';
import { DirectoryTeamMember, DepartmentType } from '../types';
import { useNavigate } from 'react-router-dom';

const DEPARTMENTS: { value: 'all' | DepartmentType; label: string }[] = [
  { value: 'all', label: 'All Specialists' },
  { value: 'Leadership', label: 'Leadership' },
  { value: 'Development', label: 'Engineering' },
  { value: 'Design', label: 'UI/UX Design' },
  { value: 'SEO', label: 'SEO & Growth' },
  { value: 'Sales', label: 'Strategy & Sales' },
  { value: 'Operations', label: 'Operations' },
];

export default function Team() {
  const navigate = useNavigate();
  const [teamList, setTeamList] = useState<DirectoryTeamMember[]>(DEFAULT_TEAM);
  const [activeFilter, setActiveFilter] = useState<'all' | DepartmentType>('all');

  useEffect(() => {
    try {
      const stored = localStorage.getItem('samaxon_team_directory');
      if (stored) {
        setTeamList(JSON.parse(stored));
      } else {
        localStorage.setItem('samaxon_team_directory', JSON.stringify(DEFAULT_TEAM));
      }
    } catch {
      // keep defaults
    }
  }, []);

  const displayedTeam = teamList
    .filter((member) => member.status !== 'Hide')
    .filter((member) => activeFilter === 'all' || member.department === activeFilter)
    .sort((a, b) => (a.sortOrder || 99) - (b.sortOrder || 99));

  return (
    <div
      className="pb-20 min-h-screen text-[#171A24] bg-[#EEF0F4] text-left overflow-x-clip"
      id="team-viewport"
    >
      <SEO
        title="Meet Our Team of Engineers & Product Designers | SamaXon Digital Solutions"
        description="Meet the multi-disciplinary engineers, UI/UX designers, and technical SEO specialists at SamaXon Digital Solutions."
        canonicalPath="/team"
      />

      <PageHeroBanner maxWidthClass="max-w-6xl" innerClassName="space-y-5">
        <div className="inline-flex items-center gap-2 rounded-full bg-white/[0.10] border border-white/[0.16] px-3.5 py-1.5 text-[12px] font-semibold text-[#D6E3FF]">
          <Users className="w-3.5 h-3.5 text-[#9EC1FF]" strokeWidth={2} />
          <span>Studio Directory</span>
        </div>

        <h1 className="text-3xl sm:text-5xl font-bold text-white">
          Meet the builders behind SamaXon.
        </h1>
        <p className="text-[15.5px] text-[#C7D7FF] max-w-2xl leading-relaxed">
          A focused team of engineers, product designers, and search specialists who care about clean code, tactile interfaces, and fast 48-hour delivery.
        </p>

        {/* Department Filter Bar */}
        <div className="flex flex-wrap items-center gap-2 pt-2">
          {DEPARTMENTS.map((dept) => {
            const active = activeFilter === dept.value;
            return (
              <button
                key={dept.value}
                type="button"
                onClick={() => setActiveFilter(dept.value)}
                className={`px-4 py-2 rounded-full text-[12.5px] font-semibold transition-[transform,opacity,background-color,border-color,color,box-shadow,filter] cursor-pointer border ${
                  active
                    ? 'bg-white text-[#0B1736] border-white shadow-[0_6px_16px_-4px_rgba(3,9,24,0.35)]'
                    : 'bg-white/[0.08] border-white/[0.16] text-[#D6E3FF] hover:bg-white/[0.15] hover:text-white'
                }`}
              >
                {dept.label}
              </button>
            );
          })}
        </div>
      </PageHeroBanner>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-10 space-y-10">

        {/* Grid of Team Members */}
        {displayedTeam.length === 0 ? (
          <div className="soft-card p-12 text-center">
            <p className="text-sm text-[#5B6475]">
              No specialists listed under this filter right now.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {displayedTeam.map((member) => (
              <div
                key={member.id}
                className="bento-surface p-4 flex flex-col justify-between space-y-4"
              >
                <div className="space-y-4">
                  <div className="relative overflow-visible rounded-none bg-[#E9ECF1] h-60">
                    <img
                      src={member.photoUrl}
                      alt={member.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-contain object-center rounded-none overflow-visible p-4"
                    />
                    <div className="absolute top-3 left-3">
                      <span className="soft-pill px-3 py-1 text-[11px] font-semibold text-[#171A24]">
                        {member.department}
                      </span>
                    </div>
                  </div>

                  <div className="soft-card p-5 space-y-3">
                    <div className="space-y-1">
                      <h2 className="text-lg font-bold text-[#171A24]">{member.name}</h2>
                      <div className="flex items-center gap-1.5 text-[12.5px] font-semibold text-[#5146D6]">
                        <Award className="w-3.5 h-3.5" />
                        <span>{member.position}</span>
                        <span className="text-[#8C96A8]">&middot;</span>
                        <span className="text-[#5B6475]">{member.experience}</span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {member.skills.map((skill, si) => (
                        <span
                          key={si}
                          className="soft-pill-inset px-2.5 py-1 text-[11.5px] font-medium text-[#5B6475]"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="px-2 pb-1 flex items-center justify-between text-xs text-[#5B6475]">
                  <span>Connect:</span>
                  <div className="flex items-center gap-2.5">
                    {member.socialLinks?.email && (
                      <a
                        href={`mailto:${member.socialLinks.email}`}
                        className="soft-pill w-11 h-11 p-0 text-[#5B6475] hover:text-[#5146D6] inline-flex items-center justify-center"
                        aria-label={`Email ${member.name}`}
                      >
                        <Mail className="w-4 h-4" />
                      </a>
                    )}
                    {member.socialLinks?.linkedin && (
                      <a
                        href={
                          member.socialLinks.linkedin.includes('linkedin.com/company/samaxon')
                            ? SITE_CONFIG.social.linkedin
                            : member.socialLinks.linkedin
                        }
                        target="_blank"
                        rel="noopener noreferrer"
                        className="soft-pill w-11 h-11 p-0 text-[#5B6475] hover:text-[#5146D6] inline-flex items-center justify-center"
                        aria-label={`${member.name} on LinkedIn`}
                      >
                        <Linkedin className="w-4 h-4" />
                      </a>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Hiring Banner */}
        <div className="bento-surface p-7 sm:p-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2 max-w-xl">
            <span className="section-eyebrow block">We Are Hiring</span>
            <h3 className="text-2xl font-bold text-[#171A24]">
              Want to build clean, high-speed products with us?
            </h3>
            <p className="text-[14.5px] text-[#5B6475]">
              We are always looking for practical React/TypeScript engineers, UI/UX product designers, and technical SEO builders.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              navigate('/careers');
              window.scrollTo(0, 0);
            }}
            className="soft-cta-dark px-6 py-3.5 text-[14px] shrink-0 self-start md:self-center cursor-pointer"
          >
            <span>Explore Open Roles</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
