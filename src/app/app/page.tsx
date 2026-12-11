"use client";

import Link from "next/link";

import { useQuery } from "convex/react";

import {
  ArrowRightIcon,
  BriefcaseIcon,
  ChatIcon,
  CheckIcon,
  CompassIcon,
  LayersIcon,
  UserIcon,
  UsersIcon,
} from "@/components/icons";
import { EmptyPanel } from "@/components/app/empty-panel";
import { PageHeader } from "@/components/app/page-header";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { api } from "../../../convex/_generated/api";

const roleLabels = {
  worker: "Looking for work",
  client: "Hiring",
  both: "Hiring and working",
} as const;

const monthNames = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

/* Formatted from UTC so the server and the browser always render the same
   string. */
function memberSince(timestamp: number) {
  const date = new Date(timestamp);
  return `${monthNames[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

function Skeleton() {
  return (
    <div className="space-y-6" aria-hidden="true">
      <div className="h-20 animate-pulse rounded-card bg-surface-soft" />
      <div className="grid gap-4 sm:grid-cols-3">
        {[0, 1, 2].map((key) => (
          <div
            key={key}
            className="h-28 animate-pulse rounded-card bg-surface-soft"
          />
        ))}
      </div>
      <div className="h-64 animate-pulse rounded-card bg-surface-soft" />
    </div>
  );
}

export default function AppOverviewPage() {
  const me = useQuery(api.users.currentUser);

  if (me === undefined) return <Skeleton />;
  if (me === null) return null;

  const firstName = me.name.trim().split(" ")[0] || "there";
  const isWorker = me.role === "worker" || me.role === "both";
  const isClient = me.role === "client" || me.role === "both";

  const nextSteps = [
    {
      href: "/app/gigs",
      icon: CompassIcon,
      title: "Browse open gigs",
      body: "See the work clients have posted and apply to the ones that fit.",
      show: isWorker,
    },
    {
      href: "/app/worker/applications",
      icon: BriefcaseIcon,
      title: "Track your applications",
      body: "Every gig you apply to shows up here with its current state.",
      show: isWorker,
    },
    {
      href: "/app/client/gigs",
      icon: LayersIcon,
      title: "Post your first gig",
      body: "Describe the work, set the price and start reviewing applicants.",
      show: isClient,
    },
    {
      href: "/app/client/applicants",
      icon: UsersIcon,
      title: "Review applicants",
      body: "People who apply to your gigs appear here for you to decide on.",
      show: isClient,
    },
    {
      href: "/app/messages",
      icon: ChatIcon,
      title: "Talk about the work",
      body: "Keep questions and agreements in one place once a gig is live.",
      show: true,
    },
    {
      href: "/app/profile",
      icon: UserIcon,
      title: "Check your profile",
      body: "Make sure your skills, categories and contact details are current.",
      show: true,
    },
  ].filter((step) => step.show);

  return (
    <div className="space-y-8">
      <PageHeader
        title={`Welcome, ${firstName}`}
        description="This is your workspace. Everything you post, apply to and agree on lives here."
      />

      <div className="grid gap-4 sm:grid-cols-3">
        <Card>
          <CardBody>
            <p className="text-[12px] font-medium tracking-[0.12em] text-muted uppercase">
              Account
            </p>
            <p className="mt-2 truncate text-[14.5px] font-medium text-ink">
              {me.email || "Email pending"}
            </p>
            <p className="mt-1 text-[13px] text-muted">
              {roleLabels[me.role]}
            </p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-[12px] font-medium tracking-[0.12em] text-muted uppercase">
              Setup
            </p>
            <p className="mt-2 flex items-center gap-2 text-[14.5px] font-medium text-ink">
              <span className="grid size-5 place-items-center rounded-full bg-success/10 text-success">
                <CheckIcon className="size-3.5" />
              </span>
              {me.onboardingComplete ? "Profile complete" : "Finish setup"}
            </p>
            <p className="mt-1 text-[13px] text-muted">
              {me.onboardingComplete
                ? "Your public details are saved."
                : "A few details are still missing."}
            </p>
          </CardBody>
        </Card>
        <Card>
          <CardBody>
            <p className="text-[12px] font-medium tracking-[0.12em] text-muted uppercase">
              Member since
            </p>
            <p className="mt-2 text-[14.5px] font-medium text-ink">
              {memberSince(me.createdAt)}
            </p>
            <p className="mt-1 text-[13px] text-muted">
              {me.isAdmin ? "Administrator access" : "Standard access"}
            </p>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Your next steps"
          description="Pick up where you left off. Each area only shows what your account can use."
        />
        <CardBody className="px-0 py-0">
          <ul className="divide-y divide-line">
            {nextSteps.map(({ href, icon: Icon, title, body }) => (
              <li key={href}>
                <Link
                  href={href}
                  className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-surface-soft"
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-full bg-violet-soft text-primary">
                    <Icon className="size-[18px]" />
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14px] font-medium text-ink">
                      {title}
                    </span>
                    <span className="mt-0.5 block text-[13px] leading-relaxed text-muted">
                      {body}
                    </span>
                  </span>
                  <ArrowRightIcon className="size-4 shrink-0 text-muted transition-transform group-hover:translate-x-0.5" />
                </Link>
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>

      <EmptyPanel
        icon={CompassIcon}
        title="No activity yet"
        body="When you apply to a gig or receive an application, the latest updates will appear here."
      />
    </div>
  );
}
