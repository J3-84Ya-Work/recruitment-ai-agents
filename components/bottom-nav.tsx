"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { NAV } from "./nav-items";
import { useBadges } from "./app-sidebar";
import { cn } from "@/lib/utils";

const MOBILE = NAV.filter((n) => n.href !== "/integrations").slice(0, 6);

/** Replaces the sidebar below lg. */
export function BottomNav() {
  const path = usePathname();
  const badge = useBadges();
  return (
    <nav className="material fixed inset-x-0 bottom-0 z-30 border-t border-border/70 pb-[env(safe-area-inset-bottom)] lg:hidden">
      <ul className="mx-auto grid max-w-xl grid-cols-6">
        {MOBILE.map((n) => {
          const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
          return (
            <li key={n.href}>
              <Link href={n.href} className={cn("relative flex min-h-14 flex-col items-center justify-center gap-0.5 text-[10px] font-medium", active ? "text-primary" : "text-muted-foreground")}>
                <n.icon className="size-[22px]" />
                {n.short}
                {!!badge[n.href] && <span className="num absolute top-1.5 right-[22%] grid min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] leading-4 text-primary-foreground">{badge[n.href]}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
