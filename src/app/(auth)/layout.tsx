import Link from "next/link";
import type { ReactNode } from "react";

import { Wordmark } from "@/components/ui/action";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-svh flex-col">
      <header className="border-b border-line/80 bg-paper/85 backdrop-blur">
        <div className="shell flex h-16 items-center justify-between gap-4">
          <Link href="/" className="rounded-md" aria-label="Talivo home">
            <Wordmark tone="dark" />
          </Link>
          <Link
            href="/"
            className="text-[13.5px] text-muted transition-colors hover:text-ink"
          >
            Back to home
          </Link>
        </div>
      </header>
      <main id="main" className="flex-1">
        {children}
      </main>
    </div>
  );
}
