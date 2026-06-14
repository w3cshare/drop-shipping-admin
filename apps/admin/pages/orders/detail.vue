<script setup lang="ts">
import { ArrowLeftOutlined, EnvironmentOutlined, RocketOutlined } from '@antdv-next/icons'
import { useRequest } from 'alova/client'
import { useAccess } from '@/composables/access'
import { useApp } from '@/composables/app'
import { getOrderDetailMethod, updateOrderStatusMethod } from '@apps/admin/api/system/order'
import {
  ORDER_STATUS,
  ORDER_STATUS_COLORS,
  ORDER_STATUS_LABELS,
  type Order,
  type OrderStatus,
} from '@apps/admin/types/order'

defineOptions({ name: 'AdminOrdersDetailPage' })

definePage({
  meta: {
    title: '订单详情',
  },
})

const { message, modal } = useApp()
const { hasAccess } = useAccess()
const router = useRouter()
const route = useRoute()
const orderId = computed(() => String(route.query.id ?? ''))

const {
  data,
  loading,
  send: reload,
} = useRequest((id: string) => getOrderDetailMethod(id), {
  initialArguments: [orderId.value],
  immediate: false,
})

watch(orderId, id => {
  if (id) {
    reload(id)
  }
})

if (orderId.value) {
  reload(orderId.value)
}

const order = computed(() => data.value?.data as Order | undefined)

function formatDate(dateStr?: string) {
  if (!dateStr) return '-'
  const d = new Date(dateStr)
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`
}

const nextStatusMap: Record<OrderStatus, { next: OrderStatus; label: string } | null> = {
  pending_payment: { next: ORDER_STATUS.PENDING_AUDIT, label: '标记已付款' },
  pending_audit: { next: ORDER_STATUS.PENDING_PICKING, label: '审核通过' },
  pending_picking: { next: ORDER_STATUS.PENDING_PACKING, label: '拣货完成' },
  pending_packing: { next: ORDER_STATUS.PENDING_SHIP, label: '打包完成' },
  pending_ship: { next: ORDER_STATUS.SHIPPED, label: '已发货' },
  shipped: { next: ORDER_STATUS.COMPLETED, label: '标记已完成' },
  completed: null,
  cancelled: null,
}

const { send: sendStatus, loading: statusLoading } = useRequest(
  (id: string, status: OrderStatus) => updateOrderStatusMethod(id, status),
  { immediate: false },
)

const handleStatusChange = async (nextStatus: OrderStatus) => {
  if (!order.value) return
  const res = await sendStatus(order.value.id, nextStatus)
  if (res?.data) {
    message.success('订单状态更新成功')
    reload(orderId.value)
  }
}

const confirmCancel = () => {
  if (!order.value) return
  modal.confirm({
    title: '取消订单',
    content: `确定要取消订单 ${order.value.orderNo} 吗？此操作不可撤销。`,
    okText: '确认取消',
    okType: 'danger',
    cancelText: '返回',
    onOk: async () => {
      await handleStatusChange(ORDER_STATUS.CANCELLED)
    },
  })
}

const nextAction = computed(() => {
  if (!order.value) return null
  return nextStatusMap[order.value.status]
})
</script>

<template>
  <page-container>
    <div class="bg-container mx-4 rounded px-4 py-4" v-if="!loading && order">
      <div class="flex items-center justify-between mb-4">
        <div class="flex items-center gap-3">
          <a-button type="text" @click="router.back()">
            <template #icon><ArrowLeftOutlined /></template>
          </a-button>
          <span class="text-lg font-bold">订单 {{ order.orderNo }}</span>
          <a-tag :color="ORDER_STATUS_COLORS[order.status]" class="ml-2 text-sm">
            {{ ORDER_STATUS_LABELS[order.status] }}
          </a-tag>
        </div>
        <a-space>
          <a-button
            v-if="hasAccess('order:ship') && nextAction"
            type="primary"
            :loading="statusLoading"
            @click="() => nextAction && handleStatusChange(nextAction.next)"
          >
            <template #icon><RocketOutlined /></template>
            {{ nextAction?.label }}
          </a-button>
          <a-popconfirm
            v-if="order.status !== 'completed' && order.status !== 'cancelled'"
            title="确定取消此订单？"
            ok-text="确定"
            cancel-text="取消"
            @confirm="confirmCancel"
          >
            <a-button danger>取消订单</a-button>
          </a-popconfirm>
        </a-space>
      </div>

      <a-row :gutter="[24, 24]">
        <a-col :span="24" :lg="12">
          <a-card title="客户信息" :bordered="false" class="bg-white">
            <div class="space-y-3 text-sm">
              <div class="flex justify-between">
                <span class="text-text-secondary">姓名</span>
                <span class="font-medium">{{ order.customer.name }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-text-secondary">邮箱</span>
                <span>{{ order.customer.email ?? '-' }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-text-secondary">电话</span>
                <span>{{ order.customer.phone ?? '-' }}</span>
              </div>
            </div>
          </a-card>
        </a-col>

        <a-col :span="24" :lg="12">
          <a-card title="收货地址" :bordered="false" class="bg-white">
            <div class="text-sm">
              <div class="font-medium mb-2">
                {{ order.shippingAddress.recipientName }} {{ order.shippingAddress.recipientPhone }}
              </div>
              <div class="text-text-secondary flex items-start gap-2">
                <EnvironmentOutlined class="mt-1" />
                <span>{{ order.shippingAddress.fullAddress }}</span>
              </div>
              <div v-if="order.trackingNumber" class="mt-3 pt-3 border-t border-border">
                <div class="text-text-secondary text-xs">物流信息</div>
                <div class="font-medium mt-1">
                  {{ order.trackingCompany }} - {{ order.trackingNumber }}
                </div>
              </div>
            </div>
          </a-card>
        </a-col>

        <a-col :span="24" :lg="12">
          <a-card title="商品清单" :bordered="false" class="bg-white">
            <a-table
              :columns="[
                { title: '商品名称', dataIndex: 'productName', minWidth: 180 },
                { title: 'SKU', dataIndex: 'productSku', width: 140 },
                { title: '单价', dataIndex: 'unitPrice', width: 100, align: 'right' },
                { title: '数量', dataIndex: 'quantity', width: 80, align: 'center' },
                { title: '小计', dataIndex: 'totalPrice', width: 100, align: 'right' },
              ]"
              :data-source="order.items"
              :pagination="false"
              size="small"
            >
              <template #bodyCell="{ record, column }">
                <template v-if="column.dataIndex === 'unitPrice'">
                  ¥ {{ (record as Order['items'][number]).unitPrice.toFixed(2) }}
                </template>
                <template v-else-if="column.dataIndex === 'totalPrice'">
                  ¥ {{ (record as Order['items'][number]).totalPrice.toFixed(2) }}
                </template>
              </template>
            </a-table>
          </a-card>
        </a-col>

        <a-col :span="24" :lg="12">
          <a-card title="费用与状态" :bordered="false" class="bg-white">
            <div class="space-y-3 text-sm">
              <div class="flex justify-between">
                <span class="text-text-secondary">商品金额</span>
                <span>¥ {{ order.totalAmount.toFixed(2) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-text-secondary">运费</span>
                <span>¥ {{ order.shippingFee.toFixed(2) }}</span>
              </div>
              <div class="flex justify-between">
                <span class="text-text-secondary">优惠</span>
                <span>- ¥ {{ order.discountAmount.toFixed(2) }}</span>
              </div>
              <div class="flex justify-between pt-3 border-t border-border">
                <span class="font-medium text-base">实付金额</span>
                <span class="font-bold text-base text-primary"
                  >¥ {{ order.paidAmount.toFixed(2) }}</span
                >
              </div>
              <div class="pt-3 border-t border-border space-y-2 mt-3">
                <div class="flex justify-between">
                  <span class="text-text-secondary">订单来源</span>
                  <span>{{ order.source }}</span>
                </div>
                <div class="flex justify-between">
                  <span class="text-text-secondary">创建时间</span>
                  <span>{{ formatDate(order.createdAt) }}</span>
                </div>
                <div v-if="order.shippedAt" class="flex justify-between">
                  <span class="text-text-secondary">发货时间</span>
                  <span>{{ formatDate(order.shippedAt) }}</span>
                </div>
                <div v-if="order.completedAt" class="flex justify-between">
                  <span class="text-text-secondary">完成时间</span>
                  <span>{{ formatDate(order.completedAt) }}</span>
                </div>
              </div>
            </div>
          </a-card>
        </a-col>
      </a-row>
    </div>

    <div v-else-if="loading" class="mx-4 mt-4 text-center py-20 text-text-secondary">
      <a-spin size="large" tip="加载中..." />
    </div>

    <div v-else class="mx-4 mt-4 text-center py-20 text-text-secondary">
      <a-empty description="订单不存在或已被删除" />
      <a-button class="mt-4" @click="router.back()">返回</a-button>
    </div>
  </page-container>
</template>
