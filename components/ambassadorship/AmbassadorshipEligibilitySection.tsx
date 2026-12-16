'use client';

import Image from 'next/image';
import { Check } from 'lucide-react';
import { Reveal } from '@/components/anim/Reveal';

const ELIGIBILITY_ITEMS = [
  'A student or recent graduate',
  'An early-career professional',
  'A career starter seeking practical experience',
  'Transitioning into a new career field',
  'A self-taught professional building a portfolio',
  'Someone with potential seeking work opportunity access',
] as const;

const PROGRAM_PILLARS = [
  {
    title: 'Learn & grow',
    description: 'Structured training and mentorship in your chosen area.',
    image: '/images/ambassadorship/benefit-learn.webp',
    alt: 'LocalBuka Ambassadorship training and mentorship group discussion',
  },
  {
    title: 'Real projects',
    description: 'Contribute to live LocalBuka work under direct guidance.',
    image: '/images/ambassadorship/benefit-projects.webp',
    alt: 'Participants working together on live LocalBuka projects',
  },
  {
    title: 'Certificate',
    description: 'An official LocalBuka certificate on successful completion.',
    image: '/images/ambassadorship/benefit-certificate.webp',
    alt: 'Signing an official LocalBuka certificate of completion',
  },
] as const;

export function AmbassadorshipEligibilitySection() {
  return (
    <section
      id='eligibility'
      className='w-full bg-white py-16 sm:py-20 lg:py-24 font-[family-name:var(--font-plus-jakarta-sans)]'
    >
      {/* Enclosing 1244 × 870.94px Frame (left: 98px inside 1440px, gap: 60.98px) */}
      <div className='w-full max-w-[1244px] lg:min-h-[870.94px] mx-auto px-5 sm:px-8 xl:px-0 flex flex-col justify-center gap-12 lg:gap-[60.98px]'>
        {/* Top Words Box: 1244 × 311.01px, gap: 28.59px */}
        <div className='w-full lg:min-h-[311.01px] flex flex-col justify-between gap-6 lg:gap-[28.59px]'>
          <Reveal direction='up' duration={0.55}>
            <div className='space-y-2.5'>
              <p className='text-[11px] sm:text-xs font-bold uppercase tracking-[0.08em] text-[#EAB308]'>
                WHO WE&apos;RE LOOKING FOR
              </p>
              <h2 className='text-[30px] sm:text-[40px] lg:text-[46px] font-extrabold uppercase tracking-[-0.02em] leading-[1.1] text-[#0F172A]'>
                WHO IS THIS PROGRAM FOR?
              </h2>
              <p className='text-sm sm:text-[15px] text-[#4B5563] leading-relaxed max-w-[540px] pt-1'>
                You do not need to have everything figured out before applying. We value
                potential, commitment, and willingness to learn.
              </p>
            </div>
          </Reveal>

          {/* 2-Column Checkmark Grid */}
          <Reveal direction='up' delay={0.1} duration={0.55}>
            <div className='grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-4'>
              {ELIGIBILITY_ITEMS.map((item) => (
                <div key={item} className='flex items-center gap-2.5'>
                  <Check
                    className='w-4 h-4 text-[#111827] shrink-0'
                    strokeWidth={2.25}
                    aria-hidden='true'
                  />
                  <span className='text-sm sm:text-[15px] font-medium text-[#111827]'>
                    {item}
                  </span>
                </div>
              ))}
            </div>
          </Reveal>
        </div>

        {/* 3 Pillar Cards Row (matching Figma proportions: max card width 416px, min height 301px+) */}
        <div className='grid grid-cols-1 md:grid-cols-3 gap-5 lg:gap-6 w-full'>
          {PROGRAM_PILLARS.map((card, index) => (
            <Reveal
              key={card.title}
              direction='up'
              delay={0.08 * index}
              duration={0.55}
              className='flex'
            >
              <article className='w-full max-w-[416.16px] mx-auto md:max-w-none rounded-[14px] border border-[#EAECEF] bg-white overflow-hidden shadow-[0_6px_24px_rgba(15,23,42,0.04)] flex flex-col'>
                {/* Photo Header */}
                <div className='relative w-full h-[220px] sm:h-[245px] lg:h-[260px] bg-[#F3F4F6] overflow-hidden shrink-0'>
                  <Image
                    src={card.image}
                    alt={card.alt}
                    fill
                    sizes='(max-width: 768px) 100vw, 416px'
                    className='object-cover object-center transition-transform duration-500 hover:scale-[1.03]'
                  />
                </div>

                {/* Card Copy Body */}
                <div className='p-6 sm:p-7 flex-1 flex flex-col justify-center space-y-2 min-h-[145px]'>
                  <h3 className='text-lg sm:text-[20px] font-bold text-[#141414] leading-snug'>
                    {card.title}
                  </h3>
                  <p className='text-sm text-[#4B5563] leading-relaxed'>
                    {card.description}
                  </p>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
