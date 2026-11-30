import { BugSeverity } from '#gql/default';
import { describe, expect, it } from 'vitest';
import { severityColour } from './severityColour';

describe('the colour of a bug severity', () => {
  it.each([
    [BugSeverity.BLOCKING, 'error'],
    [BugSeverity.ANNOYING, 'warning'],
    [BugSeverity.COSMETIC, 'neutral'],
  ] as const)('paints %s as %s', (severity, colour) => {
    expect(severityColour(severity)).toBe(colour);
  });
});
