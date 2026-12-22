'use client';

import {useEffect, useRef, useState} from 'react';
import {usePathname} from 'next/navigation';
import {canShowAdUnit} from '@/lib/site';

declare global {
  interface Window {
    adsbygoogle?: Array<Record<string, unknown>>;
  }
}

/**
 * Requests one AdSense unit and reports whether Google filled it.
 *
 * - `enabled` is false on pages that must not carry ads; render nothing then.
 * - The <ins> must stay in the normal page flow and visible. Never stack it
 *   behind, or fade it under, other content: hidden ad units break policy.
 */
export function useAdUnit() {
  const enabled = canShowAdUnit(usePathname());
  const adRef = useRef<HTMLModElement>(null);
  const requested = useRef(false);
  const [filled, setFilled] = useState(false);

  useEffect(() => {
    const ad = adRef.current;
    if (!enabled || !ad) return;

    const request = () => {
      if (requested.current || ad.dataset.adsbygoogleStatus === 'done') return;
      // AdSense rejects units with no width (e.g. inside a hidden layout)
      if (ad.offsetWidth < 100) return;
      requested.current = true;
      try {
        (window.adsbygoogle = window.adsbygoogle || []).push({});
      } catch (err) {
        console.error('AdSense error:', err);
      }
    };

    const resizeObserver = new ResizeObserver(request);
    resizeObserver.observe(ad.parentElement ?? ad);

    const statusObserver = new MutationObserver(() =>
      setFilled(ad.dataset.adStatus === 'filled'),
    );
    statusObserver.observe(ad, {
      attributes: true,
      attributeFilter: ['data-ad-status'],
    });

    return () => {
      resizeObserver.disconnect();
      statusObserver.disconnect();
    };
  }, [enabled]);

  return {enabled, adRef, filled};
}
