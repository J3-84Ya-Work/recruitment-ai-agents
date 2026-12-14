"use client";
import Link from "next/link";
import { Bell } from "lucide-react";
import { useBadges } from "./app-sidebar";

export function NotificationBell() {
  const n = useBadges()["/assistant"];
  return (
    <Link href="/assistant" aria-label={`${n} replies need you`} className="relative grid size-10 place-items-center rounded-full text-muted-foreground transition-colors hover:bg-foreground/6 hover:text-foreground">
      <Bell className="size-[18px]" />
      {n > 0 && <span className="num absolute top-1.5 right-1.5 grid min-w-4 place-items-center rounded-full bg-primary px-1 text-[10px] leading-4 font-semibold text-primary-foreground">{n}</span>}
    </Link>
  );
}
