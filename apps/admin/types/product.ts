export interface ShopifyProductImage {
  id: number
  product_id: number
  position: number
  created_at: string
  updated_at: string
  alt: string | null
  width: number
  height: number
  src: string
  variant_ids: number[]
  admin_graphql_api_id: string
}

export interface ShopifyProductVariant {
  admin_graphql_api_id: string
  barcode: string | null
  compare_at_price: string | null
  created_at: string
  id: number
  inventory_policy: string
  position: number
  price: string
  product_id: number
  sku: string | null
  taxable: boolean
  title: string
  updated_at: string
  option1: string | null
  option2: string | null
  option3: string | null
  image_id: number | null
  inventory_item_id: number
  inventory_quantity: number
  old_inventory_quantity: number
}

export interface ShopifyProductOption {
  name: string
  id: number
  product_id: number
  position: number
  values: string[]
}

export interface ShopifyProduct {
  id: string
  name: string
  shop: string
  title: string
  handle: string
  description: string
  vendor: string
  product_type: string
  status: string
  tags: string[]
  images: ShopifyProductImage[]
  variants: ShopifyProductVariant[]
  options: ShopifyProductOption[]
  created_at: string
  updated_at: string
  db_created_at: string
  db_updated_at: string
}

export interface ShopifyProductsPagination {
  page: number
  page_size: number
  total: number
  total_pages: number
  has_next: boolean
  has_prev: boolean
}

export interface ShopifyProductsResponse {
  success: boolean
  shop: string
  data: ShopifyProduct[]
  pagination: ShopifyProductsPagination
}
