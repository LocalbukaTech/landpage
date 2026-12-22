'use client';

import {useState, type ReactNode} from 'react';
import Link from 'next/link';
import {Info, X} from 'lucide-react';
import {FOUNDATIONAL_ARTICLES} from '@/lib/foundational-articles';

interface HomeGuideProps {
  posts: {slug: string; title: string}[];
  children: ReactNode;
}

const GUIDE_LINKS = FOUNDATIONAL_ARTICLES.slice(0, 4);

const FOOTER_LINKS = [
  {href: '/about-us', label: 'About us'},
  {href: '/faqs', label: 'FAQs'},
  {href: '/contact', label: 'Contact'},
  {href: '/privacy', label: 'Privacy & Terms'},
];

const LINK =
  'text-white underline decoration-white/30 underline-offset-4 hover:decoration-[#FFC727] transition-colors';

/**
 * Home page shell: the video feed plus a readable introduction to LocalBuka.
 * The introduction is a column beside the feed on wide screens. On smaller
 * screens it opens from the "About LocalBuka" button.
 */
export function HomeGuide({posts, children}: HomeGuideProps) {
  const [open, setOpen] = useState(false);

  return (
    <div className='bg-[#1a1a1a] 2xl:pr-[360px]'>
      {children}

      <button
        type='button'
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls='home-guide'
        className='fixed left-3 top-16 z-40 flex min-h-9 items-center gap-1.5 rounded-full border border-white/15 bg-black/50 px-3 text-xs font-semibold text-white backdrop-blur-md md:left-auto md:right-6 md:top-6 2xl:hidden'>
        <Info size={14} aria-hidden='true' />
        About LocalBuka
      </button>

      <aside
        id='home-guide'
        data-prevent-swipe
        aria-label='About LocalBuka'
        className={`${
          open ? 'block' : 'hidden'
        } fixed inset-0 z-[60] overflow-y-auto overscroll-contain bg-[#1a1a1a] px-6 pb-24 pt-6 text-sm leading-relaxed text-zinc-300 md:left-auto md:w-[400px] md:border-l md:border-white/10 2xl:z-30 2xl:block 2xl:w-[360px] 2xl:pb-10`}>
        <div className='flex items-start justify-between gap-4'>
          <h1 className='text-xl font-bold leading-snug text-white'>
            Find good local food, from people who eat it
          </h1>
          <button
            type='button'
            onClick={() => setOpen(false)}
            aria-label='Close'
            className='-mr-2 -mt-1 flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-white hover:bg-white/10 2xl:hidden'>
            <X size={20} />
          </button>
        </div>

        <p className='mt-3'>
          LocalBuka helps you decide what and where to eat in Nigeria. Watch
          short videos from cooks and diners, look up bukas and restaurants near
          you, and read what other people thought before you go.
        </p>

        <h2 className='mt-7 text-base font-bold text-white'>
          What you can do here
        </h2>
        <ul className='mt-2 space-y-2'>
          <li>
            <strong className='text-white'>Watch.</strong> The feed shows
            cooking, street food and restaurant visits posted by the community.
            You can watch without an account.
          </li>
          <li>
            <strong className='text-white'>Find a place.</strong>{' '}
            <Link href='/buka' className={LINK}>
              Buka Explorer
            </Link>{' '}
            lists bukas and restaurants by location and cuisine, with addresses
            and ratings.
          </li>
          <li>
            <strong className='text-white'>Join in.</strong> Sign up to post
            videos, save places and join{' '}
            <Link href='/community' className={LINK}>
              food communities
            </Link>
            .
          </li>
        </ul>

        <h2 className='mt-7 text-base font-bold text-white'>
          A quick tour of Nigerian food
        </h2>
        <p className='mt-2'>
          Every region cooks differently. The south-west is known for amala with
          ewedu and gbegiri, and for ofada rice with pepper sauce. The Niger
          Delta is home to banga soup and, in Port Harcourt, roasted plantain
          (bole) with grilled fish. South-eastern kitchens make oha, bitterleaf
          and nsala soups, while the north gives us suya, masa and tuwo
          shinkafa.
        </p>
        <ul className='mt-3 space-y-2'>
          {GUIDE_LINKS.map(({slug, title}) => (
            <li key={slug}>
              <Link href={`/blog/${slug}`} className={LINK}>
                {title}
              </Link>
            </li>
          ))}
        </ul>

        {posts.length > 0 && (
          <>
            <h2 className='mt-7 text-base font-bold text-white'>
              Latest from the blog
            </h2>
            <ul className='mt-2 space-y-2'>
              {posts.map(({slug, title}) => (
                <li key={slug}>
                  <Link href={`/blog/${slug}`} className={LINK}>
                    {title}
                  </Link>
                </li>
              ))}
            </ul>
            <p className='mt-3'>
              <Link href='/blog' className={LINK}>
                See all articles
              </Link>
            </p>
          </>
        )}

        <nav
          aria-label='Company and legal'
          className='mt-8 flex flex-wrap gap-x-4 gap-y-2 border-t border-white/10 pt-5 text-xs'>
          {FOOTER_LINKS.map(({href, label}) => (
            <Link key={href} href={href} className='hover:text-white'>
              {label}
            </Link>
          ))}
        </nav>
      </aside>
    </div>
  );
}
