import { PLAIN_BUTTON_BASE, PLAIN_BUTTON_LOOKS, PLAIN_BUTTON_SIZES } from '../constants';
import type {
  PlainButtonColor,
  PlainButtonSize,
  PlainButtonVariant,
} from '../types/plain-button.type';

export type PlainButtonLook = keyof typeof PLAIN_BUTTON_LOOKS;

// Every combination the app draws, as [color, variant]; the test walks this list.
export const plainButtonLooks = Object.keys(PLAIN_BUTTON_LOOKS).map(
  (key): [PlainButtonColor, PlainButtonVariant] => {
    const [color, variant] = key.split('-');
    return [color as PlainButtonColor, variant as PlainButtonVariant];
  },
);

const defaultColor = (variant: PlainButtonVariant): PlainButtonColor =>
  variant === 'solid' || variant === 'soft' ? 'primary' : 'neutral';

export const plainButtonClasses = (
  variant: PlainButtonVariant,
  size: PlainButtonSize,
  square: boolean,
  color: PlainButtonColor = defaultColor(variant),
): string => {
  const { text, padding, square: squarePadding } = PLAIN_BUTTON_SIZES[size];
  const look = PLAIN_BUTTON_LOOKS[`${color}-${variant}` as PlainButtonLook];
  return [PLAIN_BUTTON_BASE, square ? squarePadding : padding, text, look].join(' ');
};
