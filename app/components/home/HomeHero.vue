<script setup lang="ts">
import type { GameSummary } from '~/types/api'

/** Featured games carousel with a synthwave grid floor, CRT scanlines and neon frame. */
const props = defineProps<{ games: GameSummary[] }>()

const activeIndex = ref(0)
const active = computed(() => props.games[activeIndex.value])
let timer: ReturnType<typeof setInterval> | undefined

function select(index: number): void {
  activeIndex.value = index
  restart()
}

function restart(): void {
  clearInterval(timer)
  if (props.games.length > 1) {
    timer = setInterval(() => {
      activeIndex.value = (activeIndex.value + 1) % props.games.length
    }, 7000)
  }
}

onMounted(() => {
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    restart()
  }
})
onBeforeUnmount(() => clearInterval(timer))
</script>

<template>
  <section
    v-if="active"
    class="relative isolate overflow-hidden"
    aria-roledescription="carrusel"
    aria-label="Juegos destacados"
  >
    <Transition
      enter-active-class="transition duration-700"
      enter-from-class="opacity-0"
      leave-active-class="transition duration-700 absolute inset-0"
      leave-to-class="opacity-0"
    >
      <div
        :key="active.id"
        class="absolute inset-0 -z-20 scale-110 bg-cover bg-center opacity-40 blur-2xl"
        :style="{ backgroundImage: `url(${igdbImage(active.cover_image_id, '1080p')})` }"
        aria-hidden="true"
      />
    </Transition>
    <div
      class="absolute inset-0 -z-10 bg-gradient-to-b from-transparent via-bg/60 to-bg"
      aria-hidden="true"
    />
    <div
      class="grid-floor absolute inset-x-0 bottom-0 -z-10 h-56 opacity-50"
      aria-hidden="true"
    />
    <div
      class="scanlines absolute inset-0 -z-10"
      aria-hidden="true"
    />

    <div class="mx-auto grid max-w-7xl items-center gap-10 px-4 pt-12 pb-16 sm:px-6 md:grid-cols-[1fr_auto] lg:px-8 lg:pt-20 lg:pb-24">
      <div class="order-2 md:order-1">
        <UiPixelBadge tone="gold">
          ★ Destacado
        </UiPixelBadge>
        <!-- Old and new slide share one grid cell while they cross-fade, so the block never
             collapses and the page below doesn't jump (which also broke hover under the cursor). -->
        <div class="grid">
          <Transition
            enter-active-class="transition duration-500"
            enter-from-class="opacity-0 translate-y-3"
            leave-active-class="transition duration-200"
            leave-to-class="opacity-0"
          >
            <div
              :key="active.id"
              class="[grid-area:1/1]"
            >
              <h1 class="mt-5 text-4xl font-black uppercase leading-[1.05] text-balance sm:text-5xl lg:text-6xl">
                {{ active.name }}
              </h1>
              <p class="mt-4 text-ink-muted">
                {{ releaseYear(active.first_release_date) }}
                <template v-if="active.genres?.length">
                  · {{ active.genres.slice(0, 3).map(genre => genre.name).join(' · ') }}
                </template>
              </p>
              <div class="mt-6">
                <UiRatingMeter
                  :rating="active.rating"
                  size="lg"
                />
              </div>
            </div>
          </Transition>
        </div>
        <div class="mt-9 flex flex-wrap gap-4">
          <UiArcadeButton :to="`/juego/${active.slug}`">
            ▶ Ver ficha
          </UiArcadeButton>
          <UiArcadeButton
            to="/buscar"
            variant="ghost"
          >
            Explorar catálogo
          </UiArcadeButton>
        </div>
      </div>

      <div class="order-1 mx-auto md:order-2">
        <UiNeonFrame class="grid w-52 overflow-hidden rounded-2xl sm:w-64 lg:w-72">
          <Transition
            enter-active-class="transition duration-500"
            enter-from-class="opacity-0 scale-95"
            leave-active-class="transition duration-200"
            leave-to-class="opacity-0"
          >
            <NuxtLink
              :key="active.id"
              :to="`/juego/${active.slug}`"
              tabindex="-1"
              class="[grid-area:1/1]"
            >
              <img
                :src="igdbImage(active.cover_image_id, 'cover_big') ?? undefined"
                :alt="`Portada de ${active.name}`"
                class="aspect-[3/4] w-full object-cover"
              >
            </NuxtLink>
          </Transition>
        </UiNeonFrame>
        <div
          class="mt-6 flex justify-center gap-2"
          role="tablist"
          aria-label="Elegir destacado"
        >
          <button
            v-for="(game, index) in games"
            :key="game.id"
            type="button"
            role="tab"
            class="h-1.5 rounded-full transition-all"
            :class="index === activeIndex ? 'w-8 bg-neon shadow-[0_0_10px_var(--neon)]' : 'w-3 bg-white/20 hover:bg-white/40'"
            :aria-selected="index === activeIndex"
            :aria-label="game.name"
            @click="select(index)"
          />
        </div>
      </div>
    </div>
  </section>
</template>
