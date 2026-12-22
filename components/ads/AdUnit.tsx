'use client';

import type {ReactNode} from 'react';
import {useAdUnit} from './useAdUnit';

const AD_CLIENT = 'ca-pub-2319578381550272';

interface AdUnitProps {
  slot: string;
  className?: string;
  format?: string;
  layoutKey?: string;
  fullWidthResponsive?: boolean;
  /** LocalBuka's own content, shown until Google fills the unit. Never label it as an ad. */
  fallback?: ReactNode;
}

/** One AdSense unit: labelled "Advertisement" when filled, collapsed when not. */
export function AdUnit({
  slot,
  className = '',
  format = 'auto',
  layoutKey,
  fullWidthResponsive = true,
  fallback = null,
}: AdUnitProps) {
  const {enabled, adRef, filled} = useAdUnit();

  if (!enabled) return <>{fallback}</>;

  return (
    <div className={className}>
      {!filled && fallback}
      {filled && (
        <p className='mb-1 text-center text-[11px] text-gray-500 dark:text-gray-400'>
          Advertisement
        </p>
      )}
      <ins
        ref={adRef}
        className='adsbygoogle'
        style={{display: 'block', width: '100%'}}
        data-ad-client={AD_CLIENT}
        data-ad-slot={slot}
        data-ad-format={format}
        data-ad-layout-key={layoutKey}
        data-full-width-responsive={fullWidthResponsive ? 'true' : undefined}
        data-adtest={process.env.NODE_ENV === 'production' ? undefined : 'on'}
      />
    </div>
  );
}

export default AdUnit;
