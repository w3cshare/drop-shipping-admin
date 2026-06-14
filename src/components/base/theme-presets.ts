/**
 * 主题预设配置
 * 提供多种风格主题：暗黑、MUI、shadcn、卡通、插画、Bootstrap拟物化、玻璃、极客等
 */
import type { ConfigProviderProps } from 'antdv-next'
import { theme as antTheme } from 'antdv-next'

// 主题算法
const { darkAlgorithm, defaultAlgorithm, compactAlgorithm } = antTheme

// 预设主题类型
export type ThemePreset = 'default' | 'dark' | 'mui' | 'shadcn' | 'cartoon' | 'illustration' | 'skeuomorphic' | 'glass' | 'geek'

/**
 * 主题预设接口
 */
export interface ThemePresetConfig {
  /** 主题 ID */
  id: ThemePreset
  /** 主题名称 */
  name: string
  /** 主题描述 */
  description: string
  /** 算法配置 */
  algorithm?: typeof darkAlgorithm | typeof defaultAlgorithm
  /** 主题 token */
  token: Record<string, unknown>
}

/**
 * 默认主题（浅色）
 */
const defaultPreset: ThemePresetConfig = {
  id: 'default',
  name: '默认主题',
  description: '简洁现代的默认浅色主题',
  token: {
    colorPrimary: '#1677ff',
    borderRadius: 6,
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
  },
}

/**
 * 暗黑主题
 */
const darkPreset: ThemePresetConfig = {
  id: 'dark',
  name: '暗黑主题',
  description: '护眼的深色模式，适合夜间使用',
  algorithm: darkAlgorithm,
  token: {
    colorPrimary: '#1668dc',
    borderRadius: 6,
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
  },
}

/**
 * MUI 风格主题
 * 参考 Material Design 的色彩系统和圆角设计
 */
const muiPreset: ThemePresetConfig = {
  id: 'mui',
  name: 'MUI 风格',
  description: '类似 Material Design 的设计风格，干净利落',
  token: {
    colorPrimary: '#1976d2',
    colorSuccess: '#2e7d32',
    colorWarning: '#ed6c02',
    colorError: '#d32f2f',
    colorInfo: '#0288d1',
    borderRadius: 4,
    fontFamily: "'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    controlHeight: 36,
  },
}

/**
 * shadcn 风格主题
 * 参考 shadcn/ui 的柔和色彩和精致边框
 */
const shadcnPreset: ThemePresetConfig = {
  id: 'shadcn',
  name: 'shadcn 风格',
  description: '现代柔和的设计风格，类似 Tailwind CSS 生态',
  token: {
    colorPrimary: '#09090b',
    colorSuccess: '#16a34a',
    colorWarning: '#ca8a04',
    colorError: '#dc2626',
    colorInfo: '#0ea5e9',
    borderRadius: 8,
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    borderRadiusLG: 12,
    borderRadiusSM: 6,
    boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1), 0 1px 2px -1px rgb(0 0 0 / 0.1)',
    boxShadowSecondary: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
  },
}

/**
 * 卡通风格主题
 * 明亮的色彩，圆润的边角，适合年轻化的产品
 */
const cartoonPreset: ThemePresetConfig = {
  id: 'cartoon',
  name: '卡通风格',
  description: '色彩明亮、圆润可爱，适合年轻化产品',
  token: {
    colorPrimary: '#ff6b9d',
    colorSuccess: '#52c41a',
    colorWarning: '#faad14',
    colorError: '#ff4d4f',
    colorInfo: '#13c2c2',
    borderRadius: 16,
    borderRadiusLG: 20,
    borderRadiusSM: 12,
    fontFamily: "'Nunito', 'Comic Sans MS', cursive, sans-serif",
    controlHeight: 40,
    fontSize: 15,
    boxShadow: '0 4px 12px rgba(255, 107, 157, 0.15)',
    boxShadowSecondary: '0 8px 24px rgba(255, 107, 157, 0.2)',
  },
}

/**
 * 插画风格主题
 * 文艺、清新，适合创意类项目
 */
const illustrationPreset: ThemePresetConfig = {
  id: 'illustration',
  name: '插画风格',
  description: '文艺清新，类似 Notion/Figma 的优雅风格',
  token: {
    colorPrimary: '#6366f1',
    colorSuccess: '#10b981',
    colorWarning: '#f59e0b',
    colorError: '#ef4444',
    colorInfo: '#8b5cf6',
    borderRadius: 8,
    borderRadiusLG: 16,
    borderRadiusSM: 6,
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    boxShadow: '0 1px 2px 0 rgb(0 0 0 / 0.05)',
    boxShadowSecondary: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)',
  },
}

/**
 * Bootstrap 拟物化风格主题
 * 厚重的阴影，鲜明的边框，强对比
 */
const skeuomorphicPreset: ThemePresetConfig = {
  id: 'skeuomorphic',
  name: 'Bootstrap 拟物化',
  description: '类 Bootstrap 的拟物化设计，厚重质感',
  algorithm: compactAlgorithm,
  token: {
    colorPrimary: '#0d6efd',
    colorSuccess: '#198754',
    colorWarning: '#ffc107',
    colorError: '#dc3545',
    colorInfo: '#0dcaf0',
    borderRadius: 4,
    fontFamily: "-apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, 'Helvetica Neue', Arial, sans-serif",
    controlHeight: 38,
    lineWidth: 2,
    boxShadow: '0 1px 3px rgba(0,0,0,.12), 0 1px 2px rgba(0,0,0,.24)',
    boxShadowSecondary: '0 3px 6px rgba(0,0,0,.15), 0 2px 4px rgba(0,0,0,.12)',
  },
}

/**
 * 玻璃风格主题
 * 半透明背景，毛玻璃效果，现代感
 */
const glassPreset: ThemePresetConfig = {
  id: 'glass',
  name: '玻璃风格',
  description: '毛玻璃半透明效果，现代科技感',
  token: {
    colorPrimary: '#3b82f6',
    colorSuccess: '#22c55e',
    colorWarning: '#f59e0b',
    colorError: '#ef4444',
    colorInfo: '#06b6d4',
    borderRadius: 12,
    borderRadiusLG: 16,
    borderRadiusSM: 8,
    fontFamily: "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    colorBgContainer: 'rgba(255, 255, 255, 0.7)',
    colorBgElevated: 'rgba(255, 255, 255, 0.85)',
    boxShadow: '0 8px 32px rgba(31, 38, 135, 0.15)',
    boxShadowSecondary: '0 8px 32px rgba(31, 38, 135, 0.25)',
  },
}

/**
 * 极客风格主题
 * 深色系，绿色或紫色主色调，代码感强
 */
const geekPreset: ThemePresetConfig = {
  id: 'geek',
  name: '极客风格',
  description: '代码风深色主题，适合开发者',
  algorithm: darkAlgorithm,
  token: {
    colorPrimary: '#00ff88',
    colorSuccess: '#00d26a',
    colorWarning: '#ffb800',
    colorError: '#ff4757',
    colorInfo: '#00d4ff',
    borderRadius: 4,
    fontFamily: "'JetBrains Mono', 'Fira Code', 'SF Mono', Consolas, monospace",
    fontSize: 14,
    colorBgContainer: '#1a1a2e',
    colorBgElevated: '#16213e',
    colorBgLayout: '#0f0f23',
    boxShadow: '0 0 10px rgba(0, 255, 136, 0.1)',
    boxShadowSecondary: '0 0 20px rgba(0, 255, 136, 0.15)',
  },
}

/**
 * 所有主题预设
 */
export const themePresets: ThemePresetConfig[] = [
  defaultPreset,
  darkPreset,
  muiPreset,
  shadcnPreset,
  cartoonPreset,
  illustrationPreset,
  skeuomorphicPreset,
  glassPreset,
  geekPreset,
]

/**
 * 根据 ID 获取主题预设
 */
export function getThemePreset(id: ThemePreset): ThemePresetConfig {
  return themePresets.find(p => p.id === id) ?? defaultPreset
}

/**
 * 组合主题配置
 */
export function createThemeConfig(preset: ThemePresetConfig): ConfigProviderProps['theme'] {
  const config: ConfigProviderProps['theme'] = {
    ...(preset.algorithm ? { algorithm: preset.algorithm } : {}),
    token: preset.token,
  }
  return config
}

/**
 * 获取主题预设列表（用于 UI 选择）
 */
export function getThemePresetOptions() {
  return themePresets.map(p => ({
    value: p.id,
    label: p.name,
    description: p.description,
  }))
}
