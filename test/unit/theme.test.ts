import { createPinia, setActivePinia } from 'pinia'
import { beforeEach, describe, expect, it } from 'vitest'
import { DEFAULT_THEME, useThemeStore } from '~/stores/theme'

describe('theme store', () => {
  beforeEach(() => {
    setActivePinia(createPinia())
    useThemeStore().reset()
  })

  it('exposes the default colours as CSS variables', () => {
    const theme = useThemeStore()

    expect(theme.preferences).toEqual(DEFAULT_THEME)
    expect(theme.cssVariables).toBe('--accent:#a855f7;--accent-2:#6d4aff;--neon:#2ad5ff')
  })

  it('switches accent and neon presets', () => {
    const theme = useThemeStore()

    theme.setAccent('magenta')
    theme.setNeon('verde')

    expect(theme.cssVariables).toBe('--accent:#ec4899;--accent-2:#9d174d;--neon:#39ff88')
  })

  it('ignores unknown preset ids', () => {
    const theme = useThemeStore()

    theme.setAccent('rainbow')
    theme.setNeon('ultraviolet')

    expect(theme.preferences).toEqual(DEFAULT_THEME)
  })
})
