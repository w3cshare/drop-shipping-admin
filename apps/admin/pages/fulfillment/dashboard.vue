<script setup lang="ts">
import {
  ReloadOutlined,
  ShoppingCartOutlined,
  ClockCircleOutlined,
  RocketOutlined,
  CheckCircleOutlined,
  RiseOutlined,
  ThunderboltOutlined,
  StockOutlined,
  InboxOutlined,
  ShopOutlined,
} from '@antdv-next/icons'
import { useRequest } from 'alova/client'
import { useAccess } from '@/composables/access'
import {
  getFulfillmentStatsMethod,
  getRecentActivityMethod,
  getWarehouseStatusMethod,
} from '@apps/admin/api/system/order'
import type { FulfillmentStats } from '@apps/admin/types/order'
import { ORDER_STATUS_COLORS, ORDER_STATUS_LABELS } from '@apps/admin/types/order'

defineOptions({ name: 'AdminFulfillmentDashboardPage' })

definePage({
  meta: {
    title: '履约看板',
  },
})

const { hasAccess } = useAccess()
const router = useRouter()

const { data: statsData } = useRequest(() => getFulfillmentStatsMethod(), {
  immediate: true,
})

const { data: activityData, loading: activityLoading } = useRequest(
  () => getRecentActivityMethod(),
  {
    immediate: true,
  },
)

const { data: warehouseData, loading: warehouseLoading } = useRequest(
  () => getWarehouseStatusMethod(),
  {
    immediate: true,
  },
)

const stats = computed<FulfillmentStats | undefined>(() => statsData.value?.data)
const activities = computed(() => activityData.value?.data ?? [])
const warehouses = computed(() => warehouseData.value?.data ?? [])

function formatPercent(p: number) {
  return `${(p * 100).toFixed(0)}%`
}

function formatDate(dateStr?: string) {
  if (!dateStr) return ''
  const d = new Date(dateStr)
  const now = new Date()
  const diff = Math.floor((now.getTime() - d.getTime()) / 1000 / 60)
  if (diff < 60) return `${diff} 分钟前`
  if (diff < 60 * 24) return `${Math.floor(diff / 60)} 小时前`
  return `${Math.floor(diff / (60 * 24))} 天前`
}

function getActivityIconComponent(type: string) {
  const map: Record<string, unknown> = {
    ship: RocketOutlined,
    audit: CheckCircleOutlined,
    sync: ReloadOutlined,
    pick: StockOutlined,
    complete: CheckCircleOutlined,
    dropship: ShopOutlined,
  }
  return map[type] ?? ThunderboltOutlined
}

const maxTrend = computed(() => Math.max(...(stats.value?.weeklyOrdersTrend ?? [0]), 1))
</script>

<template>
  <page-container>
    <div class="space-y-4 px-4">
      <!-- 顶部指标卡片 -->
      <!-- <div class="flex items-center justify-between mb-2">
        <h2 class="text-xl font-semibold text-text">履约总览</h2>
        <a-button size="small" @click="reloadStats()">
          <template #icon><ReloadOutlined /></template>
          刷新数据
        </a-button>
      </div> -->

      <a-row :gutter="[16, 16]">
        <a-col :span="24" :sm="12" :md="8" :lg="6" :xl="4">
          <a-card variant="borderless" class="h-full">
            <div class="flex items-center justify-between mb-2">
              <span class="text-sm text-text-secondary">今日订单</span>
              <ShoppingCartOutlined class="text-lg text-blue-500" />
            </div>
            <div class="text-3xl font-bold text-text">
              {{ stats?.todayOrders ?? 0 }}
            </div>
            <div class="text-xs text-text-secondary mt-1">较昨日 +12%</div>
          </a-card>
        </a-col>
        <a-col :span="24" :sm="12" :md="8" :lg="6" :xl="4">
          <a-card variant="borderless" class="h-full">
            <div class="flex items-center justify-between mb-2">
              <span class="text-sm text-text-secondary">待审核</span>
              <ClockCircleOutlined class="text-lg text-amber-500" />
            </div>
            <div class="text-3xl font-bold text-text">
              {{ stats?.pendingAudit ?? 0 }}
            </div>
            <div class="text-xs text-text-secondary mt-1">需尽快处理</div>
          </a-card>
        </a-col>
        <a-col :span="24" :sm="12" :md="8" :lg="6" :xl="4">
          <a-card variant="borderless" class="h-full">
            <div class="flex items-center justify-between mb-2">
              <span class="text-sm text-text-secondary">待发货</span>
              <RocketOutlined class="text-lg text-cyan-500" />
            </div>
            <div class="text-3xl font-bold text-text">
              {{ stats?.pendingShip ?? 0 }}
            </div>
            <div class="text-xs text-text-secondary mt-1">出库仓库: 上海/深圳</div>
          </a-card>
        </a-col>
        <a-col :span="24" :sm="12" :md="8" :lg="6" :xl="4">
          <a-card variant="borderless" class="h-full">
            <div class="flex items-center justify-between mb-2">
              <span class="text-sm text-text-secondary">今日发货</span>
              <InboxOutlined class="text-lg text-green-500" />
            </div>
            <div class="text-3xl font-bold text-text">
              {{ stats?.shippedToday ?? 0 }}
            </div>
            <div class="text-xs text-text-secondary mt-1">
              发货率 {{ formatPercent(stats?.shippingRate ?? 0) }}
            </div>
          </a-card>
        </a-col>
        <a-col :span="24" :sm="12" :md="8" :lg="6" :xl="4">
          <a-card variant="borderless" class="h-full">
            <div class="flex items-center justify-between mb-2">
              <span class="text-sm text-text-secondary">准时率</span>
              <RiseOutlined class="text-lg text-purple-500" />
            </div>
            <div class="text-3xl font-bold text-text">
              {{ formatPercent(stats?.onTimeRate ?? 0) }}
            </div>
            <div class="text-xs text-text-secondary mt-1">
              平均履约 {{ stats?.avgFulfillmentHours ?? 0 }} 小时
            </div>
          </a-card>
        </a-col>
        <a-col :span="24" :sm="12" :md="8" :lg="6" :xl="4">
          <a-card variant="borderless" class="h-full">
            <div class="flex items-center justify-between mb-2">
              <span class="text-sm text-text-secondary">今日完成</span>
              <CheckCircleOutlined class="text-lg text-emerald-500" />
            </div>
            <div class="text-3xl font-bold text-text">
              {{ stats?.completedToday ?? 0 }}
            </div>
            <div class="text-xs text-text-secondary mt-1">签收确认</div>
          </a-card>
        </a-col>
      </a-row>

      <a-row :gutter="[16, 16]">
        <!-- 订单趋势与状态分布 -->
        <a-col :span="24" :lg="16">
          <a-card
            title="近 7 日订单趋势"
            variant="borderless"
            class="bg-container border border-border rounded-lg h-full"
          >
            <div class="flex items-end justify-around h-48 gap-3 px-4">
              <div
                v-for="(value, idx) in stats?.weeklyOrdersTrend ?? []"
                :key="idx"
                class="flex-1 flex flex-col items-center gap-2"
              >
                <div
                  class="w-full bg-primary/20 rounded-t transition-all hover:bg-primary/40"
                  :style="{ height: `${(value / maxTrend) * 100 * 0.8 + 20}%` }"
                >
                  <div class="bg-primary w-full rounded-t" :style="{ height: '100%' }" />
                </div>
                <div class="text-xs text-text-secondary font-medium">
                  {{ value }}
                </div>
                <div class="text-xs text-text-tertiary">
                  {{ ['一', '二', '三', '四', '五', '六', '日'][idx] }}
                </div>
              </div>
            </div>
          </a-card>
        </a-col>

        <a-col :span="24" :lg="8">
          <a-card
            title="状态分布"
            variant="borderless"
            class="bg-container border border-border rounded-lg h-full"
          >
            <div class="space-y-3 px-2">
              <div
                v-for="item in stats?.statusDistribution ?? []"
                :key="item.status"
                class="flex items-center gap-3"
              >
                <a-tag
                  :color="ORDER_STATUS_COLORS[item.status]"
                  class="min-w-20 text-center text-xs"
                >
                  {{ ORDER_STATUS_LABELS[item.status] }}
                </a-tag>
                <div class="flex-1 bg-border rounded-full h-2 overflow-hidden">
                  <div
                    class="h-full bg-primary rounded-full transition-all"
                    :style="{
                      width: `${(item.count / (stats?.statusDistribution?.reduce((a, b) => a + b.count, 0) ?? 1)) * 100}%`,
                    }"
                  />
                </div>
                <div class="text-sm text-text w-12 text-right">
                  {{ item.count }}
                </div>
              </div>
            </div>
          </a-card>
        </a-col>
      </a-row>

      <a-row :gutter="[16, 16]">
        <!-- 仓库状态 -->
        <a-col :span="24" :lg="14">
          <a-card
            title="仓库状态"
            variant="borderless"
            class="bg-container border border-border rounded-lg h-full"
          >
            <a-spin
              v-if="warehouseLoading && warehouses.length === 0"
              size="large"
              tip="加载中..."
            />
            <a-row :gutter="[12, 12]" v-else>
              <a-col v-for="wh in warehouses" :key="wh.id" :span="24" :sm="12">
                <div
                  class="border border-border rounded-lg p-4 hover:border-primary/40 transition-colors"
                >
                  <div class="flex items-center justify-between mb-3">
                    <span class="font-semibold text-text">{{ wh.name }}</span>
                    <span class="text-xs text-text-secondary">{{ wh.location }}</span>
                  </div>
                  <div class="space-y-2 text-sm">
                    <div class="flex justify-between">
                      <span class="text-text-secondary">容量</span>
                      <span class="font-medium">{{ wh.used }} / {{ wh.capacity }}</span>
                    </div>
                    <div class="w-full h-1.5 bg-border rounded-full overflow-hidden">
                      <div
                        class="h-full bg-primary rounded-full"
                        :style="{ width: `${(wh.used / wh.capacity) * 100}%` }"
                      />
                    </div>
                    <div class="grid grid-cols-3 gap-2 pt-2 mt-2 border-t border-border">
                      <div class="text-center">
                        <div class="text-lg font-semibold text-amber-500">
                          {{ wh.picking }}
                        </div>
                        <div class="text-xs text-text-secondary">拣货中</div>
                      </div>
                      <div class="text-center">
                        <div class="text-lg font-semibold text-blue-500">
                          {{ wh.packing }}
                        </div>
                        <div class="text-xs text-text-secondary">打包中</div>
                      </div>
                      <div class="text-center">
                        <div class="text-lg font-semibold text-cyan-500">
                          {{ wh.pendingShip }}
                        </div>
                        <div class="text-xs text-text-secondary">待发货</div>
                      </div>
                    </div>
                  </div>
                </div>
              </a-col>
            </a-row>
          </a-card>
        </a-col>

        <!-- 最近动态 -->
        <a-col :span="24" :lg="10">
          <a-card
            title="最近动态"
            variant="borderless"
            class="bg-container border border-border rounded-lg h-full"
          >
            <a-spin
              v-if="activityLoading && activities.length === 0"
              size="large"
              tip="加载中..."
            />
            <div class="space-y-2">
              <div
                v-for="(item, idx) in activities.slice(0, 8)"
                :key="idx"
                class="flex items-start gap-3 p-3 rounded-lg hover:bg-base transition-colors"
              >
                <div
                  class="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-primary text-sm flex-shrink-0"
                >
                  <component :is="getActivityIconComponent(item.type)" />
                </div>
                <div class="flex-1 min-w-0">
                  <div class="text-sm font-medium text-text truncate">
                    {{ item.title }}
                  </div>
                  <div class="text-xs text-text-secondary mt-0.5">
                    {{ item.description }}
                  </div>
                </div>
                <div class="text-xs text-text-tertiary flex-shrink-0">
                  {{ formatDate(item.timestamp) }}
                </div>
              </div>
              <div
                v-if="activities.length === 0 && !activityLoading"
                class="text-center py-8 text-text-secondary text-sm"
              >
                暂无动态
              </div>
            </div>
          </a-card>
        </a-col>
      </a-row>

      <div class="flex items-center justify-center gap-4 py-4">
        <a-button type="link" @click="router.push('/admin/orders/list')">
          <template #icon><ShoppingCartOutlined /></template>
          查看所有订单
        </a-button>
        <a-button
          v-if="hasAccess('shopify:push')"
          type="link"
          @click="router.push('/admin/shopify/dropship')"
        >
          <template #icon><ShopOutlined /></template>
          代发订单处理
        </a-button>
      </div>
    </div>
  </page-container>
</template>
