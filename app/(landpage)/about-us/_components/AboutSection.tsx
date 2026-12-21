import Image from 'next/image';

export default function AboutSection() {
  return (
    <section className='mx-auto max-w-6xl px-5 md:px-10'>
      <h2 className='mb-5 text-center text-lg font-semibold text-black dark:text-white md:text-2xl'>
        About LocalBuka
      </h2>

      {/* Phone: text over the illustration. Desktop: text beside it. */}
      <div className='relative mx-auto w-full max-w-5xl overflow-hidden rounded-2xl bg-[#FEEBB6] dark:bg-[#1A160C] dark:border dark:border-[#FBBE15]/20 md:grid md:grid-cols-[1.3fr_1fr] md:items-center transition-colors duration-300'>
        <Image
          src='/images/about-us/about-illustration.webp'
          alt=''
          width={393}
          height={532}
          sizes='(min-width: 768px) 393px, 100vw'
          className='h-auto w-full md:order-2 md:mx-auto md:max-h-[420px] md:w-auto'
        />

        <div className='absolute inset-0 z-10 flex flex-col justify-start p-5 md:static md:order-1 md:p-10 lg:p-14'>
          <p className='max-w-xl text-xs leading-relaxed text-gray-800 dark:text-zinc-200 md:text-base lg:text-lg'>
            LocalBuka is a community-driven platform that connects food lovers with
            the best local restaurants and hidden culinary gems. We believe every
            meal tells a story, and we&apos;re here to help you discover, share,
            and celebrate the rich flavors of your community.
          </p>
          <p className='mt-3 max-w-xl text-xs leading-relaxed text-gray-800 dark:text-zinc-200 md:text-base lg:text-lg'>
            Whether you&apos;re craving a home-style dish or looking for a new
            favorite spot, LocalBuka brings people together over food, culture, and
            shared experiences.
          </p>
        </div>
      </div>
    </section>
  );
}
