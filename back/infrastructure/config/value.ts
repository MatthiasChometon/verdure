export const isBlank = (value: unknown): boolean =>
  typeof value !== 'string' || value.trim() === '';

export const isPort = (value: string): boolean => {
  const port = Number(value);
  return Number.isInteger(port) && port > 0 && port <= 65_535;
};

// Plain decimal digits only: Number() would also accept 0x10, 1e3 or 1.0.
export const isPositiveInteger = (value: string): boolean =>
  /^\d+$/.test(value) && Number(value) > 0;

export const isKnownTimeZone = (value: string): boolean => {
  try {
    new Intl.DateTimeFormat('en-CA', { timeZone: value });
    return true;
  } catch {
    return false;
  }
};
