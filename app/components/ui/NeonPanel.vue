<script setup lang="ts">
/** Dark panel inside a two-tone neon frame, with an optional pixel-font headline. */
withDefaults(defineProps<{
  title?: string
  /** Heading level for the title, to keep the document outline correct. */
  headingLevel?: 'h2' | 'h3'
  as?: string
}>(), {
  title: undefined,
  headingLevel: 'h2',
  as: 'section',
})
</script>

<template>
  <UiNeonFrame
    :as="as"
    class="panel-dark rounded-sm px-6 py-8 sm:px-10 sm:py-10"
  >
    <component
      :is="headingLevel"
      v-if="title"
      class="pixel-title mb-5 text-lg sm:text-2xl"
    >
      {{ title }}
    </component>
    <div class="leading-loose text-ink/90">
      <slot />
    </div>
  </UiNeonFrame>
</template>
