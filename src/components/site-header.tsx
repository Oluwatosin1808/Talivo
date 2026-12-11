"use client";

import { useEffect, useState } from "react";
import { useConvexAuth } from "convex/react";
import { cn } from "@/lib/cn";
import { navLinks } from "@/lib/content";
import { ArrowRightIcon, CloseIcon, MenuIcon } from "@/components/icons";
import { Action, Wordmark } from "@/components/ui/action";

export function SiteHeader() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const { isAuthenticated } = useConvexAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 6);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    const desktop = window.matchMedia("(min-width: 1024px)");
    const onChange = () => {
      if (desktop.matches) setOpen(false);
    };
    desktop.addEventListener("change", onChange);
    return () => desktop.removeEventListener("change", onChange);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 bg-paper transition-[border-color,box-shadow] duration-300",
        scrolled
          ? "border-b border-line shadow-[0_1px_0_rgba(23,25,23,0.03)]"
          : "border-b border-transparent",
      )}
    >
      <div className="shell flex h-16 items-center justify-between gap-4">
        <a
          href="#top"
          className="shrink-0 rounded-md"
          aria-label="Talivo — back to top"
        >
          <Wordmark tone="dark" />
        </a>

        <nav
          aria-label="Primary"
          className="hidden items-center gap-0.5 lg:flex"
        >
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full px-3.5 py-2 text-[13.5px] text-subtle transition-colors duration-200 hover:bg-surface hover:text-ink"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden shrink-0 items-center gap-2 lg:flex">
          {isAuthenticated ? (
            <Action href="/app" size="sm">
              Open app
              <ArrowRightIcon className="size-4" />
            </Action>
          ) : (
            <Action href="/#waitlist" size="sm">
              Join the waitlist
              <ArrowRightIcon className="size-4" />
            </Action>
          )}
        </div>

        <button
          type="button"
          className="-mr-2 grid size-10 place-items-center rounded-full text-ink transition-colors hover:bg-surface lg:hidden"
          aria-expanded={open}
          aria-controls="mobile-menu"
          aria-label={open ? "Close menu" : "Open menu"}
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <CloseIcon className="size-5" /> : <MenuIcon className="size-5" />}
        </button>
      </div>

      <div
        id="mobile-menu"
        className={cn(
          "fixed inset-x-0 top-16 bottom-0 z-40 bg-paper transition-[opacity,visibility] duration-300 lg:hidden",
          open ? "visible opacity-100" : "invisible opacity-0",
        )}
      >
        <nav
          aria-label="Mobile"
          className="shell flex h-full flex-col overflow-y-auto pt-4 pb-8"
        >
          <ul className="flex flex-col">
            {navLinks.map((link) => (
              <li key={link.href}>
                <a
                  href={link.href}
                  onClick={() => setOpen(false)}
                  className="flex items-center justify-between gap-4 border-b border-line py-4 font-display text-[26px] leading-tight tracking-[-0.02em] transition-colors hover:text-muted"
                >
                  {link.label}
                  <ArrowRightIcon className="size-5 text-muted" />
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-auto space-y-4 pt-8">
            <Action
              href={isAuthenticated ? "/app" : "/#waitlist"}
              size="lg"
              className="w-full"
              onClick={() => setOpen(false)}
            >
              {isAuthenticated ? "Open app" : "Join the waitlist"}
              <ArrowRightIcon className="size-4" />
            </Action>
            <p className="text-center text-[13px] text-subtle">
              {isAuthenticated ? (
                <a href="/app" onClick={() => setOpen(false)}>
                  Open your workspace
                </a>
              ) : (
                "Get work. Get hired. Get paid."
              )}
            </p>
          </div>
        </nav>
      </div>
    </header>
  );
}
