<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import { NuxtLink } from '#components'

const props = withDefaults(defineProps<{
  to?: RouteLocationRaw
  variant?: 'primary' | 'ghost'
  size?: 'sm' | 'md' | 'lg'
  type?: 'button' | 'submit'
}>(), {
  to: undefined,
  variant: 'primary',
  size: 'md',
  type: 'button',
})

const sizeClasses = {
  sm: 'px-4 py-2 text-xs',
  md: 'px-6 py-3 text-sm',
  lg: 'px-8 py-4 text-base',
}
</script>

<template>
  <component
    :is="props.to ? NuxtLink : 'button'"
    :to="props.to"
    :type="props.to ? undefined : props.type"
    class="arcade-button group inline-flex shrink-0 select-none"
    :class="`arcade-button--${props.variant}`"
  >
    <span
      class="clip-corner inline-flex items-center gap-2 font-display font-bold uppercase tracking-[0.18em] transition duration-200 group-hover:-translate-y-0.5 group-active:translate-y-0"
      :class="sizeClasses[props.size]"
    >
      <slot />
    </span>
  </component>
</template>

<style scoped>
/* The glow lives on the wrapper because clip-path would cut a box-shadow. */
.arcade-button {
  transition: filter 0.25s ease;
}

.arcade-button--primary > span {
  color: white;
  background: linear-gradient(135deg, var(--accent), var(--accent-2));
}

.arcade-button--primary:hover {
  filter: drop-shadow(0 0 10px color-mix(in oklab, var(--accent) 75%, transparent));
}

.arcade-button--ghost > span {
  color: color-mix(in oklab, var(--neon) 40%, white);
  background:
    linear-gradient(var(--bg), var(--bg)) padding-box,
    linear-gradient(135deg, var(--neon), var(--accent)) border-box;
  border: 1.5px solid transparent;
  background-color: color-mix(in oklab, var(--bg) 70%, transparent);
}

.arcade-button--ghost:hover {
  filter: drop-shadow(0 0 10px color-mix(in oklab, var(--neon) 65%, transparent));
}
</style>
