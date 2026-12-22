import 'server-only';
import {cache} from 'react';
import {API_BASE_URL} from '@/lib/api/client';
import {getFoundationalArticle} from '@/lib/foundational-articles';
import type {Blog, BlogPaginationData} from '@/lib/api/services/blog.service';

const REVALIDATE_SECONDS = 300;

async function getJson(path: string) {
  return fetch(`${API_BASE_URL}${path}`, {
    next: {revalidate: REVALIDATE_SECONDS},
    signal: AbortSignal.timeout(10_000),
  });
}

/** One page of published posts, or null if the API is unavailable. */
export async function fetchBlogs(
  page: number,
  size: number,
): Promise<BlogPaginationData | null> {
  try {
    const res = await getJson(`/blogs?page=${page}&size=${size}`);
    if (!res.ok) return null;
    return (await res.json())?.data?.data ?? null;
  } catch (error) {
    console.error('Could not load blog posts', error);
    return null;
  }
}

/**
 * A published post, or null when it does not exist. Any other failure throws,
 * so an API outage shows the error page instead of a false "not found".
 */
export const fetchBlogBySlug = cache(
  async (slug: string): Promise<Blog | null> => {
    const res = await getJson(`/blogs/slug/${encodeURIComponent(slug)}`);
    if (res.status === 404) return null;
    if (!res.ok) throw new Error(`Blog API returned ${res.status}`);
    return (await res.json())?.data?.data ?? null;
  },
);

/** True when a /blog/<slug> path points to a post that does not exist. */
export async function isMissingBlogPost(pathname: string | null) {
  const match = pathname?.match(/^\/blog\/([^/]+)\/?$/);
  if (!match) return false;
  try {
    const slug = decodeURIComponent(match[1]);
    // Shares its cached request with the page itself
    return !getFoundationalArticle(slug) && !(await fetchBlogBySlug(slug));
  } catch {
    // API or URL error: the page shows an error, so load no ads
    return true;
  }
}
