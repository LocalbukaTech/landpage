'use client';

import { useState, useRef, useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { X } from 'lucide-react';
import { AmbassadorshipHero } from './AmbassadorshipHero';
import { AmbassadorshipGrowthSection } from './AmbassadorshipGrowthSection';
import { AmbassadorshipEligibilitySection } from './AmbassadorshipEligibilitySection';
import { AmbassadorshipRolesSection } from './AmbassadorshipRolesSection';
import { AmbassadorshipJourneySection } from './AmbassadorshipJourneySection';
import { AmbassadorshipCtaSection } from './AmbassadorshipCtaSection';
import { FooterMew } from '@/components/layout/footermew';
import { AmbassadorshipStatusResult } from './AmbassadorshipStatusResult';
import {
  ambassadorErrorMessage,
  ambassadorshipService,
  isNotFoundError,
  type AmbassadorStatusView,
} from '@/lib/api/services/ambassadorship.service';

export function AmbassadorshipPageClient() {
  const router = useRouter();
  const searchParams = useSearchParams();

  // Native <dialog> ref for Check Status
  const statusDialogRef = useRef<HTMLDialogElement>(null);
  const statusOutsideRef = useRef(false);

  const [isStatusOpen, setIsStatusOpen] = useState(false);
  const [statusQuery, setStatusQuery] = useState('');
  const [statusResult, setStatusResult] = useState<AmbassadorStatusView | null>(null);
  const [statusSearched, setStatusSearched] = useState(false);
  const [statusLoading, setStatusLoading] = useState(false);
  const [statusError, setStatusError] = useState<string | null>(null);
  const [notifyPending, setNotifyPending] = useState(false);
  const [notifyError, setNotifyError] = useState<string | null>(null);
  const statusNotFound =
    statusSearched && !statusResult && !statusError && statusQuery.trim() !== '';
  const fieldHasError = statusNotFound || Boolean(statusError);

  const navigateToApply = (role?: string, department?: string) => {
    if (role && department) {
      const params = new URLSearchParams({ role, department });
      router.push(`/ambassadorship/apply?${params.toString()}`);
      return;
    }
    router.push('/ambassadorship/apply');
  };

  const openStatusModal = () => {
    setStatusSearched(false);
    setStatusResult(null);
    setStatusError(null);
    setNotifyError(null);
    setIsStatusOpen(true);
    requestAnimationFrame(() => {
      const dlg = statusDialogRef.current;
      if (dlg && !dlg.open) dlg.showModal();
    });
  };

  const closeStatusModal = () => {
    const dlg = statusDialogRef.current;
    if (dlg && dlg.open) dlg.close();
    setIsStatusOpen(false);
  };

  const handleCheckStatus = async (e: React.FormEvent) => {
    e.preventDefault();
    if (statusLoading) return;
    const q = statusQuery.trim();
    setStatusError(null);
    setStatusResult(null);
    if (!q) {
      setStatusSearched(true);
      return;
    }

    setStatusLoading(true);
    try {
      setStatusResult(await ambassadorshipService.checkStatus(q));
    } catch (error) {
      if (!isNotFoundError(error)) {
        setStatusError(
          ambassadorErrorMessage(error, "We couldn't check your status. Please try again.")
        );
      }
    } finally {
      setStatusSearched(true);
      setStatusLoading(false);
    }
  };

  const handleNotifyNextIntake = async () => {
    if (!statusResult || notifyPending) return;
    setNotifyPending(true);
    setNotifyError(null);
    try {
      setStatusResult(
        await ambassadorshipService.notifyNextIntake(statusResult.reference_code)
      );
    } catch (error) {
      setNotifyError(
        ambassadorErrorMessage(error, "We couldn't save that. Please try again.")
      );
    } finally {
      setNotifyPending(false);
    }
  };

  // Other ambassador screens link here with ?status=open to reopen the tracker.
  useEffect(() => {
    if (searchParams.get('status') !== 'open') return;
    const frame = requestAnimationFrame(openStatusModal);
    return () => cancelAnimationFrame(frame);
  }, [searchParams]);

  return (
    <main className='min-h-screen bg-white overflow-x-hidden'>
      <AmbassadorshipHero
        onApplyClick={() => navigateToApply()}
        onCheckStatusClick={openStatusModal}
      />
      <AmbassadorshipGrowthSection />
      <AmbassadorshipEligibilitySection />
      <AmbassadorshipRolesSection
        onSelectRole={(role, dept) => navigateToApply(role, dept)}
      />
      <AmbassadorshipJourneySection />
      <AmbassadorshipCtaSection
        onApplyClick={() => navigateToApply()}
        onCheckStatusClick={openStatusModal}
      />
      <FooterMew />

      {/* Check Status Modal (<dialog>) */}
      <dialog
        ref={statusDialogRef}
        aria-labelledby='ambassador-status-title'
        {...({ closedby: 'any' } as Record<string, string>)}
        onClose={() => {
          if (statusDialogRef.current) statusDialogRef.current.returnValue = '';
          setIsStatusOpen(false);
        }}
        onPointerDown={(e) => {
          const dlg = statusDialogRef.current;
          if (!dlg) return;
          const r = dlg.getBoundingClientRect();
          statusOutsideRef.current =
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom;
        }}
        onPointerUp={(e) => {
          const dlg = statusDialogRef.current;
          if (!dlg) return;
          const r = dlg.getBoundingClientRect();
          const out =
            e.clientX < r.left ||
            e.clientX > r.right ||
            e.clientY < r.top ||
            e.clientY > r.bottom;
          if (statusOutsideRef.current && out) closeStatusModal();
          statusOutsideRef.current = false;
        }}
        className='m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl border border-black/10 bg-white p-0 text-[#111827] shadow-2xl backdrop:bg-black/65 backdrop:backdrop-blur-sm [overscroll-behavior:contain] font-[family-name:var(--font-plus-jakarta-sans)]'
      >
        {isStatusOpen && (
          <div className='relative px-8 pt-10 pb-8'>
            <button
              type='button'
              onClick={closeStatusModal}
              aria-label='Close status dialog'
              className='absolute right-4 top-3 rounded-full p-1.5 text-[#4B5563] hover:bg-gray-100 cursor-pointer border-none bg-transparent'
            >
              <X className='w-5 h-5' />
            </button>

            {statusResult ? (
              <AmbassadorshipStatusResult
                application={statusResult}
                onClose={closeStatusModal}
                notifyRequested={statusResult.notify_next_intake}
                notifyPending={notifyPending}
                notifyError={notifyError}
                onNotifyNextIntake={handleNotifyNextIntake}
              />
            ) : (
              <form onSubmit={handleCheckStatus} noValidate className='flex flex-col gap-4'>
                <h2
                  id='ambassador-status-title'
                  className='text-[22px] font-bold leading-[1.3] text-[#1F1A10]'
                >
                  Check application status
                </h2>
                <div className='flex flex-col gap-2'>
                  <label
                    htmlFor='ambassador-status-query'
                    className='text-[15px] font-semibold text-[#1F1A10]'
                  >
                    Reference code or email
                  </label>
                  <input
                    id='ambassador-status-query'
                    type='text'
                    autoFocus
                    autoComplete='email'
                    spellCheck={false}
                    value={statusQuery}
                    onChange={(e) => {
                      setStatusQuery(e.target.value);
                      if (statusSearched) setStatusSearched(false);
                      if (statusError) setStatusError(null);
                    }}
                    placeholder='LB-AMB-2026-0000 or you@email.com'
                    aria-invalid={fieldHasError}
                    aria-describedby={fieldHasError ? 'ambassador-status-error' : undefined}
                    className={`w-full rounded-[10px] border bg-white px-4 py-3.5 text-base text-[#1F1A10] placeholder:text-[#9A958B] focus:outline-none focus:ring-2 ${
                      fieldHasError
                        ? 'border-[#D32F2F] focus:ring-[#D32F2F]/20'
                        : 'border-[#E5E1D8] focus:border-[#FBBE15] focus:ring-[#FBBE15]/30'
                    }`}
                  />
                  {fieldHasError && (
                    <p id='ambassador-status-error' role='alert' className='text-sm text-[#D32F2F]'>
                      {statusError ??
                        "We couldn't find that code or email. Check and try again."}
                    </p>
                  )}
                </div>
                <button
                  type='submit'
                  disabled={statusLoading}
                  aria-busy={statusLoading}
                  className='w-full rounded-[10px] bg-[#FBBE15] hover:bg-[#eab308] disabled:opacity-70 disabled:cursor-wait py-3.5 text-base text-[#1F1A10] cursor-pointer border-none transition-colors'
                >
                  {statusLoading ? 'Searching…' : 'Search application'}
                </button>
              </form>
            )}
          </div>
        )}
      </dialog>
    </main>
  );
}
