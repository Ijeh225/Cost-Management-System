import {
  LayoutDashboard, Box, UploadCloud, Users, ClipboardCheck,
  ListTodo, BarChart2, FileDown, Building2, Bell, Settings, FileText, Activity, BookOpen, FileCheck2,
  Truck, Kanban, Banknote, Ship, PackageOpen, ShieldCheck, Home, Briefcase, Wallet, BookMarked,
  Landmark, TrendingDown, CreditCard, CalendarClock, Bot, KeyRound, LineChart, Shield, Layers,
} from "lucide-react";
import { useAuth } from "./auth-provider";

export type NavItem = {
  title: string;
  url: string;
  icon: React.ElementType;
  match?: "exact" | "prefix";
};

export type NavGroup = {
  id: string;
  title: string;
  icon: React.ElementType;
  items: NavItem[];
};

export function isNavItemActive(location: string, item: NavItem) {
  if (item.match === "exact" || item.url === "/") {
    return location === item.url;
  }
  return location === item.url || location.startsWith(`${item.url}/`);
}

/**
 * New look (Batch UI-A): the menu in 7 folders.
 * Every page and every access rule is the same as the old flat menu in app-sidebar.tsx
 * (each `...(rule ? [...] : [])` below is copied unchanged). Only the grouping is new.
 * Notifications are reached from the bell at the top (and from search).
 */
export function useNavGroups(): { groups: NavGroup[]; extraPages: NavItem[] } {
  const {
    isAdmin, isSuperAdmin, isBranchAdmin, isAdminOrAbove, user,
    isDocumentationUser, isAccountsUser, isTransireUser, isShippingUser, isTerminalUser, isPullOutUser,
    isShippingTerminalUser, isTerminalManager, isDeliveryUser, isDepartmentUser, isSecurityUser, canAccessFinance,
  } = useAuth();

  // Retest batch 3 (RT-13): managers get Upload Data in the admin list, so it is not shown twice.
  const staffCanUpload = !isAdminOrAbove && !isDepartmentUser && (user?.canUpload ?? false);
  // Duty Payments is available to administrative users and the Accounts workspace.
  const canSeeDutyPayments = isAdmin || isSuperAdmin || isBranchAdmin || isAccountsUser;

  const accountingBooks: NavItem[] = canAccessFinance ? [
    { title: "Post to the Books", url: "/accounting/posting", icon: BookOpen },
    { title: "General Ledger", url: "/accounting/general-ledger", icon: BookOpen },
    { title: "Trial Balance", url: "/accounting/trial-balance", icon: BarChart2 },
    { title: "Balance Sheet", url: "/accounting/balance-sheet", icon: BookOpen },
    { title: "Management Accounts", url: "/accounting/management-accounts", icon: BarChart2 },
    { title: "Statement of Affairs", url: "/accounting/statement-of-affairs", icon: BookOpen },
    { title: "Manual Journals", url: "/accounting/manual-journals", icon: BookOpen },
    { title: "Opening Balances", url: "/accounting/opening-balances", icon: BookOpen },
    { title: "VAT / Direct Expenses", url: "/accounting/tax-configuration", icon: BookOpen },
  ] : [];

  const notifications: NavItem = { title: "Notifications", url: "/notifications", icon: Bell };

  if (isDepartmentUser) {
    // Staff menus: exactly today's job-based list, in one "My desk" folder.
    const desk: NavItem[] = [
      // Tasks fix (owner approved 2026-12-29): everyone sees the tasks given to them.
      { title: "My Tasks", url: "/my-tasks", icon: ListTodo },
      ...(isDocumentationUser ? [{ title: "My Jobs",            url: "/documentation",           icon: FileCheck2  }] : []),
      ...(isAccountsUser      ? [{ title: "Duty Payments",      url: "/duty-payments",           icon: Banknote    },
                                  { title: "Payment Schedule",  url: "/payment-schedules",       icon: CalendarClock },
                                  // Retest batch 3 (owner Q4): the Accounts Officer pays container costs.
                                  ...(canAccessFinance ? [{ title: "Container Payments", url: "/container-payments", icon: CreditCard }] : []),
                                  { title: "Accounts Workspace", url: "/workspace/accounts",      icon: BookOpen    }] : []),
      ...(isTransireUser      ? [{ title: "Transire Jobs", url: "/workspace/transire", icon: FileCheck2 }] : []),
      ...(isShippingUser      ? [{ title: "Shipping Jobs", url: "/workspace/shipping", icon: Ship        }] : []),
      ...(isShippingTerminalUser && !isShippingUser
                              ? [{ title: "Shipping Jobs", url: "/workspace/shipping", icon: Ship        }] : []),
      ...(isTerminalUser      ? [{ title: "Terminal Jobs", url: "/workspace/terminal-ops", icon: Building2   }] : []),
      ...(isPullOutUser       ? [{ title: "Pull-Out Jobs", url: "/workspace/pull-out", icon: PackageOpen }] : []),
      ...(isTerminalManager   ? [{ title: "Terminal Workspace", url: "/workspace/terminal",      icon: Building2   }] : []),
      ...(isDeliveryUser      ? [{ title: "Deliveries",         url: "/workspace/delivery",      icon: Truck       }] : []),
      ...(isSecurityUser      ? [{ title: "Gate Security",      url: "/gate",                    icon: ShieldCheck }] : []),
    ];
    const groups: NavGroup[] = [
      { id: "desk", title: "My desk", icon: Briefcase, items: desk },
      { id: "books", title: "Accounting books", icon: BookMarked, items: accountingBooks },
    ].filter(g => g.items.length > 0);
    return { groups, extraPages: [] };
  }

  const groups: NavGroup[] = [
    { id: "home", title: "Home", icon: Home, items: [
      { title: "Dashboard", url: "/", icon: LayoutDashboard },
      { title: "My Tasks", url: "/my-tasks", icon: ListTodo },
    ] },
    { id: "jobs", title: "Jobs", icon: Layers, items: [
      { title: "Operations", url: "/operations", icon: Activity },
      { title: "Documentation", url: "/documentation", icon: FileCheck2 },
      { title: "Containers", url: "/containers", icon: Box },
      ...(isAdminOrAbove ? [
        { title: "Pipeline Board", url: "/pipeline", icon: Kanban },
        { title: "Approval Queue", url: "/approvals", icon: ClipboardCheck },
      ] : []),
      ...(staffCanUpload ? [{ title: "Upload Data", url: "/containers/upload", icon: UploadCloud }] : []),
      // Retest batch 3 (RT-13): only show Upload Data to people the upload page lets in.
      ...(isAdminOrAbove && (isAdmin || (user?.canUpload ?? false)) ? [{ title: "Upload Data", url: "/containers/upload", icon: UploadCloud }] : []),
    ] },
    { id: "desks", title: "Desks", icon: Briefcase, items: isAdminOrAbove ? [
      { title: "Transire Jobs",  url: "/workspace/transire",     icon: FileCheck2  },
      { title: "Shipping Jobs",  url: "/workspace/shipping",     icon: Ship        },
      { title: "Terminal Jobs",  url: "/workspace/terminal-ops", icon: Building2   },
      { title: "Pull-Out Jobs",  url: "/workspace/pull-out",     icon: PackageOpen },
    ] : [] },
    { id: "money", title: "Customers & money", icon: Wallet, items: [
      { title: "Clients", url: "/clients", icon: Building2 },
      ...(canAccessFinance ? [{ title: "Invoices", url: "/invoices", icon: FileText }] : []),
      ...(canAccessFinance ? [{ title: "Accounts Receivable", url: "/accounts-receivable", icon: BookOpen }] : []),
      ...(canSeeDutyPayments ? [{ title: "Duty Payments", url: "/duty-payments", icon: Banknote }] : []),
      ...(canAccessFinance ? [{ title: "Payment Schedule", url: "/payment-schedules", icon: CalendarClock }] : []),
      ...(isAdminOrAbove ? [
        { title: "Container Payments", url: "/container-payments", icon: CreditCard },
        { title: "Overhead Expenses", url: "/overhead-expenses", icon: TrendingDown },
        { title: "Bank Management", url: "/banks", icon: Landmark },
      ] : []),
    ] },
    { id: "books", title: "Accounting books", icon: BookMarked, items: [
      ...accountingBooks,
      ...(isSuperAdmin ? [{ title: "Accounting Access", url: "/accounting/access", icon: KeyRound }] : []),
    ] },
    { id: "reports", title: "Reports", icon: LineChart, items: isAdminOrAbove ? [
      ...(canAccessFinance ? [{ title: "Reports", url: "/reports", icon: FileDown }] : []),
      { title: "Analytics", url: "/analytics", icon: BarChart2 },
      ...(isSuperAdmin ? [{ title: "Branch Comparison", url: "/reports/branch-comparison", icon: BarChart2 }] : []),
    ] : [] },
    { id: "admin", title: "Admin", icon: Shield, items: isAdminOrAbove ? [
      { title: "User Management", url: "/users", icon: Users },
      ...(isSuperAdmin ? [{ title: "Branches", url: "/settings/branches", icon: Building2 }] : []),
      ...(isSuperAdmin ? [{ title: "Settings", url: "/settings", icon: Settings, match: "exact" as const }] : []),
      ...(isBranchAdmin ? [{ title: "Branch Settings", url: "/branch-settings", icon: Settings }] : []),
      ...(isAdmin ? [{ title: "AI Assistant", url: "/ai-assistant", icon: Bot }] : []),
    ] : [] },
  ].filter(g => g.items.length > 0);

  return { groups, extraPages: [notifications] };
}
