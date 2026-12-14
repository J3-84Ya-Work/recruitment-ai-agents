import * as React from "react";
import { cn } from "@/lib/utils";

/** Inset surface: white on the canvas, hairline edge, no border. */
function Card({ className, ...props }: React.ComponentProps<"div">) {
  return <div data-slot="card" className={cn("relative overflow-hidden rounded-2xl bg-card text-card-foreground shadow-card", className)} {...props} />;
}

function CardHeader({ title, description, action, className, children }: { title?: React.ReactNode; description?: React.ReactNode; action?: React.ReactNode; className?: string; children?: React.ReactNode }) {
  return (
    <div data-slot="card-header" className={cn("flex items-start justify-between gap-3 px-6 pt-5 pb-3", className)}>
      <div className="min-w-0">
        {title && <CardTitle>{title}</CardTitle>}
        {description && <CardDescription>{description}</CardDescription>}
        {children}
      </div>
      {action && <div className="flex shrink-0 items-center gap-2">{action}</div>}
    </div>
  );
}
const CardTitle = ({ className, ...p }: React.ComponentProps<"div">) => <div data-slot="card-title" className={cn("text-[15px] leading-tight font-semibold tracking-[-0.01em]", className)} {...p} />;
const CardDescription = ({ className, ...p }: React.ComponentProps<"div">) => <div data-slot="card-description" className={cn("mt-1 text-[13px] text-muted-foreground", className)} {...p} />;
const CardContent = ({ className, ...p }: React.ComponentProps<"div">) => <div data-slot="card-content" className={cn("px-6 pb-6", className)} {...p} />;
const CardFooter = ({ className, ...p }: React.ComponentProps<"div">) => <div data-slot="card-footer" className={cn("flex items-center border-t border-border px-6 py-3", className)} {...p} />;

export { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter };
