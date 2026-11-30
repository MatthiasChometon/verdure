import { HOME_PATH } from '../constants';

// Only a path inside this app is ever opened: an absolute URL to another origin, a
// protocol-relative `//host` or a `javascript:` URL collapse to the home page.
export const safeAppPath = (raw: unknown, origin: string): string => {
  if (typeof raw !== 'string') {
    return HOME_PATH;
  }
  try {
    const target = new URL(raw, origin);
    const path = `${target.pathname}${target.search}${target.hash}`;
    // `//host` (kept by URL normalisation, e.g. from `/.//host`) and a backslash would be
    // resolved as another origin when the path is opened later.
    const isInApp = target.origin === origin && /^\/(?![/\\])/.test(path) && !path.includes('\\');
    return isInApp ? path : HOME_PATH;
  } catch {
    return HOME_PATH;
  }
};
