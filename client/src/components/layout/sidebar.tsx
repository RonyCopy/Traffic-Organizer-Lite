import { Link, useLocation } from "wouter";
import { LayoutDashboard, PenLine, Timer, History, Zap, Calendar, Package } from "lucide-react";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";
import { plannerStorage } from "@/lib/planner-storage";
import { subDays } from "date-fns";

const NAV_ITEMS = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/offers", label: "Ofertas", icon: Package },
  { href: "/planner", label: "Planejador", icon: Calendar },
  { href: "/log", label: "Registro Diário", icon: PenLine },
  { href: "/focus", label: "Modo Foco", icon: Timer },
  { href: "/history", label: "Histórico", icon: History },
];

export function Sidebar() {
  const [location] = useLocation();
  const [hasPending, setHasPending] = useState(false);

  useEffect(() => {
    const checkPending = () => {
      const yesterday = subDays(new Date(), 1);
      setHasPending(plannerStorage.hasPendingTasks(yesterday));
    };

    checkPending();
    window.addEventListener('storage', checkPending);
    return () => window.removeEventListener('storage', checkPending);
  }, []);

  return (
    <aside className="fixed left-0 top-0 h-full w-20 lg:w-64 bg-sidebar border-r border-border flex flex-col z-50 transition-all duration-300">
      <div className="h-16 flex items-center justify-center lg:justify-start lg:px-6 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary/20 flex items-center justify-center text-primary border border-primary/20">
            <Zap className="w-5 h-5 fill-current" />
          </div>
          <span className="hidden lg:block font-mono font-bold text-lg tracking-tight">
            OP_SYS<span className="text-primary">.LITE</span>
          </span>
        </div>
      </div>

      <nav className="flex-1 py-6 px-2 lg:px-4 space-y-2">
        {NAV_ITEMS.map((item) => {
          const isActive = location === item.href;
          const showBadge = item.label === "Dashboard" && hasPending;

          return (
            <Link key={item.href} href={item.href}>
              <div
                className={cn(
                  "flex items-center gap-3 px-3 py-3 rounded-xl cursor-pointer transition-all duration-200 group relative overflow-hidden",
                  isActive
                    ? "bg-primary/10 text-primary font-medium"
                    : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                )}
              >
                {isActive && (
                  <div className="absolute left-0 top-0 bottom-0 w-1 bg-primary rounded-r-full" />
                )}
                <item.icon
                  className={cn(
                    "w-5 h-5 transition-transform duration-300",
                    isActive ? "scale-110" : "group-hover:scale-110"
                  )}
                />
                <span className="hidden lg:block">{item.label}</span>
                {showBadge && (
                  <div className="absolute right-3 w-2 h-2 rounded-full bg-red-500 animate-pulse border-2 border-sidebar" />
                )}
              </div>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-border hidden lg:block">
        <div className="bg-muted/30 rounded-lg p-3 text-xs text-muted-foreground font-mono">
          <div className="flex justify-between mb-1">
            <span>Status</span>
            <span className="text-primary">ONLINE</span>
          </div>
          <div className="flex justify-between">
            <span>Ver</span>
            <span>1.0.0</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
