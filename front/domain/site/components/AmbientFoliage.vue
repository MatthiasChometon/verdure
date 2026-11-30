<script setup lang="ts">
// Decorative ambient foliage (aria-hidden, stilled under prefers-reduced-motion).
import { CORNERS, DRIFTERS, SCATTER } from '../foliage/constants';
import { SHAPES } from '../foliage/shapes';
import {
  buildDrifterLeafStyle,
  buildDrifterStyle,
  buildFrondLeafStyle,
  buildFrondStyle,
  buildScatterLeafStyle,
  buildScatterStyle,
} from '../foliage/styles';
</script>

<template>
  <div class="foliage" aria-hidden="true">
    <!-- Corner/edge fronds: anchored at the stem on the edge, swaying with the
         breeze (the sway pivots at the stem via transform-origin). -->
    <div
      v-for="(corner, i) in CORNERS"
      :key="`c${i}`"
      class="frond"
      :class="corner.pos"
      :style="buildFrondStyle(corner)"
    >
      <svg
        class="frond-leaf"
        :viewBox="SHAPES[corner.shape].viewBox"
        :style="buildFrondLeafStyle(corner, i)"
      >
        <path :d="SHAPES[corner.shape].d" />
      </svg>
    </div>

    <!-- Outer span drifts left→right; inner leaf loops + turns in gusts synced
         to the fronds' sway, so the wind reads as one coherent puff. -->
    <span
      v-for="(leaf, i) in DRIFTERS"
      :key="`d${i}`"
      class="drifter"
      :style="buildDrifterStyle(leaf)"
    >
      <svg
        class="drifter-leaf"
        :viewBox="SHAPES[leaf.shape].viewBox"
        :style="buildDrifterLeafStyle(leaf, i)"
      >
        <path :d="SHAPES[leaf.shape].d" />
      </svg>
    </span>

    <!-- Assorted leaves of every size strewn across the mid-field: static
         placement, a gentle shared-gust sway, filling the empty space. -->
    <div v-for="(s, i) in SCATTER" :key="`s${i}`" class="scatter" :style="buildScatterStyle(s)">
      <svg
        class="scatter-leaf"
        :viewBox="SHAPES[s.shape].viewBox"
        :style="buildScatterLeafStyle(s, i)"
      >
        <path :d="SHAPES[s.shape].d" />
      </svg>
    </div>
  </div>
</template>

<style scoped>
.foliage {
  position: fixed;
  inset: 0;
  z-index: -10;
  pointer-events: none;
  overflow: clip;
  /* Fallbacks so a first paint before the tokens load never flashes opaque black. */
  color: rgb(var(--foliage, 36, 91, 60));
  /* One shared gust period: the fronds' sway and the drifting leaves' loops both
     run on it, so the wind reads as one coherent, regular puff. */
  --gust: 4.5s;
}

.foliage path {
  fill: currentColor;
}

/* Corner/edge fronds — large, faint, anchored at the stem. */
/* Outer layer: places the leaf (stem on the edge, blade toward centre). */
.frond {
  position: absolute;
  width: clamp(180px, 32vw, 460px);
  height: clamp(180px, 32vw, 460px);
  opacity: var(--foliage-strength, 0.09);
  transform: translate(var(--tx), var(--ty)) rotate(var(--rotate)) scale(var(--scale));
}

/* Sways pivoting at the STEM (transform-origin set per shape inline), pinning
   the base to the edge; runs on the shared --gust period. */
.frond-leaf {
  display: block;
  width: 100%;
  height: 100%;
  will-change: transform;
}

@media (prefers-reduced-motion: no-preference) {
  .frond-leaf {
    animation: sway var(--gust) ease-in-out infinite;
  }
}

@keyframes sway {
  0% {
    transform: rotate(0deg);
  }
  35% {
    transform: rotate(5deg);
  }
  70% {
    transform: rotate(-2deg);
  }
  100% {
    transform: rotate(0deg);
  }
}

/* Scattered mid-field leaves: outer div places + rotates them, inner svg sways
   on the shared gust like the corner fronds. */
.scatter {
  position: absolute;
  opacity: var(--o);
  transform: translate(-50%, -50%) rotate(var(--rotate));
}

/* Static on purpose (background texture) — keeps the animated-node count low
   so the scene never bogs the renderer down. */
.scatter-leaf {
  display: block;
  width: 100%;
  height: 100%;
}

/* Outer: carries the leaf steadily left → right, fading in/out at the edges.
   Hidden entirely when motion is reduced. */
.drifter {
  position: absolute;
  left: 0;
  opacity: 0;
  will-change: transform, opacity;
}

@media (prefers-reduced-motion: no-preference) {
  .drifter {
    animation: drift linear infinite;
  }
  /* Inner: a small looping curl of the path + one turn, once per --gust — the
     same period as the fronds' sway, so gusts feel coherent and regular. */
  .drifter-leaf {
    display: block;
    animation: gust var(--gust) linear infinite;
    will-change: transform;
  }
}

@media (prefers-reduced-motion: reduce) {
  .drifter {
    display: none;
  }
}

@keyframes drift {
  0% {
    transform: translate(-14vw, 0);
    opacity: 0;
  }
  6% {
    opacity: var(--o);
  }
  25% {
    transform: translate(18vw, calc(var(--arc) * 0.6));
  }
  50% {
    transform: translate(51vw, var(--arc));
  }
  75% {
    transform: translate(84vw, calc(var(--arc) * 0.6));
  }
  94% {
    opacity: var(--o);
  }
  100% {
    transform: translate(116vw, 0);
    opacity: 0;
  }
}

/* One gust: the leaf traces a small loop and turns once. Superimposed on the
   steady drift, the trajectory does light loops. */
@keyframes gust {
  0% {
    transform: translate(0, 0) rotate(var(--rot));
  }
  25% {
    transform: translate(-13px, -13px) rotate(calc(var(--rot) + 90deg));
  }
  50% {
    transform: translate(-2px, -24px) rotate(calc(var(--rot) + 180deg));
  }
  75% {
    transform: translate(13px, -13px) rotate(calc(var(--rot) + 270deg));
  }
  100% {
    transform: translate(0, 0) rotate(calc(var(--rot) + 360deg));
  }
}
</style>
