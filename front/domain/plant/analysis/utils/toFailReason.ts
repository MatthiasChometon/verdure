import { IDENTIFY_FAIL_REASONS } from '../constants';
import type { IdentifyFailReason } from '../types/identification.type';

// The reason arrives as free text over the wire: narrow it to the known ones.
export const toFailReason = (value: string | null | undefined): IdentifyFailReason | undefined =>
  IDENTIFY_FAIL_REASONS.find((reason): boolean => reason === value);
