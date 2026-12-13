<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'

defineProps<{
  title: string
  eyebrow?: string
  to?: RouteLocationRaw
  linkLabel?: string
}>()
</script>

<template>
  <header class="mb-5 flex items-end justify-between gap-4">
    <div>
      <p
        v-if="eyebrow"
        class="mb-2 font-display text-[10px] font-bold uppercase tracking-[0.25em] text-neon"
      >
        {{ eyebrow }}
      </p>
      <h2 class="pixel-title text-sm sm:text-base">
        {{ title }}
      </h2>
      <span
        class="mt-3 block h-[2px] w-14"
        style="background: linear-gradient(90deg, var(--neon), var(--accent)); box-shadow: 0 0 8px color-mix(in oklab, var(--neon) 60%, transparent)"
        aria-hidden="true"
      />
    </div>
    <NuxtLink
      v-if="to"
      :to="to"
      class="shrink-0 font-display text-xs font-bold uppercase tracking-widest text-ink-muted transition hover:text-neon"
    >
      {{ linkLabel ?? 'Ver todo' }} →
    </NuxtLink>
  </header>
</template>
