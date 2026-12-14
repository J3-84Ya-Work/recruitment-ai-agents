import { cn } from "@/lib/utils";

export const Skeleton = ({ className, ...p }: React.ComponentProps<"div">) => (
  <div data-slot="skeleton" className={cn("relative overflow-hidden rounded-md bg-secondary", className)} {...p}>
    <div className="shimmer-bg absolute inset-0" />
  </div>
);
