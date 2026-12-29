import { useEffect, useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "./auth-provider";
import { THEMES, useTheme } from "./theme-provider";
import { ThemePickerDialog } from "./theme-picker";
import { useBranchScope } from "./branch-provider";
import { useNavGroups, isNavItemActive, type NavGroup } from "./use-nav";
import { useGetMyTasks } from "@workspace/api-client-react";
import {
  Select, SelectContent, SelectItem, SelectTrigger, SelectValue,
} from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import { Box, Building2, ChevronRight, Palette } from "lucide-react";
import { usePublicCompanyProfile } from "@/hooks/use-company-profile";

const OPEN_KEY = "menuOpenFolders";

function readOpenFolders(): string[] {
  try {
    const v = JSON.parse(localStorage.getItem(OPEN_KEY) || "null");
    return Array.isArray(v) ? v.filter(x => typeof x === "string") : ["home"];
  } catch {
    return ["home"];
  }
}

/**
 * New look (Batch UI-A): the menu in folders that open and close.
 * The folder holding the page you are on always opens. Other folders remember
 * whether you left them open (saved on this device). With the menu shrunk to
 * icons, every page shows as one icon, as before.
 */
export function AppSidebar() {
  const [location] = useLocation();
  const { isSuperAdmin, isAuthenticated, user } = useAuth();
  const { themeName } = useTheme();
  const { activeBranchId, setActiveBranch, branches } = useBranchScope();
  const { state, isMobile, setOpenMobile } = useSidebar();
  const { groups } = useNavGroups();
  // Tasks fix: a small number next to My Tasks shows how many tasks are still open.
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const myTasks = useGetMyTasks({ query: { refetchInterval: 60_000 } } as any);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const openTaskCount = ((myTasks.data as any)?.dailyQueue ?? []).filter((t: { status?: string }) => !["completed", "cancelled"].includes(t.status ?? "")).length;
  const countFor = (url: string) => url === "/my-tasks" && openTaskCount > 0
    ? <span className="ml-auto min-w-5 h-5 px-1.5 rounded-full bg-primary text-primary-foreground text-[11px] font-semibold flex items-center justify-center" aria-label={`${openTaskCount} open tasks`} data-testid="my-tasks-count">{openTaskCount}</span>
    : null;
  const [openFolders, setOpenFolders] = useState<string[]>(readOpenFolders);
  const [pickerOpen, setPickerOpen] = useState(false);
  const userBranchName = user?.branchName
    ?? branches.find(b => b.id === user?.branchId)?.name
    ?? (user?.branchId ? `Branch ${user.branchId}` : "");

  useEffect(() => {
    try { localStorage.setItem(OPEN_KEY, JSON.stringify(openFolders)); } catch {}
  }, [openFolders]);

  // Owner video 2026-12-29: the folder holding the open page can be closed too.
  // That choice lasts until you go to another page, then the page's folder shows again.
  const [closedHere, setClosedHere] = useState<string[]>([]);
  useEffect(() => { setClosedHere([]); }, [location]);
  const toggleFolder = (id: string, isOpen: boolean) => {
    if (isOpen) {
      setOpenFolders(f => f.filter(x => x !== id));
      setClosedHere(c => (c.includes(id) ? c : [...c, id]));
    } else {
      setClosedHere(c => c.filter(x => x !== id));
      setOpenFolders(f => (f.includes(id) ? f : [...f, id]));
    }
  };

  const closeOnPhone = () => { if (isMobile) setOpenMobile(false); };
  const iconsOnly = state === "collapsed" && !isMobile;
  const themeLabel = THEMES.find(t => t.name === themeName)?.label ?? "Glass";

  const { data: companyProfile } = usePublicCompanyProfile();
  useEffect(() => { const name = companyProfile?.appName || companyProfile?.companyName; if (name) document.title = name; }, [companyProfile?.appName, companyProfile?.companyName]);

  const renderFolder = (group: NavGroup) => {
    const hasActive = group.items.some(item => isNavItemActive(location, item));
    const isOpen = (hasActive && !closedHere.includes(group.id)) || openFolders.includes(group.id);
    const panelId = `menu-folder-${group.id}`;
    return (
      <SidebarMenuItem key={group.id}>
        <button
          type="button"
          onClick={() => toggleFolder(group.id, isOpen)}
          aria-expanded={isOpen}
          aria-controls={panelId}
          data-testid={`menu-folder-${group.id}`}
          className={`w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring
            ${isOpen ? "bg-sidebar-accent text-sidebar-accent-foreground" : "text-sidebar-foreground/85 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"}`}
        >
          <ChevronRight className={`w-3.5 h-3.5 shrink-0 transition-transform duration-200 ${isOpen ? "rotate-90" : ""}`} />
          <group.icon className="w-4 h-4 shrink-0 opacity-80" />
          <span className="flex-1 text-left truncate">{group.title}</span>
          <span className="text-xs font-normal opacity-70">{group.items.length}</span>
        </button>
        {isOpen && (
          <ul id={panelId} className="mt-0.5 mb-1 ml-5 pl-2 border-l border-sidebar-border flex flex-col gap-0.5">
            {group.items.map(item => {
              const isActive = isNavItemActive(location, item);
              return (
                <li key={item.url + item.title}>
                  <Link
                    href={item.url}
                    onClick={closeOnPhone}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex items-center gap-2.5 px-2.5 py-1.5 rounded-md text-[13px] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring
                      ${isActive ? "bg-sidebar-primary/15 text-sidebar-foreground font-semibold ring-1 ring-sidebar-primary/40" : "text-sidebar-foreground/75 hover:text-sidebar-foreground hover:bg-sidebar-accent/60"}`}
                  >
                    <item.icon className={`w-3.5 h-3.5 shrink-0 ${isActive ? "text-sidebar-primary" : ""}`} />
                    <span className="truncate">{item.title}</span>
                    {countFor(item.url)}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </SidebarMenuItem>
    );
  };

  return (
    <Sidebar variant="sidebar" collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="flex flex-col items-stretch px-3 py-3 gap-2">
        <div className="flex items-center gap-2.5 w-full px-1 overflow-hidden h-10">
          <span className="flex items-center justify-center w-8 h-8 rounded-xl bg-sidebar-primary text-sidebar-primary-foreground shrink-0">
            <Box className="w-4.5 h-4.5" />
          </span>
          <span className="font-display font-bold text-lg tracking-tight truncate text-sidebar-foreground group-data-[collapsible=icon]:hidden">{companyProfile?.appName || "COST"}</span>
        </div>
        {isAuthenticated && (
          <div className="group-data-[collapsible=icon]:hidden">
            {isSuperAdmin ? (
              <Select
                value={activeBranchId === "all" ? "all" : String(activeBranchId)}
                onValueChange={(v) => setActiveBranch(v === "all" ? "all" : Number(v))}
              >
                <SelectTrigger className="h-8 text-xs" data-testid="branch-switcher">
                  <SelectValue placeholder="Select branch" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All branches</SelectItem>
                  {branches.filter(b => b.isActive).map((b) => (
                    <SelectItem key={b.id} value={String(b.id)}>{b.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              <Badge variant="outline" className="w-full justify-center text-xs font-medium" data-testid="branch-badge">
                <Building2 className="w-3 h-3 mr-1" />
                {userBranchName}
              </Badge>
            )}
          </div>
        )}
      </SidebarHeader>

      <SidebarContent className="py-2">
        <SidebarGroup>
          <SidebarGroupContent>
            <nav aria-label="Main menu">
              <SidebarMenu className="gap-0.5">
                {iconsOnly
                  ? groups.flatMap(g => g.items).map(item => {
                      const isActive = isNavItemActive(location, item);
                      return (
                        <SidebarMenuItem key={item.url + item.title}>
                          <SidebarMenuButton asChild isActive={isActive} tooltip={item.title}>
                            <Link href={item.url} aria-current={isActive ? "page" : undefined}>
                              <item.icon className={`w-4 h-4 ${isActive ? "text-sidebar-primary" : ""}`} />
                              <span>{item.title}</span>
                            </Link>
                          </SidebarMenuButton>
                        </SidebarMenuItem>
                      );
                    })
                  : groups.map(renderFolder)}
              </SidebarMenu>
            </nav>
          </SidebarGroupContent>
        </SidebarGroup>
      </SidebarContent>

      <SidebarFooter className="p-3">
        <button
          type="button"
          onClick={() => setPickerOpen(true)}
          data-testid="theme-picker-open"
          title="Choose your theme"
          className="flex items-center gap-2 w-full px-2.5 py-2 rounded-lg text-sm text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-foreground transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sidebar-ring"
        >
          <Palette className="w-4 h-4 shrink-0" />
          <span className="truncate group-data-[collapsible=icon]:hidden">Theme: {themeLabel}</span>
        </button>
        <ThemePickerDialog open={pickerOpen} onOpenChange={setPickerOpen} />
      </SidebarFooter>
    </Sidebar>
  );
}
