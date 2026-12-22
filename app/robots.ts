import type {MetadataRoute} from 'next';
import {SITE_URL} from '@/lib/site';

const PRIVATE_PATHS = [
  '/secure-admin/',
  '/secure-login/',
  '/signin',
  '/signup',
  '/settings',
  '/upload',
  '/api/',
];

// Note: /_next/ must stay crawlable, or Google cannot render the pages.
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {userAgent: '*', allow: '/', disallow: PRIVATE_PATHS},
      // AdSense crawler: named explicitly so it is never caught by a rule above.
      {userAgent: 'Mediapartners-Google', allow: '/', disallow: PRIVATE_PATHS},
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
