import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import BlogDetailClient from '../components/BlogDetailClient';
import {GuideArticle} from '../components/GuideArticle';
import {prepareBlogHtml} from '@/lib/blog-content';
import {fetchBlogBySlug, fetchBlogs} from '@/lib/blog-server';
import {getFoundationalArticle} from '@/lib/foundational-articles';
import {SITE_URL} from '@/lib/site';
import {stripHtmlContent} from '@/lib/utils';

interface Props {
  params: Promise<{
    slug: string;
  }>;
}

/** Drops a trailing "| LocalBuka": the root layout adds the site name. */
const withoutSiteName = (title: string) =>
  title.replace(/\s*[|–-]\s*local\s?buka\s*$/i, '').trim();

function articleSchema(article: {
  slug: string;
  title: string;
  description: string;
  published: string;
  modified: string;
  image?: string;
}) {
  const url = `${SITE_URL}/blog/${article.slug}`;
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    mainEntityOfPage: url,
    url,
    headline: article.title,
    description: article.description,
    datePublished: article.published,
    dateModified: article.modified,
    ...(article.image ? {image: article.image} : {}),
    author: {'@type': 'Organization', name: 'LocalBuka', url: SITE_URL},
    publisher: {'@id': `${SITE_URL}/#organization`},
  };
}

/** JSON for a <script> tag: "<" is escaped so post text cannot close the tag. */
const toJsonLd = (data: object) =>
  JSON.stringify(data).replace(/</g, '\\u003c');

export async function generateMetadata(props: Props): Promise<Metadata> {
  const {slug} = await props.params;

  const guide = getFoundationalArticle(slug);
  if (guide) {
    return {
      title: guide.title,
      description: guide.summary,
      openGraph: {
        type: 'article',
        title: guide.title,
        description: guide.summary,
        url: `/blog/${slug}`,
      },
    };
  }

  const blog = await fetchBlogBySlug(slug);
  if (!blog) return {title: 'Article not found'};

  const title = withoutSiteName(blog.meta_title?.trim() || blog.title);
  const description =
    blog.meta_description?.trim() ||
    stripHtmlContent(blog.content).substring(0, 160);

  return {
    title,
    description,
    openGraph: {
      type: 'article',
      title,
      description,
      url: `/blog/${slug}`,
      images: blog.image_url ? [blog.image_url] : undefined,
    },
  };
}

export default async function BlogDetailPage(props: Props) {
  const {slug} = await props.params;

  const guide = getFoundationalArticle(slug);
  if (guide) {
    return (
      <>
        <script
          type='application/ld+json'
          dangerouslySetInnerHTML={{
            __html: toJsonLd(
              articleSchema({
                slug,
                title: guide.title,
                description: guide.summary,
                published: guide.publishedAt,
                modified: guide.publishedAt,
              }),
            ),
          }}
        />
        <GuideArticle article={guide} />
      </>
    );
  }

  const [blog, recent] = await Promise.all([
    fetchBlogBySlug(slug),
    fetchBlogs(1, 4),
  ]);
  if (!blog) notFound();

  const similarBlogs = (recent?.docs ?? [])
    .filter((post) => post.id !== blog.id)
    .slice(0, 3);

  return (
    <>
      <script
        type='application/ld+json'
        dangerouslySetInnerHTML={{
          __html: toJsonLd(
            articleSchema({
              slug,
              title: blog.title,
              description:
                blog.meta_description?.trim() ||
                stripHtmlContent(blog.content).substring(0, 160),
              published: blog.created_at,
              modified: blog.updated_at,
              image: blog.image_url,
            }),
          ),
        }}
      />
      <BlogDetailClient
        initialBlog={blog}
        contentHtml={prepareBlogHtml(blog.content)}
        similarBlogs={similarBlogs}
      />
    </>
  );
}
