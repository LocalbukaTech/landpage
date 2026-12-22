'use client';

import Link from 'next/link';
import {AdUnit} from './AdUnit';

interface InFeedAdProps {
  className?: string;
  slot?: string;
  layoutKey?: string;
}

/** Feed card between videos: a Google ad when filled, otherwise a LocalBuka card. */
export function InFeedAd({
  className = '',
  slot = '6202753675',
  layoutKey = '-6t+ed+2i-1n-4w',
}: InFeedAdProps) {
  return (
    <div
      className={`w-full h-full flex flex-col justify-center overflow-hidden bg-black p-4 ${className}`}>
      <AdUnit
        slot={slot}
        format='fluid'
        layoutKey={layoutKey}
        fullWidthResponsive={false}
        fallback={
          <div className='overflow-hidden rounded-2xl bg-[#1f1f1f]'>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src='https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=1080&q=85'
              alt='Diners eating at a restaurant'
              className='h-64 w-full object-cover'
            />
            <div className='flex flex-col gap-2 p-5'>
              <p className='text-xs text-zinc-400'>From LocalBuka</p>
              <h3 className='text-lg font-bold leading-snug text-white'>
                Hungry after all these videos?
              </h3>
              <p className='text-sm leading-relaxed text-white/80'>
                Search bukas and restaurants by city or cuisine in Buka
                Explorer.
              </p>
              <Link
                href='/buka'
                className='mt-2 rounded-xl bg-[#FFC727] px-4 py-3 text-center text-sm font-bold text-black transition-colors hover:bg-yellow-400'>
                Find food near you
              </Link>
            </div>
          </div>
        }
      />
    </div>
  );
}

export default InFeedAd;
