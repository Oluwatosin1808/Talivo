import type { Metadata } from "next";

import { EmptyPanel } from "@/components/app/empty-panel";
import { PageHeader } from "@/components/app/page-header";
import { UsersIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Applicants",
};

export default function ApplicantsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Applicants"
        description="People who want to work on your gigs, with the details they chose to share."
      />
      <EmptyPanel
        icon={UsersIcon}
        title="No applicants yet"
        body="When someone applies to one of your gigs, their profile and application will appear here."
      />
    </div>
  );
}
