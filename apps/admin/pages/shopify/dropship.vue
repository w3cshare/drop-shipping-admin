<script setup lang="ts">
import {
  ReloadOutlined,
  RocketOutlined,
  SyncOutlined,
  EnvironmentOutlined,
} from '@antdv-next/icons'
import type { TableProps } from 'antdv-next'
import { usePagination, useRequest } from 'alova/client'
import { useAccess } from '@/composables/access'
import { useApp } from '@/composables/app'
import {
  getDropshipOrdersMethod,
  getShopifyStoresMethod,
  pushDropshipOrderMethod,
  shipDropshipOrderMethod,
} from '@apps/admin/api/system/shopify'
import {
  DROPSHIP_STATUS,
  DROPSHIP_STATUS_COLORS,
  DROPSHIP_STATUS_LABELS,
  type DropshipOrder,
  type DropshipStatus,
} from '@apps/admin/types/shopify'

defineOptions({ name: 'AdminShopifyDropshipPage' })

definePage({
  meta: {
    title: '代发订单',
  },
})

const { message, modal } = useApp()
const { hasAccess } = useAccess()

const searchForm = reactive<{
  keyword: string
  status: DropshipStatus | ''
  storeId: string
}>({
  keyword: '',
  status: '',
  storeId: '',
})

const { data: storesData } = useRequest(() => getShopifyStoresMethod(), {
  immediate: true,
})

const { loading, data, total, pageSize, page, send, refresh } = usePagination(
  (p, size) =>
    getDropshipOrdersMethod({
      page: p,
      pageSize: size,
      keyword: searchForm.keyword || undefined,
      status: searchForm.status || undefined,
      storeId: searchForm.storeId || undefined,
    }),
  {
    total: response => response.data?.total ?? 0,
    data: response => response.data?.list ?? [],
    initialPage: 1,
    initialPageSize: 10,
  },
)

const handleSearch = () => {
  page.value = 1
  send()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = ''
  searchForm.storeId = ''
  page.value = 1
  send()
}

function formatDate(dateStr?: string) {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  return `${d.getMonth() + 1}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

const statusOptions: { label: string; value: DropshipStatus }[] = [
  { label: DROPSHIP_STATUS_LABELS[DROPSHIP_STATUS.PENDING], value: DROPSHIP_STATUS.PENDING },
  { label: DROPSHIP_STATUS_LABELS[DROPSHIP_STATUS.PROCESSING], value: DROPSHIP_STATUS.PROCESSING },
  { label: DROPSHIP_STATUS_LABELS[DROPSHIP_STATUS.SHIPPED], value: DROPSHIP_STATUS.SHIPPED },
  { label: DROPSHIP_STATUS_LABELS[DROPSHIP_STATUS.DELIVERED], value: DROPSHIP_STATUS.DELIVERED },
  { label: DROPSHIP_STATUS_LABELS[DROPSHIP_STATUS.FAILED], value: DROPSHIP_STATUS.FAILED },
]

const { send: sendPush, loading: pushLoading } = useRequest(
  (id: string) => pushDropshipOrderMethod(id),
  { immediate: false },
)

const pushingId = shallowRef<string>()
const handlePush = async (order: DropshipOrder) => {
  pushingId.value = order.id
  try {
    const res = await sendPush(order.id)
    if (res?.data) {
      message.success(`订单 ${order.shopifyOrderName} 已推送至代发商`)
      refresh()
    }
  } finally {
    pushingId.value = undefined
  }
}

const { send: sendShip, loading: shipLoading } = useRequest(
  (id: string, trackingNumber: string, trackingCompany: string) =>
    shipDropshipOrderMethod(id, trackingNumber, trackingCompany),
  { immediate: false },
)

const shippingId = shallowRef<string>()
const handleShip = async (order: DropshipOrder) => {
  shippingId.value = order.id
  try {
    const res = await sendShip(order.id, '', '')
    if (res?.data) {
      message.success(`订单 ${order.shopifyOrderName} 物流信息已回传`)
      refresh()
    }
  } finally {
    shippingId.value = undefined
  }
}

const confirmPush = (order: DropshipOrder) => {
  modal.confirm({
    title: '推送至代发商',
    content: `确定要将订单 ${order.shopifyOrderName} 推送至代发商处理吗？`,
    okText: '确认推送',
    cancelText: '取消',
    onOk: async () => {
      await handlePush(order)
    },
  })
}

const confirmShip = (order: DropshipOrder) => {
  modal.confirm({
    title: '物流回传',
    content: `确定要将订单 ${order.shopifyOrderName} 标记为已发货并回传物流信息吗？`,
    okText: '确认',
    cancelText: '取消',
    onOk: async () => {
      await handleShip(order)
    },
  })
}

const expandedRowKeys = shallowRef<string[]>([])
const toggleExpand = (key: string) => {
  expandedRowKeys.value = expandedRowKeys.value.includes(key)
    ? expandedRowKeys.value.filter(k => k !== key)
    : [...expandedRowKeys.value, key]
}

const columns: TableProps['columns'] = [
  { title: '订单', dataIndex: 'shopifyOrderName', width: 120, fixed: 'left' },
  { title: '店铺', dataIndex: 'storeName', width: 120 },
  { title: '客户', dataIndex: 'customer.name', width: 140 },
  { title: '商品数', dataIndex: 'itemsCount', width: 80, align: 'center' },
  { title: '金额', dataIndex: 'totalAmount', width: 120, align: 'right' },
  { title: '代发商', dataIndex: 'supplierName', width: 120 },
  { title: '状态', dataIndex: 'status', width: 100 },
  { title: '创建时间', dataIndex: 'createdAt', width: 140 },
  { title: '物流单号', dataIndex: 'trackingNumber', width: 140 },
  {
    title: '操作',
    key: 'action',
    width: 180,
    fixed: 'right',
    align: 'center',
  },
]
</script>

<template>
  <page-container>
    <div class="bg-container mx-4 rounded px-4 py-4">
      <a-form layout="inline" name="searchForm" @submit="handleSearch">
        <search-form-grid :item-col-props="{ xs: 24, md: 24, sm: 24, lg: 12, xl: 8 }">
          <search-form-grid-item>
            <a-form-item label="关键字" name="keyword">
              <a-input
                v-model:value="searchForm.keyword"
                placeholder="订单号 / 客户 / 物流单号"
                allow-clear
              />
            </a-form-item>
          </search-form-grid-item>
          <search-form-grid-item>
            <a-form-item label="状态" name="status">
              <a-select
                v-model:value="searchForm.status"
                :options="statusOptions"
                placeholder="请选择"
                allow-clear
              />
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

          <template #actions>
            <a-button @click="handleReset">重置</a-button>
            <a-button html-type="submit" type="primary">搜索</a-button>
          </template>
        </search-form-grid>
      </a-form>
    </div>

    <div class="bg-container mx-4 mt-4 rounded px-4 pb-4">
      <a-table
        row-key="id"
        :expanded-row-keys="expandedRowKeys"
        :columns="columns"
        :loading="loading"
        :data-source="data"
        :scroll="{ x: 1200, y: 500 }"
        :pagination="{ total, pageSize, current: page }"
      >
        <template #title>
          <div class="flex justify-between items-center">
            <span class="text-lg font-bold">代发订单</span>
            <a-button type="text" size="small" :loading="loading" @click="() => refresh()">
              <template #icon><ReloadOutlined /></template>
            </a-button>
          </div>
        </template>

        <template #expandedRowRender="{ record }">
          <div class="bg-base rounded px-4 py-3 space-y-2 text-sm">
            <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <div class="text-text-secondary text-xs mb-1">收货信息</div>
                <div class="font-medium">
                  {{ record.shippingAddress.name }} {{ record.shippingAddress.phone }}
                </div>
                <div class="text-text-secondary flex items-start gap-2 mt-1">
                  <EnvironmentOutlined class="mt-0.5" />
                  <span
                    >{{ record.shippingAddress.address1 }}, {{ record.shippingAddress.city }},
                    {{ record.shippingAddress.province }}, {{ record.shippingAddress.country }}
                    {{ record.shippingAddress.zip }}</span
                  >
                </div>
              </div>
              <div>
                <div class="text-text-secondary text-xs mb-1">商品明细</div>
                <div
                  v-for="item in record.items"
                  :key="item.id"
                  class="flex justify-between py-1 border-b border-border last:border-b-0"
                >
                  <span>{{ item.productName }} ({{ item.sku }})</span>
                  <span>× {{ item.quantity }}</span>
                </div>
              </div>
            </div>
          </div>
        </template>

        <template #bodyCell="{ record, column }">
          <template v-if="column.dataIndex === 'customer.name'">
            <div>
              <div class="font-medium">{{ (record as DropshipOrder).customer.name }}</div>
              <div class="text-xs text-gray-400">
                {{ (record as DropshipOrder).customer.email }}
              </div>
            </div>
          </template>
          <template v-else-if="column.dataIndex === 'itemsCount'">
            {{ (record as DropshipOrder).items.length }}
          </template>
          <template v-else-if="column.dataIndex === 'totalAmount'">
            <span class="font-medium"
              >{{ (record as DropshipOrder).currency }}
              {{ (record as DropshipOrder).totalAmount.toFixed(2) }}</span
            >
          </template>
          <template v-else-if="column.dataIndex === 'supplierName'">
            {{ (record as DropshipOrder).supplierName ?? '-' }}
          </template>
          <template v-else-if="column.dataIndex === 'status'">
            <a-tag :color="DROPSHIP_STATUS_COLORS[(record as DropshipOrder).status]">
              {{ DROPSHIP_STATUS_LABELS[(record as DropshipOrder).status] }}
            </a-tag>
          </template>
          <template v-else-if="column.dataIndex === 'createdAt'">
            {{ formatDate((record as DropshipOrder).createdAt) }}
          </template>
          <template v-else-if="column.dataIndex === 'trackingNumber'">
            <div v-if="(record as DropshipOrder).trackingNumber" class="text-xs">
              <div class="font-medium">{{ (record as DropshipOrder).trackingCompany }}</div>
              <div class="text-text-secondary">{{ (record as DropshipOrder).trackingNumber }}</div>
            </div>
            <span v-else class="text-text-tertiary">-</span>
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a-button
                type="link"
                size="small"
                @click="toggleExpand((record as DropshipOrder).id)"
              >
                {{ expandedRowKeys.includes((record as DropshipOrder).id) ? '收起' : '详情' }}
              </a-button>
              <a-button
                v-if="hasAccess('shopify:push') && (record as DropshipOrder).status === 'pending'"
                type="link"
                size="small"
                :loading="pushLoading"
                @click="confirmPush(record as DropshipOrder)"
              >
                <template #icon><RocketOutlined /></template>推送
              </a-button>
              <a-button
                v-if="
                  hasAccess('shopify:track') && (record as DropshipOrder).status === 'processing'
                "
                type="link"
                size="small"
                :loading="shipLoading"
                @click="confirmShip(record as DropshipOrder)"
              >
                <template #icon><SyncOutlined /></template>回传物流
              </a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </div>
  </page-container>
</template>
