export const ORDER_STATUS = {
  PENDING_PAYMENT: 'pending_payment',
  PENDING_AUDIT: 'pending_audit',
  PENDING_PICKING: 'pending_picking',
  PENDING_PACKING: 'pending_packing',
  PENDING_SHIP: 'pending_ship',
  SHIPPED: 'shipped',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled',
} as const

export type OrderStatus = (typeof ORDER_STATUS)[keyof typeof ORDER_STATUS]

export const ORDER_STATUS_LABELS: Record<OrderStatus, string> = {
  pending_payment: '待付款',
  pending_audit: '待审核',
  pending_picking: '待拣货',
  pending_packing: '待打包',
  pending_ship: '待发货',
  shipped: '已发货',
  completed: '已完成',
  cancelled: '已取消',
}

export const ORDER_STATUS_COLORS: Record<OrderStatus, string> = {
  pending_payment: 'orange',
  pending_audit: 'gold',
  pending_picking: 'cyan',
  pending_packing: 'blue',
  pending_ship: 'geekblue',
  shipped: 'purple',
  completed: 'green',
  cancelled: 'red',
}

export interface OrderItem {
  id: string
  productId: string
  productName: string
  productSku: string
  productImage?: string
  quantity: number
  unitPrice: number
  totalPrice: number
}

export interface OrderAddress {
  id?: string
  recipientName: string
  recipientPhone: string
  province: string
  city: string
  district: string
  address: string
  fullAddress: string
  postalCode?: string
}

export interface TrackingEvent {
  id: string
  status: string
  description: string
  location?: string
  timestamp: string
}

export interface Order {
  id: string
  orderNo: string
  status: OrderStatus
  source: string
  sourceOrderId?: string
  totalAmount: number
  shippingFee: number
  discountAmount: number
  paidAmount: number
  paymentMethod?: string
  currency: string
  items: OrderItem[]
  totalQuantity: number
  customer: {
    id?: string
    name: string
    email?: string
    phone?: string
  }
  shippingAddress: OrderAddress
  trackingNumber?: string
  trackingCompany?: string
  trackingUrl?: string
  trackingEvents: TrackingEvent[]
  remark?: string
  createdAt: string
  paidAt?: string
  shippedAt?: string
  completedAt?: string
  cancelledAt?: string
}

export interface OrderListQuery {
  page?: number
  pageSize?: number
  keyword?: string
  status?: OrderStatus | ''
  source?: string
  dateRange?: [string, string] | null
}

export interface OrderActionLog {
  id: string
  orderId: string
  action: string
  operator: string
  remark?: string
  createdAt: string
}

export interface FulfillmentStats {
  todayOrders: number
  pendingAudit: number
  pendingShip: number
  shippedToday: number
  completedToday: number
  shippingRate: number
  onTimeRate: number
  avgFulfillmentHours: number
  weeklyOrdersTrend: number[]
  statusDistribution: {
    status: OrderStatus
    count: number
  }[]
}
