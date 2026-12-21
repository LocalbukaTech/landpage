import Image from 'next/image';

export default function FeatureImage() {
  return (
    <section className='mx-auto my-10 max-w-6xl px-5 md:px-10'>
      <div className='relative h-[320px] w-full overflow-hidden rounded-2xl md:h-[440px] lg:h-[520px]'>
        <Image
          src='/images/about-us/feature-serving.webp'
          alt='A chef serving a plate of local food'
          fill
          sizes='(min-width: 1152px) 1072px, 100vw'
          className='object-cover'
        />
      </div>
    </section>
  );
}
