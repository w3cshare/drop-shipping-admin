import { v7 } from 'uuid'
import type {
  DropshipListQuery,
  DropshipOrder,
  InventoryItem,
  InventoryListQuery,
  ShopifyStore,
  ShopifyStoreFormData,
} from '@apps/admin/types/shopify'
import { DROPSHIP_STATUS, SHOPIFY_STORE_STATUS } from '@apps/admin/types/shopify'
import { defineMock, response } from '../index'

const storesSeed: ShopifyStore[] = [
  {
    id: 'store-001',
    name: 'MyStore US',
    domain: 'mystore.com',
    myshopifyDomain: 'mystore.myshopify.com',
    status: SHOPIFY_STORE_STATUS.ACTIVE,
    connectedAt: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(),
    totalOrders: 1256,
    lastSyncAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    syncEnabled: true,
    currency: 'USD',
    country: 'US',
  },
  {
    id: 'store-002',
    name: 'MyStore EU',
    domain: 'mystore.eu',
    myshopifyDomain: 'mystore-eu.myshopify.com',
    status: SHOPIFY_STORE_STATUS.ACTIVE,
    connectedAt: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000).toISOString(),
    totalOrders: 876,
    lastSyncAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
    syncEnabled: true,
    currency: 'EUR',
    country: 'DE',
  },
  {
    id: 'store-003',
    name: 'MyStore Canada',
    domain: 'mystore.ca',
    myshopifyDomain: 'mystore-ca.myshopify.com',
    status: SHOPIFY_STORE_STATUS.EXPIRED,
    connectedAt: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
    expiresAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    totalOrders: 432,
    lastSyncAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
    syncEnabled: false,
    currency: 'CAD',
    country: 'CA',
  },
  {
    id: 'store-004',
    name: 'MyStore UK',
    domain: 'mystore.co.uk',
    myshopifyDomain: 'mystore-uk.myshopify.com',
    status: SHOPIFY_STORE_STATUS.DISCONNECTED,
    totalOrders: 0,
    syncEnabled: false,
    currency: 'GBP',
    country: 'UK',
  },
]

const dropshipOrdersSeed: DropshipOrder[] = [
  {
    id: v7(),
    storeId: 'store-001',
    storeName: 'MyStore US',
    shopifyOrderId: 'SH-1001',
    shopifyOrderName: '#1001',
    status: DROPSHIP_STATUS.SHIPPED,
    items: [
      {
        id: v7(),
        productId: 'P001',
        productName: 'Nike Air Max 运动鞋',
        sku: 'NK-AM-42',
        quantity: 1,
        unitPrice: 899,
      },
    ],
    totalAmount: 899,
    currency: 'USD',
    customer: {
      name: 'John Smith',
      email: 'john@example.com',
      phone: '+1-555-0101',
    },
    shippingAddress: {
      name: 'John Smith',
      phone: '+1-555-0101',
      address1: '123 Main Street',
      city: 'New York',
      province: 'NY',
      country: 'US',
      zip: '10001',
    },
    supplierId: 'sup-001',
    supplierName: '深圳优选供应商',
    trackingNumber: 'SF1234567890',
    trackingCompany: 'SF Express',
    trackingUrl: 'https://www.sf-express.com/track/SF1234567890',
    pushedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    shippedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: v7(),
    storeId: 'store-001',
    storeName: 'MyStore US',
    shopifyOrderId: 'SH-1002',
    shopifyOrderName: '#1002',
    status: DROPSHIP_STATUS.PROCESSING,
    items: [
      {
        id: v7(),
        productId: 'P003',
        productName: 'Sony WH-1000XM5 耳机',
        sku: 'SN-WH-BLK',
        quantity: 1,
        unitPrice: 2299,
      },
    ],
    totalAmount: 2299,
    currency: 'USD',
    customer: {
      name: 'Mary Johnson',
      email: 'mary@example.com',
      phone: '+1-555-0202',
    },
    shippingAddress: {
      name: 'Mary Johnson',
      phone: '+1-555-0202',
      address1: '456 Oak Avenue',
      city: 'Los Angeles',
      province: 'CA',
      country: 'US',
      zip: '90001',
    },
    supplierId: 'sup-002',
    supplierName: '广州电子供应商',
    pushedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: v7(),
    storeId: 'store-002',
    storeName: 'MyStore EU',
    shopifyOrderId: 'SH-2001',
    shopifyOrderName: '#2001',
    status: DROPSHIP_STATUS.PENDING,
    items: [
      {
        id: v7(),
        productId: 'P004',
        productName: 'Apple Watch Series 9',
        sku: 'AP-WATCH-45',
        quantity: 1,
        unitPrice: 3199,
      },
    ],
    totalAmount: 3199,
    currency: 'EUR',
    customer: {
      name: 'Hans Mueller',
      email: 'hans@example.de',
      phone: '+49-30-12345',
    },
    shippingAddress: {
      name: 'Hans Mueller',
      phone: '+49-30-12345',
      address1: 'Friedrichstrasse 123',
      city: 'Berlin',
      province: 'BE',
      country: 'DE',
      zip: '10117',
    },
    createdAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
  },
  {
    id: v7(),
    storeId: 'store-001',
    storeName: 'MyStore US',
    shopifyOrderId: 'SH-1003',
    shopifyOrderName: '#1003',
    status: DROPSHIP_STATUS.FAILED,
    items: [
      {
        id: v7(),
        productId: 'P006',
        productName: 'Dyson V15 吸尘器',
        sku: 'DY-V15-GLD',
        quantity: 1,
        unitPrice: 4999,
      },
    ],
    totalAmount: 4999,
    currency: 'USD',
    customer: {
      name: 'David Brown',
      email: 'david@example.com',
      phone: '+1-555-0303',
    },
    shippingAddress: {
      name: 'David Brown',
      phone: '+1-555-0303',
      address1: '789 Pine Road',
      city: 'Chicago',
      province: 'IL',
      country: 'US',
      zip: '60601',
    },
    failedReason: '商品库存不足',
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
  },
  {
    id: v7(),
    storeId: 'store-002',
    storeName: 'MyStore EU',
    shopifyOrderId: 'SH-2002',
    shopifyOrderName: '#2002',
    status: DROPSHIP_STATUS.DELIVERED,
    items: [
      {
        id: v7(),
        productId: 'P007',
        productName: 'Kindle Paperwhite',
        sku: 'AM-KPW-11',
        quantity: 1,
        unitPrice: 1099,
      },
    ],
    totalAmount: 1099,
    currency: 'EUR',
    customer: {
      name: 'Sophie Dubois',
      email: 'sophie@example.fr',
      phone: '+33-1-2345-6789',
    },
    shippingAddress: {
      name: 'Sophie Dubois',
      phone: '+33-1-2345-6789',
      address1: 'Rue de Rivoli 123',
      city: 'Paris',
      province: 'IDF',
      country: 'FR',
      zip: '75001',
    },
    supplierId: 'sup-001',
    supplierName: '深圳优选供应商',
    trackingNumber: 'YT9876543210',
    trackingCompany: 'YunExpress',
    trackingUrl: 'https://www.yunexpress.com/track/YT9876543210',
    pushedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    shippedAt: new Date(Date.now() - 1.5 * 24 * 60 * 60 * 1000).toISOString(),
    deliveredAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
  },
]

const inventorySeed: InventoryItem[] = [
  {
    id: 'inv-001',
    storeId: 'store-001',
    storeName: 'MyStore US',
    productId: 'P001',
    productName: 'Nike Air Max 运动鞋',
    variantId: 'V-001',
    sku: 'NK-AM-42',
    shopifyInventory: 125,
    localInventory: 130,
    availableToSell: 125,
    reserved: 5,
    lastSyncAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    syncStatus: 'synced',
    price: 899,
    currency: 'USD',
  },
  {
    id: 'inv-002',
    storeId: 'store-001',
    storeName: 'MyStore US',
    productId: 'P003',
    productName: 'Sony WH-1000XM5 耳机',
    variantId: 'V-002',
    sku: 'SN-WH-BLK',
    shopifyInventory: 45,
    localInventory: 60,
    availableToSell: 45,
    reserved: 15,
    lastSyncAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
    syncStatus: 'synced',
    price: 2299,
    currency: 'USD',
  },
  {
    id: 'inv-003',
    storeId: 'store-001',
    storeName: 'MyStore US',
    productId: 'P006',
    productName: 'Dyson V15 吸尘器',
    variantId: 'V-003',
    sku: 'DY-V15-GLD',
    shopifyInventory: 0,
    localInventory: 12,
    availableToSell: 0,
    reserved: 0,
    lastSyncAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    syncStatus: 'pending',
    price: 4999,
    currency: 'USD',
  },
  {
    id: 'inv-004',
    storeId: 'store-002',
    storeName: 'MyStore EU',
    productId: 'P004',
    productName: 'Apple Watch Series 9',
    variantId: 'V-004',
    sku: 'AP-WATCH-45',
    shopifyInventory: 30,
    localInventory: 30,
    availableToSell: 30,
    reserved: 0,
    lastSyncAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
    syncStatus: 'synced',
    price: 3199,
    currency: 'EUR',
  },
  {
    id: 'inv-005',
    storeId: 'store-002',
    storeName: 'MyStore EU',
    productId: 'P007',
    productName: 'Kindle Paperwhite',
    variantId: 'V-005',
    sku: 'AM-KPW-11',
    shopifyInventory: 200,
    localInventory: 180,
    availableToSell: 180,
    reserved: 20,
    lastSyncAt: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
    syncStatus: 'error',
    price: 1099,
    currency: 'EUR',
  },
  {
    id: 'inv-006',
    storeId: 'store-001',
    storeName: 'MyStore US',
    productId: 'P011',
    productName: 'iPad Air 13寸',
    variantId: 'V-006',
    sku: 'AP-IPAIR-13',
    shopifyInventory: 15,
    localInventory: 15,
    availableToSell: 15,
    reserved: 0,
    lastSyncAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
    syncStatus: 'synced',
    price: 4799,
    currency: 'USD',
  },
]

export default defineMock({
  '[POST]/admin/shopify/stores/list'() {
    return response({
      code: 200,
      msg: 'success',
      data: {
        list: storesSeed,
        total: storesSeed.length,
      },
    })
  },

  '[GET]/admin/shopify/stores/{id}'({ params }) {
    const id = String((params as Record<string, unknown>).id ?? '')
    const store = storesSeed.find(s => s.id === id)
    if (!store) {
      return response(
        { code: 404, msg: '店铺不存在', data: null },
        { status: 404, statusText: 'Not Found' },
      )
    }
    return response({
      code: 200,
      msg: 'success',
      data: store,
    })
  },

  '[POST]/admin/shopify/stores'({ data }) {
    const payload = (data ?? {}) as ShopifyStoreFormData
    const newStore: ShopifyStore = {
      id: v7(),
      name: payload.name,
      domain: payload.myshopifyDomain.replace('.myshopify.com', ''),
      myshopifyDomain: payload.myshopifyDomain,
      status: SHOPIFY_STORE_STATUS.ACTIVE,
      connectedAt: new Date().toISOString(),
      totalOrders: 0,
      lastSyncAt: new Date().toISOString(),
      syncEnabled: true,
      currency: 'USD',
      country: 'US',
    }
    storesSeed.push(newStore)
    return response({
      code: 200,
      msg: '店铺连接成功',
      data: newStore,
    })
  },

  '[POST]/admin/shopify/stores/{id}/disconnect'({ params }) {
    const id = String((params as Record<string, unknown>).id ?? '')
    const store = storesSeed.find(s => s.id === id)
    if (!store) {
      return response(
        { code: 404, msg: '店铺不存在', data: null },
        { status: 404, statusText: 'Not Found' },
      )
    }
    store.status = SHOPIFY_STORE_STATUS.DISCONNECTED
    store.syncEnabled = false
    return response({
      code: 200,
      msg: '店铺已断开连接',
      data: store,
    })
  },

  '[POST]/admin/shopify/stores/{id}/reconnect'({ params }) {
    const id = String((params as Record<string, unknown>).id ?? '')
    const store = storesSeed.find(s => s.id === id)
    if (!store) {
      return response(
        { code: 404, msg: '店铺不存在', data: null },
        { status: 404, statusText: 'Not Found' },
      )
    }
    store.status = SHOPIFY_STORE_STATUS.ACTIVE
    store.syncEnabled = true
    store.connectedAt = new Date().toISOString()
    return response({
      code: 200,
      msg: '店铺重新连接成功',
      data: store,
    })
  },

  '[POST]/admin/shopify/stores/{id}/sync'({ params }) {
    const id = String((params as Record<string, unknown>).id ?? '')
    const store = storesSeed.find(s => s.id === id)
    if (!store) {
      return response(
        { code: 404, msg: '店铺不存在', data: null },
        { status: 404, statusText: 'Not Found' },
      )
    }
    store.lastSyncAt = new Date().toISOString()
    store.totalOrders += Math.floor(Math.random() * 10) + 1
    return response({
      code: 200,
      msg: `同步完成，共同步 ${Math.floor(Math.random() * 10) + 1} 个新订单`,
      data: {
        storeId: store.id,
        syncedOrders: Math.floor(Math.random() * 10) + 1,
        updatedProducts: Math.floor(Math.random() * 20) + 5,
      },
    })
  },

  '[POST]/admin/shopify/dropship/list'({ data }) {
    const payload = (data ?? {}) as DropshipListQuery
    const filtered = dropshipOrdersSeed.filter(order => {
      if (payload.keyword) {
        const kw = payload.keyword.toLowerCase()
        if (
          !order.shopifyOrderName.toLowerCase().includes(kw) &&
          !order.customer.name.toLowerCase().includes(kw) &&
          !(order.trackingNumber ?? '').toLowerCase().includes(kw)
        ) {
          return false
        }
      }
      if (payload.status && order.status !== payload.status) {
        return false
      }
      if (payload.storeId && order.storeId !== payload.storeId) {
        return false
      }
      return true
    })
    const page = typeof payload.page === 'number' && payload.page > 0 ? payload.page : 1
    const pageSize =
      typeof payload.pageSize === 'number' && payload.pageSize > 0 ? payload.pageSize : 10
    const start = (page - 1) * pageSize

    return response({
      code: 200,
      msg: 'success',
      data: {
        list: filtered.slice(start, start + pageSize),
        total: filtered.length,
      },
    })
  },

  '[POST]/admin/shopify/dropship/{id}/push'({ params }) {
    const id = String((params as Record<string, unknown>).id ?? '')
    const order = dropshipOrdersSeed.find(o => o.id === id)
    if (!order) {
      return response(
        { code: 404, msg: '订单不存在', data: null },
        { status: 404, statusText: 'Not Found' },
      )
    }
    order.status = DROPSHIP_STATUS.PROCESSING
    order.pushedAt = new Date().toISOString()
    order.supplierId = 'sup-001'
    order.supplierName = '深圳优选供应商'
    return response({
      code: 200,
      msg: '订单已推送到代发商',
      data: order,
    })
  },

  '[POST]/admin/shopify/dropship/{id}/ship'({ params, data }) {
    const id = String((params as Record<string, unknown>).id ?? '')
    const order = dropshipOrdersSeed.find(o => o.id === id)
    if (!order) {
      return response(
        { code: 404, msg: '订单不存在', data: null },
        { status: 404, statusText: 'Not Found' },
      )
    }
    const payload = (data ?? {}) as { trackingNumber?: string; trackingCompany?: string }
    order.status = DROPSHIP_STATUS.SHIPPED
    order.trackingNumber = payload.trackingNumber ?? `SF${Math.floor(Math.random() * 1000000000)}`
    order.trackingCompany = payload.trackingCompany ?? 'SF Express'
    order.shippedAt = new Date().toISOString()
    return response({
      code: 200,
      msg: '物流信息已回传',
      data: order,
    })
  },

  '[POST]/admin/shopify/inventory/list'({ data }) {
    const payload = (data ?? {}) as InventoryListQuery
    const filtered = inventorySeed.filter(item => {
      if (payload.keyword) {
        const kw = payload.keyword.toLowerCase()
        if (!item.productName.toLowerCase().includes(kw) && !item.sku.toLowerCase().includes(kw)) {
          return false
        }
      }
      if (payload.storeId && item.storeId !== payload.storeId) {
        return false
      }
      if (payload.syncStatus && item.syncStatus !== payload.syncStatus) {
        return false
      }
      return true
    })
    const page = typeof payload.page === 'number' && payload.page > 0 ? payload.page : 1
    const pageSize =
      typeof payload.pageSize === 'number' && payload.pageSize > 0 ? payload.pageSize : 10
    const start = (page - 1) * pageSize

    return response({
      code: 200,
      msg: 'success',
      data: {
        list: filtered.slice(start, start + pageSize),
        total: filtered.length,
      },
    })
  },

  '[POST]/admin/shopify/inventory/sync'() {
    inventorySeed.forEach(item => {
      item.syncStatus = 'synced'
      item.lastSyncAt = new Date().toISOString()
    })
    return response({
      code: 200,
      msg: `库存同步完成，共同步 ${inventorySeed.length} 个商品`,
      data: {
        total: inventorySeed.length,
        success: inventorySeed.length,
        failed: 0,
      },
    })
  },

  '[POST]/admin/shopify/inventory/{id}/sync'({ params }) {
    const id = String((params as Record<string, unknown>).id ?? '')
    const item = inventorySeed.find(i => i.id === id)
    if (!item) {
      return response(
        { code: 404, msg: '商品不存在', data: null },
        { status: 404, statusText: 'Not Found' },
      )
    }
    item.syncStatus = 'synced'
    item.lastSyncAt = new Date().toISOString()
    return response({
      code: 200,
      msg: '商品库存同步完成',
      data: item,
    })
  },
})
