import type {Metadata} from 'next';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'Page not found',
  robots: {index: false, follow: true},
};

const LINKS = [
  {href: '/', label: 'Watch food videos'},
  {href: '/buka', label: 'Find a buka or restaurant'},
  {href: '/blog', label: 'Read the blog'},
  {href: '/contact', label: 'Contact us'},
];

export default function NotFound() {
  return (
    <main className='flex min-h-screen items-center bg-white px-6 py-24 dark:bg-black'>
      <div className='mx-auto w-full max-w-xl'>
        <h1 className='text-3xl font-bold text-[#0A1F44] dark:text-white'>
          We can&apos;t find that page
        </h1>
        <p className='mt-4 text-gray-600 dark:text-gray-300'>
          It may have moved, or the link may be wrong. Try one of these instead:
        </p>
        <ul className='mt-6 space-y-3'>
          {LINKS.map(({href, label}) => (
            <li key={href}>
              <Link
                href={href}
                className='font-semibold text-[#0A1F44] underline underline-offset-4 dark:text-[#FFC727]'>
                {label}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
