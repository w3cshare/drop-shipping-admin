# Shopify 一键代购管理系统 - 产品需求文档 (PRD)

## Overview
- **Summary**: 本项目是一个基于 `antdv-next`（Vue 3 + TypeScript）的后台管理系统，提供 Shopify 店铺授权、订单同步、一键代购、代发订单处理、库存同步和履约看板等完整业务能力。当前项目已有基础页面和前端结构，但多个页面存在功能缺口和不一致问题，需要系统性地完善和优化。
- **Purpose**: 修复已知问题，补齐缺失的业务功能模块，提升代码质量，统一交互体验和类型一致性，让系统真正具备生产可用性。
- **Target Users**: 跨境电商运营人员、订单处理人员、仓库管理员、系统管理员。

## Goals
- **G1**: 修复订单管理的完整性 — 补齐订单详情页缺失的信息（操作日志、物流轨迹、备注编辑、批量操作等）
- **G2**: 修复库存管理的一致性 — 统一各列表页的搜索/筛选能力（时间范围、商店筛选、分页一致、批量导出等）
- **G3**: 完善 Shopify 店铺授权的健壮性 — 连接/断开/重新连接的错误处理与状态提示
- **G4**: 完善代发订单处理流程 — 选择代发商、批量推送、手动选品、物流回传带单号录入
- **G5**: 提升代码质量与类型安全 — 统一日期格式化、统一请求封装、统一权限编码一致性
- **G6**: 提升体验与视觉一致性 — 所有列表页表格行为、加载态、空状态、分页、操作列一致性
- **G7**: 完善履约看板的数据闭环 — 看板可刷新，各状态入口可点击进入对应列表

## 非目标 (Out of Scope)
- **非后端实现（nitro）: 后端 mock 数据仅保持现 level，不重构业务模型
- **非数据库持久化**: 不做持久化数据库改动
- **非国际化**: 不做 i18n 国际化
- **非移动端优化**: 不做移动端专用适配
- **非非核心业务**: 不做商品上下架管理、用户中心、支付对接
- **非用户权限**: 不做权限系统的细粒度 RBAC
- **非新模块**: 不引入新的第三方 UI 库或状态管理库

## 背景与上下文
### 项目使用以下技术栈与现有实现（已存在，基于 antdv-next 组件库和 vite-plus 构建体系。当前各页面概述:

1. **apps/admin/pages/shopify/stores.vue** - Shopify 店铺授权管理（已有卡片、新增弹窗、手动连接、同步按钮）
2. **apps/admin/pages/shopify/dropship.vue** - 代发订单（已有列表、状态标签、推送/回传物流操作）
3. **apps/admin/pages/shopify/inventory.vue** - 库存同步（已有统计卡片、列表、单品同步按钮、全部同步）
4. **apps/admin/pages/orders/list.vue** - 订单列表（已有搜索、表格、详情、发货、导出）
5. **apps/admin/pages/orders/detail.vue** - 订单详情（已有客户、收货、商品、费用卡片，状态流转）
6. **apps/admin/pages/fulfillment/dashboard.vue** - 履约看板（指标卡片、趋势、仓库状态、最近动态）
7. **apps/admin/api/system/** API 层与 **apps/admin/types/** 类型定义

### 当前主要问题（需要修复项）
- **表格缺少日期范围筛选（orders/list、dropship、inventory）
- **订单详情页缺少：物流轨迹(Tracking events)、操作日志、订单备注、可编辑地址、批量操作
- **dropship.vue 的物流回传按钮（shipDropshipOrderMethod 调用时传空参数，无单号输入）
- **orders/list.vue 的发货按钮也缺少物流单号输入
- **stores.vue 断开与重新连接缺少错误处理与状态提示，API 响应没有显示同步结果
- **日期格式化不统一，有些 `YYYY-MM-DD HH:mm`、另一些 `YYYY-MM-DD'，还有相对时间
- **fulfillment/dashboard.vue 的 "较昨日 +12%" 等是 mock 数字，不动态且不可点击进入对应列表
- **table 缺少排序、可选择、批量操作（批量发货、批量导出）
- **订单来源 (source) 数据返回 {key,label}，在 tables 里直接使用，但在 orders list 直接字符串显示，需要显示标签而不是 key
- **缺少一致的分页配置（pageSize 可选择，总计显示
- **inventory.vue 中的 `items` 计算为空数组的数据不应该用 `data.value`，没有正确处理
- **API 层缺少：`getShopifyStoreDetailMethod`，`getDropshipOrderDetail` 等详细信息
- **类型中 `DropshipItem`，定义但 dropship.vue 未在 dropship 页面没有使用
- **权限点不完整：hasAccess 调用中有些不完整
- **fulfillment/dashboard.vue `maxTrend 不使用
- **无统一的 `RL<R>` 返回类型通用，但在 `usePagination 中使用 `data?.list ?? []` 不统一

## 功能需求

### FR-1: 订单详情页增强 (order detail page enhancements
- 1.1 订单详情页新增物流轨迹 Timeline（Tracking events）时间线展示，按时间倒序
- 1.2 订单详情页新增操作日志 (action log）区域显示操作者/时间/备注
- 1.3 订单详情页新增备注编辑功能（可编辑/保存）
- 1.4 订单详情页新增退款/取消确认
- 1.5 订单详情页地址可编辑（收货地址可编辑并保存）

### FR-2: 列表页搜索与筛选一致 (list search & filtering）
- 2.1 所有列表页（orders、dropship、inventory）统一增加日期范围筛选（创建时间范围）
- 2.2 统一添加每页条数选择（pageSize options，统一 10/20/50/100）
- 2.3 统一分页显示"共 N 条，当前第 N 页
- 2.4 统一批量选择、全选、批量导出、批量发货等
- 2.5 订单来源显示为标签而非字符串；可筛选" 标签化

### FR-3: Shopify 店铺授权管理完善 (完善)
- 3.1 连接 Shopify 店铺时提供错误处理与加载态（接口错误时 message.error）
- 3.2 断开/重新连接操作的错误处理
- 3.3 同步时显示详细同步结果（新增订单数、更新商品数、失败数
- 3.4 店铺详情对话框中新增店铺状态（已连接/过期/断开连接状态标签）
- 3.5 店铺列表的卡片展示完整：总订单、最近同步时间、币种等

### FR-4: 代发订单增强
- 4.1 代发订单列表增加选择代发商功能
- 4.2 代发订单详情页（可批量订单（订单详情、订单详情页（订单详情，订单详情页面
- 4.3 物流回传：弹窗输入物流单号与物流公司
- 4.4 批量推送至代发商
- 4.5 失败订单重试
- 4.6 订单状态流转：显示失败原因

### FR-5: 库存同步增强
- 5.1 库存同步页统计卡点击进入到订单的同步结果展示统计的统计状态更直观（总览显示库存数、成功数、失败数、最近同步时间
- 5.2 单品同步显示 loading 状态、错误处理
- 5.3 全部同步按钮的提示与结果展示（dialog 展示成功/失败数与列表
- 5.4 增加按 store 筛选筛选筛选 store_name，显示 store 为标签而非字符

### FR-6: 日期格式化与统一工具
- 6.1 创建统一的日期时间格式化工具函数 `formatDateTime(date)
- 6.2 统一日期范围查询格式 2025-12-01 为默认样式
- 6.3 所有页面统一使用 `formatDateTime` 替代手写格式化

### FR-7: 履约看板
- 7.1 履约看板统计数字可点击跳转到对应列表页
- 7.2 看板增加刷新按钮与刷新数据
- 7.3 趋势图显示星期几可看清楚当前周
- 7.4 仓库状态显示仓库id/id 不 mock/仓库名称

### FR-8: 权限点统一
- 8.1 权限点定义完整定义（admin/权限）
- 8.2 页面检查一致性

### FR-9: API 层补齐 missing methods
- 9.1 `getDropshipOrderDetail(id: string) → DropshipOrder`
- 9.2 `updateShopifyStoreDetail(id)`
- 9.3 `batchPushDropshipOrders(ids:string[])`
- 9.4 `batchShipDropshipOrders(ids: string[], trackingNumber: string, trackingCompany: string)`
- 9.5 `batchExportOrders(query)`
- 9.6 `batchSyncInventory(ids: string[])`
- 9.7 `createSupplierList()`

### FR-10: 类型与导出批量操作
- 10.1 批量导出订单（按条件）
- 10.2 批量发货（订单）
- 10.3 批量推送代发订单
- 10.4 批量同步库存

## 非功能需求
- **NFR-1: 类型安全** — TypeScript 严格模式不 `any`，类型推断不使用，在复杂对象必须显式定义，接口返回类型一致，使用 `interface`，对泛型约束
- **NFR-2: 代码一致性** — 所有页面使用统一的表格列样式，统一表格行为，统一的按钮样式（按钮大小，按钮样式，按钮 hover 态
- **NFR-3: 可维护性** — 拆分大型页的功能提取共同的可复用组件（SearchForm、StatusTag、DateRangePick)
- **NFR-4: 性能** — 数据请求不重复、请求缓存、操作完成重新请求使用 useRequest 的正确 loading 和 pagination 分页 操作
- **NFR-5: 错误处理** — API 错误统一 message.error 提示，控制台不泄露敏感信息， loading 状态一致
- **NFR-6: 空状态** — 空列表、空数据统一 `a-empty` 组件空状态提示

## 约束
- **技术栈**: Vue 3、TypeScript 严格模式、antdv-next、alova 请求
- **请求层**: 统一 utils/request ，使用 `http.Get/Post`，类型 `R<T>` 或 `RL<T>`
- **路由系统**: `useRouter/useRoute`，文件系统路由 apps/admin/pages/**
- **权限**: hasAccess() 函数调用 `<Access>` 组件
- **业务域**：Shopify 店铺管理、订单管理、库存管理、履约看板

## 假设
- API 接口存在或 Mock 数据可供调用，必要时补充新 API 或修改现有 API 的响应格式保持一致（R<T> 或 RL<T>)
- 后端 Mock 数据返回的数据结构与现有类型定义一致

## 接受标准

### AC-1: 订单详情页增强
- **Given** 用户打开订单详情页
- **When** 订单存在有效数据
- **Then** 页面显示客户信息、收货地址、商品清单、费用与状态卡片
- **Then** 物流轨迹（时间线，按时间倒序展示
- **Then** 操作日志区域显示（操作者、操作时间、备注
- **Then** 订单备注可编辑保存
- **Then** 状态流转按钮（基于 nextStatusMap 逻辑)
- **Verification**: `human-judgment` (视觉与操作 review
- **备注**: 需要新增物流轨迹与操作日志区块，需要时间线组件，需要保存 API 接口定义 order.ts

### AC-2: 列表页时间范围筛选
- **Given** 用户在订单/代发/库存列表页
- **When** 选择日期范围并点击搜索
- **Then** 请求携带 dateRange 参数并重新查询
- **Verification**: programmatic
- **Notes**: 统一使用 antdv 的 RangePicker

### AC-3: 分页统一
- **Given** 用户使用表格页
- **When** 浏览分页组件
- **Then** 分页可切换页大小为 10/20/50/100，显示总条数
- **Verification**: programmatic

### AC-4: 批量选择与批量操作
- **Given** 用户在订单列表
- **When** 勾选若干行
- **Then** 可以执行批量操作（发货、导出）
- **Verification**: programmatic

### AC-5: 店铺授权连接
- **Given** 用户在 Shopify 店铺授权页
- **When** 进行连接/断开/重新连接
- **Then** 有 loading 和错误处理
- **Verification**: programmatic

### AC-6: 日期格式化
- **Given** 各页面
- **When** 显示日期
- **Then** 使用统一的 `formatDateTime` 工具
- **Verification**: programmatic

### AC-7: 看板交互
- **Given** 用户在履约看板页
- **When** 点击某个指标（如待审核、待发货）
- **Then** 跳转至对应列表页并自动筛选对应状态
- **Verification**: human-judgment

### AC-8: 代发订单增强
- **Given** 用户在代发订单列表
- **When** 操作物流回传
- **Then** 弹出输入单号的弹框，保存后状态更新
- **Verification**: programmatic

### AC-9: 类型安全
- **Given** 代码审查时
- **When** 类型定义完整，没有 `any`
- **Then** `tsc --noEmit` 不报错
- **Verification**: programmatic

### AC-10: API 层一致
- **Given** 修改后 API 请求正确
- **When** 调用所有接口被调用
- **Then** 请求格式正确
- **Verification**: programmatic

## 未解决问题 (Open Questions)
- [ ] 供应商（需否有多个 Shopify Access token 的权限体系
- [ ] 物流轨迹跟踪公司 enum 值
- [ ] 批量导出文件格式（xlsx、csv？
- [ ] 是否需要导出下载导出功能需要导出下载（以通过的订单号和商品号、订单号
- [ ] 订单详情是否需要打印
