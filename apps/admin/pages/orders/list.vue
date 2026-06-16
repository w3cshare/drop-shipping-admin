<script setup lang="ts">
import { ReloadOutlined, ExportOutlined } from '@antdv-next/icons'
import type { TableProps } from 'antdv-next'
import { useRequest } from 'alova/client'
import { useAccess } from '@/composables/access'
import { useApp } from '@/composables/app'
import { getShopifyRemoteOrdersMethod } from '@apps/admin/api/system/order'
import { type ShopifyRemoteOrder, type ShopifyRemoteOrdersResponse } from '@apps/admin/types/order'

defineOptions({ name: 'AdminOrdersListPage' })

definePage({
  meta: {
    title: '订单列表',
  },
})

const { message } = useApp()
const { hasAccess } = useAccess()

const SHOPIFY_REMOTE_SHOP = 'awei6-15.myshopify.com'
const {
  loading: remoteLoading,
  data: remoteData,
  send: fetchRemote,
} = useRequest((shop: string) => getShopifyRemoteOrdersMethod(shop), {
  immediate: false,
})

if (SHOPIFY_REMOTE_SHOP) {
  fetchRemote(SHOPIFY_REMOTE_SHOP)
}

const remoteOrders = computed<ShopifyRemoteOrder[]>(
  () => (remoteData.value as ShopifyRemoteOrdersResponse | undefined)?.data ?? [],
)

const getRemoteAmount = (order: ShopifyRemoteOrder) => {
  const amount = order.total_price_set?.shop_money?.amount ?? '0'
  const currency = order.total_price_set?.shop_money?.currency_code ?? ''
  return { amount, currency }
}

const getRemoteLineSummary = (order: ShopifyRemoteOrder) =>
  (order.line_items ?? [])
    .map(item => `${item.title || item.name} × ${item.quantity}`)
    .join('；')

const handleRefresh = () => {
  fetchRemote(SHOPIFY_REMOTE_SHOP)
}

function formatDate(dateStr?: string) {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

interface OrderRow {
  __key: string
  orderNo: string
  customerName: string
  customerSub?: string
  totalQuantity?: number
  amountText: string
  currency?: string
  sourceLabel: string
  statusLabel: string
  statusColor: string
  statusSubLabel?: string
  statusSubColor?: string
  productSummary?: string
  createdAt?: string
}

const orderRows = computed<OrderRow[]>(() => {
  return remoteOrders.value.map(order => {
    const { amount, currency } = getRemoteAmount(order)
    const customerName = order.customer?.first_name
      ? order.customer.last_name
        ? `${order.customer.first_name} ${order.customer.last_name}`
        : order.customer.first_name
      : order.email ?? '-'
    return {
      __key: `remote-${order.id}`,
      orderNo: order.name,
      customerName,
      customerSub: order.email ?? undefined,
      totalQuantity: order.line_items?.reduce((sum, i) => sum + i.quantity, 0),
      amountText: `${currency} ${Number(amount).toFixed(2)}`,
      currency,
      sourceLabel: 'Shopify',
      statusLabel: order.financial_status ?? '-',
      statusColor: order.financial_status === 'paid' ? 'green' : order.financial_status === 'pending' ? 'orange' : 'default',
      statusSubLabel: order.fulfillment_status
        ? order.fulfillment_status === 'unfulfilled'
          ? '未发货'
          : order.fulfillment_status === 'partial'
          ? '部分发货'
          : order.fulfillment_status === 'fulfilled'
          ? '已发货'
          : order.fulfillment_status
        : '-',
      statusSubColor: order.fulfillment_status === 'unfulfilled' ? 'orange' : order.fulfillment_status === 'fulfilled' ? 'green' : 'default',
      productSummary: getRemoteLineSummary(order),
      createdAt: order.created_at,
    }
  })
})

const columns: TableProps['columns'] = [
  {
    title: '订单号',
    dataIndex: 'orderNo',
    width: 180,
    fixed: 'left',
  },
  { title: '客户', dataIndex: 'customerName', width: 160 },
  {
    title: '商品',
    dataIndex: 'productSummary',
    width: 260,
  },
  { title: '商品数量', dataIndex: 'totalQuantity', width: 100, align: 'center' },
  { title: '金额', dataIndex: 'amountText', width: 130, align: 'right' },
  { title: '来源', dataIndex: 'sourceLabel', width: 130 },
  { title: '状态', dataIndex: 'statusLabel', width: 130 },
  { title: '创建时间', dataIndex: 'createdAt', width: 170 },
]
</script>

<template>
  <page-container>
    <div class="bg-container mx-4 mt-4 rounded px-4 pb-4">
      <a-table
        :columns="columns"
        :loading="remoteLoading"
        :data-source="orderRows"
        :scroll="{ x: 1500, y: 500 }"
        :pagination="{ total: orderRows.length, pageSize: 20, current: 1 }"
        row-key="__key"
      >
        <template #title>
          <div class="flex justify-between items-center">
            <span class="text-lg font-bold">订单列表</span>
            <div class="flex items-center gap-2">
              <a-button type="text" size="small" :loading="remoteLoading" @click="handleRefresh">
                <template #icon><ReloadOutlined /></template>
              </a-button>
            </div>
          </div>
        </template>

        <template #bodyCell="{ record, column }">
          <template v-if="column.dataIndex === 'customerName'">
            <div>
              <div>{{ (record as OrderRow).customerName }}</div>
              <div class="text-xs text-text-secondary">
                {{ (record as OrderRow).customerSub ?? '-' }}
              </div>
            </div>
          </template>
          <template v-else-if="column.dataIndex === 'productSummary'">
            <span class="text-xs text-text-secondary">
              {{ (record as OrderRow).productSummary ?? '-' }}
            </span>
          </template>
          <template v-else-if="column.dataIndex === 'amountText'">
            <span class="font-medium">{{ (record as OrderRow).amountText }}</span>
          </template>
          <template v-else-if="column.dataIndex === 'statusLabel'">
            <a-space :size="4" wrap>
              <a-tag :color="(record as OrderRow).statusColor">
                {{ (record as OrderRow).statusLabel }}
              </a-tag>
              <a-tag
                v-if="(record as OrderRow).statusSubLabel"
                :color="(record as OrderRow).statusSubColor"
              >
                {{ (record as OrderRow).statusSubLabel }}
              </a-tag>
            </a-space>
          </template>
          <template v-else-if="column.dataIndex === 'createdAt'">
            {{ formatDate((record as OrderRow).createdAt) }}
          </template>
        </template>
      </a-table>
    </div>
  </page-container>
</template>
