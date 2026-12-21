import { Suspense } from 'react';
import type { Metadata } from 'next';
import { AmbassadorshipPageClient } from '@/components/ambassadorship/AmbassadorshipPageClient';

export const metadata: Metadata = {
  title: 'Ambassadorship Program | LocalBuka Careers',
  description:
    'Join the LocalBuka Ambassadorship & Talent Development Program to gain hands-on experience, develop practical skills, contribute to meaningful projects, and learn alongside a growing team.',
};

export default function AmbassadorshipPage() {
  return (
    <Suspense fallback={<div className='min-h-screen bg-[#141416]' />}>
      <AmbassadorshipPageClient />
    </Suspense>
  );
}
