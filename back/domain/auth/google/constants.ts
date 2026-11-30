export const AUTHORIZE_URL = 'https://accounts.google.com/o/oauth2/v2/auth';
export const TOKEN_URL = 'https://oauth2.googleapis.com/token';
export const USERINFO_URL = 'https://openidconnect.googleapis.com/v1/userinfo';

// A refusal that says "try again later" rather than "your code is wrong".
export const RETRYABLE_STATUSES = new Set([408, 429]);

export const UNAVAILABLE_MESSAGE =
  'Google could not be reached. Try again in a moment.';

// Google answers in well under a second; waiting longer only ties up a request.
export const GOOGLE_TIMEOUT_MS = 5000;
