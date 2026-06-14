import type { ConfigProviderProps } from 'antdv-next'
import {
  getThemePreset,
  createThemeConfig,
  type ThemePreset,
} from './theme-presets'
import { useDarkMode } from '@/composables/dark.ts'

export function useTheme() {
  const { isDark } = useDarkMode()

  const theme = shallowRef<ConfigProviderProps['theme']>({
    zeroRuntime: true,
  })

  // 当前主题预设 ID
  const currentPresetId = ref<ThemePreset>('default')

  watch(
    isDark,
    () => {
      // 如果当前是暗黑主题，自动切换
      if (isDark.value && currentPresetId.value !== 'dark') {
        currentPresetId.value = 'dark'
      }
    },
    {
      immediate: true,
    },
  )

  // 监听主题预设变化
  watch(
    currentPresetId,
    (id) => {
      const preset = getThemePreset(id)
      theme.value = createThemeConfig(preset) ?? { zeroRuntime: true }
    },
    {
      immediate: true,
    },
  )

  // 设置主题预设
  function setThemePreset(id: ThemePreset) {
    currentPresetId.value = id
  }

  // 获取当前主题名称
  const currentThemeName = computed(() => getThemePreset(currentPresetId.value).name)

  return {
    theme,
    currentPresetId,
    currentThemeName,
    setThemePreset,
  }
}
