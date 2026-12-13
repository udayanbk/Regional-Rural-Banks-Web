
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

interface SidebarNavLinkProps {
  href: string;
  label: string;
  icon: ReactNode;
  child?: boolean;
}

export default function SidebarNavLink({
  href,
  label,
  icon,
  child = false,
}: SidebarNavLinkProps) {
  const pathname = usePathname();

  const currentPath = pathname.replace(/\/+$/, "") || "/";
  const targetPath = href.replace(/\/+$/, "") || "/";

  // Child links require an exact match to avoid highlighting sibling routes.
  const isActive = child
    ? currentPath === targetPath
    : currentPath === targetPath ||
      currentPath.startsWith(`${targetPath}/`);

  return (
    <Link
      href={href}
      className={`flex items-center gap-3 rounded-lg transition-all duration-200 ${
        child ? "px-3 py-2.5" : "px-4 py-3"
      } text-sm ${
        isActive
          ? "bg-blue-100 font-semibold text-blue-800"
          : "text-muted hover:bg-blue-50 hover:text-blue-700"
      }`}
    >
      {icon}
      {label}
    </Link>
  );
}
