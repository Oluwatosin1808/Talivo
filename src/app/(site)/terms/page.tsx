import type { Metadata } from "next";
import { SimplePage } from "@/components/simple-page";

export const metadata: Metadata = {
  title: "Terms of Service",
  description:
    "The terms that apply to the Talivo website during early development.",
};

export default function TermsPage() {
  return (
    <SimplePage
      title="Terms of service"
      intro="These terms cover your use of the Talivo website. They are deliberately short because the product itself has not launched."
      meta="Last updated: December 2026 · early-access website"
    >
      <div>
        <h2>1. What this site is</h2>
        <p className="mt-3">
          Talivo is an early-stage product. This website describes what we are
          building and collects interest from people who want early access. It is
          not the live marketplace, and nothing on it creates a contract for work,
          hiring or payment.
        </p>
      </div>

      <div>
        <h2>2. Illustrative content</h2>
        <p className="mt-3">
          Gig listings, profiles, prices, ratings, reviews and interface previews
          shown on this site are sample data used to demonstrate the product.
          They are not real jobs, real people, real earnings or evidence of
          activity on Talivo.
        </p>
      </div>

      <div>
        <h2>3. Acceptable use</h2>
        <p className="mt-3">
          Use this site lawfully. Do not attempt to disrupt it, scrape it at a
          volume that affects other visitors, or misrepresent your relationship
          with Talivo.
        </p>
      </div>

      <div>
        <h2>4. Intellectual property</h2>
        <p className="mt-3">
          The Talivo name, wordmark, writing and design on this site belong to
          Talivo. You may share links to the site freely; anything else needs
          permission first.
        </p>
      </div>

      <div>
        <h2>5. No service promise yet</h2>
        <p className="mt-3">
          Because the platform is not live, we make no promise about availability,
          launch dates, features or pricing. Structured payments, reviews and
          disagreement handling are planned capabilities described on this site,
          not services currently offered.
        </p>
      </div>

      <div>
        <h2>6. Changes to these terms</h2>
        <p className="mt-3">
          We may update this page as the site changes. When Talivo launches,
          separate terms will govern use of the platform, and they will be
          published before anyone can transact on it.
        </p>
      </div>

      <div>
        <h2>7. Questions</h2>
        <p className="mt-3">
          Anything unclear about these terms can be raised on the contact page.
        </p>
      </div>
    </SimplePage>
  );
}
