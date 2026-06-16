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

export interface ShopifyOrdersQuery {
  shop: string
  orderNo?: string
  customer?: string
  product?: string
  status?: string
  startDate?: string
  endDate?: string
}

export function getShopifyRemoteOrdersMethod(params: ShopifyOrdersQuery) {
  const queryParts: string[] = [`shop=${encodeURIComponent(params.shop)}`]
  if (params.orderNo) queryParts.push(`orderNo=${encodeURIComponent(params.orderNo)}`)
  if (params.customer) queryParts.push(`customer=${encodeURIComponent(params.customer)}`)
  if (params.product) queryParts.push(`product=${encodeURIComponent(params.product)}`)
  if (params.status) queryParts.push(`status=${encodeURIComponent(params.status)}`)
  if (params.startDate) queryParts.push(`startDate=${encodeURIComponent(params.startDate)}`)
  if (params.endDate) queryParts.push(`endDate=${encodeURIComponent(params.endDate)}`)
  return http.Get<R<ShopifyRemoteOrdersResponse>>(
    `/admin/orders?${queryParts.join('&')}`,
    { mock: false },
  )
}
