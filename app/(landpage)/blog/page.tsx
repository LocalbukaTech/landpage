import type {Metadata} from 'next';
import {redirect} from 'next/navigation';
import {FooterMew} from '@/components/layout/footermew';
import {Navbar} from '@/components/layout/navbar';
import SectionHeader from '@/components/SectionHeader';
import Image from 'next/image';
import Link from 'next/link';
import {ChevronLeft, ChevronRight, FileText} from 'lucide-react';
import {format} from 'date-fns';
import {stripHtmlContent} from '@/lib/utils';
import {BlogAdCard} from '@/components/ads/BlogAdCard';
import type {Blog} from '@/lib/api/services/blog.service';
import {readTime} from '@/lib/blog-content';
import {fetchBlogs} from '@/lib/blog-server';
import {FOUNDATIONAL_ARTICLES} from '@/lib/foundational-articles';
import {SITE_URL} from '@/lib/site';

const POSTS_PER_PAGE = 9;

interface Props {
  searchParams: Promise<{page?: string | string[]}>;
}

async function getPageNumber(searchParams: Props['searchParams']) {
  const {page} = await searchParams;
  const value = Number(Array.isArray(page) ? page[0] : page);
  return Number.isInteger(value) && value > 0 ? value : 1;
}

const pageHref = (page: number) => (page > 1 ? `/blog?page=${page}` : '/blog');

export async function generateMetadata({searchParams}: Props): Promise<Metadata> {
  const page = await getPageNumber(searchParams);
  if (page === 1) return {};
  return {
    title: `Blog - Page ${page}`,
    alternates: {canonical: pageHref(page)},
  };
}

const formatDate = (dateString: string) => {
  try {
    return format(new Date(dateString), 'MMM dd, yyyy');
  } catch {
    return dateString;
  }
};

/** Page numbers to show, with '...' for the gaps. */
function getPageNumbers(current: number, total: number) {
  const shown = Array.from({length: total}, (_, i) => i + 1).filter(
    (n) => n === 1 || n === total || Math.abs(n - current) <= 1,
  );
  return shown.flatMap((n, i) =>
    i > 0 && n - shown[i - 1] > 1 ? ['...', n] : [n],
  );
}

function BlogCard({post}: {post: Blog}) {
  return (
    <Link
      href={`/blog/${post.slug}`}
      className='group'>
      <article>
        {/* Image */}
        <div className='relative aspect-4/3 rounded-2xl overflow-hidden mb-4 bg-gray-100 dark:bg-gray-800'>
          {post.image_url ? (
            <Image
              src={post.image_url}
              alt={post.title}
              fill
              className='object-cover transition-transform duration-300 group-hover:scale-105'
            />
          ) : (
            <div className='flex items-center justify-center w-full h-full text-gray-400'>
              <FileText className='w-12 h-12' />
            </div>
          )}
        </div>

        {/* Content */}
        <div className='space-y-2'>
          <div className='flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400'>
            <span>{formatDate(post.created_at)}</span>
            <span>•</span>
            <span className='bg-primary/10 text-primary text-[10px] font-bold px-2 py-0.5 rounded'>
              {post.category || 'General'}
            </span>
          </div>
          <h2 className='text-lg md:text-xl font-bold text-[#0A1F44] dark:text-white leading-tight group-hover:text-primary transition-colors line-clamp-2'>
            {post.title}
          </h2>
          <p className='text-sm text-gray-600 dark:text-gray-300 leading-relaxed line-clamp-3'>
            {stripHtmlContent(post.content).slice(0, 220)}
          </p>
        </div>
      </article>
    </Link>
  );
}

const blogSchema = {
  '@context': 'https://schema.org',
  '@graph': [
    {
      '@type': 'Blog',
      '@id': `${SITE_URL}/blog#blog`,
      url: `${SITE_URL}/blog`,
      name: 'LocalBuka Food & Culture Blog',
      description:
        'Stories, restaurant guides, authentic Nigerian recipes, and culinary culture across Africa from LocalBuka.',
      publisher: { '@id': `${SITE_URL}/#organization` },
    },
    {
      '@type': 'BreadcrumbList',
      itemListElement: [
        {
          '@type': 'ListItem',
          position: 1,
          name: 'Home',
          item: `${SITE_URL}`,
        },
        {
          '@type': 'ListItem',
          position: 2,
          name: 'Blog',
          item: `${SITE_URL}/blog`,
        },
      ],
    },
  ],
};


export default async function BlogPage({searchParams}: Props) {
  const currentPage = await getPageNumber(searchParams);
  const data = await fetchBlogs(currentPage, POSTS_PER_PAGE);
  const blogs = data?.docs ?? [];
  const totalPages = data?.total_pages ?? 1;

  if (data && currentPage > Math.max(1, totalPages)) {
    redirect(pageHref(Math.max(1, totalPages)));
  }

  return (
    <>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{__html: JSON.stringify(blogSchema)}}
      />
      <main className='bg-[#FFF9E8] dark:bg-black min-h-screen'>
        <Navbar />
        <div className='pt-24 pb-16 px-4 sm:px-6 lg:px-8'>
          {/* Header */}
          <div className='text-center mb-12'>
            <div className='flex flex-row justify-center w-full'>
              <SectionHeader as='h1' title='Explore our Blog' />
            </div>
          </div>

          {blogs.length > 0 && (
            <div className='max-w-7xl mx-auto'>
              <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 lg:gap-10'>
                {blogs.slice(0, 3).map((post) => (
                  <BlogCard key={post.id} post={post} />
                ))}

                <BlogAdCard slot='4012538754' />

                {blogs.slice(3).map((post) => (
                  <BlogCard key={post.id} post={post} />
                ))}
              </div>

              {totalPages > 1 && (
                <nav
                  aria-label='Blog pages'
                  className='mt-16 flex items-center justify-center gap-1 md:gap-2'>
                  {currentPage > 1 && (
                    <Link
                      href={pageHref(currentPage - 1)}
                      rel='prev'
                      aria-label='Previous page'
                      className='flex items-center gap-1 px-3 py-2 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'>
                      <ChevronLeft className='w-4 h-4' />
                      <span className='hidden md:inline'>Previous</span>
                    </Link>
                  )}
                  {getPageNumbers(currentPage, totalPages).map((page, index) =>
                    typeof page === 'string' ? (
                      <span
                        key={`ellipsis-${index}`}
                        className='px-2 text-gray-400'>
                        ...
                      </span>
                    ) : (
                      <Link
                        key={page}
                        href={pageHref(page)}
                        aria-current={page === currentPage ? 'page' : undefined}
                        className={`flex w-10 h-10 items-center justify-center rounded-full text-sm font-medium transition-colors ${
                          currentPage === page
                            ? 'bg-[#0A1F44] text-white'
                            : 'text-gray-600 hover:bg-gray-200 dark:text-gray-300 dark:hover:bg-gray-700'
                        }`}>
                        {page}
                      </Link>
                    ),
                  )}
                  {currentPage < totalPages && (
                    <Link
                      href={pageHref(currentPage + 1)}
                      rel='next'
                      aria-label='Next page'
                      className='flex items-center gap-1 px-3 py-2 text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'>
                      <span className='hidden md:inline'>Next</span>
                      <ChevronRight className='w-4 h-4' />
                    </Link>
                  )}
                </nav>
              )}
            </div>
          )}

          {/* Evergreen guides, each with its own full article page */}
          <section
            aria-label='Featured Culinary Guides and Editorial Articles'
            className='max-w-7xl mx-auto mt-14 pt-12 border-t border-gray-200 dark:border-zinc-800'>
            <div className='mb-8 text-left'>
              <span className='inline-block text-xs font-bold uppercase tracking-wider text-primary bg-primary/10 px-3 py-1 rounded-full mb-2'>
                Guides
              </span>
              <h2 className='text-2xl md:text-3xl font-bold text-[#0A1F44] dark:text-white'>
                Guides to Nigerian Food Culture
              </h2>
              <p className='mt-2 text-sm md:text-base text-gray-600 dark:text-gray-300 max-w-3xl'>
                Longer reads from the LocalBuka team on bukas, soups, street food, seasonal ingredients and eating out safely.
              </p>
            </div>

            <div className='grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8'>
              {FOUNDATIONAL_ARTICLES.map((article) => (
                <article
                  key={article.slug}
                  className='rounded-2xl bg-white dark:bg-zinc-900 border border-gray-100 dark:border-zinc-800 p-6 shadow-xs flex flex-col'>
                  <div className='flex flex-wrap items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mb-3'>
                    <span className='bg-primary/10 text-primary font-semibold px-2.5 py-0.5 rounded'>
                      {article.category}
                    </span>
                    <span>{readTime(article.html)}</span>
                  </div>
                  <h3 className='text-lg font-bold text-[#0A1F44] dark:text-white mb-2 leading-snug'>
                    <Link
                      href={`/blog/${article.slug}`}
                      className='hover:text-primary transition-colors'>
                      {article.title}
                    </Link>
                  </h3>
                  <p className='text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-4'>
                    {article.summary}
                  </p>
                  <Link
                    href={`/blog/${article.slug}`}
                    aria-label={`Read ${article.title}`}
                    className='mt-auto text-sm font-semibold text-[#0A1F44] dark:text-[#FFC727] underline underline-offset-4'>
                    Read the guide
                  </Link>
                </article>
              ))}
            </div>
          </section>
        </div>
      </main>
      <FooterMew />
    </>
  );
}
