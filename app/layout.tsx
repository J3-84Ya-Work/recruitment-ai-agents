import type { Metadata } from "next";
import "./globals.css";
import { AppShell } from "@/components/app-shell";
import { Toaster } from "@/components/ui/sonner";
import { APP_NAME } from "@/lib/data";

export const metadata: Metadata = {
  title: `${APP_NAME} · Mockup`,
  description: "AI agents that source, screen, triage and answer for your recruiting team. Interactive mockup with sample data.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <AppShell>{children}</AppShell>
        <Toaster />
      </body>
    </html>
  );
}
