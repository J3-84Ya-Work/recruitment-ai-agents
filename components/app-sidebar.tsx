"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { Logo } from "./logo";
import { BuiltBy } from "./built-by";
import { NAV } from "./nav-items";
import { APP_NAME, MESSAGES, ORG_NAME, REQUIREMENTS } from "@/lib/data";
import { useApp } from "@/lib/store";
import { cn } from "@/lib/utils";

export function useBadges(): Record<string, number> {
  const handled = useApp((s) => s.handled);
  const extra = useApp((s) => s.extraMessages);
  return {
    "/assistant": [...extra, ...MESSAGES].filter((m) => m.lane === "hot" && !handled.includes(m.id)).length,
    "/requirements": REQUIREMENTS.filter((r) => r.coverage !== "covered").length,
  };
}

export function AppSidebar() {
  const path = usePathname();
  const badge = useBadges();
  return (
    <div className="flex h-full flex-col gap-7 px-3 py-5">
      <Link href="/" className="flex items-center gap-3 px-2.5">
        <Logo />
        <div className="leading-tight">
          <div className="text-[15px] font-semibold tracking-[-0.01em]">{APP_NAME}</div>
          <div className="text-xs text-muted-foreground">{ORG_NAME}</div>
        </div>
      </Link>

      <nav className="flex flex-1 flex-col gap-6 overflow-y-auto">
        {(["Overview", "Agents", "System"] as const).map((g) => (
          <div key={g}>
            <div className="mb-1 px-3 text-xs font-semibold text-muted-foreground">{g}</div>
            <ul className="flex flex-col gap-0.5">
              {NAV.filter((n) => n.group === g).map((n) => {
                const active = n.href === "/" ? path === "/" : path.startsWith(n.href);
                return (
                  <li key={n.href}>
                    <Link href={n.href} className={cn("relative flex h-9 items-center gap-3 rounded-lg px-3 text-sm transition-colors", active ? "font-medium text-sidebar-accent-foreground" : "text-sidebar-foreground/70 hover:text-sidebar-foreground")}>
                      {active && <motion.span layoutId="nav-pill" className="absolute inset-0 rounded-lg bg-sidebar-accent" transition={{ type: "spring", damping: 32, stiffness: 420 }} />}
                      <n.icon className={cn("relative size-5", active && "text-primary")} />
                      <span className="relative flex-1">{n.label}</span>
                      {!!badge[n.href] && <span className="num relative text-xs font-medium text-muted-foreground">{badge[n.href]}</span>}
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        ))}
      </nav>

      <div className="px-2.5"><BuiltBy compact /></div>
    </div>
  );
}
