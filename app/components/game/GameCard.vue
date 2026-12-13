<script setup lang="ts">
import type { GameSummary } from '~/types/api'

const props = withDefaults(defineProps<{
  game: GameSummary
  /** Fixed width for horizontal rails; grids leave it fluid. */
  inRail?: boolean
}>(), { inRail: false })

const cover = computed(() => igdbImage(props.game.cover_image_id, 'cover_big'))
const platforms = computed(() => (props.game.platforms ?? [])
  .slice(0, 3)
  .map(platform => platform.abbreviation || platform.name))
const initials = computed(() => props.game.name.split(/\s+/).slice(0, 2).map(word => word[0]).join(''))
</script>

<template>
  <NuxtLink
    :to="`/juego/${game.slug}`"
    class="neon-host group block outline-none"
    :class="inRail ? 'w-36 shrink-0 snap-start sm:w-44' : ''"
  >
    <UiNeonFrame
      idle
      data-rail-anchor
      class="aspect-[3/4] overflow-hidden rounded-xl bg-surface transition-transform duration-300 group-hover:-translate-y-1 group-focus-visible:-translate-y-1"
    >
      <img
        v-if="cover"
        :src="cover"
        :alt="`Portada de ${game.name}`"
        loading="lazy"
        decoding="async"
        class="size-full object-cover transition duration-500 group-hover:scale-105"
      >
      <div
        v-else
        class="grid size-full place-items-center bg-gradient-to-br from-accent-2/40 to-surface font-pixel text-xl text-ink-muted"
        aria-hidden="true"
      >
        {{ initials }}
      </div>
      <div class="absolute inset-x-0 bottom-0 h-1/3 bg-gradient-to-t from-black/80 to-transparent" />
      <div class="absolute bottom-2 left-2">
        <UiRatingMeter
          v-if="game.rating != null"
          :rating="game.rating"
          :segments="5"
        />
      </div>
    </UiNeonFrame>
    <h3 class="mt-3 line-clamp-2 font-sans text-sm font-semibold leading-snug tracking-normal text-ink transition group-hover:text-neon">
      {{ game.name }}
    </h3>
    <p class="mt-1 truncate text-xs text-ink-faint">
      {{ releaseYear(game.first_release_date) }}<template v-if="platforms.length">
        · {{ platforms.join(' · ') }}
      </template>
    </p>
  </NuxtLink>
</template>
