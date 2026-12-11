import Link from "next/link";
import { ArrowRightIcon } from "@/components/icons";

export const metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <section className="shell flex min-h-[60vh] flex-col justify-center py-24">
      <p className="text-[13px] font-medium tracking-[0.08em] text-muted uppercase">
        Error 404
      </p>
      <h1 className="display-2 mt-4 max-w-[36rem]">
        We couldn’t find that page.
      </h1>
      <p className="mt-5 max-w-[32rem] text-[16px] leading-relaxed text-muted">
        The link may be old, or the page may have moved. Head back to the
        homepage or browse what Talivo is building.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        <Link
          href="/"
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-medium text-white transition-colors hover:bg-primary-hover"
        >
          Back to homepage
          <ArrowRightIcon className="size-4" />
        </Link>
        <Link
          href="/#gigs"
          className="inline-flex h-11 items-center justify-center rounded-full border border-ink/25 px-5 text-sm font-medium text-ink transition-colors hover:border-ink hover:bg-ink hover:text-paper"
        >
          Explore Talivo
        </Link>
      </div>
    </section>
  );
}
