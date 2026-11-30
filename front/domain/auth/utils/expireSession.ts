import type { SessionExpiryContext } from '../types/session-expiry.type';
import { safeRedirectPath } from './safeRedirectPath';
import { withoutTrailingSlash } from './withoutTrailingSlash';

// What the site does when the server says the session ended: forget the user
// and send them to sign in, bringing them back to where they were. A 401 for
// somebody who was never signed in, or a second one while already leaving,
// changes nothing.
export const createSessionExpiry = (context: SessionExpiryContext): (() => Promise<void>) => {
  let isLeaving = false;

  return async (): Promise<void> => {
    if (isLeaving || !context.hasSession()) return;
    isLeaving = true;

    try {
      await context.clearSession();

      const here = context.currentPath();
      if (
        withoutTrailingSlash(here.split(/[?#]/)[0] ?? '') ===
        withoutTrailingSlash(context.signInPath())
      )
        return;

      const redirect = safeRedirectPath(here);
      await context.navigate(
        redirect === undefined
          ? context.signInPath()
          : { path: context.signInPath(), query: { redirect } },
      );
    } finally {
      isLeaving = false;
    }
  };
};
