const isPrivateIpv4 = (hostname: string): boolean =>
  /^127\./.test(hostname) ||
  /^10\./.test(hostname) ||
  /^192\.168\./.test(hostname) ||
  /^172\.(1[6-9]|2\d|3[01])\./.test(hostname);

// Whether the page is served from this machine or its private network.
export const isLocalHost = (hostname: string): boolean =>
  hostname === 'localhost' || isPrivateIpv4(hostname);
