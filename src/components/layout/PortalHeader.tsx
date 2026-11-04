import { Bell, UserRound } from "lucide-react";
import NotificationDrawer from "@/components/layout/NotificationDrawer";
import type { AuthUser } from "@/types/auth";

interface PortalHeaderProps {
  user: AuthUser;
}

export default function PortalHeader({ user }: PortalHeaderProps) {
  console.log("user", user);
  return (
    <header className="sticky top-0 z-20 flex h-20 items-center justify-between border-b border-border bg-card px-8">
      <div>
        <h1 className="text-lg font-semibold text-foreground">
          Welcome, {user.employeeName}
        </h1>

        <p className="text-xs text-muted">
          {user.portal === "SP" ? `From Bank: ${user.bankName}` : "SSO Portal"}
        </p>
      </div>

      <div className="flex items-center gap-5">
        <NotificationDrawer />

        <div className="flex items-center gap-3 border-l border-border pl-5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-secondary text-primary">
            <UserRound size={20} />
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-medium">{user.employeeName}</p>
            <p className="text-xs text-muted">{user.role}</p>
          </div>
        </div>
      </div>
    </header>
  );
}
