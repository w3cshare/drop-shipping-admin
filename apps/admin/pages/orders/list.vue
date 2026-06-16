<script setup lang="ts">
import { ReloadOutlined } from '@antdv-next/icons'
import type { TableProps } from 'antdv-next'
import { useRequest } from 'alova/client'
import SearchFormGrid from '@/components/search-form-grid/index.vue'
import SearchFormGridItem from '@/components/search-form-grid/item.vue'
import { getShopifyRemoteOrdersMethod, type ShopifyOrdersQuery } from '@apps/admin/api/system/order'
import { type ShopifyRemoteOrder, type ShopifyRemoteOrdersResponse } from '@apps/admin/types/order'

defineOptions({ name: 'AdminOrdersListPage' })

definePage({
  meta: {
    title: '订单列表',
  },
})

const SHOPIFY_REMOTE_SHOP = 'awei6-15.myshopify.com'

// 搜索表单
const searchForm = reactive({
  orderNo: '',
  customer: '',
  product: '',
  status: '',
  dateRange: null as [string, string] | null,
})

const statusOptions = [
  { label: '已付款', value: 'paid' },
  { label: '待付款', value: 'pending' },
  { label: '已退款', value: 'refunded' },
  { label: '部分付款', value: 'partially_paid' },
]

// 构建查询参数
const buildQueryParams = (): ShopifyOrdersQuery => {
  const params: ShopifyOrdersQuery = { shop: SHOPIFY_REMOTE_SHOP }
  if (searchForm.orderNo) params.orderNo = searchForm.orderNo
  if (searchForm.customer) params.customer = searchForm.customer
  if (searchForm.product) params.product = searchForm.product
  if (searchForm.status) params.status = searchForm.status
  if (searchForm.dateRange && searchForm.dateRange[0] && searchForm.dateRange[1]) {
    params.startDate = searchForm.dateRange[0]
    params.endDate = searchForm.dateRange[1]
  }
  return params
}

const {
  loading: remoteLoading,
  data: remoteData,
  send: fetchRemote,
} = useRequest(() => getShopifyRemoteOrdersMethod(buildQueryParams()), {
  immediate: true,
})

const remoteOrders = computed<ShopifyRemoteOrder[]>(
  () => (remoteData.value as ShopifyRemoteOrdersResponse | undefined)?.data ?? [],
)

const handleSearch = () => {
  fetchRemote()
}

const handleReset = () => {
  searchForm.orderNo = ''
  searchForm.customer = ''
  searchForm.product = ''
  searchForm.status = ''
  searchForm.dateRange = null
  fetchRemote()
}

const handleRefresh = () => {
  fetchRemote()
}

function formatDate(dateStr?: string) {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

const orderRows = computed<any[]>(() => {
  return remoteOrders.value.map(order => {
    console.log("🚀 ~ order:", order)
    return order
  })
})

const columns: TableProps['columns'] = [
  //=======扩展开始=========================
  { title: '订单号', dataIndex: 'order_number', key: 'order_number', fixed: 'left', width: 120 },
  { title: '来源', dataIndex: 'source_name', key: 'source_name', width: 110 },
  // ========== 2. 客户与地址（适配空数据） ==========
  { title: '客户姓名', key: 'customer_name', width: 120 },
  { title: '邮箱', dataIndex: 'email', key: 'email', width: 160, ellipsis: true },
  { title: '电话', key: 'phone', width: 130 },
  { title: '收货地址', key: 'address', width: 200, ellipsis: true },
  // ========== 3. 商品明细 ==========
  { title: '商品数', key: 'item_count', width: 80 },
  { title: '总数量', key: 'total_qty', width: 80 },
  { title: '总重量 (kg)', dataIndex: 'total_weight', key: 'total_weight', width: 110 },
  // ========== 4. 财务 ==========
  { title: '支付方式', key: 'payment', width: 120 },
  { title: '商品小计', dataIndex: 'total_line_items_price', key: 'subtotal', width: 110 },
  { title: '折扣', dataIndex: 'total_discounts', key: 'discount', width: 100 },
  { title: '实付金额', dataIndex: 'total_price', key: 'total_price', fixed: 'right', width: 130 },
  // ========== 5. 状态 ==========
  { title: '支付状态', dataIndex: 'financial_status', key: 'financial_status', width: 110 },
  { title: '发货状态', dataIndex: 'fulfillment_status', key: 'fulfillment_status', width: 110 },
  { title: '下单时间', dataIndex: 'created_at', key: 'created_at', width: 170, sorter: true },
  // ========== 6. 风控（可选） ==========
  { title: 'IP / UA', key: 'client', width: 150, ellipsis: true },
  { title: '测试', dataIndex: 'test', key: 'test', width: 70 },
  // ========== 7. 操作 ==========
  { title: '操作', key: 'action', fixed: 'right', width: 100 }  
]

// 映射字典
const sourceMap = { web: '线上店铺', shopify_draft_order: '后台草稿', pos: '线下POS' };
const statusColorMap = { paid: 'green', pending: 'orange', refunded: 'red' };
const fulfillMap = { fulfilled: '已发货', partial: '部分发货', null: '待发货' };
const fulfillColorMap = { fulfilled: '#1890ff', partial: '#faad14', null: '#999' };

// 商品明细子表格列配置
const itemColumns: TableProps['columns'] = [
  { title: '商品名称', dataIndex: 'title', key: 'title', ellipsis: true, width: 120, },
  { title: 'SKU', dataIndex: 'sku', key: 'sku', width: 120 },
  { title: '数量', dataIndex: 'quantity', key: 'quantity', width: 80 },
  { title: '单价', key: 'price', width: 100 },
  { title: '状态', key: 'product_exists', width: 80 },
]
</script>

<template>
  <page-container>
    <!-- 搜索栏 -->
    <div class="bg-container mx-4 rounded px-4 py-4">
      <a-form layout="inline" name="searchForm" @submit="handleSearch">
        <search-form-grid :item-col-props="{ xs: 24, md: 24, sm: 24, lg: 12, xl: 8 }">
          <search-form-grid-item>
            <a-form-item label="订单号" name="orderNo">
              <a-input
                v-model:value="searchForm.orderNo"
                placeholder="请输入订单号"
                allow-clear
              />
            </a-form-item>
          </search-form-grid-item>
          <search-form-grid-item>
            <a-form-item label="客户" name="customer">
              <a-input
                v-model:value="searchForm.customer"
                placeholder="客户姓名/邮箱"
                allow-clear
              />
            </a-form-item>
          </search-form-grid-item>
          <search-form-grid-item>
            <a-form-item label="商品" name="product">
              <a-input
                v-model:value="searchForm.product"
                placeholder="商品名称"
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
            <a-form-item label="创建时间" name="dateRange">
              <a-range-picker
                v-model:value="searchForm.dateRange"
                style="width: 100%"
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

    <!-- 表格 -->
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

        <template #bodyCell="{ record, text, column }">
          <!-- 订单号（加链接） -->
          <template v-if="column.key === 'order_number'">
            <a :href="record.order_status_url" target="_blank">#{{ text }}</a>
          </template>

          <!-- 来源映射 -->
          <template v-else-if="column.key === 'source_name'">
            {{ sourceMap[text] || text || '-' }}
          </template>

          <!-- 客户姓名（兼容空值） -->
          <template v-else-if="column.key === 'customer_name'">
            <span v-if="record.customer?.first_name">
              {{ record.customer.first_name }} {{ record.customer.last_name || '' }}
            </span>
            <span v-else-if="record.shipping_address?.name">
              {{ record.shipping_address.name }}
            </span>
            <span v-else>--</span>
          </template>

          <!-- 邮箱 / 电话 / 地址（空值占位） -->
          <template v-else-if="column.key === 'email'">
            {{ text || '--' }}
          </template>
          <template v-else-if="column.key === 'phone'">
            {{ record.phone || record.shipping_address?.phone || '--' }}
          </template>
          <template v-else-if="column.key === 'address'">
            <span v-if="record.shipping_address">
              {{ record.shipping_address.address1 || '' }}
              {{ record.shipping_address.city || '' }}
              {{ record.shipping_address.province || '' }}
              {{ record.shipping_address.country || '' }}
            </span>
            <span v-else>--</span>
          </template>

          <!-- 商品数 -->
          <template v-else-if="column.key === 'item_count'">
            {{ (record.line_items || []).length }}
          </template>

          <!-- 总数量 -->
          <template v-else-if="column.key === 'total_qty'">
            {{ (record.line_items || []).reduce((sum, i) => sum + i.quantity, 0) }}
          </template>

          <!-- 总重量（克转千克） -->
          <template v-else-if="column.key === 'total_weight'">
            {{ text ? (text / 1000).toFixed(2) : '-' }}
          </template>

          <!-- 支付方式（数组转字符串） -->
          <template v-else-if="column.key === 'payment'">
            {{ (record.payment_gateway_names || []).join(', ') || '未支付' }}
          </template>

          <!-- 金额列（统一加货币符号） -->
          <template v-else-if="['subtotal', 'discount'].includes(column.key)">
            {{ record.currency || 'USD' }} {{ text || '0.00' }}
          </template>

          <!-- 实付金额（加粗红色） -->
          <template v-else-if="column.key === 'total_price'">
            <span style="font-weight: bold; color: #cf1322;">
              {{ record.currency || 'USD' }} {{ text }}
            </span>
          </template>

          <!-- 支付状态（标签） -->
          <template v-else-if="column.key === 'financial_status'">
            <a-tag :color="statusColorMap[text] || 'default'">{{ text || '未知' }}</a-tag>
          </template>

          <!-- 发货状态（标签） -->
          <template v-else-if="column.key === 'fulfillment_status'">
            <a-tag :color="fulfillColorMap[text || 'null']">{{ fulfillMap[text || 'null'] }}</a-tag>
          </template>

          <!-- 时间格式化 -->
          <template v-else-if="column.key === 'created_at'">
            <!-- {{ new Date(text).toLocaleString('zh-CN', { hour12: false }) }} -->
              {{ formatDate(text) }}
          </template>

          <!-- IP/UA -->
          <template v-else-if="column.key === 'client'">
            <span v-if="record.client_details">
              {{ record.client_details.browser_ip || '' }}
              ({{ (record.client_details.user_agent || '').substring(0, 15) }}...)
            </span>
            <span v-else>-</span>
          </template>

          <!-- 测试标识 -->
          <template v-else-if="column.key === 'test'">
            <span v-if="text" style="color: red;">⚠️</span>
          </template>

          <!-- 操作列 -->
          <template v-else-if="column.key === 'action'">
            <a :href="record.order_status_url" target="_blank">查看</a>
          </template>
        </template>

        <!-- 展开行 - 商品明细子表格 -->
        <template #expandedRowRender="{ record }">
          <a-table
            :columns="itemColumns"
            :data-source="record.line_items || []"
            :pagination="false"
            size="small"
          >
            <template #bodyCell="{ record, text, column }">
              <!-- 单价 -->
              <template v-if="column.key === 'price'">
                {{ record.price_set?.shop_money?.currency || 'USD' }} {{ record.price_set?.shop_money?.amount || record.price || '-' }}
              </template>
              <!-- 状态 -->
              <template v-else-if="column.key === 'product_exists'">
                <a-tag :color="text ? 'green' : 'orange'">{{ text ? '正常' : '自定义' }}</a-tag>
              </template>
            </template>
          </a-table>
        </template>
      </a-table>
    </div>
  </page-container>
</template>
