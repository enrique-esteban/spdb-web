<script setup lang="ts">
withDefaults(defineProps<{
  /** Element or component to render. */
  as?: string | object
  /** Dim until hover / focus instead of always glowing. */
  idle?: boolean
}>(), {
  as: 'div',
  idle: false,
})
</script>

<template>
  <component
    :is="as"
    class="neon-frame"
    :class="{ 'neon-frame--idle': idle }"
  >
    <slot />
  </component>
</template>
