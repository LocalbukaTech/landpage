import Link from 'next/link';

export default function IntroSection() {
  return (
    <section className='mx-auto max-w-6xl px-5 py-10 text-center md:px-10 md:py-16'>
      <h1 className='mx-auto max-w-4xl text-2xl font-bold leading-tight text-black dark:text-white md:text-4xl lg:text-5xl'>
        Discover Restaurants. Share Experiences. Live Better.
      </h1>
      <p className='mx-auto mt-4 max-w-xl text-sm leading-relaxed text-gray-600 dark:text-zinc-300 md:text-base'>
        Join a vibrant community of food enthusiasts and discover the best local
        dining spots around you.
      </p>
      <Link
        href='/'
        className='mt-6 inline-flex rounded-full bg-[#FBBE15] px-7 py-3 text-sm font-semibold text-black transition hover:bg-[#E5AD13]'
      >
        Get Started
      </Link>
    </section>
  );
}
