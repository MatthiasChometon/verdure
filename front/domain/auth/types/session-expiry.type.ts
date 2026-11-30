export type SessionExpiryContext = {
  /** Whether somebody was signed in on this page until now. */
  hasSession: () => boolean;
  /** Forgets the signed-in user, so every screen shows the signed-out state. */
  clearSession: () => void | Promise<void>;
  /** The localized sign-in page. */
  signInPath: () => string;
  /** Where the reader is. */
  currentPath: () => string;
  navigate: (target: string | { path: string; query: { redirect: string } }) => Promise<unknown>;
};
