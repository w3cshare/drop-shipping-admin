# Shopify 一键代购管理系统 - 实现计划（任务列表）

## [x] Task 1: 统一日期格式化工具
- **Priority**: P0
- **Depends On**: None
- **Description**: 
  - 在 `src/utils/` 下创建统一的日期格式化工具模块（datetime.ts）
  - 提供：`formatDateTime(date?: string | Date, format?: string)` 统一输出 `YYYY-MM-DD HH:mm`
  - 提供：`formatDate(date?: string | Date)` 输出 `YYYY-MM-DD`
  - 提供：`formatRelative(date?: string | Date)` 相对时间（X 分钟前/X 小时前/X 天前）
  - 类型安全，避免 Date 为空导致 NaN
- **Acceptance Criteria Addressed**: AC-6, AC-10
- **Test Requirements**:
  - `programmatic` TR-1.1: 所有现有手写格式化（`new Date()` 手动格式化）替换为调用 `formatDateTime`
  - `programmatic` TR-1.2: `apps/admin/pages/orders/list.vue` 的 createdAt 列统一格式化
  - `programmatic` TR-1.3: `apps/admin/pages/shopify/stores.vue` 日期列统一
  - `programmatic` TR-1.4: `apps/admin/pages/fulfillment/dashboard.vue` 最近动态相对时间统一
  - `human-judgement` TR-1.5: 所有日期显示格式视觉一致（在代码审查中核查）
- **Notes**: 此任务仅引入工具，后续任务替换调用

## [x] Task 2: API 层补齐与统一（types & api）
- **Priority**: P0
- **Depends On**: None
- **Description**: 
  - 补充 `apps/admin/types/order.ts` 类型：`OrderDetail`（含 trackingEvents、actionLogs）
  - 补充 `apps/admin/types/shopify.ts` 类型：`ShopifyStoreDetail`、`DropshipOrderDetail`、`SyncSummary`、`Supplier`
  - 补充 `apps/admin/api/system/order.ts`: `getOrderActionLogsMethod(id)`，`updateOrderRemarkMethod(id, remark)`，`updateOrderAddressMethod(id, address)`，`batchShipOrdersMethod(ids, trackingNumber, trackingCompany)`，`batchExportOrdersMethod(query)`
  - 补充 `apps/admin/api/system/shopify.ts`: `getDropshipOrderDetailMethod(id)`, `batchPushDropshipOrdersMethod(ids)`, `batchShipDropshipOrdersMethod(ids, trackingNumber, trackingCompany)`, `getSuppliersMethod()`
  - 所有请求统一 `http.Get<R<T>>` / `http.Post<RL<T>>` 类型签名
- **Acceptance Criteria Addressed**: AC-9, AC-10
- **Test Requirements**:
  - `programmatic` TR-2.1: `tsc --noEmit` 编译无类型错误（或与项目现有配置等价校验）
  - `programmatic` TR-2.2: 新增 API 方法文件无 `any`
  - `human-judgement` TR-2.3: 所有 API 方法命名风格一致（动词前缀 + 对象 + Method）
- **Notes**: 当前 mock 数据未检查返回结构正确性，补充类型仅需保持一致

## [x] Task 3: 订单详情页增强
- **Priority**: P0
- **Depends On**: Task 1, Task 2
- **Description**:
  - 编辑 `apps/admin/pages/orders/detail.vue`
  - 新增物流轨迹区块（a-timeline 按时间倒序）
  - 新增操作日志区块（表格/List 显示操作人、时间、备注）
  - 新增备注编辑区（textarea + 保存按钮）
  - 地址可编辑（弹窗编辑并保存）
  - 新增取消订单确认（a-popconfirm 二次确认）
  - 状态流转按钮 nextStatusMap 逻辑保留并完善显示
- **Acceptance Criteria Addressed**: AC-1
- **Test Requirements**:
  - `programmatic` TR-3.1: `formatDateTime` 替换手写格式化
  - `programmatic` TR-3.2: 新增 API 方法被正确调用（review import）
  - `human-judgement` TR-3.3: 布局与现有卡片风格一致、对齐良好
  - `human-judgement` TR-3.4: 空数据（无物流、无日志）显示 `a-empty` 提示
- **Notes**: 保持现有 UI 结构一致

## [x] Task 4: 订单列表页增强（搜索、批量、分页一致）
- **Priority**: P0
- **Depends On**: Task 1, Task 2
- **Description**:
  - 编辑 `apps/admin/pages/orders/list.vue`
  - 增加日期范围筛选（a-range-picker）
  - 订单来源显示 `label` 而非 `key`（基于 sourcesData 映射）
  - 分页统一：`pageSizeOptions: [10,20,50,100]`，显示总条数与当前页
  - 行选择（rowSelection）+ 批量发货（输入单号）
  - 批量导出（与现有导出接口整合）
  - 发货按钮改为弹窗输入单号 + 物流公司
- **Acceptance Criteria Addressed**: AC-2, AC-3, AC-4
- **Test Requirements**:
  - `programmatic` TR-4.1: `searchForm` 增加 dateRange 字段，请求中携带 dateRange
  - `programmatic` TR-4.2: `pagination` 含 pageSizeOptions/showSizeChanger/showTotal
  - `programmatic` TR-4.3: 批量按钮在至少选择一项时可点，否则 disabled
  - `human-judgement` TR-4.4: 批量发货/批量导出对话框与现有弹窗风格一致
- **Notes**: 发货弹窗复用同样的单号输入

## [x] Task 5: 代发订单页增强（shopify/dropship）
- **Priority**: P0
- **Depends On**: Task 1, Task 2
- **Description**:
  - 编辑 `apps/admin/pages/shopify/dropship.vue`
  - 物流回传按钮改为弹窗输入单号+物流公司（之前直接传空串）
  - 增加日期范围筛选
  - 增加店铺多选筛选（下拉多选？或单选）
  - 增加批量推送
  - 失败订单显示失败原因（Failed reason tooltip）
  - 分页统一（同 orders/list）
  - 状态标签显示为 DropshipStatus 的标签化展示
- **Acceptance Criteria Addressed**: AC-2, AC-3, AC-8
- **Test Requirements**:
  - `programmatic` TR-5.1: `handleShip` 调用弹窗输入，传参不再为空字符串
  - `programmatic` TR-5.2: `dateRange` 字段携带请求
  - `programmatic` TR-5.3: 批量推送有选择/全选、可确认
  - `human-judgement` TR-5.4: 失败原因tooltip 正常显示
- **Notes**: 与 orders 列表页保持视觉一致

## [x] Task 6: 库存同步页增强（shopify/inventory）
- **Priority**: P1
- **Depends On**: Task 1, Task 2
- **Description**:
  - 编辑 `apps/admin/pages/shopify/inventory.vue`
  - 增加日期范围筛选
  - 增加按 store（店铺）下拉筛选
  - 分页统一
  - 统计卡可点击跳转到带 filter 的列表页
  - 全部同步按钮结果展示（success/failed/total 的 dialog 摘要）
  - 单品同步有 loading/错误处理
  - 修复 `items` 与 `data.value` 不一致的数据绑定
- **Acceptance Criteria Addressed**: AC-2, AC-3, AC-5
- **Test Requirements**:
  - `programmatic` TR-6.1: 统计卡使用 correct computed
  - `programmatic` TR-6.2: `items` 正确取自 `data ?? []`
  - `programmatic` TR-6.3: 筛选携带 storeId / dateRange
  - `human-judgement` TR-6.4: 状态标签 sync status、统计卡点击跳转正确

## [x] Task 7: 店铺授权页增强（shopify/stores）
- **Priority**: P1
- **Depends On**: Task 1, Task 2
- **Description**:
  - 编辑 `apps/admin/pages/shopify/stores.vue`
  - 连接/断开/重新连接操作增加 loading 和错误处理（try-catch）
  - 同步时展示同步结果 dialog（新增订单数、更新商品数、失败数）
  - 断开前二次确认
  - 新增店铺表单必填项校验（a-form 校验）
  - 店铺卡片的状态标签统一
  - 修复断开连接的错误反馈
- **Acceptance Criteria Addressed**: AC-5
- **Test Requirements**:
  - `programmatic` TR-7.1: `handleConnect` try-catch 错误处理
  - `programmatic` TR-7.2: 店铺表单校验规则存在（name、accessToken、domain）
  - `human-judgement` TR-7.3: 同步结果 dialog 视觉与其它 dialog 一致
  - `human-judgement` TR-7.4: 卡片 hover 态、状态颜色和标签一致

## [x] Task 8: 履约看板增强（fulfillment/dashboard）
- **Priority**: P1
- **Depends On**: Task 1
- **Description**:
  - 编辑 `apps/admin/pages/fulfillment/dashboard.vue`
  - 增加刷新按钮（使用 alova `send()` 重拉数据）
  - 指标卡片（今日订单/待审核/待发货/今日发货/今日完成）可点击跳转至订单列表页，并携带对应 status 筛选
  - 趋势图标题更清晰（标注当前周，显示日期范围标题）
  - 状态分布 `reduce` 逻辑更完善（total 不可为 0）
  - 最近动态 `relative` 时间格式化统一为 formatRelative
  - 仓库状态 mock 数据改进（至少包含 id/name/显示完整信息）
  - 修复 `maxTrend` 未使用的问题（作为比例计算）
- **Acceptance Criteria Addressed**: AC-7
- **Test Requirements**:
  - `programmatic` TR-8.1: 刷新按钮点击后所有三个请求重新执行
  - `programmatic` TR-8.2: 跳转 URL 正确携带 status 或 source
  - `human-judgement` TR-8.3: 趋势图的日期标注不与视觉一致
  - `human-judgement` TR-8.4: 卡片布局与主题色使用规范

## [x] Task 9: 列表页体验一致化（表格行为统一）
- **Priority**: P1
- **Depends On**: Task 4, 5, 6
- **Description**:
  - 统一所有表格（orders/list, shopify/dropship, shopify/inventory）的：
    - 表格 loading 状态
    - 空状态 `a-empty`
    - 行选择 `rowSelection`
    - 列宽 `width` 固定与滚动 `scroll.x`
    - 固定左列（ID/订单号/商品名）与固定右列（操作）
    - 分页配置（pageSizeOptions/showSizeChanger/showTotal）
  - 统一按钮大小（统一 `size="small"` 或 default，不混用）
  - 统一搜索表单的 "重置" "搜索" 按钮位置与间距
- **Acceptance Criteria Addressed**: AC-3, AC-6
- **Test Requirements**:
  - `human-judgement` TR-9.1: 跨页面视觉一致性检查
  - `programmatic` TR-9.2: 三个表格的 pagination 配置结构一致
- **Notes**: 此任务是对 Task 4/5/6 的补充

## [x] Task 10: 权限点检查与统一（权限编码一致性）
- **Priority**: P2
- **Depends On**: Task 1-9 都完成
- **Description**:
  - 检查所有 `<hasAccess>` / `<Access>` 用法
  - 统一权限点编码：如 `order:view`, `order:ship`, `order:export`, `shopify:connect`, `shopify:disconnect`, `shopify:sync`, `shopify:push`, `shopify:track`, `shopify:inventory:sync`
  - 确认每个按钮均包含正确权限点
  - 补充遗漏的权限点调用
- **Acceptance Criteria Addressed**: AC-9
- **Test Requirements**:
  - `programmatic` TR-10.1: 全局 grep 各权限代码一致的 hasAccess 调用
  - `human-judgement` TR-10.2: 页面按钮权限不出现不一致的权限点
- **Notes**: 这是代码 review 型任务

## [x] Task 11: 类型安全修正（移除 any、统一 RL 类型）
- **Priority**: P2
- **Depends On**: Task 2, Task 3-9
- **Description**:
  - 搜索项目中所有 `any` 使用，替换为具体类型
  - 统一 RL<T> 与 R<T> 类型泛型
  - `usePagination` 数据解析使用一致的 `data.data.list ?? []`
  - `useRequest` 解析使用一致的 `data.value?.data ?? []`
  - 确保所有 reactive 对象声明显式类型
  - `table columns` 使用 TableColumn TypeScript 类型
- **Acceptance Criteria Addressed**: AC-9
- **Test Requirements**:
  - `programmatic` TR-11.1: `tsc --noEmit` 无类型错误（在项目配置下）
  - `programmatic` TR-11.2: 无残留 `any` 类型（除显式必要外）
  - `human-judgement` TR-11.3: 所有列表页的请求数据解析方式一致

- **Notes**: 仅对核心页（上面已修改的 pages）进行此任务

## 任务执行顺序与依赖图
```
Task 1 ─┐
Task 2 ─┤
        ├── Task 3 ─┐
        ├── Task 4 ─┤
        ├── Task 5 ─┼─ Task 9 ─┐
        ├── Task 6 ─┤         ├─ Task 10 ─┐
        └─ Task 7 ─┘         └─ Task 11 ─┘
        Task 8 ────────────────┘
```

## 产出与归档
- 每个 Task 修改完成后需对应更新：
  - 修改对应 `.vue` / `.ts` 文件
  - 对应添加的类型定义与 API 方法
  - 更新 checklist 对应检查项为完成
  - 提交代码（由执行代理提交）
