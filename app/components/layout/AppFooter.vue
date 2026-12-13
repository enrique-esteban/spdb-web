<script setup lang="ts">
const { siteName, tagline } = useAppConfig()
const year = new Date().getFullYear()
</script>

<template>
  <footer class="mt-24 border-t border-line">
    <div class="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
      <div>
        <p>
          <UiSaveLogo class="h-8 w-auto" />
          <span class="sr-only">{{ siteName }}</span>
        </p>
        <p class="mt-2 text-sm text-ink-faint">
          {{ tagline }}
        </p>
      </div>
      <p class="text-xs text-ink-faint">
        Datos de juegos cortesía de
        <a
          href="https://www.igdb.com"
          target="_blank"
          rel="noopener"
          class="text-ink-muted underline-offset-4 hover:text-neon hover:underline"
        >IGDB</a>.
        © {{ year }} {{ siteName }}
      </p>
      <p class="font-pixel text-[8px] uppercase text-ink-faint">
        Insert coin to continue
      </p>
    </div>
  </footer>
</template>
