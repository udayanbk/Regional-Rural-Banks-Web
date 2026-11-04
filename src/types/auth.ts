export type PortalType = "SP" | "SSO";

export interface AuthUser {
  id: number;
  employeeName: string;
  employeeId: string | null;
  email: string;
  bankName: string;
  portal: PortalType;
  role: string;
  permissions: string[];
}

export interface AuthSession {
  authenticated: boolean;
  user: AuthUser;
}