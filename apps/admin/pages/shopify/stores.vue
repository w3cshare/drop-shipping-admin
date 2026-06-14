<script setup lang="ts">
import {
  PlusOutlined,
  ReloadOutlined,
  DisconnectOutlined,
  ShopOutlined,
  SyncOutlined,
} from '@antdv-next/icons'
import { useRequest } from 'alova/client'
import { useAccess } from '@/composables/access'
import { useApp } from '@/composables/app'
import {
  connectShopifyStoreMethod,
  disconnectShopifyStoreMethod,
  getShopifyStoresMethod,
  reconnectShopifyStoreMethod,
  syncShopifyStoreMethod,
} from '@apps/admin/api/system/shopify'
import {
  SHOPIFY_STORE_STATUS,
  SHOPIFY_STORE_STATUS_COLORS,
  SHOPIFY_STORE_STATUS_LABELS,
  type ShopifyStore,
  type ShopifyStoreFormData,
} from '@apps/admin/types/shopify'

defineOptions({ name: 'AdminShopifyStoresPage' })

definePage({
  meta: {
    title: '店铺授权',
  },
})

const { message, modal } = useApp()
const { hasAccess } = useAccess()

const {
  data,
  loading,
  send: reload,
} = useRequest(() => getShopifyStoresMethod(), {
  immediate: true,
})

const stores = computed<ShopifyStore[]>(() => data.value?.data?.list ?? [])

function formatDate(dateStr?: string) {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
}

const { send: sendSync, loading: syncLoading } = useRequest(
  (id: string) => syncShopifyStoreMethod(id),
  { immediate: false },
)

const syncingId = shallowRef<string>()
const handleSync = async (store: ShopifyStore) => {
  syncingId.value = store.id
  try {
    const res = await sendSync(store.id)
    if (res?.data) {
      message.success(
        `同步完成：新增订单 ${res.data.syncedOrders}，更新 ${res.data.updatedProducts} 个商品`,
      )
    }
  } finally {
    syncingId.value = undefined
  }
}

const { send: sendDisconnect, loading: disconnectLoading } = useRequest(
  (id: string) => disconnectShopifyStoreMethod(id),
  { immediate: false },
)

const disconnectingId = shallowRef<string>()
const handleDisconnect = async (store: ShopifyStore) => {
  disconnectingId.value = store.id
  try {
    const res = await sendDisconnect(store.id)
    if (res?.data) {
      message.success(`店铺 ${store.name} 已断开连接`)
      reload()
    }
  } finally {
    disconnectingId.value = undefined
  }
}

const { send: sendReconnect, loading: reconnectLoading } = useRequest(
  (id: string) => reconnectShopifyStoreMethod(id),
  { immediate: false },
)

const reconnectingId = shallowRef<string>()
const handleReconnect = async (store: ShopifyStore) => {
  reconnectingId.value = store.id
  try {
    const res = await sendReconnect(store.id)
    if (res?.data) {
      message.success(`店铺 ${store.name} 已重新连接`)
      reload()
    }
  } finally {
    reconnectingId.value = undefined
  }
}

// 新增店铺
const modalVisible = shallowRef(false)
const modalLoading = shallowRef(false)
const formModel = reactive<ShopifyStoreFormData>({
  name: '',
  myshopifyDomain: '',
  apiKey: '',
  apiSecret: '',
  accessToken: '',
})

const { send: sendConnect } = useRequest(
  (params: ShopifyStoreFormData) => connectShopifyStoreMethod(params),
  {
    immediate: false,
  },
)

const openAddModal = () => {
  formModel.name = ''
  formModel.myshopifyDomain = ''
  formModel.apiKey = ''
  formModel.apiSecret = ''
  formModel.accessToken = ''
  modalVisible.value = true
}

const handleOk = async () => {
  if (!formModel.name || !formModel.myshopifyDomain || !formModel.accessToken) {
    message.warning('请填写店铺名称、域名和访问令牌')
    return
  }
  modalLoading.value = true
  try {
    const res = await sendConnect({ ...formModel })
    if (res?.data) {
      message.success(`店铺 ${res.data.name} 连接成功`)
      modalVisible.value = false
      reload()
    }
  } finally {
    modalLoading.value = false
  }
}

const confirmDisconnect = (store: ShopifyStore) => {
  modal.confirm({
    title: '断开连接',
    content: `确定要断开店铺 ${store.name} 的连接吗？断开后该店铺的订单同步将停止。`,
    okText: '确认断开',
    okType: 'danger',
    cancelText: '取消',
    onOk: async () => {
      await handleDisconnect(store)
    },
  })
}
</script>

<template>
  <page-container>
    <div class="bg-container mx-4 rounded px-4 py-4">
      <div class="flex justify-between items-center mb-4">
        <span class="text-lg font-bold">已授权店铺</span>
        <div class="flex items-center gap-2">
          <a-button
            v-if="hasAccess('shopify:connect')"
            type="primary"
            size="small"
            @click="openAddModal"
          >
            <template #icon><PlusOutlined /></template>
            新增店铺
          </a-button>
          <a-divider vertical />
          <a-button type="text" size="small" :loading="loading" @click="reload">
            <template #icon><ReloadOutlined /></template>
          </a-button>
        </div>
      </div>

      <a-spin
        v-if="loading && stores.length === 0"
        size="large"
        tip="加载中..."
        class="block text-center py-16"
      />

      <a-row :gutter="[16, 16]" v-else>
        <a-col v-for="store in stores" :key="store.id" :span="24" :sm="12" :lg="8" :xl="6">
          <div
            class="border border-border rounded-lg bg-white p-5 hover:border-primary/40 hover:shadow-md transition-all"
          >
            <div class="flex items-start justify-between mb-4">
              <div class="flex items-center gap-3">
                <div
                  class="w-11 h-11 rounded-lg bg-primary/10 flex items-center justify-center text-primary text-lg"
                >
                  <ShopOutlined />
                </div>
                <div>
                  <div class="font-semibold text-text text-base">{{ store.name }}</div>
                  <div class="text-xs text-text-secondary mt-0.5">{{ store.myshopifyDomain }}</div>
                </div>
              </div>
              <a-tag :color="SHOPIFY_STORE_STATUS_COLORS[store.status]" class="!ml-2">
                {{ SHOPIFY_STORE_STATUS_LABELS[store.status] }}
              </a-tag>
            </div>

            <div class="space-y-2 text-sm border-t border-border pt-3">
              <div class="flex justify-between">
                <span class="text-text-secondary">总订单</span>
                <span class="font-medium">{{ store.totalOrders }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-text-secondary">地区 / 货币</span>
                <span class="font-medium">{{ store.country }} · {{ store.currency }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-text-secondary">连接时间</span>
                <span class="font-medium">{{ formatDate(store.connectedAt) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-text-secondary">最后同步</span>
                <span class="font-medium">{{ formatDate(store.lastSyncAt) }}</span>
              </div>
            </div>

            <div class="mt-4 pt-3 border-t border-border flex items-center gap-2">
              <a-button
                v-if="hasAccess('shopify:sync')"
                size="small"
                :disabled="store.status !== SHOPIFY_STORE_STATUS.ACTIVE"
                :loading="syncLoading && syncingId === store.id"
                @click="handleSync(store)"
              >
                <template #icon><SyncOutlined /></template>
                同步
              </a-button>
              <a-button
                v-if="hasAccess('shopify:disconnect')"
                size="small"
                v-show="store.status === SHOPIFY_STORE_STATUS.ACTIVE"
                danger
                :loading="disconnectLoading && disconnectingId === store.id"
                @click="confirmDisconnect(store)"
              >
                <template #icon><DisconnectOutlined /></template>
                断开
              </a-button>
              <a-button
                v-if="hasAccess('shopify:connect')"
                size="small"
                v-show="store.status !== SHOPIFY_STORE_STATUS.ACTIVE"
                type="primary"
                :loading="reconnectLoading && reconnectingId === store.id"
                @click="handleReconnect(store)"
              >
                <template #icon><SyncOutlined /></template>
                重新连接
              </a-button>
            </div>
          </div>
        </a-col>

        <a-col v-if="hasAccess('shopify:connect')" :span="24" :sm="12" :lg="8" :xl="6">
          <div
            class="border-2 border-dashed border-border rounded-lg bg-white/50 p-5 h-full min-h-48 flex items-center justify-center hover:border-primary/40 hover:bg-primary/5 cursor-pointer transition-all"
            @click="openAddModal"
          >
            <div class="text-center">
              <PlusOutlined class="text-3xl text-text-tertiary mb-2" />
              <div class="text-sm text-text-secondary">新增 Shopify 店铺</div>
            </div>
          </div>
        </a-col>
      </a-row>
    </div>

    <a-modal
      v-model:open="modalVisible"
      title="连接 Shopify 店铺"
      :confirm-loading="modalLoading"
      ok-text="确认连接"
      cancel-text="取消"
      @ok="handleOk"
    >
      <a-form :model="formModel" layout="vertical" class="mt-2">
        <a-form-item label="店铺名称" required>
          <a-input v-model:value="formModel.name" placeholder="例如: MyStore US" />
        </a-form-item>
        <a-form-item label="myshopify.com 域名" required>
          <a-input
            v-model:value="formModel.myshopifyDomain"
            placeholder="例如: mystore.myshopify.com"
          />
        </a-form-item>
        <a-form-item label="API Key">
          <a-input v-model:value="formModel.apiKey" placeholder="从 Shopify Admin 获取" />
        </a-form-item>
        <a-form-item label="API Secret">
          <a-input
            v-model:value="formModel.apiSecret"
            type="password"
            placeholder="从 Shopify Admin 获取"
          />
        </a-form-item>
        <a-form-item label="Access Token" required>
          <a-input
            v-model:value="formModel.accessToken"
            type="password"
            placeholder="从 Shopify Admin 获取"
          />
        </a-form-item>
        <div class="text-xs text-text-secondary bg-base rounded px-3 py-2">
          提示：请从 Shopify Admin → Apps → Settings → Develop apps → Create an app，获取上述 API
          凭证后填写。
        </div>
      </a-form>
    </a-modal>
  </page-container>
</template>
