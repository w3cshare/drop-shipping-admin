# Shopify 一键代购管理系统 - 验证清单

## Task 1 — 统一日期格式化工具
- [ ] `src/utils/datetime.ts` 存在且导出 `formatDateTime`, `formatDate`, `formatRelative`
- [ ] 函数对 `undefined`/`null`/空字符串输入不抛异常，返回默认值 `-` 或 `空字符串`
- [ ] `apps/admin/pages/orders/list.vue` 的 `createdAt` 列使用 `formatDateTime`
- [ ] `apps/admin/pages/shopify/inventory.vue` 的 `lastSyncAt` 使用 `formatDateTime`
- [ ] `apps/admin/pages/shopify/stores.vue` 的日期列使用 `formatDate` / `formatDateTime`
- [ ] `apps/admin/pages/fulfillment/dashboard.vue` 的最近动态使用 `formatRelative`
- [ ] `apps/admin/pages/orders/detail.vue` 日期列统一

## Task 2 — API 层补齐与统一
- [ ] `apps/admin/api/system/order.ts` 补充 `getOrderActionLogsMethod`
- [ ] `apps/admin/api/system/order.ts` 补充 `updateOrderRemarkMethod`
- [ ] `apps/admin/api/system/order.ts` 补充 `updateOrderAddressMethod`
- [ ] `apps/admin/api/system/order.ts` 补充 `batchShipOrdersMethod`
- [ ] `apps/admin/api/system/order.ts` 补充 `batchExportOrdersMethod`
- [ ] `apps/admin/api/system/shopify.ts` 补充 `getDropshipOrderDetailMethod`
- [ ] `apps/admin/api/system/shopify.ts` 补充 `batchPushDropshipOrdersMethod`
- [ ] `apps/admin/api/system/shopify.ts` 补充 `batchShipDropshipOrdersMethod`
- [ ] `apps/admin/api/system/shopify.ts` 补充 `getSuppliersMethod`
- [ ] `apps/admin/types/order.ts` 补充 `OrderActionLog` 等缺失类型
- [ ] `apps/admin/types/shopify.ts` 补充 `ShopifyStoreDetail`、`DropshipOrderDetail`、`SyncSummary`、`Supplier`
- [ ] TS 编译无类型错误（TypeScript 严格模式检查）
- [ ] 无 `any` 类型使用（显式的，或隐式）

## Task 3 — 订单详情页增强
- [ ] 页面 `apps/admin/pages/orders/detail.vue` 正常加载
- [ ] 物流轨迹区块存在（a-timeline 组件，按时间倒序）
- [ ] 操作日志区块存在（表格或 List，显示操作者、时间、备注）
- [ ] 备注编辑功能存在（可编辑保存，有 loading）
- [ ] 地址可编辑（弹窗编辑并保存）
- [ ] 取消订单有二次确认
- [ ] nextStatusMap 状态流转按钮正常显示
- [ ] 空数据（无物流、无日志）显示 `a-empty` 组件
- [ ] 所有日期统一使用 `formatDateTime`
- [ ] 各 API 请求方法正确（import 路径正确、类型正确）

## Task 4 — 订单列表页增强
- [ ] 订单列表 `apps/admin/pages/orders/list.vue` 搜索栏新增日期范围筛选（range picker）
- [ ] 分页有 `pageSizeOptions`: [10,20,50,100]
- [ ] 分页有 `showSizeChanger`
- [ ] 分页有 `showTotal`（"共 N 条"）
- [ ] 行选择 `rowSelection` 存在
- [ ] 订单来源显示为 `label`（而非 `key` 字符串）
- [ ] 批量发货按钮可点击（有选择项时），disabled 正确
- [ ] 批量发货对话框：输入物流单号与物流公司
- [ ] 批量导出：对话框导出（与现有 `exportOrdersMethod` 整合）
- [ ] 发货按钮：弹窗输入单号+物流公司（不再直接传空字符串）
- [ ] 请求携带 `dateRange` 参数
- [ ] 表格 scroll: x 与 y 合理

## Task 5 — 代发订单增强
- [ ] `apps/admin/pages/shopify/dropship.vue` 日期范围筛选存在
- [ ] 分页配置与 orders/list 一致
- [ ] 物流回传按钮改为弹框输入单号+物流公司
- [ ] 批量推送功能存在（至少一个批量操作入口）
- [ ] 失败订单显示失败原因 tooltip
- [ ] 状态标签 `DROPSHIP_STATUS_LABELS` 正常显示
- [ ] 筛选后请求携带正确的参数

## Task 6 — 库存同步页增强
- [ ] `apps/admin/pages/shopify/inventory.vue` 日期范围筛选存在
- [ ] 店铺（store）下拉筛选存在
- [ ] 分页配置与 orders 一致
- [ ] 统计卡点击跳转功能存在（跳转到筛选后的列表）
- [ ] 全部同步按钮：点击后 dialog 展示 success/failed/total 数
- [ ] 单品同步 loading 状态正确
- [ ] 单品同步错误处理 `message.error`
- [ ] `items` 计算属性数据绑定正确（从 `data ?? []` 获取）
- [ ] 状态标签（synced/pending/error）正常显示

## Task 7 — 店铺授权页增强
- [ ] `apps/admin/pages/shopify/stores.vue` 连接操作有 loading + 错误处理（try-catch）
- [ ] 断开/重新连接操作同样的 loading + 错误处理
- [ ] 同步操作完成后 dialog 展示同步结果（synced orders、updated products、failed）
- [ ] 断开前有二次确认弹窗 `modal.confirm`
- [ ] 店铺表单 a-form 存在必填校验（name/myshopify domain/access token）
- [ ] 状态标签统一（SHOPIFY_STORE_STATUS_LABELS/COLORS）
- [ ] 卡片信息展示完整（total orders / 国家/货币 / 连接时间 / 最近同步）

## Task 8 — 履约看板增强
- [ ] `apps/admin/pages/fulfillment/dashboard.vue` 刷新按钮存在
- [ ] 刷新按钮点击后三个数据源请求重新执行
- [ ] 指标卡（今日订单、待审核、待发货、今日发货、准时率、今日完成）可点击跳转到对应列表页并自动筛选
- [ ] 趋势图标题与日期标注清晰
- [ ] 状态分布 `reduce` 逻辑健壮（total 不为 0 时正常展示，为 0 时 fallback）
- [ ] 最近动态时间统一用 `formatRelative`
- [ ] `maxTrend` 被合理使用或移除避免 warnings

## Task 9 — 列表页体验一致化
- [ ] 三个表格（orders/list, shopify/dropship, shopify/inventory）loading 状态一致
- [ ] 三个表格空状态一致（`a-empty`）
- [ ] 三个表格 `rowSelection` 结构一致
- [ ] 三个表格 `scroll.x` / `scroll.y` 合理配置
- [ ] 固定左列与固定右列一致
- [ ] 分页配置一致
- [ ] 搜索表单按钮大小/位置/间距一致

## Task 10 — 权限点检查与统一
- [ ] 各按钮权限点正确使用 `hasAccess`
- [ ] 权限编码规范一致（`order:view`, `order:ship`, `order:export`, `shopify:connect`, `shopify:disconnect`, `shopify:sync`, `shopify:push`, `shopify:track`, `shopify:inventory:sync`）
- [ ] 页面无重复或过期权限点
- [ ] `<Access>` 组件正确使用（若有使用）

## Task 11 — 类型安全修正
- [ ] TS 编译无错误（`tsc --noEmit` 或项目等价配置）
- [ ] 无不必要的 `any` 使用
- [ ] `R<T>` / `RL<T>` 泛型在所有 API 一致使用
- [ ] `usePagination` 数据解析 `data.data.list ?? []` 风格一致
- [ ] `useRequest` 解析 `data.value?.data ?? []` 风格一致
- [ ] reactive 对象有显式类型声明
- [ ] 表格 `columns` 使用 `TableColumn` 或 `TableProps['columns']` 类型
