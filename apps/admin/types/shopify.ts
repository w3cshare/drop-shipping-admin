export const SHOPIFY_STORE_STATUS = {
  ACTIVE: 'active',
  EXPIRED: 'expired',
  DISCONNECTED: 'disconnected',
} as const

export type ShopifyStoreStatus = (typeof SHOPIFY_STORE_STATUS)[keyof typeof SHOPIFY_STORE_STATUS]

export const SHOPIFY_STORE_STATUS_LABELS: Record<ShopifyStoreStatus, string> = {
  active: '已连接',
  expired: '已过期',
  disconnected: '未连接',
}

export const SHOPIFY_STORE_STATUS_COLORS: Record<ShopifyStoreStatus, string> = {
  active: 'green',
  expired: 'orange',
  disconnected: 'default',
}

export interface ShopifyStore {
  id: string
  name: string
  domain: string
  myshopifyDomain: string
  status: ShopifyStoreStatus
  apiKey?: string
  accessToken?: string
  connectedAt?: string
  expiresAt?: string
  totalOrders: number
  lastSyncAt?: string
  syncEnabled: boolean
  currency: string
  country: string
}

export interface ShopifyStoreFormData {
  name: string
  myshopifyDomain: string
  apiKey: string
  apiSecret: string
  accessToken: string
}

export const DROPSHIP_STATUS = {
  PENDING: 'pending',
  PROCESSING: 'processing',
  SHIPPED: 'shipped',
  DELIVERED: 'delivered',
  FAILED: 'failed',
} as const

export type DropshipStatus = (typeof DROPSHIP_STATUS)[keyof typeof DROPSHIP_STATUS]

export const DROPSHIP_STATUS_LABELS: Record<DropshipStatus, string> = {
  pending: '待推送',
  processing: '处理中',
  shipped: '已发货',
  delivered: '已送达',
  failed: '失败',
}

export const DROPSHIP_STATUS_COLORS: Record<DropshipStatus, string> = {
  pending: 'default',
  processing: 'blue',
  shipped: 'cyan',
  delivered: 'green',
  failed: 'red',
}

export interface DropshipItem {
  id: string
  productId: string
  productName: string
  sku: string
  quantity: number
  unitPrice: number
}

export interface DropshipOrder {
  id: string
  storeId: string
  storeName: string
  shopifyOrderId: string
  shopifyOrderName: string
  status: DropshipStatus
  items: DropshipItem[]
  totalAmount: number
  currency: string
  customer: {
    name: string
    email?: string
    phone?: string
  }
  shippingAddress: {
    name: string
    phone: string
    address1: string
    address2?: string
    city: string
    province: string
    country: string
    zip: string
  }
  supplierId?: string
  supplierName?: string
  trackingNumber?: string
  trackingCompany?: string
  trackingUrl?: string
  pushedAt?: string
  shippedAt?: string
  deliveredAt?: string
  failedReason?: string
  createdAt: string
}

export interface DropshipListQuery {
  page?: number
  pageSize?: number
  keyword?: string
  status?: DropshipStatus | ''
  storeId?: string
  dateRange?: [string, string] | null
}

export interface InventoryItem {
  id: string
  storeId: string
  storeName: string
  productId: string
  productName: string
  variantId: string
  sku: string
  imageUrl?: string
  shopifyInventory: number
  localInventory: number
  availableToSell: number
  reserved: number
  lastSyncAt?: string
  syncStatus: 'synced' | 'pending' | 'error'
  price: number
  currency: string
}

export interface InventoryListQuery {
  page?: number
  pageSize?: number
  keyword?: string
  storeId?: string
  syncStatus?: 'synced' | 'pending' | 'error' | ''
}

export interface SyncResult {
  success: number
  failed: number
  total: number
  message: string
}

export const SYNC_STATUS_LABELS = {
  synced: '已同步',
  pending: '待同步',
  error: '同步失败',
} as const

export const SYNC_STATUS_COLORS = {
  synced: 'green',
  pending: 'blue',
  error: 'red',
} as const
