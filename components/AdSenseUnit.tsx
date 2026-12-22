'use client';

import {AdUnit} from '@/components/ads/AdUnit';

/** Footer ad unit. Only appears on pages allowed by canShowAdUnit(). */
export default function AdSenseUnit() {
  return <AdUnit slot='3060488859' className='w-full overflow-hidden' />;
}
