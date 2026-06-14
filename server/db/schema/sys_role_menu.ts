import { pgSchema, varchar } from 'drizzle-orm/pg-core'
import { v7 as uuidV7 } from 'uuid'

const antdvBoot = pgSchema('antdv_boot')

// 系统管理-角色菜单关系表
export const sysRoleMenuRel = antdvBoot.table('sys_role_menu_rel', {
  // 自增编号
  id: varchar('id', { length: 36 })
    .primaryKey()
    .$defaultFn(() => uuidV7()),
  // 角色ID
  roleId: varchar('role_id', { length: 36 }),
  // 菜单ID
  menuId: varchar('menu_id', { length: 36 }),
})

export type SysRoleMenuRel = typeof sysRoleMenuRel.$inferSelect
