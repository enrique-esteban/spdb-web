<script setup lang="ts">
import type { GameDetail } from '~/types/api'

/** Players' score breakdown (IMDb-style histogram) plus the written reviews. */
const props = defineProps<{ game: GameDetail }>()

const auth = useAuthStore()
const route = useRoute()
const page = ref(1)
const { data: reviews, status, refresh: refreshReviews } = await useGameReviews(() => props.game.slug, page)

/** Back to this section after signing in. */
const authQuery = computed(() => ({ redirect: `${route.path}#valoraciones` }))

/** A saved or deleted review changes the average, the histogram and maybe the written list. */
async function onReviewChanged(): Promise<void> {
  await Promise.all([refreshReviews(), refreshNuxtData(`game:${props.game.slug}`)])
}

/** Highest score first, like IMDb's breakdown. */
const buckets = computed(() => [...(props.game.user_rating_distribution ?? [])].sort((a, b) => b.score - a.score))
const maxCount = computed(() => Math.max(...buckets.value.map(bucket => bucket.count), 1))
const totalVotes = computed(() => buckets.value.reduce((sum, bucket) => sum + bucket.count, 0))
const userRatingTone = computed(() => ratingTone(props.game.user_rating == null ? null : props.game.user_rating * 10))

function share(count: number): string {
  return totalVotes.value ? `${Math.round((count / totalVotes.value) * 100)} %` : '0 %'
}

function reviewDate(date: string | null): string {
  return date ? releaseDate(date.slice(0, 10)) : ''
}
</script>

<template>
  <section
    id="valoraciones"
    class="scroll-mt-24 space-y-8"
  >
    <UiSectionHeading
      title="Valoraciones"
      eyebrow="Player ratings"
    />

    <UiGlassPanel class="p-6 sm:p-8">
      <div
        v-if="game.user_rating != null && game.user_rating_distribution"
        class="grid gap-8 sm:grid-cols-[10rem_1fr] sm:items-center"
      >
        <div class="text-center sm:text-left">
          <p
            class="font-pixel text-4xl leading-none"
            :style="{ color: userRatingTone, textShadow: `0 0 14px ${userRatingTone}` }"
          >
            {{ userRatingLabel(game.user_rating) }}
          </p>
          <p class="mt-3 text-sm text-ink-muted">
            sobre 10 · {{ votesLabel(game.user_rating_count) }}
          </p>
        </div>

        <!-- One horizontal bar per score, 10 → 1. Text stays in ink tokens; the bar carries the value. -->
        <ol
          class="space-y-1.5"
          aria-label="Desglose de votos por nota"
        >
          <li
            v-for="bucket in buckets"
            :key="bucket.score"
            class="group grid grid-cols-[1.5rem_1fr_5.5rem] items-center gap-3 text-xs"
            :title="`${bucket.score}/10: ${votesLabel(bucket.count)} (${share(bucket.count)})`"
          >
            <span class="text-right font-display font-bold text-ink-muted">{{ bucket.score }}</span>
            <span
              class="h-3 overflow-hidden rounded-sm bg-white/5"
              aria-hidden="true"
            >
              <span
                class="block h-full rounded-r-[4px] bg-neon transition-opacity group-hover:opacity-100"
                :class="bucket.count ? 'opacity-80' : 'opacity-0'"
                :style="{ width: `${(bucket.count / maxCount) * 100}%` }"
              />
            </span>
            <span class="tabular-nums text-ink-muted">
              {{ share(bucket.count) }}
              <span class="text-ink-faint">({{ bucket.count.toLocaleString('es-ES') }})</span>
              <span class="sr-only">{{ votesLabel(bucket.count) }} con un {{ bucket.score }}</span>
            </span>
          </li>
        </ol>
      </div>

      <p
        v-else
        class="text-ink-muted"
      >
        Todavía no hay suficientes valoraciones de jugadores para mostrar una nota.
        Se publica a partir de {{ game.user_rating_min_votes }} votos
        <template v-if="game.user_rating_count">
          (lleva {{ votesLabel(game.user_rating_count) }}).
        </template>
        <template v-else>
          y aún nadie lo ha valorado.
        </template>
      </p>
    </UiGlassPanel>

    <GameReviewForm
      v-if="auth.isLoggedIn"
      :game="game"
      @changed="onReviewChanged"
    />
    <UiGlassPanel
      v-else
      class="flex flex-wrap items-center justify-between gap-5 p-6 sm:p-8"
    >
      <div>
        <p class="font-pixel text-[9px] uppercase text-neon">
          Press start
        </p>
        <p class="mt-3 text-ink-muted">
          ¿Lo has jugado? Inicia sesión para ponerle nota y escribir tu reseña.
        </p>
      </div>
      <div class="flex flex-wrap gap-3">
        <UiArcadeButton
          size="sm"
          :to="{ path: '/entrar', query: authQuery }"
        >
          Entrar
        </UiArcadeButton>
        <UiArcadeButton
          size="sm"
          variant="ghost"
          :to="{ path: '/registro', query: authQuery }"
        >
          Crear cuenta
        </UiArcadeButton>
      </div>
    </UiGlassPanel>

    <div>
      <h3 class="pixel-title mb-5 text-xs sm:text-sm">
        Reseñas de jugadores
        <span
          v-if="reviews?.meta.total"
          class="text-ink-faint"
        >({{ reviews.meta.total.toLocaleString('es-ES') }})</span>
      </h3>

      <ul
        v-if="reviews?.data.length"
        class="space-y-4"
      >
        <li
          v-for="review in reviews.data"
          :key="review.id"
        >
          <UiGlassPanel
            as="article"
            class="p-5 sm:p-6"
          >
            <header class="flex items-start justify-between gap-4">
              <div class="min-w-0">
                <h4 class="font-display text-base font-bold text-balance">
                  {{ review.title }}
                </h4>
                <p class="mt-1 text-xs text-ink-faint">
                  {{ review.author?.name ?? 'Anónimo' }} · {{ reviewDate(review.created_at) }}
                </p>
              </div>
              <p
                class="shrink-0 font-pixel text-sm"
                :style="{ color: ratingTone(review.score * 10) }"
                :aria-label="`Nota: ${review.score} sobre 10`"
              >
                {{ review.score }}<span class="text-[8px] text-ink-faint">/10</span>
              </p>
            </header>
            <p class="mt-4 whitespace-pre-line leading-relaxed text-ink/90">
              {{ review.body }}
            </p>
          </UiGlassPanel>
        </li>
      </ul>
      <p
        v-else-if="status !== 'pending'"
        class="text-ink-faint"
      >
        Todavía no hay reseñas escritas para este juego.
      </p>

      <UiArcadePagination
        v-if="reviews && reviews.meta.last_page > 1"
        :current-page="reviews.meta.current_page"
        :last-page="reviews.meta.last_page"
        @change="page = $event"
      />
    </div>
  </section>
</template>
