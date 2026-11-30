// Only the path: a query string can carry a token or an address.
export const pathOf = (request: unknown): string => {
  const raw = typeof request === 'string' ? request : (request as Request | undefined)?.url;
  const text = raw ?? '';

  try {
    return new URL(text, 'http://placeholder.invalid').pathname;
  } catch {
    return text.split('?')[0] ?? '';
  }
};
