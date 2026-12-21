'use client';

import { useRef } from 'react';
import Image from 'next/image';
import { MapPin } from 'lucide-react';
import { TESTIMONIALS } from '@/lib/constants';
import { Reveal } from '@/components/anim/Reveal';

export function TestimonialsSection() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const isDraggingRef = useRef(false);
  const startXRef = useRef(0);
  const scrollLeftRef = useRef(0);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!el) return;
    isDraggingRef.current = true;
    startXRef.current = e.pageX - el.offsetLeft;
    scrollLeftRef.current = el.scrollLeft;
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = scrollRef.current;
    if (!isDraggingRef.current || !el) return;
    e.preventDefault();
    const x = e.pageX - el.offsetLeft;
    const walk = (x - startXRef.current) * 1.25;
    el.scrollLeft = scrollLeftRef.current - walk;
  };

  const stopDragging = () => {
    isDraggingRef.current = false;
  };

  return (
    <section
      id='testimonials'
      className='relative w-full bg-[#FEEBB6] dark:bg-[#121214] py-16 md:py-24 overflow-hidden transition-colors duration-300'
    >
      {/* Section Heading aligned to 1440px container */}
      <div className='w-full max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-[100px] mb-10 md:mb-12'>
        <Reveal direction='up' duration={0.6}>
          <h2 className='font-[family-name:var(--font-plus-jakarta-sans)] font-extrabold text-[36px] sm:text-[48px] lg:text-[56px] leading-[1.2] tracking-[-0.03em] text-[#151515] dark:text-white'>
            Testimonials
          </h2>
        </Reveal>
      </div>

      {/* Horizontal Cards Track: 4 × 382px + 3 × 40px gap = 1648px × 360px */}
      <div
        ref={scrollRef}
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={stopDragging}
        onMouseLeave={stopDragging}
        className='flex items-stretch gap-5 md:gap-[40px] overflow-x-auto snap-x snap-mandatory scrollbar-hide pl-5 pr-5 sm:pl-8 sm:pr-8 lg:pl-[max(100px,calc((100vw-1440px)/2+100px))] lg:pr-[100px] cursor-grab active:cursor-grabbing select-none'
      >
        {TESTIMONIALS.map((testimonial, index) => (
          <Reveal
            key={testimonial.author}
            direction='right'
            delay={index * 0.08}
            duration={0.55}
            className='w-[calc(100vw-40px)] max-w-[382px] sm:w-[382px] h-[360px] shrink-0 rounded-[12px] bg-[#1C1C1C] dark:border dark:border-white/10 p-[32px] flex flex-col justify-between snap-start'
          >
            {/* Title + Copy Block (gap: 10px) */}
            <div className='flex flex-col gap-[10px]'>
              <h3 className='font-[family-name:var(--font-plus-jakarta-sans)] font-bold text-[21px] sm:text-[23px] leading-[1.4] tracking-[0] text-white'>
                {testimonial.title}
              </h3>
              <p className='font-[family-name:var(--font-plus-jakarta-sans)] font-normal text-[15px] sm:text-[16px] leading-[1.4] tracking-[0] text-[#B3B3B3]'>
                {testimonial.text}
              </p>
            </div>

            {/* Author Footer */}
            <div className='flex items-center gap-3.5 pt-4'>
              <div className='relative w-[48px] h-[48px] rounded-[8px] overflow-hidden bg-[#2C2C2C] shrink-0'>
                <Image
                  src={testimonial.avatar}
                  alt={testimonial.author}
                  fill
                  sizes='48px'
                  className='object-cover object-top pointer-events-none'
                />
              </div>

              <div className='flex flex-col justify-center min-w-0'>
                <span className='font-[family-name:var(--font-plus-jakarta-sans)] font-bold text-[16px] leading-[1.35] text-white truncate'>
                  {testimonial.author}
                </span>
                <span className='inline-flex items-center gap-1 mt-0.5 font-[family-name:var(--font-plus-jakarta-sans)] font-normal text-[13px] leading-[1.4] text-[#9E9E9E]'>
                  <MapPin
                    className='w-3.5 h-3.5 text-[#FBBE15] shrink-0'
                    strokeWidth={2}
                  />
                  <span>{testimonial.location}</span>
                </span>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
