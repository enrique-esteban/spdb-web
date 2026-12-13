<script setup lang="ts">
import type { RouteLocationRaw } from 'vue-router'
import type { GameSummary } from '~/types/api'

defineProps<{
  title: string
  eyebrow?: string
  to?: RouteLocationRaw
  games: GameSummary[]
  pending?: boolean
}>()
</script>

<template>
  <section>
    <UiSectionHeading
      :title="title"
      :eyebrow="eyebrow"
      :to="to"
    />
    <UiHorizontalRail :label="title">
      <template v-if="pending && !games.length">
        <div
          v-for="index in 8"
          :key="index"
          class="w-36 shrink-0 animate-pulse sm:w-44"
        >
          <div
            class="aspect-[3/4] rounded-xl bg-surface-2"
            data-rail-anchor
          />
          <div class="mt-3 h-3 w-3/4 rounded bg-surface-2" />
        </div>
      </template>
      <GameCard
        v-for="game in games"
        :key="game.id"
        :game="game"
        in-rail
      />
    </UiHorizontalRail>
  </section>
</template>
