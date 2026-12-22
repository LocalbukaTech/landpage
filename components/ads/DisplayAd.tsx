'use client';

import Image from 'next/image';
import Link from 'next/link';
import {AdUnit} from './AdUnit';

interface DisplayAdProps {
  className?: string;
  slot?: string;
  format?: string;
  fullWidthResponsive?: boolean;
  /** LocalBuka banner shown until Google fills the unit */
  fallbackSrc?: string;
  fallbackAlt?: string;
  fallbackHref?: string;
}

export function DisplayAd({
  className = '',
  slot = '9727155002',
  format = 'auto',
  fullWidthResponsive = true,
  fallbackSrc = '/images/buka_middle_Image.png',
  fallbackAlt = 'LocalBuka',
  fallbackHref = '/buka/restaurant',
}: DisplayAdProps) {
  return (
    <AdUnit
      slot={slot}
      format={format}
      fullWidthResponsive={fullWidthResponsive}
      className={`w-full ${className}`}
      fallback={
        <Link
          href={fallbackHref}
          className='group block w-full overflow-hidden rounded-2xl'>
          <Image
            src={fallbackSrc}
            alt={fallbackAlt}
            width={1400}
            height={500}
            className='w-full h-auto object-cover transition-transform duration-300 group-hover:scale-[1.01]'
          />
        </Link>
      }
    />
  );
}

export default DisplayAd;
