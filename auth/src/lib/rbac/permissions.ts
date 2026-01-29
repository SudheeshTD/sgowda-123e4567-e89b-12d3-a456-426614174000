export type Role = 'OWNER' | 'ADMIN' | 'VIEWER';
export type Permission =
  | 'task:read'
  | 'task:create'
  | 'task:update'
  | 'task:delete'
  | 'audit:read';

export const RolePermissions: Record<Role, Permission[]> = {
  OWNER: ['task:read', 'task:create', 'task:update', 'task:delete', 'audit:read'],
  ADMIN: ['task:read', 'task:create', 'task:update', 'task:delete', 'audit:read'],
  VIEWER: ['task:read'],
};

export function hasPermissions(role: Role, required: Permission[]) {
  const allowed = new Set(RolePermissions[role] ?? []);
  return required.every((p) => allowed.has(p));
}
