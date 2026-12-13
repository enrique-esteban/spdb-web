<script setup lang="ts">
/**
 * Brand logo: a floating save-point crystal plus the site name in 80s arcade chrome lettering
 * (sky-to-horizon gradient, dark outline, extruded shadow, slight italic). Painted with the theme
 * colours, so it follows the user's accent / neon choice. With `glint`, the arcade glint (stripe
 * sweep + white flash) crosses crystal and letters every few seconds. `iconOnly` draws just the crystal.
 */
withDefaults(defineProps<{
  iconOnly?: boolean
  /** Periodic arcade glint; meant for one prominent logo (the header), not every copy. */
  glint?: boolean
}>(), { iconOnly: false, glint: false })

const { siteName } = useAppConfig()
const wordmark = siteName.toUpperCase()
const id = useId()
const chromeId = `${id}-chrome`
const clipId = `${id}-clip`

const CRYSTAL = '20,2 36,22 20,46 4,22'
const WORD = { x: 52, y: 33, length: 158, skew: 'skewX(-8)' }
</script>

<template>
  <svg
    :viewBox="iconOnly ? '0 0 40 48' : '0 0 218 48'"
    class="save-logo"
    :class="{ 'save-logo--glint': glint }"
    aria-hidden="true"
  >
    <defs>
      <linearGradient
        :id="chromeId"
        x1="0"
        y1="0"
        x2="0"
        y2="1"
      >
        <stop
          offset="0"
          style="stop-color: white"
        />
        <stop
          offset="0.46"
          style="stop-color: color-mix(in oklab, var(--neon) 45%, white)"
        />
        <stop
          offset="0.5"
          style="stop-color: var(--neon)"
        />
        <stop
          offset="0.5"
          style="stop-color: color-mix(in oklab, var(--accent-2) 80%, black)"
        />
        <stop
          offset="1"
          style="stop-color: color-mix(in oklab, var(--accent) 55%, var(--neon))"
        />
      </linearGradient>

      <!-- Glint mask: crystal + letters. -->
      <clipPath :id="clipId">
        <polygon :points="CRYSTAL" />
        <text
          v-if="!iconOnly"
          class="word"
          :x="WORD.x"
          :y="WORD.y"
          :textLength="WORD.length"
          lengthAdjust="spacingAndGlyphs"
          :transform="WORD.skew"
        >{{ wordmark }}</text>
      </clipPath>
    </defs>

    <!-- Crystal: faces lit from the top left, upper faces bright, lower faces in the accent. -->
    <g class="crystal">
      <polygon
        class="face face--ul"
        points="20,2 4,22 16,26"
      />
      <polygon
        class="face face--ur"
        points="20,2 16,26 36,22"
      />
      <polygon
        class="face face--ll"
        points="4,22 20,46 16,26"
      />
      <polygon
        class="face face--lr"
        points="16,26 20,46 36,22"
      />
      <path
        class="edges"
        d="M20 2 16 26 20 46 M4 22 16 26 36 22"
      />
      <path
        class="highlight"
        d="M18.2 7 8.5 20"
      />
      <polygon
        class="crystal-outline"
        :points="CRYSTAL"
      />
    </g>

    <g
      v-if="!iconOnly"
      class="word"
    >
      <!-- Extruded block shadow, then the chrome face on top. -->
      <text
        class="word-extrude"
        :x="WORD.x + 2.5"
        :y="WORD.y + 2.5"
        :textLength="WORD.length"
        lengthAdjust="spacingAndGlyphs"
        :transform="WORD.skew"
      >{{ wordmark }}</text>
      <text
        class="word-face"
        :x="WORD.x"
        :y="WORD.y"
        :textLength="WORD.length"
        lengthAdjust="spacingAndGlyphs"
        :transform="WORD.skew"
        :fill="`url(#${chromeId})`"
      >{{ wordmark }}</text>
    </g>

    <g :clip-path="`url(#${clipId})`">
      <rect
        class="glint"
        x="-34"
        y="-10"
        width="7"
        height="70"
      />
      <rect
        class="glint glint--thin"
        x="-23"
        y="-10"
        width="2.5"
        height="70"
      />
      <rect
        class="flash"
        width="100%"
        height="100%"
      />
    </g>
  </svg>
</template>

<style scoped>
.save-logo {
  overflow: visible;
}

.crystal {
  animation: logo-float 3.2s ease-in-out infinite alternate;
}

.face--ul { fill: color-mix(in oklab, var(--neon) 55%, white); }
.face--ur { fill: var(--neon); }
.face--ll { fill: color-mix(in oklab, var(--neon) 35%, var(--accent)); }
.face--lr { fill: color-mix(in oklab, var(--accent-2) 75%, black); }

.edges {
  fill: none;
  stroke: rgb(255 255 255 / 0.45);
  stroke-width: 0.6;
  stroke-linejoin: round;
}

.highlight {
  fill: none;
  stroke: white;
  stroke-width: 1.4;
  stroke-linecap: round;
  opacity: 0.8;
}

.crystal-outline {
  fill: none;
  stroke: color-mix(in oklab, var(--neon) 60%, white);
  stroke-width: 1;
  stroke-linejoin: round;
}

.word {
  font-family: var(--font-pixel);
  font-size: 16px;
}

.word-extrude {
  fill: color-mix(in oklab, var(--accent-2) 55%, black);
  stroke: color-mix(in oklab, var(--accent-2) 55%, black);
  stroke-width: 3;
}

.word-face {
  stroke: #0b0720;
  stroke-width: 2.5;
  stroke-linejoin: miter;
  paint-order: stroke fill;
}

/* Glint: parked left of the logo; only `.save-logo--glint` sweeps it across. */
.glint {
  fill: white;
  opacity: 0.9;
  transform: skewX(-20deg);
  transform-box: view-box;
}

.glint--thin {
  opacity: 0.7;
}

.flash {
  fill: white;
  opacity: 0;
}

/* One 0.55s glint every 10s (first one 1.5s after load), so it catches the eye without nagging. */
.save-logo--glint .glint {
  animation: logo-glint 10s linear 1.5s infinite;
}

.save-logo--glint .flash {
  animation: logo-flash 10s linear 1.5s infinite;
}

@keyframes logo-float {
  from { transform: translateY(1px); }
  to { transform: translateY(-1.5px); }
}

@keyframes logo-glint {
  0% {
    transform: skewX(-20deg) translateX(0);
    animation-timing-function: steps(10, end);
  }
  4.5%, 100% { transform: skewX(-20deg) translateX(270px); }
}

@keyframes logo-flash {
  0%, 4.4% { opacity: 0; }
  5% { opacity: 0.55; }
  7%, 100% { opacity: 0; }
}

@media (prefers-reduced-motion: reduce) {
  .crystal,
  .glint,
  .flash {
    animation: none !important;
  }
}
</style>
