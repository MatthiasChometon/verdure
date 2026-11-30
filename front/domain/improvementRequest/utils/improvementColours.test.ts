import { ImprovementImportance, ImprovementStatus } from '#gql/default';
import { describe, expect, it } from 'vitest';
import { importanceColour, statusColour } from './improvementColours';

describe('the colours of an improvement request', () => {
  it.each([
    [ImprovementImportance.IMPORTANT, 'primary'],
    [ImprovementImportance.WOULD_HELP, 'info'],
    [ImprovementImportance.NICE_TO_HAVE, 'neutral'],
  ] as const)('paints the importance %s as %s', (importance, colour) => {
    expect(importanceColour(importance)).toBe(colour);
  });

  it.each([
    [ImprovementStatus.PLANNED, 'primary'],
    [ImprovementStatus.DONE, 'success'],
    [ImprovementStatus.NEW, 'neutral'],
    [ImprovementStatus.DECLINED, 'neutral'],
  ] as const)('paints the status %s as %s', (status, colour) => {
    expect(statusColour(status)).toBe(colour);
  });
});
