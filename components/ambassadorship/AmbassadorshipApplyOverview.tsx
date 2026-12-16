'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Reveal } from '@/components/anim/Reveal';
import { FooterMew } from '@/components/layout/footermew';
import { AmbassadorshipNav } from './AmbassadorshipNav';

const WHAT_TO_PREPARE = [
  'Basic contact details',
  'Educational or professional background summary',
  'Primary area of interest',
  'Links to CV, portfolio, LinkedIn, GitHub (where applicable)',
  'Availability and work arrangement preferences',
  'A short statement on why you want to join',
];

const EXPECTATIONS = [
  'Estimated completion time: 8–12 minutes',
  'Applications are reviewed on an ongoing basis',
  'Shortlisted applicants may be invited to an interview, assessment, or practical task',
];

interface AmbassadorshipApplyOverviewProps {
  onStart: () => void;
}

/** Step 1 of 2 — what applicants need before they start the form (Figma "Application"). */
export function AmbassadorshipApplyOverview({ onStart }: AmbassadorshipApplyOverviewProps) {
  return (
    <main className='min-h-screen bg-white overflow-x-hidden font-[family-name:var(--font-plus-jakarta-sans)]'>
      {/* Hero */}
      <section className='relative w-full min-h-[600px] lg:min-h-[878px] overflow-hidden bg-[#141416] flex flex-col'>
        <Image
          src='/images/ambassadorship/apply-overview-hero.webp'
          alt='Two LocalBuka ambassadors seated together'
          fill
          priority
          sizes='100vw'
          className='object-cover object-center'
        />
        <div
          className='absolute inset-0 bg-gradient-to-r from-black/70 via-black/35 to-transparent pointer-events-none'
          aria-hidden='true'
        />
        <div
          className='absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-white/35 via-white/10 to-transparent pointer-events-none'
          aria-hidden='true'
        />

        <AmbassadorshipNav onApplyClick={onStart} linkBase='/ambassadorship' />

        <div className='relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-[82px] mt-auto pb-16 sm:pb-24 lg:pb-[120px] pt-24'>
          <div className='max-w-[830px] flex flex-col items-start gap-5'>
            <Reveal direction='up' duration={0.5}>
              <span className='inline-flex items-center rounded-full border border-white/90 bg-white/10 backdrop-blur-md px-4 py-2 text-[13px] sm:text-[15px] text-white tracking-[-0.03em]'>
                Step 1 of 2: Overview
              </span>
            </Reveal>
            <Reveal
              as='h1'
              direction='up'
              delay={0.08}
              duration={0.6}
              className='text-[40px] sm:text-[60px] lg:text-[80px] font-medium text-white leading-[1] tracking-[-0.06em]'
            >
              Apply to Become a LocalBuka Ambassador
            </Reveal>
            <Reveal
              as='p'
              direction='up'
              delay={0.14}
              duration={0.6}
              className='text-base sm:text-lg lg:text-[23px] text-white leading-[1.4]'
            >
              Thank you for your interest in the LocalBuka Ambassadorship &amp; Talent
              Development Program. This application helps us understand your background,
              interests, skills, availability, and motivation to determine alignment with
              current or future opportunities.
            </Reveal>
          </div>
        </div>
      </section>

      <div className='w-full max-w-[1327px] mx-auto px-4 sm:px-6 lg:px-0 py-12 sm:py-16 lg:pt-[76px] lg:pb-24 flex flex-col gap-12 lg:gap-[76px]'>
        {/* What to Prepare */}
        <section
          aria-labelledby='prepare-heading'
          className='rounded-[25px] bg-[#FFF9E8] px-6 sm:px-12 lg:px-[77px] py-10 lg:py-[51px] flex flex-col gap-8 lg:gap-12'
        >
          <h2
            id='prepare-heading'
            className='self-start rounded-full bg-[#FBBE15] px-7 lg:px-10 py-3 lg:py-4 text-xl lg:text-[28px] font-semibold text-[#1C1C1C] tracking-[-0.03em] leading-[1.4]'
          >
            What to Prepare
          </h2>
          <ul className='list-disc pl-7 lg:pl-[57px] text-lg sm:text-2xl lg:text-[38px] font-medium text-black tracking-[-0.03em] leading-[1.4] space-y-1'>
            {WHAT_TO_PREPARE.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        {/* Application Expectations */}
        <section
          aria-labelledby='expectations-heading'
          className='px-2 sm:px-6 lg:px-[83px] flex flex-col gap-8 lg:gap-16'
        >
          <h2
            id='expectations-heading'
            className='self-start rounded-full bg-[#FBBE15] px-7 lg:px-10 py-3 lg:py-4 text-xl lg:text-[33px] font-semibold text-[#1C1C1C] tracking-[-0.03em] leading-[1.4]'
          >
            Application Expectations
          </h2>
          <ul className='list-disc pl-7 lg:pl-[57px] text-lg sm:text-2xl lg:text-[38px] font-medium text-black tracking-[-0.03em] leading-[1.4] space-y-1 max-w-[1004px]'>
            {EXPECTATIONS.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>

        {/* Consent & Submission Clarification */}
        <div
          role='note'
          className='mx-0 lg:mx-[25px] flex gap-4 lg:gap-6 rounded-[11px] border border-[#FCD34D] bg-[#FFFBEB] px-5 sm:px-8 lg:px-[38px] py-6 lg:py-8 text-[#92400E]'
        >
          <span aria-hidden='true' className='text-base leading-[30px] shrink-0'>
            ⓘ
          </span>
          <p className='text-sm sm:text-base lg:text-xl leading-[1.5] lg:leading-[30px] max-w-[970px]'>
            <strong className='font-bold'>Consent &amp; Submission Clarification:</strong> By
            proceeding, you confirm that your provided information is accurate. Submission of
            an application does not guarantee selection, participation, employment, or future
            engagement with LocalBuka.
          </p>
        </div>

        {/* Actions */}
        <div className='mx-0 lg:mx-[25px] flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-4'>
          <button
            type='button'
            onClick={onStart}
            className='w-full sm:w-[327px] rounded-[6px] border-[2.4px] border-[#FBBE15] bg-[#FBBE15] hover:bg-[#eab308] hover:border-[#eab308] active:scale-[0.98] px-8 py-5 lg:py-6 text-base lg:text-[21.6px] font-extrabold uppercase tracking-[0.04em] text-white transition-all cursor-pointer'
          >
            Start Application
          </button>
          <Link
            href='/ambassadorship'
            className='w-full sm:w-auto lg:w-[528px] text-center rounded-[6px] border-[2.4px] border-[#111827] hover:bg-[#111827] hover:text-white px-8 py-5 lg:py-6 text-base lg:text-[21.6px] font-extrabold uppercase tracking-[0.04em] text-[#111827] transition-colors'
          >
            Return to program information
          </Link>
        </div>
      </div>

      <FooterMew />
    </main>
  );
}
