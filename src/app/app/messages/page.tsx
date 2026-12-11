import type { Metadata } from "next";

import { EmptyPanel } from "@/components/app/empty-panel";
import { PageHeader } from "@/components/app/page-header";
import { ChatIcon } from "@/components/icons";

export const metadata: Metadata = {
  title: "Messages",
};

export default function MessagesPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Messages"
        description="Conversations about gigs you are part of."
      />
      <EmptyPanel
        icon={ChatIcon}
        title="No conversations yet"
        body="When you and a client or worker start talking about a gig, the thread will appear here."
      />
    </div>
  );
}
