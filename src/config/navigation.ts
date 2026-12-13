import {
  LayoutDashboard,
  UserRound,
  FileText,
  Users,
  ClipboardCheck,
  AlertCircle,
  GraduationCap,
  Upload,
  FileSpreadsheet,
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
    permission: "sp-registrations",

  },
  {
    label: "SP Applications",
    href: "/sso/sp-applications",
    icon: FileText,
    permission: "sp-applications",
  },
  {
    label: "URN Generation",
    href: "/sso/sp-applications",
    icon: FileText,
    permission: "urn-generations",
  },
  {
    label: "RRB Employees",
    href: "/sso/rrb_employee",
    icon: ClipboardCheck,
    permission: "rrb-employees",
  },
  {
    label: "Branch Master",
    href: "/sso/branch-master",
    icon: AlertCircle,
    permission: "branch-master",
  },
  {
    label: "Examinations",
    href: "/sso/examinations",
    icon: GraduationCap,
    permission: "sp-exams",
  },
  {
    label: "SSO SBIG Master",
    href: "/sso/sbig-employees",
    icon: Users,
    permission: "sbig-sso",
  },
  {
  label: "SSO Data & Reports",
  href: "/sso/data-reports",
  icon: FileSpreadsheet,
  // permission: "sso-data-reports",
},
];
