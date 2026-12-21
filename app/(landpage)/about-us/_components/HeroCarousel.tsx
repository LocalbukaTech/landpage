'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

const slides = [
  { src: '/images/about-us/hero-1.webp', alt: 'Loaded fries, crispy bites, and cold drinks at a LocalBuka spot' },
  { src: '/images/about-us/hero-2.webp', alt: 'Friends laughing and sharing a meal together' },
  { src: '/images/about-us/hero-3.webp', alt: 'Crispy spiced chicken with pepper sauce and steamed rice' },
  { src: '/images/about-us/hero-4.webp', alt: 'Traditional clay pots filled with freshly prepared local dishes' },
  { src: '/images/about-us/hero-5.webp', alt: 'Fresh bowls and drinks enjoyed over conversation' },
  { src: '/images/about-us/hero-6.webp', alt: 'Charcoal-grilled skewers and dipping sauces platter' },
];

export default function HeroCarousel() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setIndex((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, []);

  return (
    <section className='px-5 pt-4 pb-6 md:px-10'>
      <div className='relative mx-auto max-w-5xl overflow-hidden rounded-[24px] md:rounded-[32px] bg-[#0B0B0B] dark:border dark:border-white/10 px-5 py-8 sm:py-10 md:px-10 md:py-12 shadow-xl'>
        {/* Subtle Ambient Glow */}
        <div
          className='pointer-events-none absolute -left-24 top-1/2 h-72 w-72 -translate-y-1/2 rounded-full bg-indigo-500/10 blur-3xl'
          aria-hidden='true'
        />
        <div
          className='relative mx-auto aspect-[4/5] w-full max-w-[360px] overflow-hidden rounded-[24px] bg-neutral-900 md:max-w-[440px] md:rounded-[28px]'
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
                  sizes='(min-width: 768px) 440px, 360px'
                  className='object-cover'
                />
              </div>
            ))}
          </div>
        </div>

        <div className='mt-5 flex justify-center gap-2.5'>
          {slides.map((slide, i) => (
            <button
              key={slide.src}
              type='button'
              aria-label={`Go to slide ${i + 1}`}
              aria-current={i === index}
              onClick={() => setIndex(i)}
              className={`h-2.5 w-2.5 rounded-full transition-colors cursor-pointer ${
                i === index ? 'bg-white' : 'bg-white/35 hover:bg-white/60'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
