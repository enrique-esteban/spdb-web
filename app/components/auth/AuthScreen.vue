<script setup lang="ts">
/** Arcade "insert coin" screen shared by the login and sign-up pages. */
defineProps<{
  eyebrow: string
  title: string
  /** General error above the form (field errors go next to each field). */
  error?: string | null
}>()

const emit = defineEmits<{ submit: [] }>()
</script>

<template>
  <section class="relative isolate grid min-h-[75dvh] place-items-center overflow-hidden px-4 py-12">
    <div
      class="grid-floor absolute inset-x-0 bottom-0 -z-10 h-1/2 opacity-30"
      aria-hidden="true"
    />
    <UiNeonFrame class="panel-dark w-full max-w-md rounded-sm px-6 py-8 sm:px-10 sm:py-10">
      <p class="mb-3 font-pixel text-[9px] uppercase text-neon">
        {{ eyebrow }}
      </p>
      <h1 class="pixel-title mb-8 text-base sm:text-lg">
        {{ title }}
      </h1>

      <p
        v-if="error"
        role="alert"
        class="mb-6 rounded-lg border border-accent/50 bg-accent/10 px-4 py-3 text-sm"
      >
        {{ error }}
      </p>

      <form
        class="space-y-5"
        novalidate
        @submit.prevent="emit('submit')"
      >
        <slot />
      </form>

      <div class="mt-8 border-t border-line pt-6 text-center text-sm text-ink-muted">
        <slot name="footer" />
      </div>
    </UiNeonFrame>
  </section>
</template>
