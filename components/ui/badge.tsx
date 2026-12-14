import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex w-fit shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 text-xs leading-4 font-medium whitespace-nowrap [&_svg]:size-3",
  {
    variants: {
      variant: {
        default: "bg-secondary text-secondary-foreground",
        outline: "text-muted-foreground ring-1 ring-border ring-inset",
        primary: "bg-primary/8 text-primary",
        success: "bg-success/10 text-success",
        warning: "bg-warning/10 text-warning",
        info: "bg-info/10 text-info",
        destructive: "bg-destructive/10 text-destructive",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

function Badge({ className, variant, ...props }: React.ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />;
}

/** Status dot, optionally pulsing. */
function Dot({ tone = "success", pulse = false }: { tone?: "success" | "warning" | "destructive" | "primary"; pulse?: boolean }) {
  const c = { success: "bg-success", warning: "bg-warning", destructive: "bg-destructive", primary: "bg-primary" }[tone];
  return (
    <span className="relative inline-flex size-1.5 shrink-0">
      {pulse && <span className={cn("absolute inset-0 rounded-full animate-pulse-ring", c)} />}
      <span className={cn("relative size-1.5 rounded-full", c)} />
    </span>
  );
}
export { Badge, Dot, badgeVariants };
