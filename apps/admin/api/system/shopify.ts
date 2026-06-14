import { http } from '@/utils/request'
import type {
  DropshipListQuery,
  DropshipOrder,
  InventoryItem,
  InventoryListQuery,
  ShopifyStore,
  ShopifyStoreFormData,
  SyncResult,
} from '@apps/admin/types/shopify'

export function getShopifyStoresMethod() {
  return http.Post<RL<ShopifyStore>>('/admin/shopify/stores/list')
}

export function getShopifyStoreDetailMethod(id: string) {
  return http.Get<R<ShopifyStore>>(`/admin/shopify/stores/${id}`)
}

export function connectShopifyStoreMethod(params: ShopifyStoreFormData) {
  return http.Post<R<ShopifyStore>>('/admin/shopify/stores', params)
}

export function disconnectShopifyStoreMethod(id: string) {
  return http.Post<R<ShopifyStore>>(`/admin/shopify/stores/${id}/disconnect`)
}

export function reconnectShopifyStoreMethod(id: string) {
  return http.Post<R<ShopifyStore>>(`/admin/shopify/stores/${id}/reconnect`)
}

export function syncShopifyStoreMethod(id: string) {
  return http.Post<R<{ storeId: string; syncedOrders: number; updatedProducts: number }>>(
    `/admin/shopify/stores/${id}/sync`,
  )
}

export function getDropshipOrdersMethod(params: DropshipListQuery) {
  return http.Post<RL<DropshipOrder>>('/admin/shopify/dropship/list', params)
}

export function pushDropshipOrderMethod(id: string) {
  return http.Post<R<DropshipOrder>>(`/admin/shopify/dropship/${id}/push`)
}

export function shipDropshipOrderMethod(
  id: string,
  trackingNumber?: string,
  trackingCompany?: string,
) {
  return http.Post<R<DropshipOrder>>(`/admin/shopify/dropship/${id}/ship`, {
    trackingNumber,
    trackingCompany,
  })
}

export function getInventoryMethod(params: InventoryListQuery) {
  return http.Post<RL<InventoryItem>>('/admin/shopify/inventory/list', params)
}

export function syncAllInventoryMethod() {
  return http.Post<R<SyncResult>>('/admin/shopify/inventory/sync')
}

export function syncInventoryItemMethod(id: string) {
  return http.Post<R<InventoryItem>>(`/admin/shopify/inventory/${id}/sync`)
}
