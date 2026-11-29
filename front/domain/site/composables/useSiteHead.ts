// Canonical, hreflang alternates, og:url and og:locale come from i18n. Social and search crawlers
// read them from the server-rendered HTML, so they are only computed there: the client keeps the
// tags it was served and skips about 20 reactive head entries (and their i18n lookups) at startup.
// Only `lang`, the title and the description stay reactive, they change on a client-side navigation.
// When the language or the page changes on the client, those tags are patched in place (see
// `syncLocaleHead`), nothing is computed before that.
export const useSiteHead = (): void => {
  const { locale, localeProperties, t } = useNuxtApp().$i18n;

  useHead({ htmlAttrs: { lang: (): string => localeProperties.value.language ?? locale.value } });

  const head = useLocaleHead({ seo: true });
  type LocaleHead = (typeof head)['value'];

  const keepLocaleHeadInSync = (): void => {
    const route = useRoute();
    watch([locale, (): string => route.path], (): void => {
      syncLocaleHead(document, head.value.link ?? [], head.value.meta ?? []);
    });
  };

  const declareServerRenderedHead = (): void => {
    useHead({
      link: (): NonNullable<LocaleHead['link']> => head.value.link ?? [],
      meta: (): NonNullable<LocaleHead['meta']> => head.value.meta ?? [],
    });

    // Complete Open Graph / Twitter defaults (image, localised alt), pages may override them. og:url
    // and og:locale are already set above by i18n, so they are intentionally not repeated here.
    const ogImage = `${useRuntimeConfig().public.siteUrl}/og-image.png`;
    useSeoMeta({
      ogSiteName: 'verdure',
      ogType: 'website',
      ogTitle: (): string => t('seo.title'),
      ogDescription: (): string => t('seo.description'),
      ogImage,
      ogImageWidth: 1200,
      ogImageHeight: 630,
      ogImageType: 'image/png',
      ogImageAlt: (): string => t('seo.imageAlt'),
      twitterCard: 'summary_large_image',
      twitterTitle: (): string => t('seo.title'),
      twitterDescription: (): string => t('seo.description'),
      twitterImage: ogImage,
      twitterImageAlt: (): string => t('seo.imageAlt'),
    });
  };

  const declareReactiveSeo = (): void => {
    useSeoMeta({
      title: (): string => t('seo.title'),
      description: (): string => t('seo.description'),
    });
  };

  if (import.meta.client) keepLocaleHeadInSync();
  if (import.meta.server) declareServerRenderedHead();
  declareReactiveSeo();
};
