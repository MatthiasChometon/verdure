import { ALTERNATE_REL, CANONICAL_REL, OG_LOCALE, OG_LOCALE_ALTERNATE, OG_URL } from '../constants';
import type { HeadTag } from '../types/head-tag.type';
import { attributeValue } from './attributeValue';
import { findLink, findMeta } from './findHeadTag';

const apply = (doc: Document, name: 'link' | 'meta', tag: HeadTag, found: Element | null): void => {
  const element = found ?? doc.head.appendChild(doc.createElement(name));
  for (const [attribute, value] of Object.entries(tag)) {
    if (typeof value === 'string') element.setAttribute(attribute, value);
  }
};

/**
 * Keeps the canonical URL, the hreflang alternates, `og:url` and `og:locale` in line with the
 * current language after a client-side language change. The server renders them once; instead of
 * making every page keep about 20 reactive head entries alive, only these tags are patched in
 * place, and only when the language actually changes.
 */
export const syncLocaleHead = (doc: Document, links: HeadTag[], metas: HeadTag[]): void => {
  for (const tag of links) {
    const rel = attributeValue(tag, 'rel');
    if (rel === CANONICAL_REL || rel === ALTERNATE_REL) {
      apply(doc, 'link', tag, findLink(doc, tag));
    }
  }
  for (const tag of metas) {
    const property = attributeValue(tag, 'property');
    if (property === OG_URL || property === OG_LOCALE || property === OG_LOCALE_ALTERNATE) {
      apply(doc, 'meta', tag, findMeta(doc, tag));
    }
  }
};
