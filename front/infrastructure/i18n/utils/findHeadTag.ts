import { ALTERNATE_REL, CANONICAL_REL, OG_LOCALE, OG_LOCALE_ALTERNATE, OG_URL } from '../constants';
import type { HeadTag } from '../types/head-tag.type';
import { attributeValue } from './attributeValue';

// A `<link>` is identified by its rel and, for alternates, its hreflang; a `<meta>` by its
// property. Everything else on the tag (href, content) is what a locale change updates.
export const findLink = (doc: Document, tag: HeadTag): Element | null => {
  const rel = attributeValue(tag, 'rel');
  if (rel === CANONICAL_REL) return doc.head.querySelector('link[rel="canonical"]');
  const hreflang = attributeValue(tag, 'hreflang');
  return rel === ALTERNATE_REL && hreflang
    ? doc.head.querySelector(`link[rel="alternate"][hreflang="${CSS.escape(hreflang)}"]`)
    : null;
};

export const findMeta = (doc: Document, tag: HeadTag): Element | null => {
  const property = attributeValue(tag, 'property');
  const content = attributeValue(tag, 'content');
  if (property === OG_LOCALE_ALTERNATE && content) {
    return doc.head.querySelector(
      `meta[property="og:locale:alternate"][content="${CSS.escape(content)}"]`,
    );
  }
  return property === OG_URL || property === OG_LOCALE
    ? doc.head.querySelector(`meta[property="${property}"]`)
    : null;
};
