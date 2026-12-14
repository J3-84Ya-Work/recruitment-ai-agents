"use client";
import { Switch as S } from "radix-ui";
import { cn } from "@/lib/utils";

export function Switch({ className, ...p }: React.ComponentProps<typeof S.Root>) {
  return (
    <S.Root data-slot="switch" className={cn("peer inline-flex h-[26px] w-[44px] shrink-0 cursor-pointer items-center rounded-full bg-foreground/15 transition-colors duration-200 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/30 data-[state=checked]:bg-primary disabled:cursor-not-allowed disabled:opacity-50", className)} {...p}>
      <S.Thumb className="pointer-events-none block size-[22px] translate-x-0.5 rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.25)] transition-transform duration-200 ease-out data-[state=checked]:translate-x-[20px]" />
    </S.Root>
  );
}
