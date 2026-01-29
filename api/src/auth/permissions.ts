import { Role } from '../app/entities/role.enum';

export const RolePermissions = {
  [Role.VIEWER]: ['task:read'],
  [Role.ADMIN]: ['task:read', 'task:create', 'task:update', 'task:delete',  'audit:read',],
  [Role.OWNER]: [
    'task:read',
    'task:create',
    'task:update',
    'task:delete',
    'audit:read',
  ],
};
