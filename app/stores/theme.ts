import { defineStore } from 'pinia'

export interface AccentPreset {
  id: string
  name: string
  /** Main UI colour (buttons, highlights, background tint). */
  accent: string
  /** Secondary colour used in gradients. */
  accent2: string
}

export interface NeonPreset {
  id: string
  name: string
  color: string
}

export const ACCENT_PRESETS: AccentPreset[] = [
  { id: 'lila', name: 'Lila arcade', accent: '#a855f7', accent2: '#6d4aff' },
  { id: 'violeta', name: 'Violeta', accent: '#7c5cff', accent2: '#3b2bd9' },
  { id: 'magenta', name: 'Magenta', accent: '#ec4899', accent2: '#9d174d' },
  { id: 'cian', name: 'Cian', accent: '#22b8e6', accent2: '#1d4ed8' },
  { id: 'verde', name: 'Verde', accent: '#22c55e', accent2: '#0f766e' },
  { id: 'ambar', name: 'Ámbar', accent: '#f59e0b', accent2: '#c2410c' },
]

export const NEON_PRESETS: NeonPreset[] = [
  { id: 'cian', name: 'Cian', color: '#2ad5ff' },
  { id: 'magenta', name: 'Magenta', color: '#ff2bd6' },
  { id: 'lila', name: 'Lila', color: '#b26bff' },
  { id: 'verde', name: 'Verde matrix', color: '#39ff88' },
  { id: 'amarillo', name: 'Amarillo', color: '#ffd200' },
  { id: 'rojo', name: 'Rojo', color: '#ff3b5c' },
]

export interface ThemePreferences {
  accent: string
  neon: string
}

export const DEFAULT_THEME: ThemePreferences = { accent: 'lila', neon: 'cian' }

/**
 * User colour preferences. Stored in a cookie so the server renders the right colours
 * on the first paint (no flash). Later this will also be synced with the user profile.
 */
export const useThemeStore = defineStore('theme', () => {
  const preferences = useCookie<ThemePreferences>('sp-theme', {
    default: () => ({ ...DEFAULT_THEME }),
    maxAge: 60 * 60 * 24 * 365,
    sameSite: 'lax',
  })

  const accent = computed(() => ACCENT_PRESETS.find(preset => preset.id === preferences.value.accent) ?? ACCENT_PRESETS[0]!)
  const neon = computed(() => NEON_PRESETS.find(preset => preset.id === preferences.value.neon) ?? NEON_PRESETS[0]!)

  /** Inline style for <html>: the CSS variables read by main.css. */
  const cssVariables = computed(() => `--accent:${accent.value.accent};--accent-2:${accent.value.accent2};--neon:${neon.value.color}`)

  function setAccent(id: string): void {
    if (ACCENT_PRESETS.some(preset => preset.id === id)) {
      preferences.value = { ...preferences.value, accent: id }
    }
  }

  function setNeon(id: string): void {
    if (NEON_PRESETS.some(preset => preset.id === id)) {
      preferences.value = { ...preferences.value, neon: id }
    }
  }

  function reset(): void {
    preferences.value = { ...DEFAULT_THEME }
  }

  return { preferences, accent, neon, cssVariables, setAccent, setNeon, reset }
})
