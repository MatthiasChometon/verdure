import { describe, expect, it } from 'vitest';
import { shouldStepBackPage } from './shouldStepBackPage';

describe('shouldStepBackPage', () => {
  it('steps back when a later page was emptied', () => {
    expect(shouldStepBackPage(0, 3)).toBe(true);
  });

  it('stays on the first page, even when empty', () => {
    expect(shouldStepBackPage(0, 1)).toBe(false);
  });

  it('stays when plants remain on the page', () => {
    expect(shouldStepBackPage(2, 3)).toBe(false);
  });
});
