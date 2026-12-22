/** Canonical origin. The bare domain redirects here, so always link to www. */
export const SITE_URL = 'https://www.localbuka.com';

/** Request header the middleware uses to tell the root layout the current path. */
export const PATHNAME_HEADER = 'x-lb-pathname';

const matches = (pathname: string, prefix: string) =>
  pathname === prefix || pathname.startsWith(`${prefix}/`);

/**
 * Public content pages. They must stay readable without a login prompt, and
 * they are the only pages that load the AdSense script. Everything else
 * (login, signup, admin, settings, upload, unknown/404 URLs) loads no ad code.
 */
const PUBLIC_CONTENT_PREFIXES = [
  '/company',
  '/about-us',
  '/blog',
  '/buka',
  '/contact',
  '/faqs',
  '/privacy',
  '/team',
  '/ambassadorship',
];

/** Account screens that live under a public prefix. */
const PRIVATE_PREFIXES = ['/buka/my-restaurant', '/buka/list-resturant'];

export function isPublicContentPath(pathname: string | null | undefined) {
  if (!pathname) return false;
  if (PRIVATE_PREFIXES.some((prefix) => matches(pathname, prefix))) return false;
  return (
    pathname === '/' ||
    PUBLIC_CONTENT_PREFIXES.some((prefix) => matches(pathname, prefix))
  );
}

/** Pages with enough editorial or listing content to carry an ad unit. */
const AD_UNIT_PREFIXES = ['/blog', '/buka', '/faqs'];

export function canShowAdUnit(pathname: string | null | undefined) {
  if (!pathname || !isPublicContentPath(pathname)) return false;
  return (
    pathname === '/' ||
    AD_UNIT_PREFIXES.some((prefix) => matches(pathname, prefix))
  );
}
