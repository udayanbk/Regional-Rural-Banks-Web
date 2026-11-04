import type { AuthUser } from "@/types/auth";

export function hasPermission(
  user: AuthUser,
  permission: string,
): boolean {
  return user.permissions.includes(permission);
}

export function hasAnyPermission(
  user: AuthUser,
  permissions: string[],
): boolean {
  return permissions.some((permission) =>
    user.permissions.includes(permission),
  );
}