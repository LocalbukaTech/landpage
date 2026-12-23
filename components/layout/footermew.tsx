'use client';

import Link from 'next/link';
import Image from 'next/image';
import { ArrowUp } from 'lucide-react';

export function FooterMew() {
  return (
    <footer className='bg-[#021832] pt-20 pb-10 overflow-hidden font-[family-name:var(--font-plus-jakarta-sans)]'>
      <div className='max-w-[1204px] mx-auto px-4 sm:px-6 xl:px-0'>
        {/* Top Section: Brand Left + 3 Grouped Link Columns Right */}
        <div className='grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-8 mb-16'>
          {/* Left Column: Logo, Tagline & Find food CTA */}
          <div className='lg:col-span-6'>
            <Link href='/' className='inline-flex items-center gap-2.5 mb-5'>
              <span className='font-display text-white text-[28px] leading-none tracking-tight'>
                LocalBuka
              </span>
              <span className='w-9 h-9 rounded-full bg-[#FFC727] flex items-center justify-center p-1.5 shrink-0'>
                <Image
                  src='/contact/localbuka-pot.png'
                  alt='LocalBuka emblem'
                  width={26}
                  height={26}
                  className='w-full h-full object-contain'
                />
              </span>
            </Link>

            <p className='text-[#93A4B8] text-sm sm:text-[15px] mb-6 max-w-md leading-relaxed'>
              Decide what or where to eat without the endless search and guesswork.
            </p>

            <Link
              href='/buka'
              className='inline-flex items-center justify-center bg-[#FFC727] hover:bg-[#f2b811] text-[#021832] font-bold text-sm px-7 py-3 rounded-[10px] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg'
            >
              Find food
            </Link>
          </div>

          {/* Right Columns: Company · Discover · Legal */}
          <div className='lg:col-span-6 grid grid-cols-2 sm:grid-cols-3 gap-8 sm:gap-10'>
            {/* Company */}
            <div>
              <h4 className='text-[#6F8299] text-xs font-medium mb-5'>
                Company
              </h4>
              <ul className='space-y-3.5 text-sm font-medium'>
                <li>
                  <Link
                    href='/about-us'
                    className='text-white hover:text-[#FFC727] transition-colors'
                  >
                    About us
                  </Link>
                </li>
                <li>
                  <Link
                    href='/blog'
                    className='text-white hover:text-[#FFC727] transition-colors'
                  >
                    Blogs
                  </Link>
                </li>
                <li>
                  <Link
                    href='/team'
                    className='text-white hover:text-[#FFC727] transition-colors'
                  >
                    Meet the team
                  </Link>
                </li>
                <li>
                  <Link
                    href='/ambassadorship'
                    className='text-white hover:text-[#FFC727] transition-colors leading-snug block'
                  >
                    Internship Program
                    <br />
                    Program
                  </Link>
                </li>
              </ul>
            </div>

            {/* Discover */}
            <div>
              <h4 className='text-[#6F8299] text-xs font-medium mb-5'>
                Discover
              </h4>
              <ul className='space-y-3.5 text-sm font-medium'>
                <li>
                  <Link
                    href='/buka'
                    className='text-white hover:text-[#FFC727] transition-colors'
                  >
                    Find food
                  </Link>
                </li>
                <li>
                  <Link
                    href='/buka'
                    className='text-white hover:text-[#FFC727] transition-colors'
                  >
                    For restaurants
                  </Link>
                </li>
                <li>
                  <Link
                    href='/faqs'
                    className='text-white hover:text-[#FFC727] transition-colors'
                  >
                    FAQs
                  </Link>
                </li>
                <li>
                  <Link
                    href='/contact'
                    className='text-white hover:text-[#FFC727] transition-colors'
                  >
                    Contact us
                  </Link>
                </li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className='text-[#6F8299] text-xs font-medium mb-5'>
                Legal
              </h4>
              <ul className='space-y-3.5 text-sm font-medium'>
                <li>
                  <Link
                    href='/privacy#terms-of-service'
                    className='text-white hover:text-[#FFC727] transition-colors'
                  >
                    Terms &amp; Policies
                  </Link>
                </li>
                <li>
                  <Link
                    href='/privacy#website-app-privacy'
                    className='text-white hover:text-[#FFC727] transition-colors'
                  >
                    Privacy &amp; Cookies
                  </Link>
                </li>
              </ul>
            </div>
          </div>
        </div>

        {/* Divider + Copyright + Back to top */}
        <div className='border-t border-white/10 pt-7 pb-12 flex flex-col sm:flex-row justify-between items-center gap-4'>
          <p className='text-[#6F8299] text-xs sm:text-sm'>
            © 2026 LocalBuka. All rights reserved.
          </p>
          <button
            type='button'
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className='inline-flex items-center gap-1.5 text-white text-xs sm:text-sm font-medium hover:text-[#FFC727] transition-colors cursor-pointer'
          >
            Back to top <ArrowUp className='w-3.5 h-3.5' />
          </button>
        </div>

        {/* Giant LocalBuka Wordmark */}
        <div className='w-full flex justify-center pt-4 pointer-events-none select-none'>
          <Image
            src='/images/LocalBukafooter.png'
            alt='LocalBuka'
            width={1100}
            height={260}
            className='w-full max-w-[920px] h-auto object-contain'
          />
        </div>
      </div>
    </footer>
  );
}
