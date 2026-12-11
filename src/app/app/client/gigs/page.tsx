import type { Metadata } from "next";

import { EmptyPanel } from "@/components/app/empty-panel";
import { PageHeader } from "@/components/app/page-header";
import { LayersIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "My gigs",
};

export default function ClientGigsPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="My gigs"
        description="Gigs you have posted, from draft to filled."
      />
      <EmptyPanel
        icon={LayersIcon}
        title="No gigs posted yet"
        body="Gigs you post will be listed here, along with their recruitment state."
      />
    </div>
  );
}
