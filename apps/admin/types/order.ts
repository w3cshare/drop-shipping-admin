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

export interface ShopifyMoney {
  amount: string
  currency_code: string
}

export interface ShopifyPriceSet {
  shop_money: ShopifyMoney
  presentment_money: ShopifyMoney
}

export interface ShopifyLineItem {
  id: number
  admin_graphql_api_id?: string
  name: string
  title: string
  quantity: number
  current_quantity?: number
  fulfillable_quantity?: number
  fulfillment_status?: string | null
  price: string
  price_set?: ShopifyPriceSet
  sku?: string | null
  product_id?: number | string | null
  variant_id?: number | string | null
  vendor?: string
  taxable?: boolean
  total_discount?: string
}

export interface ShopifyRemoteOrder {
  id: string
  name: string
  shop: string
  status?: string
  financial_status?: string
  fulfillment_status?: string | null
  type?: string
  email?: string | null
  order_number?: number
  customer?: {
    first_name?: string
    last_name?: string
    email?: string
  }
  total_price_set?: ShopifyPriceSet
  subtotal_price_set?: ShopifyPriceSet
  shipping_price_set?: ShopifyPriceSet
  total_tax_set?: ShopifyPriceSet
  total_refunded_set?: ShopifyPriceSet | null
  refunded?: boolean
  payment_gateway_names?: string[]
  line_items?: ShopifyLineItem[]
  shipping_address?: unknown
  billing_address?: unknown
  created_at: string
  updated_at?: string
  db_created_at?: string
  db_updated_at?: string
}

export interface ShopifyRemoteOrdersPagination {
  page: number
  page_size: number
  total: number
  total_pages: number
  has_next: boolean
  has_prev: boolean
}

export interface ShopifyRemoteOrdersResponse {
  success: boolean
  shop: string
  data: ShopifyRemoteOrder[]
  pagination: ShopifyRemoteOrdersPagination
}
