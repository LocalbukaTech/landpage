'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import { Menu, X } from 'lucide-react';

interface AmbassadorshipNavProps {
  onApplyClick?: () => void;
  onCheckStatusClick?: () => void;
  /**
   * Prefix for section anchors. Empty on the program page itself; '/ambassadorship'
   * on other ambassador screens so links jump back to the right section.
   */
  linkBase?: string;
}

const NAV_LINKS = [
  { label: 'Benefits', hash: '#benefits' },
  { label: 'Eligibility', hash: '#eligibility' },
  { label: 'Journey', hash: '#journey' },
  { label: 'Check status', hash: '#status' },
];

/** Floating top navigation shared by every Ambassadorship screen. */
export function AmbassadorshipNav({
  onApplyClick,
  onCheckStatusClick,
  linkBase = '',
}: AmbassadorshipNavProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  // Off the program page, "Check status" reopens the status dialog there.
  const hrefFor = (label: string, hash: string) =>
    linkBase && label === 'Check status' ? `${linkBase}?status=open` : `${linkBase}${hash}`;

  return (
    <header className='relative z-20 w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-14 pt-6 sm:pt-8'>
      <div className='flex items-center justify-between gap-4'>
        {/* Brand Logo */}
        <Link href='/company' className='inline-flex items-center gap-2 shrink-0'>
          <span className='font-display text-2xl sm:text-[28px] text-[#062044] font-bold tracking-tight drop-shadow-[0_1px_10px_rgba(255,255,255,0.65)]'>
            LocalBuka
          </span>
          <Image
            src='/images/localBuka_logo.png'
            alt='LocalBuka'
            width={36}
            height={36}
            priority
            className='w-8 h-8 sm:w-9 sm:h-9 rounded-full shadow-sm'
          />
        </Link>

        {/* Center Glass Pill Navigation (Desktop) */}
        <nav
          aria-label='Ambassadorship navigation'
          className='hidden md:flex items-center gap-7 lg:gap-9 rounded-full bg-black/45 backdrop-blur-md border border-white/15 px-7 lg:px-9 py-3 shadow-lg'
        >
          {NAV_LINKS.map((item) =>
            item.label === 'Check status' && onCheckStatusClick ? (
              <button
                key={item.label}
                type='button'
                onClick={onCheckStatusClick}
                className='text-sm font-medium text-white/95 hover:text-[#FFC727] transition-colors cursor-pointer bg-transparent border-none p-0'
              >
                {item.label}
              </button>
            ) : (
              <a
                key={item.label}
                href={hrefFor(item.label, item.hash)}
                className='text-sm font-medium text-white/95 hover:text-[#FFC727] transition-colors'
              >
                {item.label}
              </a>
            )
          )}
        </nav>

        {/* Right Apply Now CTA + Mobile Menu Toggle */}
        <div className='flex items-center gap-2.5'>
          {onApplyClick ? (
            <button
              type='button'
              onClick={onApplyClick}
              className='rounded-[10px] bg-[#FFC727] hover:bg-[#eab308] active:scale-95 text-[#111111] font-bold text-xs sm:text-sm px-5 sm:px-7 py-3 transition-all shadow-md cursor-pointer border-none'
            >
              Apply Now
            </button>
          ) : (
            <a
              href={`${linkBase}#roles`}
              className='rounded-[10px] bg-[#FFC727] hover:bg-[#eab308] active:scale-95 text-[#111111] font-bold text-xs sm:text-sm px-5 sm:px-7 py-3 transition-all shadow-md'
            >
              Apply Now
            </a>
          )}

          <button
            type='button'
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileMenuOpen}
            className='md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full bg-black/55 backdrop-blur-md border border-white/15 text-white cursor-pointer'
          >
            {mobileMenuOpen ? <X className='w-5 h-5' /> : <Menu className='w-5 h-5' />}
          </button>
        </div>
      </div>

      {/* Mobile Nav Dropdown */}
      {mobileMenuOpen && (
        <div className='md:hidden mt-3 rounded-2xl bg-[#141416]/95 backdrop-blur-md border border-white/15 p-4 flex flex-col gap-3 shadow-2xl'>
          {NAV_LINKS.map((item) => (
            <a
              key={item.label}
              href={hrefFor(item.label, item.hash)}
              onClick={(e) => {
                setMobileMenuOpen(false);
                if (item.label === 'Check status' && onCheckStatusClick) {
                  e.preventDefault();
                  onCheckStatusClick();
                }
              }}
              className='text-sm font-medium text-white/95 hover:text-[#FFC727] py-1.5 px-2 rounded-lg'
            >
              {item.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}
