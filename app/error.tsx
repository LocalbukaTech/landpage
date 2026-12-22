'use client';

import {useEffect} from 'react';
import Link from 'next/link';

export default function ErrorPage({
  error,
  reset,
}: {
  error: Error & {digest?: string};
  reset: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className='flex min-h-screen items-center bg-white px-6 py-24 dark:bg-black'>
      <div className='mx-auto w-full max-w-xl'>
        <h1 className='text-3xl font-bold text-[#0A1F44] dark:text-white'>
          This page didn&apos;t load
        </h1>
        <p className='mt-4 text-gray-600 dark:text-gray-300'>
          Something went wrong on our side. Try again, or go back to the home
          page.
        </p>
        <div className='mt-6 flex flex-wrap items-center gap-6'>
          <button
            type='button'
            onClick={reset}
            className='rounded-lg bg-[#FFC727] px-6 py-3 font-bold text-[#0A1F44] hover:bg-[#f2b811]'>
            Try again
          </button>
          <Link
            href='/'
            className='font-semibold text-[#0A1F44] underline underline-offset-4 dark:text-[#FFC727]'>
            Go to the home page
          </Link>
        </div>
      </div>
    </main>
  );
}
