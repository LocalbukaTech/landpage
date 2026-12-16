'use client';

import { Info } from 'lucide-react';
import { Reveal } from '@/components/anim/Reveal';

const JOURNEY_STAGES = [
  {
    stage: 'STAGE 1',
    title: 'Apply',
    description: 'Tell us about your background, interests, skills, and goals.',
  },
  {
    stage: 'STAGE 2',
    title: 'Selection',
    description: 'Applications reviewed on potential, motivation, and fit.',
  },
  {
    stage: 'STAGE 3',
    title: 'Onboarding',
    description: 'Learn about LocalBuka, tools, expectations, and culture.',
  },
  {
    stage: 'STAGE 4',
    title: 'Develop',
    description: 'Receive targeted training relevant to your chosen area.',
  },
  {
    stage: 'STAGE 5',
    title: 'Contribute',
    description: 'Work on real LocalBuka projects under direct guidance.',
  },
  {
    stage: 'STAGE 6',
    title: 'Review',
    description: 'Receive constructive feedback on work and development.',
  },
  {
    stage: 'STAGE 7',
    title: 'Certify',
    description: 'Earn an official certificate upon successful completion.',
  },
  {
    stage: 'STAGE 8',
    title: 'Stay connected',
    description: 'Join the alumni talent network for ongoing ecosystem opportunities.',
  },
] as const;

export function AmbassadorshipJourneySection() {
  return (
    <section
      id='journey'
      className='w-full min-h-[706px] bg-white py-16 sm:py-20 lg:py-24 flex items-center font-[family-name:var(--font-plus-jakarta-sans)]'
    >
      <div className='w-full max-w-[1244px] mx-auto px-5 sm:px-8 xl:px-0 space-y-10 sm:space-y-12'>
        {/* Header Copy */}
        <Reveal direction='up' duration={0.55}>
          <div className='space-y-2.5'>
            <p className='text-[11px] sm:text-xs font-bold uppercase tracking-[0.08em] text-[#EAB308]'>
              HOW WE HIRE
            </p>
            <h2 className='text-[30px] sm:text-[40px] lg:text-[46px] font-extrabold text-[#141414] leading-[1.12] tracking-[-0.03em]'>
              Your Journey With LocalBuka
            </h2>
            <p className='text-sm sm:text-[15px] text-[#4B5563] leading-relaxed'>
              A transparent step-by-step pathway from application to certification.
            </p>
          </div>
        </Reveal>

        {/* 8 Stage Cards (4 x 2 Grid) */}
        <div className='grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5'>
          {JOURNEY_STAGES.map((item, index) => (
            <Reveal
              key={item.stage}
              direction='up'
              delay={0.04 * index}
              duration={0.5}
              className='flex'
            >
              <article className='w-full rounded-[10px] border border-[#E5E7EB] border-t-[2.5px] border-t-[#FFC727] bg-white p-6 min-h-[152px] flex flex-col justify-start gap-2.5 shadow-[0_2px_10px_rgba(15,23,42,0.02)]'>
                <span className='text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.08em] text-[#EAB308]'>
                  {item.stage}
                </span>
                <h3 className='text-base sm:text-[17px] font-bold text-[#141414] leading-snug'>
                  {item.title}
                </h3>
                <p className='text-xs sm:text-[13px] text-[#4B5563] leading-relaxed'>
                  {item.description}
                </p>
              </article>
            </Reveal>
          ))}
        </div>

        {/* Program Employment Disclaimer Banner */}
        <Reveal direction='up' delay={0.15} duration={0.55}>
          <div className='w-full rounded-[10px] border border-[#F3E3A2] bg-[#FFFAE7] px-5 sm:px-7 py-5 flex items-start gap-3.5'>
            <Info
              className='w-4 h-4 text-[#B45309] shrink-0 mt-0.5'
              strokeWidth={2}
              aria-hidden='true'
            />
            <p className='text-xs sm:text-[13px] text-[#78350F] leading-relaxed'>
              <strong className='font-bold text-[#451A03]'>
                Program employment disclaimer:
              </strong>{' '}
              The LocalBuka Ambassadorship &amp; Talent Development Program is a structured
              learning and practical experience opportunity. Participation does not
              guarantee employment, a permanent role, or future engagement with LocalBuka.
              Any future opportunity will depend on performance, organizational needs, and
              available positions.
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
