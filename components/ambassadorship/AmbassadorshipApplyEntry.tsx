'use client';

import { useEffect } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { AmbassadorshipApplyClient } from './AmbassadorshipApplyClient';
import { AmbassadorshipApplyOverview } from './AmbassadorshipApplyOverview';

/**
 * /ambassadorship/apply shows the Overview (step 1 of 2) first; once the
 * applicant starts, `?step=` is set and the 6-part form takes over. Any role
 * or department chosen on the program page is carried through.
 */
export function AmbassadorshipApplyEntry() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const hasStarted = Boolean(searchParams.get('step'));

  // Switching between the overview and the form should start at the top.
  useEffect(() => {
    window.scrollTo({ top: 0 });
  }, [hasStarted]);

  if (hasStarted) {
    return <AmbassadorshipApplyClient />;
  }

  const startApplication = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('step', '1');
    router.push(`/ambassadorship/apply?${params.toString()}`);
  };

  return <AmbassadorshipApplyOverview onStart={startApplication} />;
}
