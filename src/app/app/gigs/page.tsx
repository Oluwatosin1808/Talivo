import type { Metadata } from "next";

import { EmptyPanel } from "@/components/app/empty-panel";
import { PageHeader } from "@/components/app/page-header";
import { CompassIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Find gigs",
};

export default function GigsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Find gigs"
        description="Open gigs from clients, with the task, deadline and price stated up front."
      />
      <EmptyPanel
        icon={CompassIcon}
        title="No open gigs yet"
        body="Gigs appear here as soon as clients post them. Check back shortly, or make sure your profile is ready so clients can find you."
      />
    </div>
  );
}
