import * as React from "react";
import { cn } from "@/lib/utils";

const Input = ({ className, type, ...p }: React.ComponentProps<"input">) => (
  <input type={type} data-slot="input" className={cn("h-10 w-full min-w-0 rounded-lg bg-secondary/70 px-3.5 text-sm transition-[background-color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:bg-card focus-visible:ring-[3px] focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-60", className)} {...p} />
);
export { Input };
