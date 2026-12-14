"use client";
import { Dialog } from "radix-ui";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";

/** Floating panel inset from the window edge, like a macOS inspector. */
export function Sheet({ open, onOpenChange, title, children }: { open: boolean; onOpenChange: (o: boolean) => void; title: string; children: React.ReactNode }) {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <AnimatePresence>
        {open && (
          <Dialog.Portal forceMount>
            <Dialog.Overlay asChild forceMount>
              <motion.div className="fixed inset-0 z-50 bg-foreground/20 backdrop-blur-[2px]" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
            </Dialog.Overlay>
            <Dialog.Content asChild forceMount aria-describedby={undefined}>
              <motion.aside
                className="squircle shadow-float fixed inset-y-3 right-3 z-50 flex w-[calc(100%-1.5rem)] max-w-[480px] flex-col overflow-hidden rounded-3xl bg-popover outline-none"
                initial={{ x: "calc(100% + 1rem)" }} animate={{ x: 0 }} exit={{ x: "calc(100% + 1rem)" }} transition={{ type: "spring", damping: 34, stiffness: 340 }}
              >
                <Dialog.Title className="sr-only">{title}</Dialog.Title>
                <Dialog.Close className="absolute top-4 right-4 z-10 grid size-8 cursor-pointer place-items-center rounded-full bg-secondary text-muted-foreground transition-colors hover:bg-accent hover:text-foreground" aria-label="Close">
                  <X className="size-4" />
                </Dialog.Close>
                <div className="flex-1 overflow-y-auto">{children}</div>
              </motion.aside>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </AnimatePresence>
    </Dialog.Root>
  );
}
