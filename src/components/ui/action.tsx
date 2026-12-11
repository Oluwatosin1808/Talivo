import Link from "next/link";
import type { AnchorHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";
import { TalivoLogo } from "@/components/brand/talivo-logo";

type Variant = "primary" | "outline" | "outline-light" | "quiet";

const variants: Record<Variant, string> = {
  primary:
    "bg-primary text-white hover:bg-primary-hover active:translate-y-px shadow-[0_1px_0_rgba(25,24,33,0.08)]",
  outline:
    "border border-ink/25 text-ink hover:border-ink hover:bg-ink hover:text-paper",
  "outline-light":
    "border border-paper/35 text-paper hover:border-paper hover:bg-paper hover:text-ink",
  quiet: "text-ink hover:text-muted",
};

const sizes = {
  sm: "h-9 px-4 text-[13px]",
  md: "h-11 px-5 text-sm",
  lg: "h-12 px-6 text-[15px]",
};

export function Action({
  href,
  variant = "primary",
  size = "md",
  className,
  children,
  ...rest
}: {
  href: string;
  variant?: Variant;
  size?: keyof typeof sizes;
  children: ReactNode;
} & AnchorHTMLAttributes<HTMLAnchorElement>) {
  const external = href.startsWith("http") || href.startsWith("mailto:");
  const hash = href.startsWith("#");
  const classes = cn(
    "inline-flex items-center justify-center gap-2 rounded-full font-medium tracking-[-0.01em] transition-all duration-200",
    "hover:-translate-y-[1px] active:translate-y-0",
    sizes[size],
    variants[variant],
    className,
  );

  if (external || hash) {
    return (
      <a href={href} className={classes} {...rest}>
        {children}
      </a>
    );
  }

  return (
    <Link href={href} className={classes} {...rest}>
      {children}
    </Link>
  );
}

/* ---- Wordmark ----------------------------------------------------------- */

export function Wordmark({
  tone = "dark",
  className,
}: {
  tone?: "dark" | "light";
  className?: string;
}) {
  return (
    <TalivoLogo
      className={cn(
        "h-[22px] w-auto md:h-6",
        tone === "dark" ? "text-ink" : "text-paper",
        className,
      )}
    />
  );
}
