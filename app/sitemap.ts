import type {MetadataRoute} from 'next';
import {fetchBlogs} from '@/lib/blog-server';
import {FOUNDATIONAL_ARTICLES} from '@/lib/foundational-articles';
import {SITE_URL} from '@/lib/site';

// Rebuilt hourly so new posts appear without a deploy
export const revalidate = 3600;

const PAGES: {
  path: string;
  changeFrequency: 'daily' | 'weekly' | 'monthly' | 'yearly';
  priority: number;
}[] = [
  {path: '', changeFrequency: 'daily', priority: 1},
  {path: '/company', changeFrequency: 'monthly', priority: 0.9},
  {path: '/about-us', changeFrequency: 'monthly', priority: 0.9},
  {path: '/buka', changeFrequency: 'daily', priority: 0.9},
  {path: '/blog', changeFrequency: 'daily', priority: 0.9},
  {path: '/faqs', changeFrequency: 'monthly', priority: 0.7},
  {path: '/contact', changeFrequency: 'monthly', priority: 0.7},
  {path: '/ambassadorship', changeFrequency: 'monthly', priority: 0.6},
  {path: '/team', changeFrequency: 'monthly', priority: 0.6},
  {path: '/community', changeFrequency: 'daily', priority: 0.5},
  {path: '/privacy', changeFrequency: 'yearly', priority: 0.5},
];

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const posts = (await fetchBlogs(1, 500))?.docs ?? [];

  return [
    ...PAGES.map(({path, ...rest}) => ({url: `${SITE_URL}${path}`, ...rest})),
    ...FOUNDATIONAL_ARTICLES.map((article) => ({
      url: `${SITE_URL}/blog/${article.slug}`,
      lastModified: article.publishedAt,
    })),
    ...posts.map((post) => ({
      url: `${SITE_URL}/blog/${encodeURIComponent(post.slug)}`,
      lastModified: post.updated_at,
    })),
  ];
}
