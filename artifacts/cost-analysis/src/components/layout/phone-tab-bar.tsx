import { Link, useLocation } from "wouter";
import { Menu } from "lucide-react";
import { useSidebar } from "@/components/ui/sidebar";
import { useNavGroups, isNavItemActive, type NavGroup } from "./use-nav";

/**
 * New look (Batch UI-B): a bar at the bottom of the phone screen.
 * It only shows folders this person already has in the menu (same rules),
 * one main page per folder, plus "More" to open the full menu.
 */
// Owner 2026-12-27: Money opens Banks; people who cannot open Banks get Invoices instead.
const TABS: { id: string; label: string; prefer?: string | string[] }[] = [
  { id: "home", label: "Home", prefer: "/" },
  { id: "desk", label: "My desk" },
  { id: "jobs", label: "Jobs", prefer: "/containers" },
  { id: "money", label: "Money", prefer: ["/banks", "/invoices"] },
  { id: "books", label: "Books", prefer: "/accounting/posting" },
];

export function PhoneTabBar() {
  const [location] = useLocation();
  const { isMobile, setOpenMobile } = useSidebar();
  const { groups } = useNavGroups();
  if (!isMobile) return null;

  const tabs = TABS.flatMap(t => {
    const g: NavGroup | undefined = groups.find(x => x.id === t.id);
    if (!g || g.items.length === 0) return [];
    const prefs = ([] as string[]).concat(t.prefer ?? []);
    const main = prefs.map(p => g.items.find(i => i.url === p)).find(Boolean) ?? g.items[0];
    const active = g.items.some(i => isNavItemActive(location, i));
    return [{ ...t, href: main.url, icon: g.icon, active }];
  }).slice(0, 4);

  const cls = (active: boolean) =>
    `flex-1 min-w-0 flex flex-col items-center justify-center gap-0.5 py-2 text-[11px] font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-lg ${
      active ? "text-primary" : "text-muted-foreground hover:text-foreground"
    }`;

  return (
    <nav
      aria-label="Quick menu"
      data-testid="phone-tab-bar"
      className="glass-bar fixed inset-x-0 bottom-0 z-30 flex border-t border-border bg-background/95 backdrop-blur px-1 pb-[max(0.25rem,env(safe-area-inset-bottom))]"
    >
      {tabs.map(t => (
        <Link key={t.id} href={t.href} aria-current={t.active ? "page" : undefined} className={cls(t.active)}>
          <t.icon className="w-5 h-5" />
          <span className="truncate max-w-full">{t.label}</span>
        </Link>
      ))}
      <button type="button" onClick={() => setOpenMobile(true)} className={cls(false)} aria-label="More: open the full menu">
        <Menu className="w-5 h-5" />
        <span>More</span>
      </button>
    </nav>
  );
}
