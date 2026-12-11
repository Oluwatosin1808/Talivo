import type { Metadata } from "next";
import { SimplePage } from "@/components/simple-page";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description:
    "How Talivo handles information on this early-access website.",
};

export default function PrivacyPage() {
  return (
    <SimplePage
      title="Privacy policy"
      intro="This page explains what happens to information on the Talivo website while the product is still being built."
      meta="Last updated: December 2026 · early-access website"
    >
      <div>
        <h2>What this site collects</h2>
        <p className="mt-3">
          The only information this site collects is what you choose to enter in
          the waitlist form: your email address and whether you are looking for
          work or need work done. It is stored in a database operated by Convex,
          which processes it on our behalf.
        </p>
        <p className="mt-3">
          Nothing else is collected. No account is created, and no personal
          information is gathered anywhere else on the site.
        </p>
      </div>

      <div>
        <h2>How we use it</h2>
        <p className="mt-3">
          We use those details only to tell you when early access opens and,
          occasionally, to ask for feedback on the product. We do not sell your
          information or use it for advertising.
        </p>
        <p className="mt-3">
          If you ask us to, we will delete your details from the waitlist at any
          time — just use the contact page.
        </p>
      </div>

      <div>
        <h2>Technical data</h2>
        <p className="mt-3">
          When the site is hosted, the hosting provider processes standard
          technical information — such as IP address, browser type and the page
          requested — simply to deliver pages and keep the site secure. This
          site does not use advertising cookies or third-party tracking.
        </p>
      </div>

      <div>
        <h2>Your choices</h2>
        <p className="mt-3">
          You can leave the site at any time without providing anything. Every
          message we send includes a way to unsubscribe, and you can ask what we
          hold about you or request deletion through the contact page.
        </p>
      </div>

      <div>
        <h2>Changes</h2>
        <p className="mt-3">
          If the way this site handles information changes, this page will be
          updated before the change takes effect.
        </p>
      </div>
    </SimplePage>
  );
}
