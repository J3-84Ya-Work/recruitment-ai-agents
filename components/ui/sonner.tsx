"use client";
import { Toaster as Sonner } from "sonner";

export const Toaster = () => (
  <Sonner
    theme="light"
    position="top-center"
    offset={68}
    mobileOffset={68}
    toastOptions={{ classNames: { toast: "!border-0 !text-popover-foreground !shadow-float !rounded-2xl !text-[13px]", description: "!text-muted-foreground" } }}
  />
);
