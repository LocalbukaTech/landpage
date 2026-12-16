'use client';

import Image from 'next/image';
import { Reveal } from '@/components/anim/Reveal';
import { AmbassadorshipNav } from './AmbassadorshipNav';

interface AmbassadorshipHeroProps {
  onApplyClick?: () => void;
  onCheckStatusClick?: () => void;
}

export function AmbassadorshipHero({
  onApplyClick,
  onCheckStatusClick,
}: AmbassadorshipHeroProps) {
  return (
    <section className='relative w-full min-h-[680px] lg:min-h-[850px] overflow-hidden bg-[#141416] flex flex-col justify-between font-[family-name:var(--font-plus-jakarta-sans)]'>
      {/* Full-bleed Background Image */}
      <Image
        src='/images/ambassadorship/hero-meeting.webp'
        alt='LocalBuka Ambassadorship team collaboration session'
        fill
        priority
        sizes='100vw'
        className='object-cover object-center'
      />

      {/* Gradient Scrim for Crisp Typography Legibility */}
      <div
        className='absolute inset-0 bg-gradient-to-r from-black/75 via-black/45 to-black/15 pointer-events-none'
        aria-hidden='true'
      />
      <div
        className='absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-white/35 via-white/10 to-transparent pointer-events-none'
        aria-hidden='true'
      />

      {/* Top Floating Navigation Bar */}
      <AmbassadorshipNav
        onApplyClick={onApplyClick}
        onCheckStatusClick={onCheckStatusClick}
      />

      {/* Main Hero Copy Container */}
      <div className='relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 my-auto py-16 sm:py-20'>
        <div className='max-w-[650px]'>
          <Reveal direction='up' duration={0.55}>
            <p className='text-xs sm:text-sm font-medium text-white/90 tracking-wide mb-3 sm:mb-4'>
              LocalBuka Careers · Talent Development Pathway
            </p>
          </Reveal>

          <Reveal
            as='h1'
            direction='up'
            delay={0.08}
            duration={0.65}
            className='text-[42px] sm:text-[62px] lg:text-[74px] font-extrabold text-white leading-[1.06] tracking-[-0.03em] mb-5 sm:mb-6'
          >
            Ambassadorship
            <br />
            Program
          </Reveal>

          <Reveal
            as='p'
            direction='up'
            delay={0.14}
            duration={0.65}
            className='text-sm sm:text-base lg:text-[17px] font-normal text-white/90 leading-[1.55] max-w-[500px] mb-7 sm:mb-8'
          >
            Build your career with real experience. Join the LocalBuka
            Ambassadorship &amp; Talent Development Program to gain hands-on
            experience, develop practical skills, contribute to meaningful
            projects, and learn alongside a growing team.
          </Reveal>

          <Reveal direction='up' delay={0.2} duration={0.65}>
            <div className='flex flex-wrap items-center gap-3 sm:gap-4'>
              {onApplyClick ? (
                <button
                  type='button'
                  onClick={onApplyClick}
                  className='rounded-[8px] bg-[#FFC727] hover:bg-[#f2b811] active:scale-[0.98] text-[#111111] font-bold text-xs sm:text-sm px-6 sm:px-7 py-3.5 sm:py-4 transition-all shadow-lg cursor-pointer border-none'
                >
                  Apply To Become An Ambassador
                </button>
              ) : (
                <a
                  href='#roles'
                  className='rounded-[8px] bg-[#FFC727] hover:bg-[#f2b811] active:scale-[0.98] text-[#111111] font-bold text-xs sm:text-sm px-6 sm:px-7 py-3.5 sm:py-4 transition-all shadow-lg'
                >
                  Apply To Become An Ambassador
                </a>
              )}

              <a
                href='#benefits'
                className='rounded-[8px] bg-white hover:bg-gray-100 active:scale-[0.98] text-[#111111] font-bold text-xs sm:text-sm px-6 sm:px-7 py-3.5 sm:py-4 transition-all shadow-lg'
              >
                Learn About The Program
              </a>
            </div>
          </Reveal>
        </div>
      </div>

      {/* Bottom Spacer matching 850px Figma balance */}
      <div className='h-6 lg:h-10 shrink-0' aria-hidden='true' />
    </section>
  );
}
