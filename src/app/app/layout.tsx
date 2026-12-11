import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { ReactNode } from "react";

import { AppShell } from "@/components/app/app-shell";
import { isAuthenticatedNextjs } from "@/lib/convexAuth";

export const metadata: Metadata = {
  title: {
    default: "Your workspace",
    template: "%s · Talivo",
  },
  robots: { index: false, follow: false },
};

export default async function AppLayout({ children }: { children: ReactNode }) {
  // The proxy already redirects signed-out requests. This second check keeps
  // the layout safe if the matcher changes.
  if (!(await isAuthenticatedNextjs())) {
    redirect("/login");
  }

  return <AppShell>{children}</AppShell>;
}
