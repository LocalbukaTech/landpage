'use client';

import { useState, useMemo } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { Reveal } from '@/components/anim/Reveal';
import { cn } from '@/lib/utils';
import {
  AMBASSADORSHIP_DEPARTMENTS,
  type DepartmentRolesGroup,
} from './ambassadorship-data';

export { AMBASSADORSHIP_DEPARTMENTS, type DepartmentRolesGroup };

interface AmbassadorshipRolesSectionProps {
  selectedRole?: string | null;
  onSelectRole?: (role: string, department: string) => void;
}

export function AmbassadorshipRolesSection({
  selectedRole: externalSelectedRole,
  onSelectRole,
}: AmbassadorshipRolesSectionProps) {
  const [activeFilter, setActiveFilter] = useState<string>('All roles');
  const [internalSelectedRole, setInternalSelectedRole] = useState<string | null>(null);

  const selectedRole = externalSelectedRole ?? internalSelectedRole;

  const visibleGroups = useMemo(() => {
    if (activeFilter === 'All roles') {
      return AMBASSADORSHIP_DEPARTMENTS;
    }
    return AMBASSADORSHIP_DEPARTMENTS.filter((g) => g.department === activeFilter);
  }, [activeFilter]);

  const filterTabs = ['All roles', ...AMBASSADORSHIP_DEPARTMENTS.map((d) => d.department)];

  const handleRoleClick = (role: string, department: string) => {
    setInternalSelectedRole(role);
    onSelectRole?.(role, department);
  };

  return (
    <section
      id='roles'
      className='w-full bg-[#E6E9EC] py-16 sm:py-20 lg:py-24 font-[family-name:var(--font-plus-jakarta-sans)]'
    >
      <div className='w-full max-w-[1381px] mx-auto px-5 sm:px-8 xl:px-0'>
        {/* Centered Header */}
        <Reveal direction='up' duration={0.55}>
          <div className='flex flex-col items-center text-center w-full max-w-[1381px] mx-auto mb-9 sm:mb-10'>
            <span className='inline-flex items-center justify-center rounded-full bg-white border border-black/8 px-4 py-1.5 text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.08em] text-[#111827] shadow-2xs mb-4'>
              EXPLORE ROLES
            </span>
            <h2 className='text-[32px] sm:text-[42px] lg:text-[48px] font-extrabold text-[#0B162C] leading-[1.12] tracking-[-0.03em] mb-3'>
              Find Your Role
            </h2>
            <p className='w-full max-w-[1381px] lg:min-h-[28px] lg:leading-[28px] text-sm sm:text-[16px] text-[#4B5563]'>
              29 roles across {AMBASSADORSHIP_DEPARTMENTS.length} departments. Choose
              where you want to contribute and learn. Pick one and we&apos;ll pre-select it in
              your application.
            </p>
          </div>
        </Reveal>

        {/* Filter Pills Row */}
        <Reveal direction='up' delay={0.08} duration={0.55}>
          <div
            role='tablist'
            aria-label='Filter ambassadorship roles by department'
            className='flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 max-w-[1100px] mx-auto mb-10 sm:mb-12'
          >
            {filterTabs.map((tab) => {
              const isActive = activeFilter === tab;
              return (
                <button
                  key={tab}
                  type='button'
                  role='tab'
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(tab)}
                  className={cn(
                    'rounded-full px-4 sm:px-5 py-2 sm:py-2.5 text-xs sm:text-[13px] font-semibold transition-all duration-200 cursor-pointer border',
                    isActive
                      ? 'bg-[#001F3F] text-white border-[#001F3F] shadow-sm'
                      : 'bg-white text-[#111827] border-black/8 hover:border-[#001F3F]/30 hover:bg-white/90'
                  )}
                >
                  {tab}
                </button>
              );
            })}
          </div>
        </Reveal>

        {/* Department Role Groups */}
        <div className='space-y-9 max-w-[1060px] mx-auto'>
          {visibleGroups.map((group) => (
            <div key={group.department} className='space-y-4'>
              {/* Department Title + Role Count Pill */}
              <div className='flex items-center gap-3'>
                <h3 className='text-lg sm:text-[20px] font-bold text-[#0B162C]'>
                  {group.department}
                </h3>
                <span className='inline-flex items-center rounded-full bg-white px-3 py-1 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#4B5563] border border-black/6'>
                  {group.roles.length} {group.roles.length === 1 ? 'ROLE' : 'ROLES'}
                </span>
              </div>

              {/* Role Cards Grid (max 3 columns on desktop matching screenshot width) */}
              <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 sm:gap-4'>
                {group.roles.map((role) => {
                  const isSelected = selectedRole === role;
                  return (
                    <button
                      key={`${group.department}-${role}`}
                      type='button'
                      onClick={() => handleRoleClick(role, group.department)}
                      className={cn(
                        'group w-full rounded-[14px] bg-white px-5 py-4 sm:py-4.5 flex items-center justify-between gap-4 text-left transition-all duration-200 cursor-pointer border shadow-[0_2px_8px_rgba(15,23,42,0.03)] hover:-translate-y-0.5 hover:shadow-md',
                        isSelected
                          ? 'border-[#001F3F] ring-2 ring-[#FFC727]/60'
                          : 'border-black/6 hover:border-[#FFC727]'
                      )}
                    >
                      <span className='text-sm sm:text-[15px] font-bold text-[#141414] leading-snug'>
                        {role}
                      </span>
                      <span className='w-8 h-8 rounded-full bg-[#FFC727] group-hover:bg-[#f2b811] text-[#111111] flex items-center justify-center shrink-0 transition-transform duration-200 group-hover:scale-105'>
                        <ArrowUpRight className='w-4 h-4 stroke-[2.25]' />
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
