<script setup lang="ts">
import type { GameSummary } from '~/types/api'

withDefaults(defineProps<{
  games: GameSummary[]
  pending?: boolean
  skeletonCount?: number
}>(), {
  pending: false,
  skeletonCount: 12,
})
</script>

<template>
  <div class="grid grid-cols-2 gap-x-4 gap-y-6 sm:grid-cols-3 md:grid-cols-4 xl:grid-cols-6">
    <template v-if="pending && !games.length">
      <div
        v-for="index in skeletonCount"
        :key="index"
        class="animate-pulse"
      >
        <div class="aspect-[3/4] rounded-xl bg-surface-2" />
        <div class="mt-3 h-3 w-3/4 rounded bg-surface-2" />
        <div class="mt-2 h-2 w-1/2 rounded bg-surface-2" />
      </div>
    </template>
    <GameCard
      v-for="game in games"
      v-else
      :key="game.id"
      :game="game"
      :class="{ 'opacity-60 transition': pending }"
    />
  </div>
</template>
