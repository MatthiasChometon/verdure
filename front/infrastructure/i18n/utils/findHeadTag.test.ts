import { beforeEach, describe, expect, it } from 'vitest';
import { findLink, findMeta } from './findHeadTag';

beforeEach(() => {
  document.head.innerHTML = `
    <link rel="canonical" href="https://verdure.test/en">
    <link rel="alternate" hreflang="fr" href="https://verdure.test/fr">
    <meta property="og:url" content="https://verdure.test/en">
    <meta property="og:locale:alternate" content="fr">
    <meta name="description" content="kept">`;
});

describe('findLink', () => {
  it('finds the canonical, and an alternate by its hreflang', () => {
    expect(findLink(document, { rel: 'canonical' })?.getAttribute('href')).toBe(
      'https://verdure.test/en',
    );
    expect(findLink(document, { rel: 'alternate', hreflang: 'fr' })).not.toBeNull();
  });

  it('finds nothing for an unknown alternate or another rel', () => {
    expect(findLink(document, { rel: 'alternate', hreflang: 'de' })).toBeNull();
    expect(findLink(document, { rel: 'icon' })).toBeNull();
  });
});

describe('findMeta', () => {
  it('finds og:url, and an og:locale:alternate by its content', () => {
    expect(findMeta(document, { property: 'og:url' })).not.toBeNull();
    expect(findMeta(document, { property: 'og:locale:alternate', content: 'fr' })).not.toBeNull();
  });

  it('finds nothing for another property or an unknown alternate', () => {
    expect(findMeta(document, { property: 'og:locale:alternate', content: 'de' })).toBeNull();
    expect(findMeta(document, { property: 'og:title' })).toBeNull();
  });
});
