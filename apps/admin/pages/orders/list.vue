<script setup lang="ts">
import { ReloadOutlined, ExportOutlined, EyeOutlined, RocketOutlined } from '@antdv-next/icons'
import type { TableProps } from 'antdv-next'
import { usePagination, useRequest } from 'alova/client'
import { useAccess } from '@/composables/access'
import { useApp } from '@/composables/app'
import {
  exportOrdersMethod,
  getOrderListMethod,
  getOrderSourcesMethod,
  shipOrderMethod,
} from '@apps/admin/api/system/order'
import {
  ORDER_STATUS,
  ORDER_STATUS_COLORS,
  ORDER_STATUS_LABELS,
  type Order,
  type OrderStatus,
} from '@apps/admin/types/order'

defineOptions({ name: 'AdminOrdersListPage' })

definePage({
  meta: {
    title: '订单列表',
  },
})

const { message, modal } = useApp()
const { hasAccess } = useAccess()

const searchForm = reactive<{
  keyword: string
  status: OrderStatus | ''
  source: string
}>({
  keyword: '',
  status: '',
  source: '',
})

const { data: sourcesData } = useRequest(() => getOrderSourcesMethod(), {
  immediate: true,
})

const { loading, data, total, pageSize, page, send, refresh } = usePagination(
  (p, size) =>
    getOrderListMethod({
      page: p,
      pageSize: size,
      keyword: searchForm.keyword || undefined,
      status: searchForm.status || undefined,
      source: searchForm.source || undefined,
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
  searchForm.source = ''
  page.value = 1
  send()
}

const router = useRouter()
const goDetail = (record: Order) => {
  router.push(`/admin/orders/detail?id=${record.id}`)
}

const { send: sendShip, loading: shipLoading } = useRequest(
  (id: string, trackingNumber: string, trackingCompany: string) =>
    shipOrderMethod(id, trackingNumber, trackingCompany),
  { immediate: false },
)

const shippingId = shallowRef<string>()
const handleShip = async (record: Order) => {
  shippingId.value = record.id
  try {
    const res = await sendShip(record.id, '', '')
    if (res?.data) {
      message.success(`订单 ${record.orderNo} 已标记为已发货`)
      refresh()
    }
  } finally {
    shippingId.value = undefined
  }
}

const { send: sendExport, loading: exportLoading } = useRequest(
  () =>
    exportOrdersMethod({
      keyword: searchForm.keyword || undefined,
      status: searchForm.status || undefined,
      source: searchForm.source || undefined,
    }),
  { immediate: false },
)

const handleExport = async () => {
  const res = await sendExport()
  if (res?.data) {
    message.success(`成功导出 ${res.data.total} 条订单`)
  }
}

const statusOptions: { label: string; value: OrderStatus }[] = [
  { label: ORDER_STATUS_LABELS[ORDER_STATUS.PENDING_PAYMENT], value: ORDER_STATUS.PENDING_PAYMENT },
  { label: ORDER_STATUS_LABELS[ORDER_STATUS.PENDING_AUDIT], value: ORDER_STATUS.PENDING_AUDIT },
  { label: ORDER_STATUS_LABELS[ORDER_STATUS.PENDING_PICKING], value: ORDER_STATUS.PENDING_PICKING },
  { label: ORDER_STATUS_LABELS[ORDER_STATUS.PENDING_PACKING], value: ORDER_STATUS.PENDING_PACKING },
  { label: ORDER_STATUS_LABELS[ORDER_STATUS.PENDING_SHIP], value: ORDER_STATUS.PENDING_SHIP },
  { label: ORDER_STATUS_LABELS[ORDER_STATUS.SHIPPED], value: ORDER_STATUS.SHIPPED },
  { label: ORDER_STATUS_LABELS[ORDER_STATUS.COMPLETED], value: ORDER_STATUS.COMPLETED },
  { label: ORDER_STATUS_LABELS[ORDER_STATUS.CANCELLED], value: ORDER_STATUS.CANCELLED },
]

function formatDate(dateStr?: string) {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

const confirmShip = (record: Order) => {
  modal.confirm({
    title: '确认发货',
    content: `确定要将订单 ${record.orderNo} 标记为已发货吗？`,
    okText: '确认',
    cancelText: '取消',
    onOk: async () => {
      await handleShip(record)
    },
  })
}

const columns: TableProps['columns'] = [
  { title: '订单号', dataIndex: 'orderNo', width: 180, fixed: 'left' },
  { title: '客户', dataIndex: 'customer.name', width: 140 },
  { title: '商品数量', dataIndex: 'totalQuantity', width: 100, align: 'center' },
  { title: '金额', dataIndex: 'totalAmount', width: 120, align: 'right' },
  { title: '来源', dataIndex: 'source', width: 120 },
  { title: '状态', dataIndex: 'status', width: 110 },
  { title: '创建时间', dataIndex: 'createdAt', width: 170 },
  { title: '物流单号', dataIndex: 'trackingNumber', width: 150 },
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
                placeholder="订单号 / 客户名称 / 电话"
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
            <a-form-item label="来源" name="source">
              <a-select
                v-model:value="searchForm.source"
                :options="(sourcesData?.data ?? []).map(s => ({ label: s.label, value: s.key }))"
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
        :data-source="data ?? []"
        :scroll="{ x: 1200, y: 500 }"
        :pagination="{ total, pageSize, current: page }"
      >
        <template #title>
          <div class="flex justify-between items-center">
            <span class="text-lg font-bold">订单列表</span>
            <div class="flex items-center gap-2">
              <a-button
                v-if="hasAccess('order:export')"
                type="primary"
                size="small"
                :loading="exportLoading"
                @click="handleExport"
              >
                <template #icon><ExportOutlined /></template>
                导出
              </a-button>
              <a-divider vertical />
              <a-button type="text" size="small" :loading="loading" @click="() => refresh()">
                <template #icon><ReloadOutlined /></template>
              </a-button>
            </div>
          </div>
        </template>

        <template #bodyCell="{ record, column }">
          <template v-if="column.dataIndex === 'customer.name'">
            <div>
              <div>{{ (record as Order).customer.name }}</div>
              <div class="text-xs text-gray-400">{{ (record as Order).customer.phone }}</div>
            </div>
          </template>
          <template v-else-if="column.dataIndex === 'totalAmount'">
            <span class="font-medium">¥ {{ (record as Order).totalAmount.toFixed(2) }}</span>
          </template>
          <template v-else-if="column.dataIndex === 'status'">
            <a-tag :color="ORDER_STATUS_COLORS[(record as Order).status]">
              {{ ORDER_STATUS_LABELS[(record as Order).status] }}
            </a-tag>
          </template>
          <template v-else-if="column.dataIndex === 'createdAt'">
            {{ formatDate((record as Order).createdAt) }}
          </template>
          <template v-else-if="column.dataIndex === 'trackingNumber'">
            {{ (record as Order).trackingNumber ?? '-' }}
          </template>
          <template v-else-if="column.key === 'action'">
            <a-space>
              <a-button type="link" size="small" @click="goDetail(record as Order)">
                <template #icon><EyeOutlined /></template>
                详情
              </a-button>
              <a-button
                v-if="hasAccess('order:ship') && (record as Order).status === 'pending_ship'"
                type="link"
                size="small"
                :loading="shipLoading"
                @click="confirmShip(record as Order)"
              >
                <template #icon><RocketOutlined /></template>
                发货
              </a-button>
            </a-space>
          </template>
        </template>
      </a-table>
    </div>
  </page-container>
</template>
