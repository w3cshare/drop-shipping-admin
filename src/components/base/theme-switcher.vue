<script setup lang="ts">
import {
  themePresets,
  getThemePreset,
  type ThemePreset,
} from './theme-presets'
import { useApp } from '@/composables/app'

const props = defineProps<{
  modelValue?: ThemePreset
}>()

const emit = defineEmits<{
  'update:modelValue': [value: ThemePreset]
}>()

const { message } = useApp()

const handleThemeChange = (value: ThemePreset) => {
  emit('update:modelValue', value)
  message.success(`已切换到「${getThemePreset(value).name}」`)
}
</script>

<template>
  <a-drawer
    title="切换主题"
    placement="right"
    :width="360"
    :open="true"
    class="theme-switcher-drawer"
  >
    <div class="theme-list">
      <div
        v-for="preset in themePresets"
        :key="preset.id"
        class="theme-item"
        :class="{ active: preset.id === modelValue }"
        @click="handleThemeChange(preset.id)"
      >
        <div class="theme-preview">
          <div class="preview-colors">
            <span
              class="color-dot"
              :style="{ background: preset.token.colorPrimary as string }"
            />
            <span
              class="color-dot"
              :style="{ background: preset.token.colorSuccess as string }"
            />
            <span
              class="color-dot"
              :style="{ background: preset.token.colorWarning as string }"
            />
            <span
              class="color-dot"
              :style="{ background: preset.token.colorError as string }"
            />
          </div>
          <div
            class="preview-card"
            :style="{ borderRadius: `${preset.token.borderRadius}px` }"
          >
            <div
              class="preview-header"
              :style="{
                background: preset.algorithm ? '#333' : (preset.token.colorPrimary as string),
                borderRadius: `${preset.token.borderRadius}px ${preset.token.borderRadius}px 0 0`,
              }"
            />
            <div class="preview-body">
              <div class="preview-line short" />
              <div class="preview-line" />
              <div class="preview-line" />
            </div>
          </div>
        </div>
        <div class="theme-info">
          <div class="theme-name">{{ preset.name }}</div>
          <div class="theme-desc">{{ preset.description }}</div>
        </div>
        <div v-if="preset.id === modelValue" class="theme-check">
          <CheckCircleFilled class="text-primary" />
        </div>
      </div>
    </div>
  </a-drawer>
</template>

<style scoped>
.theme-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.theme-item {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 12px;
  border: 2px solid transparent;
  border-radius: 12px;
  cursor: pointer;
  transition: all 0.2s ease;
  background: var(--ant-color-bg-container);
}

.theme-item:hover {
  border-color: var(--ant-color-primary-border-hover);
  background: var(--ant-color-bg-elevated);
}

.theme-item.active {
  border-color: var(--ant-color-primary);
  background: var(--ant-color-primary-bg);
}

.theme-preview {
  flex-shrink: 0;
}

.preview-colors {
  display: flex;
  gap: 4px;
  margin-bottom: 8px;
}

.color-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
}

.preview-card {
  width: 64px;
  height: 44px;
  border: 1px solid var(--ant-color-border);
  overflow: hidden;
  background: var(--ant-color-bg-container);
}

.preview-header {
  height: 12px;
}

.preview-body {
  padding: 6px;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.preview-line {
  height: 4px;
  background: var(--ant-color-border);
  border-radius: 2px;
}

.preview-line.short {
  width: 60%;
}

.theme-info {
  flex: 1;
  min-width: 0;
}

.theme-name {
  font-weight: 500;
  color: var(--ant-color-text);
  margin-bottom: 2px;
}

.theme-desc {
  font-size: 12px;
  color: var(--ant-color-text-secondary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.theme-check {
  flex-shrink: 0;
  font-size: 20px;
}
</style>
