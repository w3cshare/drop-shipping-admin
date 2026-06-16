<script setup lang="ts">
import { ReloadOutlined } from '@antdv-next/icons'
import type { TableProps } from 'antdv-next'
import { useRequest } from 'alova/client'
import SearchFormGrid from '@/components/search-form-grid/index.vue'
import SearchFormGridItem from '@/components/search-form-grid/item.vue'
import { getShopifyProductsMethod, type ShopifyProductsQuery } from '@apps/admin/api/system/product'
import { type ShopifyProduct, type ShopifyProductsResponse } from '@apps/admin/types/product'

defineOptions({ name: 'AdminProductsListPage' })

definePage({
  meta: {
    title: '产品列表',
  },
})

const SHOPIFY_REMOTE_SHOP = 'awei6-15.myshopify.com'

// 搜索表单
const searchForm = reactive({
  keyword: '',
  status: '',
})

const statusOptions = [
  { label: '激活', value: 'active' },
  { label: '草稿', value: 'draft' },
  { label: '归档', value: 'archived' },
]

// 构建查询参数
const buildQueryParams = (): ShopifyProductsQuery => {
  const params: ShopifyProductsQuery = { shop: SHOPIFY_REMOTE_SHOP }
  if (searchForm.keyword) params.keyword = searchForm.keyword
  if (searchForm.status) params.status = searchForm.status
  return params
}

const {
  loading,
  data,
  send,
} = useRequest(() => getShopifyProductsMethod(buildQueryParams()), {
  immediate: true,
})

const products = computed<ShopifyProduct[]>(
  () => (data.value as ShopifyProductsResponse | undefined)?.data ?? [],
)

const pagination = computed(() => (data.value as ShopifyProductsResponse | undefined)?.pagination)

const handleSearch = () => {
  send()
}

const handleReset = () => {
  searchForm.keyword = ''
  searchForm.status = ''
  send()
}

const handleRefresh = () => {
  send()
}

function formatDate(dateStr?: string) {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

const statusColorMap: Record<string, string> = {
  active: 'green',
  draft: 'orange',
  archived: 'default',
}

const statusLabelMap: Record<string, string> = {
  active: '激活',
  draft: '草稿',
  archived: '归档',
}

const columns: TableProps['columns'] = [
  { title: '图片', key: 'image', width: 80 },
  { title: '商品名称', dataIndex: 'title', key: 'title', width: 250, ellipsis: true },
  { title: 'SKU', key: 'sku', width: 150 },
  { title: '价格', key: 'price', width: 120, align: 'right' as const },
  { title: '库存', key: 'inventory', width: 100, align: 'center' as const },
  { title: '供应商', dataIndex: 'vendor', key: 'vendor', width: 120 },
  { title: '类型', dataIndex: 'product_type', key: 'product_type', width: 120 },
  { title: '状态', key: 'status', width: 100 },
  { title: '更新时间', dataIndex: 'updated_at', key: 'updated_at', width: 170 },
]
</script>

<template>
  <page-container>
    <!-- 搜索栏 -->
    <div class="bg-container mx-4 rounded px-4 py-4">
      <a-form layout="inline" name="searchForm" @submit="handleSearch">
        <search-form-grid :item-col-props="{ xs: 24, md: 24, sm: 24, lg: 12, xl: 8 }">
          <search-form-grid-item>
            <a-form-item label="关键字" name="keyword">
              <a-input
                v-model:value="searchForm.keyword"
                placeholder="商品名称/供应商"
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
        :loading="loading"
        :data-source="products"
        :scroll="{ x: 1200, y: 500 }"
        :pagination="{
          total: pagination?.total ?? 0,
          pageSize: pagination?.page_size ?? 20,
          current: pagination?.page ?? 1,
          showSizeChanger: true,
          showTotal: (total: number) => `共 ${total} 条`,
        }"
        row-key="id"
      >
        <template #title>
          <div class="flex justify-between items-center">
            <span class="text-lg font-bold">产品列表</span>
            <div class="flex items-center gap-2">
              <a-button type="text" size="small" :loading="loading" @click="handleRefresh">
                <template #icon><ReloadOutlined /></template>
              </a-button>
            </div>
          </div>
        </template>

        <template #bodyCell="{ record, column }">
          <!-- 图片 -->
          <template v-if="column.key === 'image'">
            <a-avatar
              v-if="record.images && record.images.length > 0"
              :src="record.images[0].src"
              :size="48"
              shape="square"
            />
            <a-avatar v-else :size="48" shape="square">
              <template #icon><span>无图</span></template>
            </a-avatar>
          </template>

          <!-- 商品名称 -->
          <template v-else-if="column.key === 'title'">
            <a :href="`https://${SHOPIFY_REMOTE_SHOP}/admin/products/${record.id}`" target="_blank">
              {{ record.title }}
            </a>
          </template>

          <!-- SKU -->
          <template v-else-if="column.key === 'sku'">
            <span v-if="record.variants && record.variants.length > 0 && record.variants[0].sku">
              {{ record.variants[0].sku }}
            </span>
            <span v-else class="text-gray-400">-</span>
          </template>

          <!-- 价格 -->
          <template v-else-if="column.key === 'price'">
            <span v-if="record.variants && record.variants.length > 0">
              {{ record.variants[0].price }}
            </span>
            <span v-else class="text-gray-400">-</span>
          </template>

          <!-- 库存 -->
          <template v-else-if="column.key === 'inventory'">
            <span
              v-if="record.variants && record.variants.length > 0"
              :class="{ 'text-red-500': record.variants[0].inventory_quantity <= 0 }"
            >
              {{ record.variants[0].inventory_quantity }}
            </span>
            <span v-else class="text-gray-400">-</span>
          </template>

          <!-- 状态 -->
          <template v-else-if="column.key === 'status'">
            <a-tag :color="statusColorMap[record.status] || 'default'">
              {{ statusLabelMap[record.status] || record.status }}
            </a-tag>
          </template>

          <!-- 更新时间 -->
          <template v-else-if="column.key === 'updated_at'">
            {{ formatDate(record.updated_at) }}
          </template>
        </template>
      </a-table>
    </div>
  </page-container>
</template>
