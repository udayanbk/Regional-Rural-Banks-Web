import {
  LayoutDashboard,
  UserRound,
  FileText,
  Users,
  ClipboardCheck,
  AlertCircle,
  GraduationCap,
  Upload,
  type LucideIcon,
} from "lucide-react";

export interface NavigationItem {
  label: string;
  href: string;
  icon: LucideIcon;
  permission?: string;
  children?: NavigationItem[];
}

export const spNavigation: NavigationItem[] = [
  {
    label: "Dashboard",
    href: "/sp/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "My Profile",
    href: "/sp/profile",
    icon: UserRound,
  },
  {
    label: "SP Application",
    href: "/sp/application",
    icon: FileText,
    children: [
      {
        label: "Application Status",
        href: "/sp/application",
        icon: FileText,
      },
      {
        label: "Training",
        href: "/sp/application/training",
        icon: ClipboardCheck,
      },
      {
        label: "Examination",
        href: "/sp/application/examination",
        icon: AlertCircle,
      },
    ],
  },
];

export const ssoNavigation: NavigationItem[] = [
  {
    label: "Dashboard",
    href: "/sso/dashboard",
    icon: LayoutDashboard,
  },
  {
    label: "RRB Registrations",
    href: "/sso/registrations",
    icon: ClipboardCheck,
  },
  {
    label: "SP Applications",
    href: "/sso/sp-applications",
    icon: FileText,
  },
  {
    label: "RRB Employees",
    href: "/sso/rrb_employee",
    icon: ClipboardCheck,
  },
  {
    label: "Branch Master",
    href: "/sso/branch-master",
    icon: AlertCircle,
  },
  {
    label: "Examinations",
    href: "/sso/examinations",
    icon: GraduationCap,
    permission: "exam.view",
  },
  {
    label: "Employee Master",
    href: "/sso/employees",
    icon: Users,
    permission: "employee.view",
  },
  {
    label: "Exam Results",
    href: "/sso/results",
    icon: Upload,
    permission: "result.view",
  },
];
