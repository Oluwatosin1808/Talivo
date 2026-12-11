import { Wordmark } from "@/components/ui/action";
import { site } from "@/lib/content";

const productLinks = [
  { label: "Find Gigs", href: "#gigs" },
  { label: "Post a Gig", href: "#join-hire" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "FAQs", href: "#faqs" },
];

const companyLinks = [
  { label: "Contact", href: "/contact" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms of Service", href: "/terms" },
];

export function SiteFooter() {
  return (
    <footer className="dark-zone border-t border-line-dark bg-ink pt-14 pb-10 text-paper">
      <div className="shell">
        <div className="grid gap-10 md:grid-cols-12 md:gap-8">
          <div className="md:col-span-5">
            <Wordmark tone="light" />
            <p className="mt-5 max-w-[26rem] text-[14.5px] leading-relaxed text-paper/60">
              Talivo connects people looking for flexible work with people who
              need things done.
            </p>
          </div>

          <nav
            aria-label="Product"
            className="md:col-span-3 md:col-start-7"
          >
            <h2 className="text-[13.5px] font-medium text-paper">Product</h2>
            <ul className="mt-4 space-y-2.5">
              {productLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-[14.5px] text-paper/55 transition-colors hover:text-lavender-soft"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Company" className="md:col-span-3">
            <h2 className="text-[13.5px] font-medium text-paper">Company</h2>
            <ul className="mt-4 space-y-2.5">
              {companyLinks.map((link) => (
                <li key={link.label}>
                  <a
                    href={link.href}
                    className="text-[14.5px] text-paper/55 transition-colors hover:text-lavender-soft"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-line-dark pt-6">
          <p className="text-[12.5px] text-paper/60">
            © {site.copyrightYear} Talivo · Early-stage product, not yet
            launched.
          </p>
          <p className="text-[12.5px] text-paper/60">
            Get work. Get hired. Get paid.
          </p>
        </div>
      </div>
    </footer>
  );
}
