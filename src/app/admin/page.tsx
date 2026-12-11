import type { Metadata } from "next";

import { EmptyPanel } from "@/components/app/empty-panel";
import { PageHeader } from "@/components/app/page-header";
import { ShieldIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Overview",
};

export default function AdminOverviewPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Admin"
        description="Moderation and operations for Talivo. Only administrators can open this area."
      />
      <EmptyPanel
        icon={ShieldIcon}
        title="Nothing needs attention"
        body="Reports, moderation decisions and privileged account changes will be listed here, with an audit trail, when they happen."
      />
    </div>
  );
}
