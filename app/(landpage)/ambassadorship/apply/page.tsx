import { Suspense } from 'react';
import { AmbassadorshipApplyEntry } from '@/components/ambassadorship/AmbassadorshipApplyEntry';
import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Apply — LocalBuka Ambassadorship & Talent Development Program',
  description:
    'Complete your application for the LocalBuka Ambassadorship & Talent Development Program across Engineering, Design, Marketing, Data & Research, and Operations.',
};

export default function AmbassadorshipApplyPage() {
  return (
    <Suspense fallback={<div className='min-h-screen bg-[#141416]' />}>
      <AmbassadorshipApplyEntry />
    </Suspense>
  );
}
