'use client';

import Image from 'next/image';
import Link from 'next/link';
import { Check, X } from 'lucide-react';
import type { AmbassadorStatusView } from '@/lib/api/services/ambassadorship.service';

/** When the next cohort opens — shown to applicants who were not selected. */
export const NEXT_INTAKE_LABEL = 'Jan 2027';

interface AmbassadorshipStatusResultProps {
  application: AmbassadorStatusView;
  onClose: () => void;
  onNotifyNextIntake: () => void;
  notifyRequested: boolean;
  notifyPending?: boolean;
  notifyError?: string | null;
}

const formatShortDate = (iso: string) => {
  const d = new Date(iso);
  return Number.isNaN(d.getTime())
    ? ''
    : d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
};

/** Figma "Application Pending / Accepted / Rejected" result cards. */
export function AmbassadorshipStatusResult({
  application,
  onClose,
  onNotifyNextIntake,
  notifyRequested,
  notifyPending = false,
  notifyError = null,
}: AmbassadorshipStatusResultProps) {
  const isAccepted = application.status === 'accepted';
  const isRejected = application.status === 'rejected';

  const reference = (
    <p className='py-3.5 text-[13px] font-semibold leading-[16.8px] text-[#1F1A10] text-center'>
      {application.reference_code}
    </p>
  );

  if (isAccepted) {
    return (
      <div className='flex flex-col items-center gap-[23px] text-center'>
        <div className='flex flex-col items-center gap-3.5'>
          {reference}
          <span className='flex size-14 items-center justify-center rounded-full bg-[#E3F4EA]'>
            <Check className='size-[26px] text-[#1F7A45]' strokeWidth={2.2} aria-hidden='true' />
          </span>
          <span className='rounded-full bg-[#E3F4EA] px-3 py-[5px] text-xs font-semibold leading-[15.2px] text-[#1F7A45]'>
            Approved
          </span>
        </div>
        <div className='flex flex-col gap-3.5'>
          <h2 id='ambassador-status-title' className='text-xl font-bold leading-[25.6px] text-[#1F1A10]'>
            Welcome aboard!
          </h2>
          <p className='text-sm leading-[21.7px] text-[#555]'>
            Check your email for onboarding steps.
          </p>
        </div>
        <button
          type='button'
          onClick={onClose}
          className='w-full rounded-[10px] bg-[#FBBE15] hover:bg-[#eab308] py-4 text-[13.33px] text-[#1F1A10] cursor-pointer border-none transition-colors'
        >
          Close
        </button>
      </div>
    );
  }

  if (isRejected) {
    return (
      <div className='flex flex-col items-center gap-[23px] text-center'>
        <div className='flex flex-col items-center gap-3.5'>
          {reference}
          <span className='flex size-14 items-center justify-center rounded-full bg-[#FDE4E4]'>
            <X className='size-[26px] text-[#C62828]' strokeWidth={2.2} aria-hidden='true' />
          </span>
          <span className='rounded-full bg-[#FDE4E4] px-4 py-[5px] text-xs font-semibold leading-[15.2px] text-[#C62828]'>
            Not selected this time
          </span>
        </div>
        <div className='flex flex-col gap-3.5'>
          <h2 id='ambassador-status-title' className='text-xl font-bold leading-[25.6px] text-[#1F1A10]'>
            Thanks for applying
          </h2>
          <p className='text-sm leading-[21.7px] text-[#555]'>
            We weren&apos;t able to move your application forward this round. We&apos;d love to
            see you apply again in the next cohort.
          </p>
        </div>
        <div className='flex w-full items-center justify-between rounded-[10px] bg-[#F5F3EE] px-4 py-3 text-[13px]'>
          <span className='text-[#555]'>Next intake opens</span>
          <span className='font-bold text-[#1F1A10]'>{NEXT_INTAKE_LABEL}</span>
        </div>
        <div className='flex w-full flex-col items-center gap-3'>
          <button
            type='button'
            onClick={onNotifyNextIntake}
            disabled={notifyRequested || notifyPending}
            className='w-full rounded-[10px] bg-[#FBBE15] hover:bg-[#eab308] disabled:bg-[#FFF3D6] disabled:text-[#8A5A00] py-4 text-[13.33px] text-[#1F1A10] cursor-pointer disabled:cursor-default border-none transition-colors'
          >
            {notifyRequested
              ? `We'll email you when the next intake opens`
              : notifyPending
                ? 'Saving…'
                : 'Notify me of next intake'}
          </button>
          {notifyError && (
            <p role='alert' className='text-sm text-[#D32F2F]'>
              {notifyError}
            </p>
          )}
          <Link
            href='/ambassadorship#benefits'
            onClick={onClose}
            className='text-[13px] text-[#1F1A10] underline underline-offset-2 hover:text-[#8A5A00]'
          >
            Learn about the program
          </Link>
        </div>
      </div>
    );
  }

  // Submitted / Under Review
  const lastUpdated = formatShortDate(application.updated_at);
  return (
    <div className='flex flex-col items-center gap-[23px] text-center'>
      <div className='flex flex-col items-center gap-3.5'>
        {reference}
        <span className='flex size-14 items-center justify-center rounded-full bg-[#FFF3D6]'>
          <Image
            src='/images/ambassadorship/status-clock.svg'
            alt=''
            width={26}
            height={26}
            aria-hidden='true'
          />
        </span>
        <span className='rounded-full bg-[#FFF3D6] px-3 py-[5px] text-xs font-semibold leading-[15.2px] text-[#8A5A00]'>
          Under review
        </span>
      </div>
      <div className='flex w-full flex-col gap-2.5'>
        <div className='flex flex-col gap-3.5'>
          <h2 id='ambassador-status-title' className='text-xl font-bold leading-[25.6px] text-[#1F1A10]'>
            We&apos;ve got your application
          </h2>
          <p className='text-sm leading-[21.7px] text-[#555]'>
            Our team is reviewing it. Expect an update within 5 to 7 days.
          </p>
        </div>
        <div className='flex flex-col items-center gap-[13px]'>
          <ol className='grid w-full grid-cols-3 items-start' aria-label='Application progress'>
            <li className='flex flex-col items-center gap-1.5'>
              <span className='size-3 rounded-full bg-[#1F7A45]' aria-hidden='true' />
              <span className='text-xs font-semibold leading-[15.2px] text-[#1F7A45]'>Submitted</span>
            </li>
            <li className='flex flex-col items-center gap-1.5' aria-current='step'>
              <span className='size-3 rounded-full bg-[#E9B23C] shadow-[0_0_0_5px_#FFF3D6]' aria-hidden='true' />
              <span className='text-xs font-semibold leading-[15.2px] text-[#8A5A00]'>Under review</span>
            </li>
            <li className='flex flex-col items-center gap-1.5'>
              <span className='size-3 rounded-full bg-[#D9D4C7]' aria-hidden='true' />
              <span className='text-xs font-semibold leading-[15.2px] text-[#8A857A]'>Decision</span>
            </li>
          </ol>
          {lastUpdated && (
            <p className='text-xs leading-[15.2px] text-[#6B665C]'>Last updated: {lastUpdated}</p>
          )}
        </div>
      </div>
      <button
        type='button'
        onClick={onClose}
        className='w-full rounded-[10px] border-[0.8px] border-[#D9D4C7] bg-white hover:bg-[#FAF8F3] py-[15.6px] text-[13.33px] text-[#1F1A10] cursor-pointer transition-colors'
      >
        Close
      </button>
    </div>
  );
}
