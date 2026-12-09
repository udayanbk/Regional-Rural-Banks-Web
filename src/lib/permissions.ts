import type { AuthUser } from "@/types/auth";

export function hasAnyPermission(
  user: AuthUser,
  permissions: string[],
): boolean {
  return permissions.some((permission) =>
    user.permissions.includes(permission),
  );
}