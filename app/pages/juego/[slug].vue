<script setup lang="ts">
import type { Taxonomy, TaxonomyKind } from '~/types/api'

const route = useRoute()
const slug = computed(() => String(route.params.slug))

const { data, error } = await useGame(slug)

if (error.value || !data.value) {
  throw createError({ statusCode: error.value?.statusCode ?? 404, statusMessage: 'Juego no encontrado', fatal: true })
}

const game = computed(() => data.value!.data)

interface SheetRow { label: string, kind: TaxonomyKind, items: Taxonomy[] }

const sheet = computed(() => ([
  { label: 'Plataformas', kind: 'platforms', items: game.value.platforms ?? [] },
  { label: 'Géneros', kind: 'genres', items: game.value.genres ?? [] },
  { label: 'Temas', kind: 'themes', items: game.value.themes },
  { label: 'Modos de juego', kind: 'game-modes', items: game.value.game_modes },
  { label: 'Saga', kind: 'franchises', items: game.value.franchises },
] satisfies SheetRow[]).filter(row => row.items.length))

const related = computed(() => game.value.related)

useSeoMeta({
  title: () => game.value.name,
  description: () => game.value.summary?.slice(0, 160),
  ogImage: () => igdbImage(game.value.cover_image_id, '1080p'),
})
</script>

<template>
  <div>
    <GameHero :game="game" />

    <div class="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-[1fr_20rem] lg:px-8">
      <div class="min-w-0 space-y-12">
        <UiNeonPanel title="Sinopsis">
          <p
            v-if="game.summary"
            class="max-w-3xl whitespace-pre-line"
          >
            {{ game.summary }}
          </p>
          <p
            v-else
            class="text-ink-faint"
          >
            Todavía no hay sinopsis para este juego.
          </p>
        </UiNeonPanel>

        <GameRatings :game="game" />

        <section v-if="related.length">
          <UiSectionHeading
            title="Juegos relacionados"
            eyebrow="Continue?"
          />
          <UiHorizontalRail label="Juegos relacionados">
            <div
              v-for="relation in related"
              :key="`${relation.type}-${relation.game.id}`"
              class="w-36 shrink-0 snap-start sm:w-44"
            >
              <UiPixelBadge
                tone="muted"
                class="mb-2"
              >
                {{ RELATION_LABELS[relation.type] ?? relation.type }}
              </UiPixelBadge>
              <GameCard :game="relation.game" />
            </div>
          </UiHorizontalRail>
        </section>
      </div>

      <aside>
        <UiGlassPanel class="space-y-5 p-6 lg:sticky lg:top-24">
          <h2 class="font-pixel text-[10px] uppercase text-neon">
            Ficha técnica
          </h2>
          <dl class="space-y-5 text-sm">
            <div>
              <dt class="sheet-label">
                Lanzamiento
              </dt>
              <dd>{{ releaseDate(game.first_release_date) }}</dd>
            </div>
            <div
              v-for="row in sheet"
              :key="row.kind"
            >
              <dt class="sheet-label">
                {{ row.label }}
              </dt>
              <dd class="flex flex-wrap gap-1.5">
                <NuxtLink
                  v-for="item in row.items"
                  :key="item.id"
                  :to="taxonomyPath(row.kind, item.slug)"
                  class="rounded-full border border-line bg-white/5 px-2.5 py-1 text-xs transition hover:border-neon/60 hover:text-neon"
                >
                  {{ item.name }}
                </NuxtLink>
              </dd>
            </div>
          </dl>
        </UiGlassPanel>
      </aside>
    </div>
  </div>
</template>

<style scoped>
@reference '~/assets/css/main.css';

.sheet-label {
  @apply mb-1.5 font-display text-[10px] font-bold uppercase tracking-[0.18em] text-ink-faint;
}
</style>
