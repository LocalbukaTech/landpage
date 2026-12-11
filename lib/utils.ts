import {type ClassValue, clsx} from 'clsx';
import {twMerge} from 'tailwind-merge';
import {formatDistanceToNow} from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/**
 * Ensures that a URL uses HTTPS instead of HTTP (except localhost)
 */
export function ensureHttps(url: string | null | undefined): string {
  if (!url) return '';
  if (url.startsWith('http://') && !url.includes('localhost')) {
    return url.replace('http://', 'https://');
  }
  return url;
}

/**
 * Capitalize first letter of each word in a string
 */
export function capitalize(str: string): string {
  if (!str) return '';
  return str
    .toLowerCase()
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

/**
 * Generate a URL-friendly slug from a string
 */
export function slugify(str: string): string {
  if (!str) return 'post';
  const slug = str
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '');

  return slug || 'post';
}

/**
 * Format a date string to a short relative time (e.g. 1d, 2h, 5m)
 */
export function formatRelativeShort(dateString: string): string {
  // ...existing implementation...
  if (!dateString) return '';

  try {
    const date = new Date(dateString);
    const distance = formatDistanceToNow(date, {addSuffix: false});

    return distance
      .replace('about ', '')
      .replace('less than a ', '1')
      .replace(' minute', 'm')
      .replace(' minutes', 'm')
      .replace(' hour', 'hr')
      .replace(' hours', 'hr')
      .replace(' day', 'd')
      .replace(' days', 'd')
      .replace(' month', 'mo')
      .replace(' months', 'mo')
      .replace(' year', 'y')
      .replace(' years', 'y')
      .replace(/\s/g, '');
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
  } catch (e) {
    return '';
  }
}

/**
 * Optimizes Cloudinary video URLs with automatic quality, codec/format selection,
 * and a 720px width cap so uploaded high-res clips stream quickly with minimal bandwidth.
 * Non-Cloudinary, blob:, and data: URLs are returned unchanged (with HTTPS enforced).
 */
export function getOptimizedVideoUrl(url: string | null | undefined): string {
  const safe = ensureHttps(url);
  if (!safe || safe.startsWith('blob:') || safe.startsWith('data:')) {
    return safe;
  }

  if (safe.includes('res.cloudinary.com') && safe.includes('/video/upload/')) {
    if (/\/video\/upload\/[^/]*(?:q_auto|f_auto|vc_auto|so_)/.test(safe)) {
      return safe;
    }
    return safe.replace(
      '/video/upload/',
      '/video/upload/q_auto:good,f_auto,vc_auto,w_720,c_limit/',
    );
  }

  return safe;
}

/**
 * Returns a usable thumbnail image URL for a video post.
 *
 * Priority:
 *   1. Server-generated thumbnailUrl (already an image)
 *   2. Cloudinary on-the-fly JPEG thumbnail derived from the video URL
 *      (works on all devices — no video preload required)
 *   3. undefined — caller must show a placeholder or metadata frame
 */
export function getVideoThumbnailUrl(post: {
  thumbnailUrl?: string | null;
  mediaUrl?: string | null;
  mediaType?: string | null;
}): string | undefined {
  if (post.thumbnailUrl) return ensureHttps(post.thumbnailUrl);
  if (!post.mediaUrl) return undefined;
  if (post.mediaType && post.mediaType === 'image') return ensureHttps(post.mediaUrl);

  // Cloudinary video URLs can be transformed into a static thumbnail image
  // by injecting transformation parameters and swapping the extension.
  // e.g. …/video/upload/v1/my-clip.mp4
  //   → …/video/upload/so_0,w_640,c_limit,q_auto,f_jpg/v1/my-clip.jpg
  if (post.mediaUrl.includes('res.cloudinary.com')) {
    let url = post.mediaUrl;
    if (url.includes('/video/upload/') && !url.includes('/video/upload/so_')) {
      url = url.replace(
        '/video/upload/',
        '/video/upload/so_0,w_640,c_limit,q_auto,f_jpg/',
      );
    } else if (url.includes('/upload/') && !url.includes('/upload/so_')) {
      url = url.replace(
        '/upload/',
        '/upload/so_0,w_640,c_limit,q_auto,f_jpg/',
      );
    }
    url = url.replace(/\.(mp4|mov|webm|avi|mkv|3gp|flv|m4v)(\?.*)?$/i, '.jpg');
    return ensureHttps(url);
  }

  return undefined;
}

/**
 * Sort items by a date field in descending order (latest first).
 * Items without the date field are pushed to the end.
 */
export function sortByLatest<T>(items: T[], dateKey: keyof T): T[] {
  return [...items].sort((a, b) => {
    const dateA = a[dateKey] as unknown as string | undefined;
    const dateB = b[dateKey] as unknown as string | undefined;
    if (!dateA && !dateB) return 0;
    if (!dateA) return 1;
    if (!dateB) return -1;
    return new Date(dateB).getTime() - new Date(dateA).getTime();
  });
}

/**
 * Map restaurant priceLevel (1-4) to numeric Naira price ranges.
 */
export function getPriceRangeForLevel(level: number | null | undefined): { min: number; max: number } {
  const l = level || 1;
  switch (l) {
    case 1:
      return { min: 0, max: 5000 };
    case 2:
      return { min: 5001, max: 20000 };
    case 3:
      return { min: 20001, max: 100000 };
    case 4:
      return { min: 100001, max: 350000 };
    default:
      return { min: 0, max: 5000 };
  }
}

/**
 * Strips HTML elements (including <img>, <figure>, <figcaption>, and other tags)
 * to extract pure plain text content for card descriptions and excerpts.
 */
export function stripHtmlContent(html: string | null | undefined): string {
  if (!html) return '';
  return html
    .replace(/<figure[^>]*>[\s\S]*?<\/figure>/gi, '')
    .replace(/<img[^>]*>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * Formats an external URL by prepending https:// if neither http:// nor https:// is present.
 * Prevents javascript: or data: URI injection attacks.
 */
export function formatExternalUrl(url: string | null | undefined): string {
  if (!url) return '';
  const trimmed = url.trim();
  if (!trimmed) return '';

  // Block dangerous pseudo-protocols
  if (/^(javascript|data|vbscript|file):/i.test(trimmed)) {
    return '#';
  }

  if (/^https?:\/\//i.test(trimmed)) {
    return trimmed;
  }
  return `https://${trimmed}`;
}

/**
 * Validates and sanitizes a redirect URL to prevent Open Redirect vulnerabilities.
 * Ensures the target is strictly an internal relative path and not an external or protocol-relative URL.
 */
export function getSafeRedirectUrl(
  url: string | null | undefined,
  fallback: string = '/',
): string {
  if (!url) return fallback;
  const trimmed = url.trim();

  // Must start with '/' but NOT '//' or '/\' (which browsers resolve as external protocol-relative URLs)
  if (
    trimmed.startsWith('/') &&
    !trimmed.startsWith('//') &&
    !trimmed.startsWith('/\\')
  ) {
    return trimmed;
  }

  return fallback;
}

