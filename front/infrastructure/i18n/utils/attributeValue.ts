import type { HeadTag } from '../types/head-tag.type';

export const attributeValue = (tag: HeadTag, name: string): string | undefined => {
  const value: unknown = Reflect.get(tag, name);
  return typeof value === 'string' ? value : undefined;
};
