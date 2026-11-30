"use client";

import type { ReactNode } from "react";
import { ApplicationFormProvider } from "@/components/sp/application/ApplicationFormProvider";

export default function SsoApplicationEditLayout({
  children,
}: {
  children: ReactNode;
}) {
  return (
    <ApplicationFormProvider>
      {children}
    </ApplicationFormProvider>
  );
}