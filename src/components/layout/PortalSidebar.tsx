import Link from "next/link";
import { Building2, ChevronDown } from "lucide-react";
import Image from "next/image";
import LogoutButton from "@/components/auth/LogoutButton";
import { hasAnyPermission } from "@/lib/permissions";
import type { AuthUser, PortalType } from "@/types/auth";
import type { NavigationItem } from "@/config/navigation";
import { appUrl } from "@/lib/app-url";

interface PortalSidebarProps {
  portal: PortalType;
  user: AuthUser;
  navigation: NavigationItem[];
}

export default function PortalSidebar({
  portal,
  user,
  navigation,
}: PortalSidebarProps) {
  const visibleItems = navigation.filter((item) => {
    if (!item.permission) return true;

    const permissions = Array.isArray(item.permission)
      ? item.permission
      : [item.permission];

    return hasAnyPermission(user, permissions);
  });

  return (
    <aside className="fixed inset-y-0 left-0 z-30 flex w-64 flex-col border-r border-border bg-card">
      {/* Branding */}
      <div className="flex h-40 shrink-0 items-center gap-3 border-b border-border px-6">
        <div className="relative h-32 w-32 shrink-0">
          <Image
            src={appUrl("/images/rrb_bank.jpg")}
            alt="Regional Rural Banks Logo"
            priority
            width={84}
            height={84}
            className="h-auto w-[84px] object-contain"
          />
        </div>

        <div>
          <p className="font-semibold text-foreground">Regional Rural Banks</p>
          <p className="text-xs text-muted">
            {portal === "SP" ? "SP Portal" : "SSO Portal"}
          </p>
        </div>
      </div>

      {/* Scrollable navigation */}
      <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto p-4">
        {visibleItems.map((item) => {
          const Icon = item.icon;

          return (
            <div key={item.href}>
              {item.children?.length ? (
                <details open className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg px-4 py-3 text-sm text-muted transition hover:bg-secondary hover:text-primary">
                    <span className="flex items-center gap-3">
                      <Icon size={19} />
                      {item.label}
                    </span>

                    <ChevronDown
                      size={16}
                      className="transition-transform group-open:rotate-180"
                    />
                  </summary>

                  <div className="ml-6 mt-1 space-y-1 border-l border-border pl-3">
                    {item.children.map((child) => {
                      const ChildIcon = child.icon;

                      return (
                        <Link
                          key={child.href}
                          href={child.href}
                          className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-muted transition hover:bg-secondary hover:text-primary"
                        >
                          <ChildIcon size={16} />
                          {child.label}
                        </Link>
                      );
                    })}
                  </div>
                </details>
              ) : (
                <Link
                  href={item.href}
                  className="flex items-center gap-3 rounded-lg px-4 py-3 text-sm text-muted transition hover:bg-secondary hover:text-primary"
                >
                  <Icon size={19} />
                  {item.label}
                </Link>
              )}
            </div>
          );
        })}
      </nav>

      {/* Fixed bottom section */}
      <div className="shrink-0 border-t border-border bg-card p-4">
        <LogoutButton />

        <p className="mt-3 text-center text-xs text-muted">
          Regional Rural Banks Platform
        </p>
      </div>
    </aside>
  );
}
