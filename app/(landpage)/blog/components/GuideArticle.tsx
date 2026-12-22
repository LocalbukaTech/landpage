import Link from 'next/link';
import {format} from 'date-fns';
import {FooterMew} from '@/components/layout/footermew';
import GoBack from '@/components/layout/GoBack';
import {Navbar} from '@/components/layout/navbar';
import {readTime} from '@/lib/blog-content';
import {
  FOUNDATIONAL_ARTICLES,
  type FoundationalArticle,
} from '@/lib/foundational-articles';

export function GuideArticle({article}: {article: FoundationalArticle}) {
  const more = FOUNDATIONAL_ARTICLES.filter(
    ({slug}) => slug !== article.slug,
  ).slice(0, 3);

  return (
    <>
      <main className='bg-white dark:bg-black min-h-screen'>
        <Navbar />
        <article className='pt-24 pb-16 px-4 sm:px-6 lg:px-8'>
          <div className='max-w-3xl mx-auto'>
            <GoBack color='black' url='/blog' />
            <p className='mt-6 mb-4 flex flex-wrap gap-x-3 gap-y-1 text-sm text-gray-600 dark:text-gray-400'>
              <span>By the LocalBuka team</span>
              <time dateTime={article.publishedAt}>
                {format(new Date(`${article.publishedAt}T12:00:00`), 'MMM dd, yyyy')}
              </time>
              <span>{readTime(article.html)}</span>
            </p>
            <h1 className='text-2xl sm:text-3xl lg:text-4xl font-bold text-[#0A1F44] dark:text-white leading-tight mb-8'>
              {article.title}
            </h1>
            <div
              className='prose prose-lg max-w-none dark:prose-invert'
              dangerouslySetInnerHTML={{__html: article.html}}
            />
          </div>
        </article>

        <section className='bg-[#FFF9E8] dark:bg-gray-950 py-16 px-4 sm:px-6 lg:px-8'>
          <div className='max-w-5xl mx-auto'>
            <h2 className='text-2xl font-bold text-[#0A1F44] dark:text-white mb-8'>
              More guides
            </h2>
            <ul className='grid gap-8 md:grid-cols-3'>
              {more.map((item) => (
                <li key={item.slug}>
                  <Link
                    href={`/blog/${item.slug}`}
                    className='font-bold text-lg leading-snug text-[#0A1F44] dark:text-white hover:text-primary transition-colors'>
                    {item.title}
                  </Link>
                  <p className='mt-2 text-sm leading-relaxed text-gray-600 dark:text-gray-300'>
                    {item.summary}
                  </p>
                </li>
              ))}
            </ul>
          </div>
        </section>
      </main>
      <FooterMew />
    </>
  );
}
