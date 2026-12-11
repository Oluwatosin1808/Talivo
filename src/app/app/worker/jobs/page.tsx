import type { Metadata } from "next";

import { EmptyPanel } from "@/components/app/empty-panel";
import { PageHeader } from "@/components/app/page-header";
import { CheckIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "My jobs",
};

export default function WorkerJobsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="My jobs"
        description="Work you have agreed to do, with delivery and payment tracked separately."
      />
      <EmptyPanel
        icon={CheckIcon}
        title="No jobs yet"
        body="Once a client accepts your application and you agree on the gig, the work will appear here."
      />
    </div>
  );
}
