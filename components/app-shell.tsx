"use client";
import { useState } from "react";
import { usePathname } from "next/navigation";
import { MotionConfig } from "motion/react";
import { RotateCcw, Search } from "lucide-react";
import { AppSidebar } from "./app-sidebar";
import { BottomNav } from "./bottom-nav";
import { CommandPalette } from "./command-palette";
import { NotificationBell } from "./notification-bell";
import { Logo } from "./logo";
import { Dot } from "@/components/ui/badge";
import { Avatar } from "@/components/ui/avatar";
import { Kbd } from "@/components/ui/kbd";
import { BuiltBy } from "./built-by";

export function AppShell({ children }: { children: React.ReactNode }) {
  const [palette, setPalette] = useState(false);
  const path = usePathname();

  return (
    <MotionConfig reducedMotion="user">
      <div className="min-h-dvh">
        <aside className="fixed inset-y-0 left-0 z-30 hidden w-60 border-r border-sidebar-border bg-sidebar lg:block">
          <AppSidebar />
        </aside>

        <div className="lg:pl-60">
          <header className="material sticky top-0 z-20 flex h-14 items-center gap-3 border-b border-border/70 px-4 sm:px-8">
            <span className="lg:hidden"><Logo size={28} /></span>
            <button onClick={() => setPalette(true)} className="flex h-9 max-w-sm flex-1 cursor-pointer items-center gap-2.5 rounded-[10px] bg-foreground/6 px-3 text-[13px] text-muted-foreground transition-colors hover:bg-foreground/9">
              <Search className="size-4" /> <span className="flex-1 truncate text-left">Search or run an agent</span>
              <Kbd className="hidden sm:inline-grid">⌘K</Kbd>
            </button>
            <div className="ml-auto flex items-center gap-1">
              <span className="mr-2 hidden items-center gap-2 text-xs text-muted-foreground md:flex"><Dot tone="warning" /> Sample data</span>
              <button onClick={() => location.reload()} aria-label="Reset demo" title="Reset demo" className="grid size-10 cursor-pointer place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/6 hover:text-foreground"><RotateCcw className="size-[17px]" /></button>
              <NotificationBell />
              <Avatar name="Recruitment Lead" className="ml-1.5 size-8 text-[11px]" />
            </div>
          </header>
          <main key={path} className="mx-auto w-full max-w-[1240px] px-4 pt-10 pb-28 sm:px-8 lg:pb-20">
            {children}
            <footer className="mt-20 flex flex-wrap items-center justify-between gap-3 text-xs text-muted-foreground">
              <span className="lg:hidden"><BuiltBy /></span>
              <span className="lg:ml-auto">Interactive mockup. Sample data only.</span>
            </footer>
          </main>
        </div>
        <BottomNav />
        <CommandPalette open={palette} setOpen={setPalette} />
      </div>
    </MotionConfig>
  );
}
