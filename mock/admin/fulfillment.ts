import type { FulfillmentStats } from '@apps/admin/types/order'
import { ORDER_STATUS } from '@apps/admin/types/order'
import { defineMock, response } from '../index'

export default defineMock({
  '/admin/fulfillment/stats'() {
    const stats: FulfillmentStats = {
      todayOrders: 128,
      pendingAudit: 23,
      pendingShip: 45,
      shippedToday: 87,
      completedToday: 62,
      shippingRate: 0.87,
      onTimeRate: 0.93,
      avgFulfillmentHours: 18.5,
      weeklyOrdersTrend: [85, 92, 78, 105, 118, 96, 128],
      statusDistribution: [
        { status: ORDER_STATUS.PENDING_PAYMENT, count: 15 },
        { status: ORDER_STATUS.PENDING_AUDIT, count: 23 },
        { status: ORDER_STATUS.PENDING_PICKING, count: 18 },
        { status: ORDER_STATUS.PENDING_PACKING, count: 12 },
        { status: ORDER_STATUS.PENDING_SHIP, count: 45 },
        { status: ORDER_STATUS.SHIPPED, count: 156 },
        { status: ORDER_STATUS.COMPLETED, count: 342 },
        { status: ORDER_STATUS.CANCELLED, count: 18 },
      ],
    }
    return response({
      code: 200,
      msg: 'success',
      data: stats,
    })
  },

  '/admin/fulfillment/recent-activity'() {
    const activities = [
      {
        id: '1',
        type: 'ship',
        title: '订单 SO20260614001 已发货',
        description: '顺丰速运 SF1234567890',
        timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(),
      },
      {
        id: '2',
        type: 'audit',
        title: '订单 SO20260614003 审核通过',
        description: '操作员: 管理员',
        timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
      },
      {
        id: '3',
        type: 'sync',
        title: 'Shopify US 同步完成',
        description: '共同步 12 个新订单',
        timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '4',
        type: 'pick',
        title: '订单 SO20260614004 开始拣货',
        description: '仓库: 上海主仓',
        timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '5',
        type: 'complete',
        title: '订单 SO20260608015 已完成',
        description: '客户已签收',
        timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
      },
      {
        id: '6',
        type: 'dropship',
        title: '代发订单推送成功',
        description: '推送至供应商: 深圳优选',
        timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
      },
    ]
    return response({
      code: 200,
      msg: 'success',
      data: activities,
    })
  },

  '/admin/fulfillment/warehouse-status'() {
    const warehouses = [
      {
        id: 'wh-001',
        name: '上海主仓',
        location: '上海市浦东新区',
        capacity: 10000,
        used: 7650,
        pendingShip: 45,
        picking: 18,
        packing: 12,
      },
      {
        id: 'wh-002',
        name: '深圳分仓',
        location: '广东省深圳市',
        capacity: 5000,
        used: 3200,
        pendingShip: 22,
        picking: 8,
        packing: 5,
      },
      {
        id: 'wh-003',
        name: '北京分仓',
        location: '北京市朝阳区',
        capacity: 3000,
        used: 1850,
        pendingShip: 12,
        picking: 5,
        packing: 3,
      },
    ]
    return response({
      code: 200,
      msg: 'success',
      data: warehouses,
    })
  },
})
