<script setup lang="ts">
withDefaults(defineProps<{ as?: string }>(), { as: 'div' })
</script>

<template>
  <component
    :is="as"
    class="glass rounded-2xl"
  >
    <slot />
  </component>
</template>
