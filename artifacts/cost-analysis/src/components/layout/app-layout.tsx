import { ReactNode, useState } from "react";
import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "./app-sidebar";
import { useAuth } from "./auth-provider";
import { Button } from "@/components/ui/button";
import { useLogout } from "@workspace/api-client-react";
import { useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, LogOut, Palette, User as UserIcon } from "lucide-react";
import { useLocation } from "wouter";
import { canGoBackInApp, useGoBack } from "@/lib/back-nav";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { GlobalSearch } from "./global-search";
import { NotificationBeepBell } from "./notification-beep";
import { ThemePickerDialog } from "./theme-picker";
import { PhoneTabBar } from "./phone-tab-bar";

export function AppLayout({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const logout = useLogout();
  const queryClient = useQueryClient();
  const [pickerOpen, setPickerOpen] = useState(false);

  const handleLogout = () => {
    logout.mutate(undefined, {
      onSuccess: () => {
        queryClient.clear();
        window.location.href = "/login";
      }
    });
  };

  const getInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 2);
  };

  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "4rem",
  } as React.CSSProperties;

  return (
    <SidebarProvider style={style}>
      <div className="app-canvas flex h-screen w-full overflow-hidden selection:bg-primary/30">
        <AppSidebar />
        
        <div className="flex flex-col flex-1 relative min-w-0">
          <header className="h-14 sm:h-16 flex-shrink-0 flex items-center justify-between gap-2 px-3 sm:px-4 lg:px-6 glass-bar border-b border-border/60 bg-background/80 backdrop-blur supports-[backdrop-filter]:bg-background/60 z-10">
            <div className="flex min-w-0 items-center gap-2 sm:gap-4">
              <SidebarTrigger className="text-muted-foreground hover:text-foreground transition-colors" />
              <TopBarBack />
              <div className="h-6 w-px bg-border/50 hidden md:block"></div>
              <p className="text-sm text-muted-foreground hidden md:block">
                {new Date().toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' })}
              </p>
            </div>

            <div className="flex shrink-0 items-center gap-1.5 sm:gap-3">
              <GlobalSearch />
              <NotificationBeepBell isAuthenticated={!!user} />
              <div className="hidden h-6 w-px bg-border/50 sm:block"></div>
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full hover:ring-2 ring-primary/50 transition-all">
                    <Avatar className="h-10 w-10 border border-border/50">
                      <AvatarFallback className="bg-primary text-primary-foreground font-semibold">
                        {user ? getInitials(user.name) : <UserIcon className="w-5 h-5" />}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user?.name}</p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user?.email}
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem className="text-xs font-mono uppercase text-muted-foreground">
                    Role: {user?.role}
                  </DropdownMenuItem>
                  <DropdownMenuItem onClick={() => setPickerOpen(true)} className="cursor-pointer" data-testid="profile-theme">
                    <Palette className="mr-2 h-4 w-4" />
                    <span>Theme…</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:bg-destructive/10 cursor-pointer">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Log out</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              <ThemePickerDialog open={pickerOpen} onOpenChange={setPickerOpen} />
            </div>
          </header>

          {/* Owner asked 2026-12-29 to tighten the empty space at the top and bottom of every
              page: laptops keep 32 px at the sides but 16 px top and bottom. Phones keep pb-24
              so the bottom tab bar never covers the page. */}
          <main className="flex-1 overflow-x-hidden overflow-y-auto p-3 sm:p-4 lg:px-8 lg:py-4 scroll-smooth">
            <div className="mx-auto h-full w-full max-w-[90rem] pb-24 md:pb-4">
              {children}
            </div>
          </main>
          <PhoneTabBar />
        </div>
      </div>
    </SidebarProvider>
  );
}

/*
 * Back arrow in the top bar (owner request, 2026-12-27): on every page it goes back
 * to the page the user came from. With no earlier page it goes one step up; it is
 * hidden only on the user's home page when there is nowhere to go back to.
 */
function TopBarBack() {
  const [location] = useLocation();
  const { workspaceHome } = useAuth();
  const goBack = useGoBack();
  const home = location === "/" || (!!workspaceHome && location === workspaceHome);
  if (home && !canGoBackInApp()) return null;
  return (
    <Button
      variant="ghost"
      size="icon"
      className="h-8 w-8 text-muted-foreground hover:text-foreground"
      onClick={() => goBack()}
      aria-label="Go back to the previous page"
      title="Back"
      data-testid="topbar-back"
    >
      <ArrowLeft className="w-4 h-4" />
    </Button>
  );
}
