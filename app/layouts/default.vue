<template>
  <div class="flex min-h-dvh flex-col">
    <a
      href="#contenido"
      class="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2"
    >Saltar al contenido</a>
    <LayoutAppHeader />
    <main
      id="contenido"
      class="flex-1"
    >
      <slot />
    </main>
    <LayoutAppFooter />
  </div>
</template>
