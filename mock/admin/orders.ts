import { v7 } from 'uuid'
import type { Order, OrderListQuery, OrderStatus } from '@apps/admin/types/order'
import { ORDER_STATUS } from '@apps/admin/types/order'
import { defineMock, response } from '../index'

const createOrder = (
  orderNo: string,
  status: OrderStatus,
  customer: { name: string; phone?: string; email?: string },
  items: { productId: string; productName: string; sku: string; qty: number; price: number }[],
  address: {
    province: string
    city: string
    district: string
    address: string
    name: string
    phone: string
  },
  source: string,
  dayOffset: number,
): Order => {
  const now = new Date()
  const baseDate = new Date(now.getTime() - dayOffset * 24 * 60 * 60 * 1000)
  const totalAmount = items.reduce((sum, item) => sum + item.qty * item.price, 0)
  const shippingFee = 15
  const discount = Math.floor(totalAmount * 0.05)

  const statusTimestamps: Partial<Record<OrderStatus, string>> = {
    pending_payment: baseDate.toISOString(),
    pending_audit: new Date(baseDate.getTime() + 5 * 60 * 1000).toISOString(),
    pending_picking: new Date(baseDate.getTime() + 30 * 60 * 1000).toISOString(),
    pending_packing: new Date(baseDate.getTime() + 2 * 60 * 60 * 1000).toISOString(),
    pending_ship: new Date(baseDate.getTime() + 3 * 60 * 60 * 1000).toISOString(),
    shipped: new Date(baseDate.getTime() + 5 * 60 * 60 * 1000).toISOString(),
    completed: new Date(baseDate.getTime() + 3 * 24 * 60 * 60 * 1000).toISOString(),
  }

  const orderItems = items.map(item => ({
    id: v7(),
    productId: item.productId,
    productName: item.productName,
    productSku: item.sku,
    quantity: item.qty,
    unitPrice: item.price,
    totalPrice: item.qty * item.price,
  }))

  const statusOrder: OrderStatus[] = [
    ORDER_STATUS.PENDING_PAYMENT,
    ORDER_STATUS.PENDING_AUDIT,
    ORDER_STATUS.PENDING_PICKING,
    ORDER_STATUS.PENDING_PACKING,
    ORDER_STATUS.PENDING_SHIP,
    ORDER_STATUS.SHIPPED,
    ORDER_STATUS.COMPLETED,
  ]
  const currentIndex = statusOrder.indexOf(status)

  return {
    id: v7(),
    orderNo,
    status,
    source,
    sourceOrderId: source !== 'manual' ? `SH-${orderNo}` : undefined,
    totalAmount,
    shippingFee,
    discountAmount: discount,
    paidAmount: totalAmount - discount + shippingFee,
    paymentMethod: status === ORDER_STATUS.PENDING_PAYMENT ? undefined : 'credit_card',
    currency: 'CNY',
    items: orderItems,
    totalQuantity: items.reduce((sum, item) => sum + item.qty, 0),
    customer,
    shippingAddress: {
      recipientName: address.name,
      recipientPhone: address.phone,
      province: address.province,
      city: address.city,
      district: address.district,
      address: address.address,
      fullAddress: `${address.province}${address.city}${address.district}${address.address}`,
    },
    trackingNumber: currentIndex >= 5 ? `SF${Math.floor(Math.random() * 1000000000)}` : undefined,
    trackingCompany: currentIndex >= 5 ? '顺丰速运' : undefined,
    trackingEvents:
      currentIndex >= 5
        ? [
            {
              id: v7(),
              status: 'shipped',
              description: '订单已从仓库发出',
              location: '上海市',
              timestamp: statusTimestamps.shipped!,
            },
          ]
        : [],
    createdAt: baseDate.toISOString(),
    paidAt: currentIndex >= 1 ? statusTimestamps.pending_audit : undefined,
    shippedAt: currentIndex >= 5 ? statusTimestamps.shipped : undefined,
    completedAt: currentIndex >= 6 ? statusTimestamps.completed : undefined,
  }
}

const ordersSeed: Order[] = [
  createOrder(
    'SO20260614001',
    ORDER_STATUS.SHIPPED,
    { name: '张三', phone: '13812345678', email: 'zhangsan@example.com' },
    [
      {
        productId: 'P001',
        productName: 'Nike Air Max 运动鞋',
        sku: 'NK-AM-42',
        qty: 1,
        price: 899,
      },
      { productId: 'P002', productName: 'Adidas 运动袜', sku: 'AD-SOCK-L', qty: 3, price: 29 },
    ],
    {
      province: '上海市',
      city: '上海市',
      district: '浦东新区',
      address: '陆家嘴金融中心 100 号',
      name: '张三',
      phone: '13812345678',
    },
    'shopify_us',
    0,
  ),
  createOrder(
    'SO20260614002',
    ORDER_STATUS.PENDING_SHIP,
    { name: '李四', phone: '13998765432', email: 'lisi@example.com' },
    [
      {
        productId: 'P003',
        productName: 'Sony WH-1000XM5 耳机',
        sku: 'SN-WH-BLK',
        qty: 1,
        price: 2299,
      },
    ],
    {
      province: '广东省',
      city: '深圳市',
      district: '南山区',
      address: '科技园南区 8 栋',
      name: '李四',
      phone: '13998765432',
    },
    'shopify_eu',
    1,
  ),
  createOrder(
    'SO20260614003',
    ORDER_STATUS.PENDING_PICKING,
    { name: '王五', phone: '13711112222', email: 'wangwu@example.com' },
    [
      {
        productId: 'P004',
        productName: 'Apple Watch Series 9',
        sku: 'AP-WATCH-45',
        qty: 1,
        price: 3199,
      },
      {
        productId: 'P005',
        productName: 'Apple 硅胶保护壳',
        sku: 'AP-CASE-SLV',
        qty: 2,
        price: 299,
      },
    ],
    {
      province: '北京市',
      city: '北京市',
      district: '朝阳区',
      address: '建国门外大街 1 号',
      name: '王五',
      phone: '13711112222',
    },
    'shopify_us',
    2,
  ),
  createOrder(
    'SO20260614004',
    ORDER_STATUS.PENDING_AUDIT,
    { name: '赵六', phone: '13655556666', email: 'zhaoliu@example.com' },
    [
      {
        productId: 'P006',
        productName: 'Dyson V15 吸尘器',
        sku: 'DY-V15-GLD',
        qty: 1,
        price: 4999,
      },
    ],
    {
      province: '浙江省',
      city: '杭州市',
      district: '西湖区',
      address: '文三路 388 号',
      name: '赵六',
      phone: '13655556666',
    },
    'shopify_ca',
    3,
  ),
  createOrder(
    'SO20260614005',
    ORDER_STATUS.COMPLETED,
    { name: '钱七', phone: '13577778888', email: 'qianqi@example.com' },
    [
      {
        productId: 'P007',
        productName: 'Kindle Paperwhite',
        sku: 'AM-KPW-11',
        qty: 1,
        price: 1099,
      },
      { productId: 'P008', productName: 'Kindle 保护套', sku: 'AM-KCASE-BLK', qty: 1, price: 99 },
    ],
    {
      province: '江苏省',
      city: '南京市',
      district: '鼓楼区',
      address: '中山路 100 号',
      name: '钱七',
      phone: '13577778888',
    },
    'shopify_us',
    10,
  ),
  createOrder(
    'SO20260614006',
    ORDER_STATUS.PENDING_PAYMENT,
    { name: '孙八', phone: '13899990000', email: 'sunba@example.com' },
    [{ productId: 'P009', productName: 'Bose QC45 耳机', sku: 'BS-QC45-BLK', qty: 1, price: 2499 }],
    {
      province: '四川省',
      city: '成都市',
      district: '锦江区',
      address: '春熙路 88 号',
      name: '孙八',
      phone: '13899990000',
    },
    'manual',
    0,
  ),
  createOrder(
    'SO20260614007',
    ORDER_STATUS.CANCELLED,
    { name: '周九', phone: '13911112222', email: 'zhoujiu@example.com' },
    [
      {
        productId: 'P010',
        productName: 'Logitech MX Master 3S',
        sku: 'LG-MX3S-GRY',
        qty: 1,
        price: 799,
      },
    ],
    {
      province: '湖北省',
      city: '武汉市',
      district: '武昌区',
      address: '中南路 12 号',
      name: '周九',
      phone: '13911112222',
    },
    'shopify_eu',
    5,
  ),
  createOrder(
    'SO20260614008',
    ORDER_STATUS.PENDING_PACKING,
    { name: '吴十', phone: '13733334444', email: 'wushi@example.com' },
    [
      { productId: 'P011', productName: 'iPad Air 13寸', sku: 'AP-IPAIR-13', qty: 1, price: 4799 },
      {
        productId: 'P012',
        productName: 'Apple Pencil (USB-C)',
        sku: 'AP-PENCIL-UC',
        qty: 1,
        price: 799,
      },
      {
        productId: 'P013',
        productName: 'iPad 智能双面夹',
        sku: 'AP-ICASE-BLK',
        qty: 1,
        price: 699,
      },
    ],
    {
      province: '湖南省',
      city: '长沙市',
      district: '岳麓区',
      address: '银盆岭路 56 号',
      name: '吴十',
      phone: '13733334444',
    },
    'shopify_us',
    2,
  ),
]

function filterOrders(query: OrderListQuery) {
  return ordersSeed.filter(order => {
    if (query.keyword) {
      const kw = query.keyword.toLowerCase()
      if (
        !order.orderNo.toLowerCase().includes(kw) &&
        !order.customer.name.toLowerCase().includes(kw) &&
        !(order.customer.phone ?? '').includes(kw)
      ) {
        return false
      }
    }
    if (query.status && order.status !== query.status) {
      return false
    }
    if (query.source && order.source !== query.source) {
      return false
    }
    return true
  })
}

export default defineMock({
  '[POST]/admin/orders/list'({ data }) {
    const payload = typeof data === 'object' && data !== null ? (data as OrderListQuery) : {}
    const filtered = filterOrders(payload)
    const page = typeof payload.page === 'number' && payload.page > 0 ? payload.page : 1
    const pageSize =
      typeof payload.pageSize === 'number' && payload.pageSize > 0 ? payload.pageSize : 10
    const start = (page - 1) * pageSize
    const list = filtered.slice(start, start + pageSize)

    return response({
      code: 200,
      msg: 'success',
      data: {
        list,
        total: filtered.length,
      },
    })
  },

  '[GET]/admin/orders/{id}'({ params }) {
    const id = String((params as Record<string, unknown>).id ?? '')
    const order = ordersSeed.find(o => o.id === id || o.orderNo === id)
    if (!order) {
      return response(
        { code: 404, msg: '订单不存在', data: null },
        { status: 404, statusText: 'Not Found' },
      )
    }
    return response({
      code: 200,
      msg: 'success',
      data: order,
    })
  },

  '[POST]/admin/orders/{id}/status'({ params, data }) {
    const id = String((params as Record<string, unknown>).id ?? '')
    const order = ordersSeed.find(o => o.id === id || o.orderNo === id)
    if (!order) {
      return response(
        { code: 404, msg: '订单不存在', data: null },
        { status: 404, statusText: 'Not Found' },
      )
    }
    const payload = (data ?? {}) as { status: OrderStatus; remark?: string }
    order.status = payload.status
    if (payload.status === ORDER_STATUS.SHIPPED && !order.shippedAt) {
      order.shippedAt = new Date().toISOString()
      order.trackingNumber = `SF${Math.floor(Math.random() * 1000000000)}`
      order.trackingCompany = '顺丰速运'
    }
    if (payload.status === ORDER_STATUS.COMPLETED && !order.completedAt) {
      order.completedAt = new Date().toISOString()
    }
    if (payload.status === ORDER_STATUS.CANCELLED) {
      order.cancelledAt = new Date().toISOString()
    }
    return response({
      code: 200,
      msg: '订单状态更新成功',
      data: order,
    })
  },

  '[POST]/admin/orders/{id}/ship'({ params, data }) {
    const id = String((params as Record<string, unknown>).id ?? '')
    const order = ordersSeed.find(o => o.id === id || o.orderNo === id)
    if (!order) {
      return response(
        { code: 404, msg: '订单不存在', data: null },
        { status: 404, statusText: 'Not Found' },
      )
    }
    const payload = (data ?? {}) as { trackingNumber?: string; trackingCompany?: string }
    order.status = ORDER_STATUS.SHIPPED
    order.trackingNumber = payload.trackingNumber ?? `SF${Math.floor(Math.random() * 1000000000)}`
    order.trackingCompany = payload.trackingCompany ?? '顺丰速运'
    order.shippedAt = new Date().toISOString()
    return response({
      code: 200,
      msg: '发货成功',
      data: order,
    })
  },

  '[POST]/admin/orders/export'({ data }) {
    const payload = typeof data === 'object' && data !== null ? (data as OrderListQuery) : {}
    const filtered = filterOrders(payload)
    return response({
      code: 200,
      msg: `成功导出 ${filtered.length} 条订单`,
      data: {
        total: filtered.length,
        downloadUrl: '/export/orders.xlsx',
      },
    })
  },

  '[GET]/admin/orders/sources'() {
    return response({
      code: 200,
      msg: 'success',
      data: [
        { key: 'shopify_us', label: 'Shopify (US)' },
        { key: 'shopify_eu', label: 'Shopify (EU)' },
        { key: 'shopify_ca', label: 'Shopify (Canada)' },
        { key: 'manual', label: '手动创建' },
      ],
    })
  },
})
