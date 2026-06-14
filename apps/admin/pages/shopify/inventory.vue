<script setup lang="ts">
import {
  ReloadOutlined,
  SyncOutlined,
  InboxOutlined,
  CheckCircleOutlined,
  WarningOutlined,
} from '@antdv-next/icons'
import type { TableProps } from 'antdv-next'
import { usePagination, useRequest } from 'alova/client'
import { useAccess } from '@/composables/access'
import { useApp } from '@/composables/app'
import {
  getInventoryMethod,
  getShopifyStoresMethod,
  syncAllInventoryMethod,
  syncInventoryItemMethod,
} from '@apps/admin/api/system/shopify'
import {
  SYNC_STATUS_COLORS,
  SYNC_STATUS_LABELS,
  type InventoryItem,
} from '@apps/admin/types/shopify'

defineOptions({ name: 'AdminShopifyInventoryPage' })

definePage({
  meta: {
    title: '库存同步',
  },
})

const { message, modal } = useApp()
const { hasAccess } = useAccess()

const searchForm = reactive<{
  keyword: string
  storeId: string
  syncStatus: '' | 'synced' | 'pending' | 'error'
}>({
  keyword: '',
  storeId: '',
  syncStatus: '',
})

const { data: storesData } = useRequest(() => getShopifyStoresMethod(), {
  immediate: true,
})

const { loading, data, total, pageSize, page, send, refresh } = usePagination(
  (p, size) =>
    getInventoryMethod({
      page: p,
      pageSize: size,
      keyword: searchForm.keyword || undefined,
      storeId: searchForm.storeId || undefined,
      syncStatus: searchForm.syncStatus || undefined,
    }),
  {
    total: response => response.data?.total ?? 0,
    data: response => response.data?.list ?? [],
    initialPage: 1,
    initialPageSize: 10,
  },
)

const items = computed<InventoryItem[]>(() => data.value ?? [])

const handleSearch = () => {
  page.value = 1
  send()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.storeId = ''
  searchForm.syncStatus = ''
  page.value = 1
  send()
}

function formatDate(dateStr?: string) {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  return `${d.getMonth() + 1}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

const { send: sendSyncAll, loading: syncAllLoading } = useRequest(() => syncAllInventoryMethod(), {
  immediate: false,
})

const { send: sendSyncItem, loading: syncItemLoading } = useRequest(
  (id: string) => syncInventoryItemMethod(id),
  { immediate: false },
)

const syncingItemId = shallowRef<string>()
const handleSyncItem = async (item: InventoryItem) => {
  syncingItemId.value = item.id
  try {
    const res = await sendSyncItem(item.id)
    if (res?.data) {
      message.success(`商品 ${item.productName} 库存同步完成`)
      refresh()
    }
  } finally {
    syncingItemId.value = undefined
  }
}

const handleSyncAll = async () => {
  const res = await sendSyncAll()
  if (res?.data) {
    message.success(`同步完成，共同步 ${res.data.total} 个商品`)
    refresh()
  }
}

const confirmSyncAll = () => {
  modal.confirm({
    title: '同步全部库存',
    content: `确定要同步 ${items.value.length} 个商品的库存吗？此操作可能需要几分钟。`,
    okText: '确认同步',
    cancelText: '取消',
    onOk: async () => {
      await handleSyncAll()
    },
  })
}

const statusOptions = [
  { label: SYNC_STATUS_LABELS.synced, value: 'synced' },
  { label: SYNC_STATUS_LABELS.pending, value: 'pending' },
  { label: SYNC_STATUS_LABELS.error, value: 'error' },
]

const statusIconMap: Record<string, typeof CheckCircleOutlined> = {
  synced: CheckCircleOutlined,
  pending: WarningOutlined,
  error: WarningOutlined,
}

const stats = computed(() => {
  const all = items.value
  if (!all.length) return { total: 0, synced: 0, pending: 0, error: 0 }
  return {
    total: all.length,
    synced: all.filter(i => i.syncStatus === 'synced').length,
    pending: all.filter(i => i.syncStatus === 'pending').length,
    error: all.filter(i => i.syncStatus === 'error').length,
  }
})

const columns: TableProps['columns'] = [
  { title: '商品', dataIndex: 'productName', width: 260, fixed: 'left' },
  { title: '店铺', dataIndex: 'storeName', width: 120 },
  { title: 'SKU', dataIndex: 'sku', width: 140 },
  { title: '价格', dataIndex: 'price', width: 100, align: 'right' },
  { title: 'Shopify 库存', dataIndex: 'shopifyInventory', width: 130, align: 'right' },
  { title: '本地库存', dataIndex: 'localInventory', width: 100, align: 'right' },
  { title: '可售', dataIndex: 'availableToSell', width: 100, align: 'right' },
  { title: '预留', dataIndex: 'reserved', width: 100, align: 'right' },
  { title: '同步状态', dataIndex: 'syncStatus', width: 100, align: 'center' },
  { title: '最后同步', dataIndex: 'lastSyncAt', width: 130 },
  {
    title: '操作',
    key: 'action',
    width: 120,
    fixed: 'right',
    align: 'center',
  },
]
</script>

<template>
  <page-container>
    <div class="bg-container mx-4 rounded px-4 py-4">
      <div class="flex justify-between items-center mb-3">
        <span class="text-lg font-bold">库存同步</span>
        <a-button
          v-if="hasAccess('shopify:inventory:sync')"
          type="primary"
          size="small"
          :loading="syncAllLoading"
          @click="confirmSyncAll"
        >
          <template #icon><SyncOutlined /></template>
          一键同步全部
        </a-button>
      </div>

      <!-- 统计摘要 -->
      <div class="grid grid-cols-2 md:grid-cols-4 gap-3 mb-4">
        <div class="bg-base rounded-lg p-3">
          <div class="text-xs text-text-secondary mb-1">商品总数</div>
          <div class="text-xl font-bold text-text">{{ stats.total }}</div>
        </div>
        <div class="bg-base rounded-lg p-3">
          <div class="text-xs text-text-secondary mb-1 flex items-center gap-1">
            <CheckCircleOutlined class="text-green-500" /> 已同步
          </div>
          <div class="text-xl font-bold text-green-600">{{ stats.synced }}</div>
        </div>
        <div class="bg-base rounded-lg p-3">
          <div class="text-xs text-text-secondary mb-1 flex items-center gap-1">
            <WarningOutlined class="text-blue-500" /> 待同步
          </div>
          <div class="text-xl font-bold text-blue-600">{{ stats.pending }}</div>
        </div>
        <div class="bg-base rounded-lg p-3">
          <div class="text-xs text-text-secondary mb-1 flex items-center gap-1">
            <WarningOutlined class="text-red-500" /> 失败
          </div>
          <div class="text-xl font-bold text-red-600">{{ stats.error }}</div>
        </div>
      </div>

      <a-form layout="inline" name="searchForm" @submit="handleSearch">
        <search-form-grid :item-col-props="{ xs: 24, md: 24, sm: 24, lg: 12, xl: 8 }">
          <search-form-grid-item>
            <a-form-item label="关键字" name="keyword">
              <a-input v-model:value="searchForm.keyword" placeholder="商品名 / SKU" allow-clear />
            </a-form-item>
          </search-form-grid-item>
          <search-form-grid-item>
            <a-form-item label="店铺" name="storeId">
              <a-select
                v-model:value="searchForm.storeId"
                :options="
                  (storesData?.data?.list ?? []).map((s: { id: string; name: string }) => ({
                    label: s.name,
                    value: s.id,
                  }))
                "
                placeholder="请选择"
                allow-clear
              />
            </a-form-item>
          </search-form-grid-item>
          <search-form-grid-item>
            <a-form-item label="同步状态" name="syncStatus">
              <a-select
                v-model:value="searchForm.syncStatus"
                :options="statusOptions"
                placeholder="请选择"
                allow-clear
              />
            </a-form-item>
          </search-form-grid-item>

          <template #actions>
            <a-button @click="handleReset">重置</a-button>
            <a-button html-type="submit" type="primary">搜索</a-button>
          </template>
        </search-form-grid>
      </a-form>
    </div>

    <div class="bg-container mx-4 mt-4 rounded px-4 pb-4">
      <a-table
        :columns="columns"
        :loading="loading"
        :data-source="items"
        :scroll="{ x: 1400, y: 500 }"
        :pagination="{ total, pageSize, current: page }"
      >
        <template #title>
          <div class="flex justify-between items-center">
            <span class="text-base font-semibold">商品列表</span>
            <a-button type="text" size="small" :loading="loading" @click="refresh()">
              <template #icon><ReloadOutlined /></template>
            </a-button>
          </div>
        </template>

        <template #bodyCell="{ record, column }">
          <template v-if="column.dataIndex === 'productName'">
            <div class="flex items-center gap-2">
              <InboxOutlined class="text-text-tertiary" />
              <span class="font-medium">{{ (record as InventoryItem).productName }}</span>
            </div>
          </template>
          <template v-else-if="column.dataIndex === 'price'">
            <span class="font-medium"
              >{{ (record as InventoryItem).currency }}
              {{ (record as InventoryItem).price.toFixed(2) }}</span
            >
          </template>
          <template v-else-if="column.dataIndex === 'shopifyInventory'">
            <span
              :class="
                (record as InventoryItem).shopifyInventory !==
                (record as InventoryItem).localInventory
                  ? 'text-amber-600 font-medium'
                  : ''
              "
            >
              {{ (record as InventoryItem).shopifyInventory }}
            </span>
          </template>
          <template v-else-if="column.dataIndex === 'syncStatus'">
            <a-tag :color="SYNC_STATUS_COLORS[(record as InventoryItem).syncStatus]">
              <component :is="statusIconMap[(record as InventoryItem).syncStatus]" />
              {{ SYNC_STATUS_LABELS[(record as InventoryItem).syncStatus] }}
            </a-tag>
          </template>
          <template v-else-if="column.dataIndex === 'lastSyncAt'">
            <span class="text-sm text-text-secondary">{{
              formatDate((record as InventoryItem).lastSyncAt)
            }}</span>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-button
              v-if="hasAccess('shopify:inventory:sync')"
              size="small"
              type="link"
              :loading="syncItemLoading"
              @click="handleSyncItem(record as InventoryItem)"
            >
              <template #icon><SyncOutlined /></template>
              同步
            </a-button>
          </template>
        </template>
      </a-table>
    </div>
  </page-container>
</template>
