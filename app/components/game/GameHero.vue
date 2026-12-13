<script setup lang="ts">
import type { GameDetail } from '~/types/api'

const props = defineProps<{ game: GameDetail }>()

const cover = computed(() => igdbImage(props.game.cover_image_id, 'cover_big'))
const backdrop = computed(() => igdbImage(props.game.cover_image_id, '1080p'))
const gameTypeLabel = computed(() => props.game.game_type !== 0
  ? GAME_TYPES.find(type => type.value === props.game.game_type)?.label
  : undefined)

const hasUserRating = computed(() => props.game.user_rating != null)
/** User average on the 0–100 scale the shared colour/meter helpers expect. */
const userRatingTone = computed(() => ratingTone(props.game.user_rating == null ? null : props.game.user_rating * 10))
const missingVotes = computed(() => Math.max(props.game.user_rating_min_votes - props.game.user_rating_count, 0))
</script>

<template>
  <section class="relative isolate overflow-hidden">
    <!-- Steam-style blurred backdrop built from the cover art. -->
    <div
      v-if="backdrop"
      class="absolute inset-0 -z-10 scale-110 bg-cover bg-center opacity-45 blur-2xl"
      :style="{ backgroundImage: `url(${backdrop})` }"
      aria-hidden="true"
    />
    <div
      class="absolute inset-0 -z-10 bg-gradient-to-b from-bg/30 via-bg/70 to-bg"
      aria-hidden="true"
    />
    <div
      class="scanlines absolute inset-0 -z-10"
      aria-hidden="true"
    />

    <div class="mx-auto flex max-w-7xl flex-col gap-8 px-4 pt-10 pb-12 sm:flex-row sm:items-end sm:px-6 lg:px-8 lg:pt-16">
      <UiNeonFrame class="mx-auto w-48 shrink-0 overflow-hidden rounded-2xl bg-surface sm:mx-0 sm:w-56 lg:w-64">
        <img
          v-if="cover"
          :src="cover"
          :alt="`Portada de ${game.name}`"
          class="aspect-[3/4] w-full object-cover"
        >
        <div
          v-else
          class="grid aspect-[3/4] place-items-center font-pixel text-ink-faint"
        >
          ?
        </div>
      </UiNeonFrame>

      <!-- IMDb-style header: title + small metadata on the left, scores on the same line to the right. -->
      <div class="flex min-w-0 flex-1 flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div class="min-w-0 text-center sm:text-left">
          <h1 class="text-3xl font-black uppercase leading-tight text-balance sm:text-4xl lg:text-5xl">
            {{ game.name }}
          </h1>
          <p class="mt-3 flex flex-wrap items-center justify-center gap-x-2 gap-y-1 text-sm text-ink-muted sm:justify-start">
            <span>{{ releaseDate(game.first_release_date) }}</span>
            <template v-if="gameTypeLabel">
              <span aria-hidden="true">·</span>
              <span>{{ gameTypeLabel }}</span>
            </template>
            <template v-if="game.franchises.length">
              <span aria-hidden="true">·</span>
              <span>
                Saga
                <NuxtLink
                  v-for="(franchise, index) in game.franchises"
                  :key="franchise.id"
                  :to="taxonomyPath('franchises', franchise.slug)"
                  class="font-semibold text-neon hover:underline"
                >{{ franchise.name }}<template v-if="index < game.franchises.length - 1">, </template></NuxtLink>
              </span>
            </template>
          </p>
        </div>

        <div class="flex shrink-0 justify-center gap-3 sm:justify-start">
          <!-- IGDB (critics + IGDB users). -->
          <div class="score-tile">
            <p class="score-label">
              Nota IGDB
            </p>
            <p
              class="score-value"
              :style="{ color: ratingTone(game.rating) }"
            >
              {{ ratingOutOfTen(game.rating) }}<span class="score-max">/10</span>
            </p>
            <p class="score-caption">
              {{ game.rating_count ? votesLabel(game.rating_count) : 'Sin datos' }}
            </p>
          </div>

          <!-- Our users: highlighted, and a shortcut to the ratings breakdown once it is public. -->
          <UiNeonFrame
            v-if="hasUserRating"
            :as="resolveComponent('NuxtLink')"
            :to="{ hash: '#valoraciones' }"
            class="score-tile score-tile--users rounded-xl transition hover:-translate-y-0.5"
            :aria-label="`Nota de los jugadores: ${userRatingLabel(game.user_rating)} sobre 10, ${votesLabel(game.user_rating_count)}. Ver desglose de valoraciones`"
          >
            <p class="score-label">
              Jugadores
            </p>
            <p
              class="score-value"
              :style="{ color: userRatingTone, textShadow: `0 0 12px ${userRatingTone}` }"
            >
              {{ userRatingLabel(game.user_rating) }}<span class="score-max">/10</span>
            </p>
            <p class="score-caption">
              {{ votesLabel(game.user_rating_count) }} →
            </p>
          </UiNeonFrame>
          <div
            v-else
            class="score-tile rounded-xl border border-dashed border-line"
            :title="`Hacen falta ${game.user_rating_min_votes} votos para mostrar la nota de los jugadores`"
          >
            <p class="score-label">
              Jugadores
            </p>
            <p class="score-value text-ink-faint">
              —
            </p>
            <p class="score-caption">
              Aún sin nota<template v-if="missingVotes">
                · faltan {{ missingVotes }}
              </template>
            </p>
          </div>
        </div>
      </div>
    </div>
  </section>
</template>

<style scoped>
@reference '~/assets/css/main.css';

.score-tile {
  @apply flex w-32 flex-col items-center px-3 py-3 text-center sm:w-36;
}

.score-tile--users {
  @apply bg-surface/70 backdrop-blur;
}

.score-label {
  @apply font-display text-[10px] font-bold uppercase tracking-[0.18em] text-ink-faint;
}

.score-tile--users .score-label {
  @apply text-neon;
}

.score-value {
  @apply mt-2 font-pixel text-2xl leading-none;
}

.score-max {
  @apply ml-0.5 text-[9px] text-ink-faint;
  text-shadow: none;
}

.score-caption {
  @apply mt-2 text-[11px] text-ink-muted;
}
</style>
