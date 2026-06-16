import { http } from '@/utils/request'
import type { ShopifyProductsResponse } from '@apps/admin/types/product'

export interface ShopifyProductsQuery {
  shop: string
  keyword?: string
  status?: string
}

export function getShopifyProductsMethod(params: ShopifyProductsQuery) {
  const queryParts: string[] = [`shop=${encodeURIComponent(params.shop)}`]
  if (params.keyword) queryParts.push(`keyword=${encodeURIComponent(params.keyword)}`)
  if (params.status) queryParts.push(`status=${encodeURIComponent(params.status)}`)
  return http.Get<R<ShopifyProductsResponse>>(
    `/admin/products?${queryParts.join('&')}`,
    { mock: false },
  )
}
