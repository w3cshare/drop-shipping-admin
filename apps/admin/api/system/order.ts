import { http } from '@/utils/request'
import type {
  FulfillmentStats,
  Order,
  OrderListQuery,
  OrderStatus,
  ShopifyRemoteOrdersResponse,
} from '@apps/admin/types/order'

export function getOrderListMethod(params: OrderListQuery) {
  return http.Post<RL<Order>>('/admin/orders/list', params)
}

export function getOrderDetailMethod(id: string) {
  return http.Get<R<Order>>(`/admin/orders/${id}`)
}

export function updateOrderStatusMethod(id: string, status: OrderStatus, remark?: string) {
  return http.Post<R<Order>>(`/admin/orders/${id}/status`, { status, remark })
}

export function shipOrderMethod(id: string, trackingNumber?: string, trackingCompany?: string) {
  return http.Post<R<Order>>(`/admin/orders/${id}/ship`, { trackingNumber, trackingCompany })
}

export function exportOrdersMethod(params: OrderListQuery) {
  return http.Post<R<{ total: number; downloadUrl: string }>>('/admin/orders/export', params)
}

export function getOrderSourcesMethod() {
  return http.Get<R<{ key: string; label: string }[]>>('/admin/orders/sources')
}

export function getFulfillmentStatsMethod() {
  return http.Get<R<FulfillmentStats>>('/admin/fulfillment/stats')
}

export function getRecentActivityMethod() {
  return http.Get<
    R<{ id: string; type: string; title: string; description: string; timestamp: string }[]>
  >('/admin/fulfillment/recent-activity')
}

export function getWarehouseStatusMethod() {
  return http.Get<
    R<
      {
        id: string
        name: string
        location: string
        capacity: number
        used: number
        pendingShip: number
        picking: number
        packing: number
      }[]
    >
  >('/admin/fulfillment/warehouse-status')
}

export function getShopifyRemoteOrdersMethod(shop: string) {
  return http.Get<R<ShopifyRemoteOrdersResponse>>(
    `/admin/orders?shop=${encodeURIComponent(shop)}`,
    { mock: false },
  )
}
