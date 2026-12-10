'use client';

import { use, useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2, AlertCircle } from 'lucide-react';
import { MainLayout } from '@/components/layout/MainLayout';
import {
  useCommunity,
  useVerifyCommunityPayment,
} from '@/lib/api/services/community.hooks';

interface SubscribeSuccessPageProps {
  params: Promise<{ id: string }>;
}

export default function SubscribeSuccessPage({ params }: SubscribeSuccessPageProps) {
  const { id } = use(params);
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: community } = useCommunity(id);
  const verifyMutation = useVerifyCommunityPayment();

  const referenceParam =
    searchParams.get('reference') ||
    searchParams.get('trxref') ||
    searchParams.get('ref') ||
    '';

  const [verifyState, setVerifyState] = useState<'verifying' | 'verified' | 'failed'>(
    referenceParam ? 'verifying' : 'failed',
  );
  const [verifyError, setVerifyError] = useState<string | null>(
    referenceParam ? null : 'No Paystack payment reference was found in the callback URL.',
  );
  const [verifiedAmount, setVerifiedAmount] = useState<number | null>(null);
  const [verifiedName, setVerifiedName] = useState<string | null>(null);

  const runVerification = async (ref: string) => {
    setVerifyState('verifying');
    setVerifyError(null);
    try {
      const res = await verifyMutation.mutateAsync(ref);
      const payload = res?.data;
      if (payload?.verified) {
        setVerifiedAmount(payload.amount);
        setVerifiedName(payload.communityName || null);
        setVerifyState('verified');
      } else {
        setVerifyState('failed');
        setVerifyError(payload?.message || 'Payment could not be verified.');
      }
    } catch (err: any) {
      setVerifyState('failed');
      setVerifyError(
        err?.response?.data?.message ||
          err?.message ||
          'We could not verify this payment with Paystack yet.',
      );
    }
  };

  useEffect(() => {
    if (!referenceParam) return;
    void runVerification(referenceParam);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [referenceParam]);

  const communityName =
    verifiedName ||
    community?.name ||
    id
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');

  const amountParam = searchParams.get('amount');
  const paidAmount =
    verifiedAmount ??
    (amountParam
      ? Number(amountParam)
      : Math.max(2000, Number(community?.priceAmount ?? 2000)));

  return (
    <MainLayout>
      <div className='w-full min-h-[calc(100vh-140px)] flex flex-col items-center justify-center px-4 text-center'>
        {verifyState === 'verifying' && (
          <div className='flex flex-col items-center justify-center max-w-[420px] w-full gap-4'>
            <Loader2 className='w-10 h-10 animate-spin text-[#FFC533]' />
            <h1 className='text-xl font-bold text-white'>
              Verifying your payment with Paystack...
            </h1>
            <p className='text-xs sm:text-sm text-zinc-400'>
              Confirming reference <span className='font-mono text-zinc-200'>{referenceParam}</span> and activating your membership.
            </p>
          </div>
        )}

        {verifyState === 'failed' && (
          <div className='flex flex-col items-center justify-center max-w-[420px] w-full gap-5'>
            <div className='w-14 h-14 rounded-full border-2 border-red-500/60 bg-red-500/10 flex items-center justify-center text-red-400'>
              <AlertCircle className='w-7 h-7' />
            </div>
            <div className='space-y-2'>
              <h1 className='text-xl font-bold text-white'>
                Payment verification needed
              </h1>
              <p className='text-xs sm:text-sm text-zinc-400'>
                {verifyError}
              </p>
            </div>
            <div className='flex flex-col sm:flex-row gap-3 w-full justify-center'>
              {referenceParam && (
                <button
                  type='button'
                  onClick={() => runVerification(referenceParam)}
                  className='rounded-xl bg-[#FFC533] hover:bg-[#e6b12d] text-black font-bold text-sm px-6 py-3 cursor-pointer'
                >
                  Retry Verification
                </button>
              )}
              <button
                type='button'
                onClick={() => router.push(`/community/${id}/subscribe`)}
                className='rounded-xl bg-white/10 hover:bg-white/15 text-white font-semibold text-sm px-6 py-3 cursor-pointer'
              >
                Back to Checkout
              </button>
            </div>
          </div>
        )}

        {verifyState === 'verified' && (
          <div
            className='flex flex-col items-center justify-center'
            style={{
              maxWidth: '420px',
              width: '100%',
              gap: '24px',
            }}
          >
            <div
              style={{
                width: '56px',
                height: '56px',
                borderRadius: '9999px',
                border: '3px solid #2E7D32',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg width='26' height='26' viewBox='0 0 24 24' fill='none'>
                <path
                  d='M5 13L9 17L19 7'
                  stroke='#2E7D32'
                  strokeWidth='3'
                  strokeLinecap='round'
                  strokeLinejoin='round'
                />
              </svg>
            </div>

            <div className='space-y-2'>
              <h1 className='text-xl font-bold text-white'>
                You&apos;re in! Welcome to {communityName}.
              </h1>
              <p className='text-sm text-zinc-400 leading-relaxed'>
                Your Paystack subscription (₦{paidAmount.toLocaleString('en-NG')}) has been verified (Ref:{' '}
                <span className='font-mono text-zinc-300'>{referenceParam}</span>). You now have full access to all member posts, recipes, and discussions.
              </p>
            </div>

            <button
              type='button'
              onClick={() => router.push(`/community/${id}/feed`)}
              className='w-full max-w-[300px] py-3.5 px-6 rounded-xl bg-[#FFC533] hover:bg-[#e6b12d] text-[#111111] text-sm font-bold transition-all cursor-pointer'
            >
              Go to community
            </button>
          </div>
        )}
      </div>
    </MainLayout>
  );
}
