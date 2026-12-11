"use client";

import Link from "next/link";
import { useEffect } from "react";

export default function Error({
  error,
  retry,
}: {
  error: unknown;
  retry: () => void;
}) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <section className="shell flex min-h-[60vh] flex-col justify-center py-24">
      <p className="text-[13px] font-medium tracking-[0.08em] text-muted uppercase">
        Something went wrong
      </p>
      <h1 className="display-2 mt-4 max-w-[36rem]">
        This page didn’t load as expected.
      </h1>
      <p className="mt-5 max-w-[32rem] text-[16px] leading-relaxed text-muted">
        The problem is on our side. Try again — if it keeps happening, come back
        in a moment.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <button
          type="button"
          onClick={() => retry()}
          className="inline-flex h-11 items-center justify-center rounded-full bg-primary px-5 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
        >
          Try again
        </button>
        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center rounded-full border border-ink/25 px-5 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
        >
          Back to homepage
        </Link>
      </div>
    </section>
  );
}
