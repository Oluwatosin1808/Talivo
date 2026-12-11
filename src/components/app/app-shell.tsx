"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ComponentType, type SVGProps } from "react";

import { useAuthActions } from "@convex-dev/auth/react";
import { useMutation, useQuery } from "convex/react";

import {
  BellIcon,
  BriefcaseIcon,
  ChatIcon,
  CheckIcon,
  CloseIcon,
  CompassIcon,
  HomeIcon,
  LayersIcon,
  LogOutIcon,
  MenuIcon,
  SettingsIcon,
  ShieldIcon,
  UserIcon,
  UsersIcon,
} from "@/components/icons";
import { Wordmark } from "@/components/ui/action";
import { cn } from "@/lib/cn";
import { api } from "../../../convex/_generated/api";

type NavItem = {
  href: string;
  label: string;
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  badge?: number;
};

function initials(name: string, email: string) {
  const source = name.trim() || email;
  const parts = source.split(/[\s@._-]+/).filter(Boolean);
  return (parts[0]?.[0] ?? "T").toUpperCase() + (parts[1]?.[0] ?? "").toUpperCase();
}

function isActive(pathname: string, href: string) {
  if (href === "/app") return pathname === "/app";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function AppShell({ children }: { children: React.ReactNode }) {
  const me = useQuery(api.users.currentUser);
  const unreadNotifications = useQuery(api.notifications.unreadCount);
  const conversations = useQuery(api.messages.myConversations);
  const unreadMessages =
    conversations?.reduce(
      (sum, conversation) => sum + conversation.unreadCount,
      0,
    ) ?? 0;
  const syncIdentity = useMutation(api.users.syncIdentity);
  const { signOut } = useAuthActions();
  const pathname = usePathname();
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [signingOut, setSigningOut] = useState(false);

  /* Close the mobile menu whenever the route changes. Adjusting state
     during render (React's recommended pattern for prop-derived resets)
     avoids an effect-triggered extra render. */
  const [prevPathname, setPrevPathname] = useState(pathname);
  if (pathname !== prevPathname) {
    setPrevPathname(pathname);
    setOpen(false);
  }

  useEffect(() => {
    syncIdentity({}).catch(() => {
      /* The proxy refreshes the session; the next load will retry. */
    });
  }, [syncIdentity]);

  useEffect(() => {
    if (
      me !== undefined &&
      me !== null &&
      !me.onboardingComplete &&
      !me.isAdmin &&
      pathname !== "/app/onboarding"
    ) {
      router.replace("/app/onboarding");
    }
  }, [me, pathname, router]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  const role = me?.role;
  const isWorker = role === "worker" || role === "both";
  const isClient = role === "client" || role === "both";

  const nav: NavItem[] = [
    { href: "/app", label: "Overview", icon: HomeIcon },
    { href: "/app/gigs", label: "Find gigs", icon: CompassIcon },
    ...(isWorker
      ? [
          {
            href: "/app/worker/applications",
            label: "Applications",
            icon: BriefcaseIcon,
          },
          { href: "/app/worker/jobs", label: "My jobs", icon: CheckIcon },
        ]
      : []),
    ...(isClient
      ? [
          { href: "/app/client/gigs", label: "My gigs", icon: LayersIcon },
          {
            href: "/app/client/applicants",
            label: "Applicants",
            icon: UsersIcon,
          },
          { href: "/app/client/jobs", label: "Jobs", icon: CheckIcon },
          {
            href: "/app/workers",
            label: "Browse workers",
            icon: UsersIcon,
          },
        ]
      : []),
    {
      href: "/app/messages",
      label: "Messages",
      icon: ChatIcon,
      badge: unreadMessages > 0 ? unreadMessages : undefined,
    },
    {
      href: "/app/notifications",
      label: "Notifications",
      icon: BellIcon,
      badge:
        unreadNotifications !== undefined && unreadNotifications > 0
          ? unreadNotifications
          : undefined,
    },
    { href: "/app/profile", label: "Profile", icon: UserIcon },
    { href: "/app/settings", label: "Settings", icon: SettingsIcon },
  ];

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center px-5">
        <Link href="/app" className="rounded-md" aria-label="Talivo app home">
          <Wordmark tone="dark" />
        </Link>
      </div>

      <nav aria-label="App" className="flex-1 overflow-y-auto px-3 py-3">
        <ul className="space-y-0.5">
          {nav.map((item) => {
            const Icon = item.icon;
            const active = isActive(pathname, item.href);
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={active ? "page" : undefined}
                  className={cn(
                    "flex items-center gap-3 rounded-field px-3 py-2.5 text-[14px] transition-colors",
                    active
                      ? "bg-violet-soft font-medium text-primary"
                      : "text-muted hover:bg-surface-soft hover:text-ink",
                  )}
                >
                  <Icon className="size-[18px]" />
                  <span className="flex-1">{item.label}</span>
                  {item.badge !== undefined ? (
                    <span
                      aria-label={`${item.badge} unread`}
                      className="tnum inline-flex min-w-5 items-center justify-center rounded-full bg-primary px-1.5 py-0.5 text-[10.5px] leading-none font-semibold text-white"
                    >
                      {item.badge > 99 ? "99+" : item.badge}
                    </span>
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>

        {me?.isAdmin ? (
          <div className="mt-4 border-t border-line pt-4">
            <Link
              href="/admin"
              className={cn(
                "flex items-center gap-3 rounded-field px-3 py-2.5 text-[14px] transition-colors",
                pathname.startsWith("/admin")
                  ? "bg-violet-soft font-medium text-primary"
                  : "text-muted hover:bg-surface-soft hover:text-ink",
              )}
            >
              <ShieldIcon className="size-[18px]" />
              Admin
            </Link>
          </div>
        ) : null}
      </nav>

      <div className="border-t border-line p-3">
        <div className="flex items-center gap-3 rounded-field px-2 py-2">
          <span className="grid size-9 shrink-0 place-items-center rounded-full bg-primary/10 text-[12px] font-semibold text-primary">
            {initials(me?.name ?? "", me?.email ?? "")}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13.5px] font-medium text-ink">
              {me?.name?.trim() || "Your account"}
            </p>
            <p className="truncate text-[12px] text-muted">{me?.email ?? ""}</p>
          </div>
        </div>
        <button
          type="button"
          disabled={signingOut}
          onClick={async () => {
            setSigningOut(true);
            try {
              await signOut();
              router.replace("/");
              router.refresh();
            } finally {
              setSigningOut(false);
            }
          }}
          className="mt-1 flex w-full items-center gap-3 rounded-field px-3 py-2.5 text-[14px] text-muted transition-colors hover:bg-surface-soft hover:text-ink disabled:opacity-60"
        >
          <LogOutIcon className="size-[18px]" />
          {signingOut ? "Signing out…" : "Sign out"}
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-svh bg-paper">
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-64 border-r border-line bg-surface lg:block">
        {sidebar}
      </aside>

      <div className="lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between gap-3 border-b border-line bg-paper/90 px-4 backdrop-blur lg:hidden">
          <Link href="/app" aria-label="Talivo app home">
            <Wordmark tone="dark" />
          </Link>
          <button
            type="button"
            onClick={() => setOpen(true)}
            className="grid size-10 place-items-center rounded-full text-ink hover:bg-surface"
            aria-label="Open menu"
          >
            <MenuIcon className="size-5" />
          </button>
        </header>

        <main id="main" className="px-4 py-6 md:px-8 md:py-10">
          <div className="mx-auto w-full max-w-[1080px]">{children}</div>
        </main>
      </div>

      {open ? (
        <div className="fixed inset-0 z-40 lg:hidden">
          <button
            type="button"
            className="absolute inset-0 bg-dark/40"
            aria-label="Close menu"
            onClick={() => setOpen(false)}
          />
          <div className="absolute inset-y-0 left-0 w-[min(20rem,85vw)] border-r border-line bg-surface shadow-overlay">
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="absolute top-3.5 right-3 z-10 grid size-9 place-items-center rounded-full text-ink hover:bg-surface-soft"
              aria-label="Close menu"
            >
              <CloseIcon className="size-5" />
            </button>
            {sidebar}
          </div>
        </div>
      ) : null}
    </div>
  );
}
