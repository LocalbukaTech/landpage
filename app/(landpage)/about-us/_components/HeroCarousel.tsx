"use client";

import { useEffect, useState } from "react";

const slides = [
  "/images/aboutus/Riff 28 Card Shuffle.png",
  "/images/aboutus/Card 1 Focus.png",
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
    <section className="bg-[#0B0B0B] px-5 pb-6 pt-6 md:px-10">
      <div className="mx-auto max-w-6xl">
        <div className="relative mx-auto aspect-[4/5] w-full max-w-[360px] overflow-hidden rounded-[24px] bg-neutral-900 md:aspect-[16/10] md:max-w-[520px] md:rounded-[28px] lg:max-w-[600px]">
          <div
            className="flex h-full w-full transition-transform duration-500 ease-out"
            style={{ transform: `translateX(-${index * 100}%)` }}
          >
            {slides.map((src, i) => (
              <img
                key={i}
                src={encodeURI(src)}
                alt={`LocalBuka food slide ${i + 1}`}
                className="h-full w-full flex-shrink-0 object-cover"
              />
            ))}
          </div>
        </div>

        <div className="mt-4 flex justify-center gap-2.5">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              aria-label={`Go to slide ${i + 1}`}
              onClick={() => setIndex(i)}
              className={`h-2.5 w-2.5 rounded-full transition-colors ${
                i === index ? "bg-white" : "bg-white/35"
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
}