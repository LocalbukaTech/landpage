'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

const slides = [
  { src: '/images/about-us/hero-1.webp', alt: 'A table of LocalBuka favourites' },
  { src: '/images/about-us/hero-2.webp', alt: 'A plated LocalBuka meal' },
];

export default function HeroCarousel() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className='bg-[#0B0B0B] px-5 pb-6 pt-6 md:px-10'>
      <div className='mx-auto max-w-6xl'>
        <div
          className='relative mx-auto aspect-[4/5] w-full max-w-[360px] overflow-hidden rounded-[24px] bg-neutral-900 md:max-w-[420px] md:rounded-[28px]'
          aria-roledescription='carousel'
        >
          <div
            className='flex h-full w-full transition-transform duration-500 ease-out'
            style={{ transform: `translateX(-${index * 100}%)` }}
          >
            {slides.map((slide, i) => (
              <div key={slide.src} className='relative h-full w-full flex-shrink-0'>
                <Image
                  src={slide.src}
                  alt={slide.alt}
                  fill
                  priority={i === 0}
                  sizes='(min-width: 768px) 420px, 360px'
                  className='object-cover'
                />
              </div>
            ))}
          </div>
        </div>

        <div className='mt-4 flex justify-center gap-2.5'>
          {slides.map((slide, i) => (
            <button
              key={slide.src}
              type='button'
              aria-label={`Go to slide ${i + 1}`}
              aria-current={i === index}
              onClick={() => setIndex(i)}
              className={`h-2.5 w-2.5 rounded-full transition-colors ${
                i === index ? 'bg-white' : 'bg-white/35'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
