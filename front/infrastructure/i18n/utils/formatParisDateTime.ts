// The day someone means is the Paris one, wherever the browser is.
export const formatParisDateTime = (iso: string, locale: string): string =>
  new Date(iso).toLocaleString(locale, {
    timeZone: 'Europe/Paris',
    day: 'numeric',
    month: 'long',
    hour: '2-digit',
    minute: '2-digit',
  });
