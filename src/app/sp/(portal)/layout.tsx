import type { ReactNode } from "react";
// import { connection } from "next/server";

import PortalHeader from "@/components/layout/PortalHeader";
import PortalSidebar from "@/components/layout/PortalSidebar";
import { spNavigation } from "@/config/navigation";
import { requireAuth } from "@/lib/auth";

export default async function SPLayout({
  children,
}: {
  children: ReactNode;
}) {
//   await connection();

  const session = await requireAuth("SP");
  console.log("session", session)

  return (
    <div className="min-h-screen bg-background">
      <PortalSidebar
        portal="SP"
        user={session.user}
        navigation={spNavigation}
      />

      <div className="min-h-screen pl-64">
        <PortalHeader user={session.user} />
        <main className="p-8">{children}</main>
      </div>
    </div>
  );
}