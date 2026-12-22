'use client';

import Image from 'next/image';
import Link from 'next/link';
import {AdUnit} from './AdUnit';

interface BlogAdCardProps {
  slot?: string;
}

/** Blog grid cell: a Google ad when filled, otherwise a link to Buka Explorer. */
export function BlogAdCard({slot = '4012538754'}: BlogAdCardProps) {
  return (
    <AdUnit
      slot={slot}
      fallback={
        <Link href='/buka' className='group block'>
          <div className='relative aspect-4/3 rounded-2xl overflow-hidden mb-4 bg-[#1a1a1a]'>
            <Image
              src='https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80'
              alt='Diners eating at a restaurant'
              fill
              className='object-cover transition-transform duration-300 group-hover:scale-105'
            />
          </div>
          <div className='space-y-2'>
            <p className='text-sm text-gray-500 dark:text-gray-400'>
              From LocalBuka
            </p>
            <h2 className='text-lg md:text-xl font-bold text-[#0A1F44] dark:text-white leading-tight group-hover:text-primary transition-colors'>
              Find a buka or restaurant near you
            </h2>
            <p className='text-sm text-gray-600 dark:text-gray-300 leading-relaxed'>
              Search by city or cuisine in Buka Explorer and see what other
              diners say before you go.
            </p>
          </div>
        </Link>
      }
    />
  );
}

export default BlogAdCard;
