import type {Metadata} from 'next';
import Link from 'next/link';
import {Info} from 'lucide-react';
import {HomeFeed} from './_components/HomeFeed';

export const metadata: Metadata = {
  title: {absolute: 'LocalBuka - Find Bukas, Restaurants and Food Videos'},
  description:
    'Watch food videos from Nigerian cooks and diners, find bukas and restaurants near you, and read guides to local dishes on LocalBuka.',
};

export default function HomePage() {
  return (
    <>
      <h1 className='sr-only'>LocalBuka food videos</h1>
      <HomeFeed />
      <Link
        href='/about-us'
        className='fixed left-3 top-16 z-40 flex min-h-9 items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-3 text-xs font-semibold text-white backdrop-blur-md transition-colors hover:bg-black/70 md:left-auto md:right-6 md:top-6'>
        <Info size={14} aria-hidden='true' />
        About LocalBuka
      </Link>
    </>
  );
}
