"use client";

import Link from "next/link";
import { useParams } from "next/navigation";

import { useQuery } from "convex/react";

import { EmptyPanel } from "@/components/app/empty-panel";
import { GigForm } from "@/components/app/gig-form";
import { PageHeader } from "@/components/app/page-header";
import { LayersIcon } from "@/components/icons";
import { buttonClass } from "@/components/ui/button";
import { api } from "../../../../../../../convex/_generated/api";
import type { Id } from "../../../../../../../convex/_generated/dataModel";

export default function EditGigPage() {
  const params = useParams<{ id: string }>();
  const gig = useQuery(api.gigs.getGig, {
    gigId: params.id as Id<"gigs">,
  });

  if (gig === undefined) {
    return (
      <div className="space-y-6" aria-hidden="true">
        <div className="h-20 animate-pulse rounded-card bg-surface-soft" />
        <div className="h-96 animate-pulse rounded-card bg-surface-soft" />
      </div>
    );
  }

  if (gig === null || !gig.isOwner) {
    return (
      <div className="space-y-8">
        <PageHeader title="Edit gig" />
        <EmptyPanel
          icon={LayersIcon}
          title="This gig is not available to edit"
          body="It may have been removed, or it belongs to another account."
          action={
            <Link
              href="/app/client/gigs"
              className={buttonClass({ variant: "outline", size: "sm" })}
            >
              Back to my gigs
            </Link>
          }
        />
      </div>
    );
  }

  if (gig.status === "filled" || gig.status === "closed") {
    return (
      <div className="space-y-8">
        <PageHeader title="Edit gig" description={gig.title} />
        <EmptyPanel
          icon={LayersIcon}
          title="Reopen this gig before editing it"
          body="Closed and filled gigs keep their terms fixed. You can reopen the gig from My gigs, then edit it."
          action={
            <Link
              href="/app/client/gigs"
              className={buttonClass({ variant: "outline", size: "sm" })}
            >
              Back to my gigs
            </Link>
          }
        />
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Edit gig"
        description="Changes are saved to the live gig immediately. Applicants see the updated terms."
      />
      <GigForm gig={gig} />
    </div>
  );
}
