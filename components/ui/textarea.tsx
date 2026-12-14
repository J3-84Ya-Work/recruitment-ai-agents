import * as React from "react";
import { cn } from "@/lib/utils";

const Textarea = ({ className, ...p }: React.ComponentProps<"textarea">) => (
  <textarea data-slot="textarea" className={cn("w-full resize-none rounded-lg bg-secondary/70 p-3.5 text-sm transition-[background-color,box-shadow] outline-none placeholder:text-muted-foreground focus-visible:bg-card focus-visible:ring-[3px] focus-visible:ring-ring/25 disabled:cursor-not-allowed disabled:opacity-70", className)} {...p} />
);
export { Textarea };
