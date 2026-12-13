<script setup lang="ts">
import { PLACEHOLDER_NEWS, PLACEHOLDER_TRAILERS } from '~/data/placeholders'

const currentYear = new Date().getFullYear()

const [featured, topRated, recent, classics, platforms, genres] = await Promise.all([
  useGames({ type: 0, sort: '-rating', min_votes: 50, per_page: 5, year_from: currentYear - 6 }, 'home:featured'),
  useGames({ type: 0, sort: '-rating', min_votes: 100, year_to: currentYear, per_page: 16 }, 'home:top'),
  useGames({ type: 0, sort: '-release', min_votes: 5, year_to: currentYear, per_page: 16 }, 'home:recent'),
  useGames({ type: 0, sort: '-rating', min_votes: 30, year_to: 1995, per_page: 16 }, 'home:classics'),
  useTaxonomies('platforms', { per_page: 14 }),
  useTaxonomies('genres', { per_page: 24 }),
])

useSeoMeta({
  title: '',
  description: 'Descubre, busca y explora miles de videojuegos por plataforma, género y saga.',
})
</script>

<template>
  <div>
    <HomeHero :games="featured.data.value?.data ?? []" />

    <div class="mx-auto max-w-7xl space-y-16 px-4 sm:px-6 lg:px-8">
      <GameRail
        title="Mejor valorados"
        eyebrow="High scores"
        :to="{ path: '/buscar', query: { tipo: '0', sort: '-rating', votos: '100' } }"
        :games="topRated.data.value?.data ?? []"
        :pending="topRated.status.value === 'pending'"
      />

      <section
        id="plataformas"
        class="scroll-mt-24"
      >
        <UiSectionHeading
          title="Plataformas"
          eyebrow="Select system"
        />
        <ul class="flex flex-wrap gap-3">
          <li
            v-for="platform in platforms.data.value?.data ?? []"
            :key="platform.id"
          >
            <NuxtLink
              :to="taxonomyPath('platforms', platform.slug)"
              class="neon-frame neon-frame--idle panel flex items-center gap-3 rounded-md px-4 py-2 text-sm font-semibold transition-[color,scale,box-shadow] duration-200 hover:text-neon active:scale-95"
            >
              {{ platform.abbreviation || platform.name }}
              <span class="font-pixel text-[8px] text-ink-faint">{{ platform.games_count?.toLocaleString('es-ES') }}</span>
            </NuxtLink>
          </li>
        </ul>
      </section>

      <GameRail
        title="Lanzamientos recientes"
        eyebrow="New challengers"
        :to="{ path: '/buscar', query: { sort: '-release', tipo: '0', hasta: String(currentYear), votos: '10' } }"
        :games="recent.data.value?.data ?? []"
        :pending="recent.status.value === 'pending'"
      />

      <section>
        <UiSectionHeading
          title="Noticias"
          eyebrow="Press start"
        />
        <p class="-mt-3 mb-5 text-xs text-ink-faint">
          Contenido de ejemplo: las noticias aún no vienen de la API.
        </p>
        <div class="grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          <article
            v-for="(item, index) in PLACEHOLDER_NEWS"
            :key="item.id"
            class="neon-frame neon-frame--idle panel group overflow-hidden rounded-2xl"
            :class="{ 'lg:col-span-2 lg:row-span-2': index === 0 }"
          >
            <div
              class="relative overflow-hidden"
              :class="index === 0 ? 'aspect-[16/10]' : 'aspect-[16/9]'"
            >
              <img
                :src="igdbImage(item.imageId, '1080p') ?? undefined"
                alt=""
                loading="lazy"
                class="size-full object-cover object-top opacity-80 transition duration-500 group-hover:scale-105 group-hover:opacity-100"
              >
              <div class="absolute inset-0 bg-gradient-to-t from-surface via-surface/20 to-transparent" />
              <span class="absolute top-3 left-3"><UiPixelBadge tone="accent">{{ item.tag }}</UiPixelBadge></span>
            </div>
            <div class="p-5">
              <h3
                class="font-sans font-bold leading-snug tracking-normal group-hover:text-neon"
                :class="index === 0 ? 'text-xl' : 'text-base'"
              >
                {{ item.title }}
              </h3>
              <p class="mt-2 text-sm text-ink-muted">
                {{ item.excerpt }}
              </p>
              <p class="mt-4 font-pixel text-[8px] uppercase text-ink-faint">
                {{ releaseDate(item.date) }}
              </p>
            </div>
          </article>
        </div>
      </section>

      <GameRail
        title="Clásicos arcade"
        eyebrow="Old school"
        :to="{ path: '/buscar', query: { tipo: '0', hasta: '1995', sort: '-rating', votos: '50' } }"
        :games="classics.data.value?.data ?? []"
        :pending="classics.status.value === 'pending'"
      />

      <section>
        <UiSectionHeading
          title="Trailers"
          eyebrow="Now playing"
        />
        <p class="-mt-3 mb-5 text-xs text-ink-faint">
          Contenido de ejemplo: los trailers aún no vienen de la API.
        </p>
        <UiHorizontalRail label="Trailers">
          <article
            v-for="trailer in PLACEHOLDER_TRAILERS"
            :key="trailer.id"
            class="neon-host group w-72 shrink-0 snap-start sm:w-96"
          >
            <UiNeonFrame
              idle
              data-rail-anchor
              class="relative aspect-video overflow-hidden rounded-2xl bg-surface"
            >
              <img
                :src="igdbImage(trailer.imageId, '1080p') ?? undefined"
                alt=""
                loading="lazy"
                class="size-full object-cover object-[50%_25%] opacity-70 transition group-hover:opacity-90"
              >
              <span
                class="glass absolute top-1/2 left-1/2 grid size-14 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-xl text-white transition group-hover:scale-110"
                aria-hidden="true"
              >▶</span>
              <span class="absolute right-3 bottom-3 rounded bg-black/70 px-1.5 py-0.5 font-pixel text-[8px]">{{ trailer.duration }}</span>
            </UiNeonFrame>
            <h3 class="mt-3 font-sans text-sm font-bold tracking-normal">
              {{ trailer.game }}
            </h3>
            <p class="text-xs text-ink-faint">
              {{ trailer.title }}
            </p>
          </article>
        </UiHorizontalRail>
      </section>

      <section
        id="generos"
        class="scroll-mt-24"
      >
        <UiSectionHeading
          title="Géneros"
          eyebrow="Choose your style"
        />
        <ul class="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          <li
            v-for="genre in genres.data.value?.data ?? []"
            :key="genre.id"
          >
            <NuxtLink
              :to="taxonomyPath('genres', genre.slug)"
              class="neon-frame neon-frame--idle group relative flex h-20 items-end overflow-hidden rounded-xl p-4"
              style="background: linear-gradient(135deg, color-mix(in oklab, var(--accent) 28%, var(--surface)), var(--surface) 70%)"
            >
              <span class="relative z-10 font-display text-sm font-bold uppercase tracking-wider group-hover:text-neon">{{ genre.name }}</span>
              <span class="absolute top-3 right-3 font-pixel text-[8px] text-ink-faint">{{ genre.games_count?.toLocaleString('es-ES') }}</span>
            </NuxtLink>
          </li>
        </ul>
      </section>
    </div>
  </div>
</template>
