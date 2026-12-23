import "server-only";

import { redirect } from "next/navigation";

import { apiFetchServer } from "@/lib/api";
import type { AuthSession, PortalType } from "@/types/auth";
import { ApiResponse } from "@/types/ApiResponse";

export async function getSession(): Promise<AuthSession | null> {
  try {
    const session = await apiFetchServer<ApiResponse<AuthSession>>("/auth/session");
    console.log("session", session)

    if (!session?.data?.authenticated) return null;

    return session?.data;
  } catch {
    return null;
  }
}

export async function getSsoSession(): Promise<AuthSession | null> {
  try {
    const session = await apiFetchServer<ApiResponse<AuthSession>>("/auth/sso/session");
    console.log("SSO session", session)
    if (!session?.data?.authenticated) return null;

    return session?.data;
  } catch {
    return null;
  }
}

export async function requireAuth(
  portal: PortalType,
): Promise<AuthSession> {
  console.log("starting requireAuth---------------")
  const session =
    portal === "SP"
      ? await getSession()
      : await getSsoSession();

  if (!session) {
    redirect(portal === "SP" ? "/sp" : "/sso");
  }

  if (session.user.portal !== portal) {
    redirect(
      session.user.portal === "SP"
        ? "/sp/dashboard"
        : "/sso/dashboard",
    );
  }

  return session;
}