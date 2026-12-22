import sanitizeHtml from 'sanitize-html';
import {SITE_URL} from '@/lib/site';

/** Repairs links typed by hand in the blog editor (missing https://, old domain, stray spaces). */
function cleanHref(href: string | undefined) {
  if (!href) return href;
  let url = href.trim();
  if (/^(www\.)?localbuka\.com/i.test(url)) url = `https://${url}`;
  return url
    .replace(/^https?:\/\/(www\.)?localbuka\.com/i, SITE_URL)
    .replace(/\/about\/?$/, '/about-us');
}

/**
 * Server-side clean-up of blog HTML, so articles can be sent in the page
 * itself instead of being loaded afterwards by the browser.
 */
export function prepareBlogHtml(html: string) {
  return sanitizeHtml(html, {
    allowedTags: sanitizeHtml.defaults.allowedTags.concat([
      'img',
      'figure',
      'figcaption',
      'h1',
      'u',
      's',
      'del',
    ]),
    allowedAttributes: {
      '*': ['class', 'style', 'id'],
      a: ['href', 'name', 'target', 'rel', 'title'],
      img: ['src', 'alt', 'title', 'width', 'height', 'loading'],
      th: ['colspan', 'rowspan'],
      td: ['colspan', 'rowspan'],
      ol: ['start'],
    },
    allowedStyles: {
      '*': {
        'text-align': [/^(left|right|center|justify)$/],
        'font-weight': [/^(bold|normal|\d{3})$/],
        'font-style': [/^(italic|normal)$/],
        'text-decoration': [/^(underline|line-through|none)$/],
      },
      img: {
        width: [/^\d+(\.\d+)?(px|%)$/],
        height: [/^(auto|\d+(\.\d+)?(px|%))$/],
        'max-width': [/^\d+(\.\d+)?(px|%)$/],
      },
    },
    transformTags: {
      // The page title is the only h1
      h1: 'h2',
      a: (tagName, attribs) => ({
        tagName,
        attribs: {...attribs, href: cleanHref(attribs.href) ?? ''},
      }),
      img: (tagName, attribs) => ({
        tagName,
        attribs: {...attribs, alt: attribs.alt ?? '', loading: 'lazy'},
      }),
    },
  });
}

export function readTime(html: string) {
  const words = html.replace(/<[^>]*>/g, ' ').trim().split(/\s+/).length;
  return `${Math.max(1, Math.ceil(words / 200))} min read`;
}
