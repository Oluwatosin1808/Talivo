import type { Metadata } from "next";
import { SimplePage } from "@/components/simple-page";
import { Action } from "@/components/ui/action";

export const metadata: Metadata = {
  title: "Contact",
  description:
    "How to reach the Talivo team while the product is in early development.",
};

export default function ContactPage() {
  return (
    <SimplePage
      title="Get in touch"
      intro="Talivo is being built by a small team, and we would rather hear from the people who plan to use it than guess what they need."
      meta="Early-stage product · replies may take a little while"
    >
      <div>
        <h2>The quickest route</h2>
        <p className="mt-3">
          There is no public support inbox yet. Join the early-access list and
          you will have a direct line back to us when Talivo opens — waitlist
          messages reach the team building the product.
        </p>
        <div className="pt-2">
          <Action href="/#waitlist">Join the waitlist</Action>
        </div>
      </div>

      <div>
        <h2>What to write to us about</h2>
        <ul className="mt-3 list-disc space-y-2 pl-5">
          <li>The kind of gigs you want to find, or post.</li>
          <li>Anything confusing on this page.</li>
          <li>Partnerships, press or early pilots.</li>
        </ul>
      </div>

      <div>
        <h2>Before you write</h2>
        <p className="mt-3">
          Talivo has not launched, so we cannot confirm accounts, payouts or
          launch dates over email yet. If something is urgent, the waitlist is
          still the fastest way to reach a person.
        </p>
      </div>
    </SimplePage>
  );
}
