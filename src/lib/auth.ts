import "server-only";

import { redirect } from "next/navigation";

import { apiFetchServer } from "@/lib/api";
import type { AuthSession, PortalType } from "@/types/auth";

export async function getSession(): Promise<AuthSession | null> {
  try {
    const session = await apiFetchServer<AuthSession>("/auth/session");

    if (!session.authenticated) return null;

    return session;
  } catch {
    return null;
  }
}

export async function getSsoSession(): Promise<AuthSession | null> {
  try {
    const session = await apiFetchServer<AuthSession>("/auth/sso/session");

    if (!session.authenticated) return null;

    return session;
  } catch {
    return null;
  }
}

export async function requireAuth(
  portal: PortalType,
): Promise<AuthSession> {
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