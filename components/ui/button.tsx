import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { Slot } from "radix-ui";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-full text-sm font-medium whitespace-nowrap transition-[background-color,transform,color] duration-150 outline-none select-none focus-visible:ring-[3px] focus-visible:ring-ring/30 active:scale-[0.97] disabled:pointer-events-none disabled:opacity-40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        tinted: "bg-primary/8 text-primary hover:bg-primary/14",
        secondary: "bg-secondary text-secondary-foreground hover:bg-accent",
        outline: "bg-card text-foreground ring-1 ring-border ring-inset hover:bg-accent/60",
        ghost: "text-muted-foreground hover:bg-accent hover:text-foreground",
        success: "bg-success/10 text-success hover:bg-success/16",
        destructive: "bg-destructive/10 text-destructive hover:bg-destructive/16",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: { default: "h-10 px-5", sm: "h-8 gap-1.5 px-3.5 text-[13px]", lg: "h-12 px-7 text-[15px]", icon: "size-10" },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

function Button({ className, variant, size, asChild = false, ...props }: React.ComponentProps<"button"> & VariantProps<typeof buttonVariants> & { asChild?: boolean }) {
  const Comp = asChild ? Slot.Root : "button";
  return <Comp data-slot="button" className={cn(buttonVariants({ variant, size, className }))} {...props} />;
}
export { Button, buttonVariants };
