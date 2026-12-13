<script setup lang="ts">
const { siteName } = useAppConfig()
const auth = useAuthStore()
const isMenuOpen = ref(false)
const route = useRoute()

/** Comes back to the current page after signing in (except from the auth pages themselves). */
const loginLink = computed(() => ['/entrar', '/registro'].includes(route.path)
  ? { path: '/entrar' }
  : { path: '/entrar', query: { redirect: route.fullPath } })

async function logout(): Promise<void> {
  await auth.logout()
  isMenuOpen.value = false
}

watch(() => route.fullPath, () => {
  isMenuOpen.value = false
})

const navigation = [
  { label: 'Inicio', to: '/' },
  { label: 'Explorar', to: '/buscar' },
  { label: 'Plataformas', to: '/#plataformas' },
  { label: 'Géneros', to: '/#generos' },
]
</script>

<template>
  <header class="glass sticky top-0 z-40 border-x-0 border-t-0">
    <div class="mx-auto flex h-16 max-w-7xl items-center gap-4 px-4 sm:px-6 lg:px-8">
      <NuxtLink
        to="/"
        class="flex shrink-0 items-center"
        :aria-label="`${siteName}, inicio`"
      >
        <UiSaveLogo
          icon-only
          glint
          class="h-9 w-auto sm:hidden"
        />
        <UiSaveLogo
          glint
          class="hidden h-10 w-auto sm:block"
        />
      </NuxtLink>

      <nav
        class="hidden items-center gap-1 lg:flex"
        aria-label="Principal"
      >
        <NuxtLink
          v-for="item in navigation"
          :key="item.to"
          :to="item.to"
          class="rounded-full px-3 py-1.5 font-display text-[11px] font-bold uppercase tracking-[0.16em] text-ink-muted transition hover:text-ink"
          active-class="!text-neon"
          exact-active-class="!text-neon"
        >
          {{ item.label }}
        </NuxtLink>
      </nav>

      <div class="ml-auto w-full max-w-md">
        <LayoutSearchBox />
      </div>

      <div
        v-if="auth.user"
        class="hidden shrink-0 items-center gap-1 rounded-full border border-line py-1 pr-1 pl-1 sm:flex"
      >
        <span
          class="grid size-7 place-items-center rounded-full font-pixel text-[9px] text-white uppercase"
          style="background: linear-gradient(135deg, var(--accent), var(--accent-2))"
          aria-hidden="true"
        >{{ auth.user.name.charAt(0) }}</span>
        <span class="max-w-28 truncate px-1.5 font-display text-[11px] font-bold tracking-wide">{{ auth.user.name }}</span>
        <button
          type="button"
          class="rounded-full px-2.5 py-1 font-display text-[10px] font-bold uppercase tracking-[0.16em] text-ink-muted transition hover:bg-white/5 hover:text-neon"
          @click="logout"
        >
          Salir
        </button>
      </div>
      <NuxtLink
        v-else
        :to="loginLink"
        class="hidden shrink-0 rounded-full border border-line px-4 py-2 font-display text-[11px] font-bold uppercase tracking-[0.16em] text-ink-muted transition hover:border-neon/60 hover:text-neon sm:block"
      >
        Entrar
      </NuxtLink>

      <NuxtLink
        to="/ajustes"
        class="hidden size-9 shrink-0 place-items-center rounded-full border border-line text-ink-muted transition hover:border-neon/60 hover:text-neon sm:grid"
        aria-label="Ajustes de apariencia"
        title="Apariencia"
      >
        <svg
          class="size-4"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          stroke-width="2"
          aria-hidden="true"
        ><circle
          cx="13.5"
          cy="6.5"
          r="1.5"
        /><circle
          cx="17.5"
          cy="10.5"
          r="1.5"
        /><circle
          cx="8.5"
          cy="7.5"
          r="1.5"
        /><circle
          cx="6.5"
          cy="12.5"
          r="1.5"
        /><path d="M12 2a10 10 0 0 0 0 20c1.1 0 2-.9 2-2 0-.5-.2-1-.5-1.3-.3-.4-.5-.8-.5-1.3 0-1.1.9-2 2-2h2.4A5.6 5.6 0 0 0 22 9.8C22 5.5 17.5 2 12 2Z" /></svg>
      </NuxtLink>

      <button
        type="button"
        class="grid size-9 shrink-0 place-items-center rounded-full border border-line text-ink-muted lg:hidden"
        :aria-expanded="isMenuOpen"
        aria-controls="mobile-menu"
        aria-label="Menú"
        @click="isMenuOpen = !isMenuOpen"
      >
        <span aria-hidden="true">{{ isMenuOpen ? '✕' : '☰' }}</span>
      </button>
    </div>

    <nav
      v-show="isMenuOpen"
      id="mobile-menu"
      class="border-t border-line px-4 py-3 lg:hidden"
      aria-label="Principal móvil"
    >
      <NuxtLink
        v-for="item in [...navigation, { label: 'Apariencia', to: '/ajustes' }]"
        :key="item.to"
        :to="item.to"
        class="block rounded-lg px-3 py-2.5 font-display text-xs font-bold uppercase tracking-[0.16em] text-ink-muted hover:bg-white/5 hover:text-neon"
      >
        {{ item.label }}
      </NuxtLink>
      <div class="mt-2 border-t border-line pt-2">
        <button
          v-if="auth.user"
          type="button"
          class="block w-full rounded-lg px-3 py-2.5 text-left font-display text-xs font-bold uppercase tracking-[0.16em] text-ink-muted hover:bg-white/5 hover:text-neon"
          @click="logout"
        >
          Salir ({{ auth.user.name }})
        </button>
        <NuxtLink
          v-else
          :to="loginLink"
          class="block rounded-lg px-3 py-2.5 font-display text-xs font-bold uppercase tracking-[0.16em] text-neon hover:bg-white/5"
        >
          Entrar
        </NuxtLink>
      </div>
    </nav>
  </header>
</template>
