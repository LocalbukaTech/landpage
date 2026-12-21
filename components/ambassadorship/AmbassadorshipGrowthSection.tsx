'use client';

import Image from 'next/image';
import { Reveal } from '@/components/anim/Reveal';

const GROWTH_STEPS = [
  {
    number: '1',
    title: 'Learn',
    description:
      'Gain practical knowledge through structured training, guidance, and hands-on development.',
  },
  {
    number: '2',
    title: 'Build',
    description:
      'Work on real LocalBuka projects and develop experience that goes beyond theory.',
  },
  {
    number: '3',
    title: 'Grow',
    description:
      'Receive feedback, exposure, and professional development support throughout the program.',
  },
  {
    number: '4',
    title: 'Get certified',
    description:
      'Participants who successfully complete the program and meet standards receive an official LocalBuka certificate.',
  },
  {
    number: '5',
    title: 'Get discovered',
    description:
      'High-performing participants may be considered for future opportunities within LocalBuka based on performance and openings.',
  },
] as const;

export function AmbassadorshipGrowthSection() {
  return (
    <section
      id='benefits'
      className='w-full min-h-[850px] bg-[#FFFAE7] py-14 sm:py-16 lg:py-20 flex items-center font-[family-name:var(--font-plus-jakarta-sans)]'
    >
      <div className='w-full max-w-[1243px] mx-auto px-5 sm:px-8 xl:px-0'>
        {/* Top Eyebrow */}
        <Reveal direction='up' duration={0.5}>
          <p className='text-xs sm:text-sm font-normal text-[#4B5563] mb-6 sm:mb-7'>
            Our opportunity, your growth
          </p>
        </Reveal>

        {/* Two-Column Figma Frame: 1243 × 680.61px, gap: 40.49px */}
        <div className='w-full lg:min-h-[680.61px] grid grid-cols-1 lg:grid-cols-[536.22px_minmax(0,1fr)] gap-8 lg:gap-[40.49px] items-center'>
          {/* Left Portrait Container: 536.22 × 669.72, border-radius: 54.72px */}
          <Reveal direction='left' duration={0.65} className='w-full flex justify-center lg:justify-start'>
            <div className='relative w-full max-w-[536.22px] aspect-[536.22/669.72] lg:h-[669.72px] rounded-[36px] sm:rounded-[54.72px] overflow-hidden bg-[#E5E0CF] shadow-sm'>
              <Image
                src='/images/ambassadorship/growth-team.webp'
                alt='LocalBuka Ambassadorship mentors and participants collaborating'
                fill
                sizes='(max-width: 1024px) 100vw, 536px'
                className='object-cover object-center'
              />
            </div>
          </Reveal>

          {/* Right Heading + 5 Pathway Cards */}
          <div className='flex flex-col'>
            <Reveal direction='up' duration={0.6}>
              <h2 className='text-[32px] sm:text-[42px] lg:text-[48px] font-bold text-[#141414] leading-[1.12] tracking-[-0.03em] mb-3.5'>
                More than an opportunity,
                <br className='hidden sm:block' />
                a pathway to growth.
              </h2>
              <p className='text-sm sm:text-[15px] text-[#52525B] mb-6 sm:mb-7'>
                Designed to bridge the gap between learning and real-world execution.
              </p>
            </Reveal>

            <div className='flex flex-col gap-3.5'>
              {GROWTH_STEPS.map((step, index) => (
                <Reveal
                  key={step.number}
                  direction='up'
                  delay={0.05 * index}
                  duration={0.5}
                >
                  <div className='w-full rounded-[12px] bg-white border border-black/[0.04] px-5 sm:px-6 py-4 sm:py-5 shadow-[0_2px_10px_rgba(0,0,0,0.02)] flex items-start gap-5 sm:gap-7'>
                    <span className='text-base sm:text-lg font-bold text-[#EAB308] leading-6 shrink-0 pt-0.5 tabular-nums w-4 text-center'>
                      {step.number}
                    </span>
                    <div className='space-y-1 min-w-0'>
                      <h3 className='text-sm sm:text-base font-bold text-[#141414] leading-snug'>
                        {step.title}
                      </h3>
                      <p className='text-xs sm:text-[13px] text-[#4B5563] leading-relaxed'>
                        {step.description}
                      </p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
