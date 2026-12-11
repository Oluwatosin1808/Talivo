import type { Metadata } from "next";

import { EmptyPanel } from "@/components/app/empty-panel";
import { PageHeader } from "@/components/app/page-header";
import { BriefcaseIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Applications",
};

export default function ApplicationsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Applications"
        description="Gigs you have applied to, and where each one stands."
      />
      <EmptyPanel
        icon={BriefcaseIcon}
        title="No applications yet"
        body="When you apply to a gig, it will show up here with the client's decision and the next step."
      />
    </div>
  );
}
