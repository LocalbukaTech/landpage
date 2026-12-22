import Link from 'next/link';

const CUISINES = [
  {
    slug: 'yoruba-cuisine',
    name: 'Yoruba',
    text: 'Amala with ewedu and gbegiri, efo riro, and ofada rice with pepper sauce.',
  },
  {
    slug: 'igbo-cuisine',
    name: 'Igbo',
    text: 'Oha and bitterleaf soups, ofe nsala, abacha and okpa.',
  },
  {
    slug: 'hausa-cuisine',
    name: 'Hausa',
    text: 'Tuwo shinkafa with miyan kuka or miyan taushe, masa and suya.',
  },
  {
    slug: 'calabar-cuisine',
    name: 'Calabar',
    text: 'Edikang ikong, afang and ekpang nkukwo, often cooked with seafood.',
  },
  {
    slug: 'edo-cuisine',
    name: 'Edo',
    text: 'Black soup, owo soup and other dishes from Benin and beyond.',
  },
];

const LINK = 'font-semibold text-[#fbbe15] underline underline-offset-4';

/** Short editorial guide under the restaurant lists on /buka. */
export function BukaGuide() {
  return (
    <section
      aria-labelledby='buka-guide-title'
      className='w-full bg-[#111] md:bg-[#1a1a1a] text-zinc-300'>
      <div className='mx-auto max-w-[1440px] px-4 pb-28 pt-4 md:px-16 md:pb-20'>
        <div className='grid gap-10 border-t border-white/10 pt-10 lg:grid-cols-2 lg:gap-16'>
          <div className='max-w-[65ch] space-y-4 text-sm leading-relaxed md:text-base'>
            <h2
              id='buka-guide-title'
              className='text-xl font-bold text-white md:text-2xl'>
              How to find a good buka near you
            </h2>
            <p>
              A buka is a small, informal eatery that cooks a few dishes in big
              pots and sells them by the portion. Buka Explorer lists bukas and
              restaurants together, so you can compare a quick lunch spot with
              somewhere to sit down for the evening.
            </p>
            <p>
              Allow location access to see places around you, or{' '}
              <Link href='/buka/restaurant' className={LINK}>
                search by city or area
              </Link>
              . Open a listing to check the address, the average rating and what
              other diners have written. Ratings are the opinions of diners and
              of Google users, so read a few reviews before you decide, and call
              ahead if you are travelling far.
            </p>
            <p>
              New to bukas? Start with our{' '}
              <Link href='/blog/guide-lagos-buka-culture' className={LINK}>
                guide to buka culture
              </Link>{' '}
              or learn{' '}
              <Link
                href='/blog/hygiene-and-trust-in-local-dining'
                className={LINK}>
                how to judge food hygiene
              </Link>
              . If you have a question about a listing,{' '}
              <Link href='/contact' className={LINK}>
                contact us
              </Link>
              .
            </p>
          </div>

          <div>
            <h2 className='text-xl font-bold text-white md:text-2xl'>
              Browse by cuisine
            </h2>
            <dl className='mt-4 divide-y divide-white/10'>
              {CUISINES.map(({slug, name, text}) => (
                <div key={slug} className='py-3 sm:flex sm:gap-6'>
                  <dt className='w-24 shrink-0'>
                    <Link href={`/buka/${slug}`} className={LINK}>
                      {name}
                    </Link>
                  </dt>
                  <dd className='text-sm leading-relaxed'>{text}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </section>
  );
}
