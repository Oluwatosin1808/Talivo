import type { Metadata } from "next";

import { GigForm } from "@/components/app/gig-form";
import { PageHeader } from "@/components/app/page-header";

export const metadata: Metadata = {
  title: "Post a gig",
};

export default function NewGigPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Post a gig"
        description="Describe the work, set a real budget and choose who can see it. You can save it as a draft and publish when it is ready."
      />
      <GigForm />
    </div>
  );
}
