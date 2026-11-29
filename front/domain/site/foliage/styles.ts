import type { StyleValue } from 'vue';
import { STEM } from './shapes';
import type { Corner, Drifter, Scatter } from './foliage.type';

// Inline styles of the three leaf families. Keys keep a fixed order: it is the order of the
// declarations in the rendered `style` attribute.

export const buildFrondStyle = (corner: Corner): StyleValue => ({
  '--rotate': `${corner.rotate}deg`,
  '--scale': corner.scale,
  '--tx': `${corner.tx}%`,
  '--ty': `${corner.ty}%`,
});

export const buildFrondLeafStyle = (corner: Corner, index: number): StyleValue => ({
  transformOrigin: STEM[corner.shape],
  animationDelay: `${index * -0.5}s`,
});

export const buildDrifterStyle = (leaf: Drifter): StyleValue => ({
  top: leaf.top,
  '--o': leaf.opacity,
  '--arc': `${leaf.arc}px`,
  animationDuration: `${leaf.duration}s`,
  animationDelay: `${leaf.delay}s`,
});

export const buildDrifterLeafStyle = (leaf: Drifter, index: number): StyleValue => ({
  width: `${leaf.size}px`,
  height: `${leaf.size}px`,
  '--rot': `${leaf.rotate}deg`,
  animationDelay: `${index * -0.6}s`,
});

export const buildScatterStyle = (leaf: Scatter): StyleValue => ({
  top: leaf.top,
  left: leaf.left,
  width: `${leaf.size}px`,
  height: `${leaf.size}px`,
  '--rotate': `${leaf.rotate}deg`,
  '--o': leaf.opacity,
});

export const buildScatterLeafStyle = (leaf: Scatter, index: number): StyleValue => ({
  transformOrigin: STEM[leaf.shape],
  animationDelay: `${index * -0.7}s`,
});
