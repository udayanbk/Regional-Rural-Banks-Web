import type { ReactNode } from "react";
// import { connection } from "next/server";

import PortalHeader from "@/components/layout/PortalHeader";
import PortalSidebar from "@/components/layout/PortalSidebar";
import { ssoNavigation } from "@/config/navigation";
import { requireAuth } from "@/lib/auth";

export default async function SSOLayout({
  children,
}: {
  children: ReactNode;
}) {
//   await connection();

  const session = await requireAuth("SSO");
  console.log("session", session)

  return (
    <div className="min-h-screen bg-background">
      <PortalSidebar
        portal="SSO"
        user={session.user}
        navigation={ssoNavigation}
      />

      <div className="min-h-screen pl-64">
        <PortalHeader user={session.user} />
        <main className="p-8">{children}</main>
      </div>
    </div>
  );
}