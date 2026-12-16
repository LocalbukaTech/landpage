'use client';

import Image from 'next/image';
import { Reveal } from '@/components/anim/Reveal';

interface AmbassadorshipCtaSectionProps {
  onApplyClick?: () => void;
  onCheckStatusClick?: () => void;
}

export function AmbassadorshipCtaSection({
  onApplyClick,
  onCheckStatusClick,
}: AmbassadorshipCtaSectionProps) {
  return (
    <section
      id='status'
      className='relative w-full min-h-[540px] lg:min-h-[620px] overflow-hidden bg-[#141416] flex items-center justify-center text-center py-20 px-5 sm:px-8 font-[family-name:var(--font-plus-jakarta-sans)]'
    >
      {/* Background Photo */}
      <Image
        src='/images/ambassadorship/cta-collaboration.webp'
        alt='Team collaborating around a laptop in a modern workspace'
        fill
        sizes='100vw'
        className='object-cover object-center'
      />

      {/* Dark Contrast Overlay */}
      <div
        className='absolute inset-0 bg-black/60 pointer-events-none'
        aria-hidden='true'
      />

      {/* Centered Content Container */}
      <div className='relative z-10 w-full max-w-[760px] mx-auto flex flex-col items-center'>
        <Reveal direction='up' duration={0.5}>
          <p className='text-[11px] sm:text-xs font-bold uppercase tracking-[0.12em] text-[#FFC727] mb-3.5'>
            STAY IN THE KNOW
          </p>
        </Reveal>

        <Reveal
          as='h2'
          direction='up'
          delay={0.06}
          duration={0.6}
          className='text-[32px] sm:text-[44px] lg:text-[52px] font-extrabold uppercase text-white leading-[1.08] tracking-[-0.02em] mb-5'
        >
          YOUR NEXT OPPORTUNITY
          <br />
          COULD START HERE.
        </Reveal>

        <Reveal
          as='p'
          direction='up'
          delay={0.12}
          duration={0.6}
          className='text-sm sm:text-base lg:text-[17px] text-white/90 leading-relaxed max-w-[620px] mb-8 sm:mb-9'
        >
          Bring your curiosity, commitment, skills, and willingness to learn. We will
          provide an environment where you can gain practical experience and move your
          career forward.
        </Reveal>

        <Reveal direction='up' delay={0.18} duration={0.6}>
          <div className='flex flex-wrap items-center justify-center gap-3.5 sm:gap-4'>
            <button
              type='button'
              onClick={onApplyClick}
              className='rounded-[10px] bg-[#FFC727] hover:bg-[#f2b811] active:scale-[0.98] text-[#111111] font-extrabold text-xs sm:text-[13px] uppercase tracking-[0.04em] px-7 sm:px-8 py-4 transition-all shadow-lg cursor-pointer border-none'
            >
              APPLY TO BECOME AN AMBASSADOR
            </button>

            <button
              type='button'
              onClick={onCheckStatusClick}
              className='rounded-[10px] bg-white hover:bg-gray-100 active:scale-[0.98] text-[#111111] font-extrabold text-xs sm:text-[13px] uppercase tracking-[0.04em] px-7 sm:px-8 py-4 transition-all shadow-lg cursor-pointer border-none'
            >
              CHECK APPLICATION STATUS
            </button>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
