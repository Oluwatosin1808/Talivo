"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

import { useAuthActions } from "@convex-dev/auth/react";
import { useQuery } from "convex/react";

import { LogOutIcon, ShieldIcon } from "@/components/icons";
import { Wordmark } from "@/components/ui/action";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { api } from "../../../convex/_generated/api";

export function AdminShell({ children }: { children: React.ReactNode }) {
  const me = useQuery(api.users.currentUser);
  const { signOut } = useAuthActions();
  const router = useRouter();
  const pathname = usePathname();
  const [signingOut, setSigningOut] = useState(false);

  if (me === undefined) {
    return (
      <div className="shell py-16" aria-hidden="true">
        <div className="h-10 w-48 animate-pulse rounded-field bg-surface-soft" />
        <div className="mt-6 h-64 animate-pulse rounded-card bg-surface-soft" />
      </div>
    );
  }

  if (me === null) return null;

  if (!me.isAdmin) {
    return (
      <div className="shell flex min-h-svh items-center justify-center py-16">
        <div className="max-w-md text-center">
          <span className="mx-auto grid size-12 place-items-center rounded-full bg-danger/10 text-danger">
            <ShieldIcon className="size-6" />
          </span>
          <h1 className="mt-4 font-display text-[28px] leading-tight tracking-[-0.02em] text-ink">
            You don&apos;t have access
          </h1>
          <p className="mt-2 text-[14px] leading-relaxed text-muted">
            This area is limited to administrators. If you think that is a
            mistake, sign in with the address configured for admin access.
          </p>
          <div className="mt-6 flex justify-center gap-2">
            <Link
              href="/app"
              className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
            >
              Back to your workspace
            </Link>
            <Button
              variant="ghost"
              loading={signingOut}
              onClick={async () => {
                setSigningOut(true);
                try {
                  await signOut();
                  router.replace("/login");
                  router.refresh();
                } finally {
                  setSigningOut(false);
                }
              }}
            >
              Sign out
            </Button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-svh bg-paper">
      <header className="border-b border-line bg-surface">
        <div className="shell flex h-16 items-center justify-between gap-4">          <div className="flex items-center gap-3">
            <Link href="/admin" className="rounded-md" aria-label="Talivo admin home">
              <Wordmark tone="dark" />
            </Link>
            <span className="inline-flex items-center gap-1 rounded-full bg-violet-soft px-2.5 py-1 text-[11.5px] font-medium tracking-[0.08em] text-primary uppercase">
              <ShieldIcon className="size-3.5" />
              Admin
            </span>
          </div>
          <nav aria-label="Admin" className="flex items-center gap-1">
            <Link
              href="/app"
              className="rounded-full px-3 py-1.5 text-[13.5px] text-muted transition-colors hover:bg-surface-soft hover:text-ink"
            >
              Your workspace
            </Link>
            <Button
              variant="ghost"
              size="sm"
              loading={signingOut}
              onClick={async () => {
                setSigningOut(true);
                try {
                  await signOut();
                  router.replace("/login");
                  router.refresh();
                } finally {
                  setSigningOut(false);
                }
              }}
            >
              <LogOutIcon className="size-4" />
              Sign out
            </Button>
          </nav>
        </div>
        <nav
          aria-label="Admin sections"
          className="shell flex gap-1 overflow-x-auto pb-3"
        >
          {[
            { href: "/admin", label: "Overview" },
            { href: "/admin/users", label: "Users" },
            { href: "/admin/gigs", label: "Gigs" },
            { href: "/admin/jobs", label: "Jobs" },
            { href: "/admin/payments", label: "Payments" },
            { href: "/admin/reviews", label: "Reviews" },
            { href: "/admin/waitlist", label: "Waitlist" },
          ].map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === "/admin"
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "shrink-0 rounded-full px-3.5 py-1.5 text-[13px] font-medium transition-colors",
                  active
                    ? "bg-violet-soft text-primary"
                    : "text-muted hover:bg-surface-soft hover:text-ink",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>
      </header>
      <main id="main" className="shell py-10 md:py-12">
        {children}
      </main>
    </div>
  );
}
