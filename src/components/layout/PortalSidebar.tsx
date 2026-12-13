import Link from "next/link";
import SidebarNavLink from "./SidebarNavLink";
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

      {/* Branding */}
      <div className="flex h-55 shrink-0 flex-col items-center justify-center gap-2 border-b border-border px-3">
        {/* Both logos */}
        <div className="flex flex-col w-full items-center justify-center gap-1">
          <Image
            src={appUrl("/images/rrb_bank.jpg")}
            alt="Regional Rural Banks Logo"
            priority
            width={96}
            height={96}
            className="h-[96px] w-[96px] object-contain"
          />

          <Image
            src={appUrl("/images/sbig-logo.png")}
            alt="SBI General Insurance Logo"
            priority
            width={200}
            height={66}
            className="h-auto w-[200px] object-contain"
          />
        </div>

        {/* Portal name */}
        <div className="text-center">
          {/* <p className="text-sm font-bold text-foreground">
            Regional Rural Banks
          </p> */}
          <p className="text-xs text-muted">
            {portal === "SP" ? "SP Portal" : "SSO Portal"}
          </p>
        </div>
      </div>

      {/* Scrollable navigation */}
      <nav className="min-h-0 flex-1 space-y-1 overflow-y-auto p-4">
        {visibleItems.map((item) => {
          const Icon = item.icon;

          const hasChildren = Boolean(item.children?.length);

          return (
            <div key={item.href}>
              {hasChildren ? (
                <details className="group">
                  <summary className="flex cursor-pointer list-none items-center justify-between rounded-lg px-4 py-3 text-sm text-muted transition hover:bg-blue-50 hover:text-blue-700">
                    <span className="flex items-center gap-3">
                      <Icon size={19} className="text-slate-500" />
                      {item.label}
                    </span>

                    <ChevronDown
                      size={16}
                      className="transition-transform group-open:rotate-180"
                    />
                  </summary>

                  <div className="ml-6 mt-1 space-y-1 border-l border-border pl-3">
                    {item?.children?.map((child) => (
                      <SidebarNavLink
                        key={child.href}
                        href={child.href}
                        label={child.label}
                        icon={<child.icon size={16} />}
                        child
                      />
                    ))}
                  </div>
                </details>
              ) : (
                <SidebarNavLink
                  href={item.href}
                  label={item.label}
                  icon={<Icon size={19} />}
                />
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
