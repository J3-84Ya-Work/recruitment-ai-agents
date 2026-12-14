"use client";
import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { CornerDownLeft, Play, RotateCcw, Search } from "lucide-react";
import { NAV } from "./nav-items";
import { Kbd } from "@/components/ui/kbd";
import { JDS } from "@/lib/data";
import { parseJD } from "@/lib/matching";
import { runSourcing } from "@/lib/sim";
import { useApp } from "@/lib/store";

const GROUP = "**:[[cmdk-group-heading]]:px-3 **:[[cmdk-group-heading]]:pt-3 **:[[cmdk-group-heading]]:pb-1 **:[[cmdk-group-heading]]:text-xs **:[[cmdk-group-heading]]:font-semibold **:[[cmdk-group-heading]]:text-muted-foreground";
const ITEM = "group/item flex h-10 cursor-pointer items-center gap-3 rounded-lg px-3 text-sm text-foreground aria-selected:bg-primary aria-selected:text-primary-foreground [&_svg]:size-[18px]";

/** Spotlight-style: type, arrow, return. */
export function CommandPalette({ open, setOpen }: { open: boolean; setOpen: (o: boolean) => void }) {
  const router = useRouter();
  const [q, setQ] = useState("");

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); setOpen(!open); }
    };
    window.addEventListener("keydown", h);
    return () => window.removeEventListener("keydown", h);
  }, [open, setOpen]);

  const go = (fn: () => void) => { setOpen(false); setQ(""); fn(); };

  return (
    <Command.Dialog open={open} onOpenChange={setOpen} label="Command palette" overlayClassName="fixed inset-0 z-[60] bg-foreground/20 backdrop-blur-[2px]" contentClassName="material squircle shadow-float data-[state=open]:animate-pop fixed top-[16%] left-1/2 z-[61] w-[min(620px,92vw)] -translate-x-1/2 overflow-hidden rounded-3xl">
      <div className="flex items-center gap-3 border-b border-border/70 px-5">
        <Search className="size-5 text-muted-foreground" />
        <Command.Input value={q} onValueChange={setQ} placeholder="Jump to a page or run an agent" className="h-14 flex-1 bg-transparent text-[17px] outline-none placeholder:text-muted-foreground" />
        <Kbd>esc</Kbd>
      </div>
      <Command.List className="max-h-[52vh] overflow-y-auto p-2">
        <Command.Empty className="px-3 py-10 text-center text-sm text-muted-foreground">Nothing found.</Command.Empty>
        <Command.Group heading="Go to" className={GROUP}>
          {NAV.map((n) => (
            <Command.Item key={n.href} value={`go ${n.label}`} onSelect={() => go(() => router.push(n.href))} className={ITEM}>
              <n.icon /> {n.label}
              <CornerDownLeft className="ml-auto size-3.5 opacity-0 group-aria-selected/item:opacity-100" />
            </Command.Item>
          ))}
        </Command.Group>
        <Command.Group heading="Run sourcing agent" className={GROUP}>
          {JDS.map((j) => (
            <Command.Item key={j.id} value={`run sourcing ${parseJD(j.text).title} ${j.client}`} className={ITEM}
              onSelect={() => go(() => { useApp.getState().setJd(j.id); router.push("/sourcing"); runSourcing(); })}>
              <Play /> {parseJD(j.text).title}
              <span className="ml-auto text-xs opacity-70">{j.client}</span>
            </Command.Item>
          ))}
        </Command.Group>
        <Command.Group heading="Actions" className={GROUP}>
          <Command.Item value="reset demo" onSelect={() => go(() => location.reload())} className={ITEM}><RotateCcw /> Reset demo</Command.Item>
        </Command.Group>
      </Command.List>
    </Command.Dialog>
  );
}
