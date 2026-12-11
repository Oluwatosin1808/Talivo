"use client";

import Link from "next/link";

import { useQuery } from "convex/react";

import { EmptyPanel } from "@/components/app/empty-panel";
import { PageHeader } from "@/components/app/page-header";
import { UserIcon } from "@/components/icons";
import { buttonClass } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { api } from "../../../../convex/_generated/api";

const availabilityLabels: Record<string, string> = {
  "Full-time": "Available full-time",
  "Part-time": "Available part-time",
  Weekends: "Available on weekends",
  Evenings: "Available in the evenings",
  "On request": "Available on request",
};

function Definition({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <dt className="text-[12px] font-medium tracking-[0.1em] text-muted uppercase">
        {label}
      </dt>
      <dd className="mt-1 text-[14px] leading-relaxed text-ink">{children}</dd>
    </div>
  );
}

export default function ProfilePage() {
  const me = useQuery(api.users.currentUser);

  if (me === undefined) {
    return (
      <div className="space-y-6" aria-hidden="true">
        <div className="h-20 animate-pulse rounded-card bg-surface-soft" />
        <div className="h-72 animate-pulse rounded-card bg-surface-soft" />
      </div>
    );
  }
  if (me === null) return null;

  const worker = me.workerProfile;
  const client = me.clientProfile;
  const isWorker = me.role === "worker" || me.role === "both";
  const isClient = me.role === "client" || me.role === "both";

  return (
    <div className="space-y-8">
      <PageHeader
        title="Your profile"
        description="What you share on Talivo. Clients and workers see this when you apply or post a gig."
        actions={
          <Link
            href="/app/onboarding"
            className={buttonClass({ variant: "secondary" })}
          >
            Update details
          </Link>
        }
      />

      <Card>
        <CardHeader title="About" description="Your headline and introduction." />
        <CardBody>
          <div className="flex items-start gap-4">
            <span className="grid size-14 shrink-0 place-items-center rounded-full bg-primary/10 text-[17px] font-semibold text-primary">
              {(me.name.trim()[0] ?? "T").toUpperCase()}
            </span>
            <div className="min-w-0">
              <p className="text-[17px] font-semibold text-ink">
                {me.name.trim() || "Your name"}
              </p>
              <p className="mt-0.5 text-[13.5px] text-muted">
                {me.headline?.trim() || "No headline yet"}
              </p>
              {me.location?.trim() ? (
                <p className="mt-1 text-[13px] text-muted">{me.location}</p>
              ) : null}
            </div>
          </div>
          <p className="mt-5 max-w-[46rem] text-[14px] leading-relaxed text-subtle">
            {me.bio?.trim() || "Add a short introduction so people know how you work."}
          </p>
        </CardBody>
      </Card>

      {isWorker ? (
        <Card>
          <CardHeader
            title="Work"
            description="The skills and categories used when you apply for gigs."
          />
          <CardBody className="space-y-6">
            {worker === null ? (
              <EmptyPanel
                icon={UserIcon}
                title="No worker details yet"
                body="Add your skills and categories in settings so clients can find you."
              />
            ) : (
              <>
                <dl className="grid gap-6 sm:grid-cols-2">
                  <Definition label="Skills">
                    {worker.skills.length > 0 ? (
                      <span className="flex flex-wrap gap-1.5">
                        {worker.skills.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-full bg-violet-soft px-2.5 py-0.5 text-[12.5px] text-primary"
                          >
                            {skill}
                          </span>
                        ))}
                      </span>
                    ) : (
                      "None added"
                    )}
                  </Definition>
                  <Definition label="Categories">
                    {worker.categories.length > 0
                      ? worker.categories.join(", ")
                      : "None added"}
                  </Definition>
                  <Definition label="Availability">
                    {worker.availability
                      ? (availabilityLabels[worker.availability] ??
                        worker.availability)
                      : "Not set"}
                  </Definition>
                  <Definition label="Experience">
                    {worker.yearsExperience !== undefined
                      ? `${worker.yearsExperience} ${
                          worker.yearsExperience === 1 ? "year" : "years"
                        }`
                      : "Not set"}
                  </Definition>
                  <Definition label="Completed jobs">
                    {worker.completedJobs}
                  </Definition>
                  <Definition label="Portfolio">
                    {worker.portfolioUrl ? (
                      <a
                        href={worker.portfolioUrl}
                        target="_blank"
                        rel="noreferrer noopener"
                        className="break-all text-primary hover:underline"
                      >
                        {worker.portfolioUrl}
                      </a>
                    ) : (
                      "Not added"
                    )}
                  </Definition>
                </dl>
              </>
            )}
          </CardBody>
        </Card>
      ) : null}

      {isClient ? (
        <Card>
          <CardHeader
            title="Hiring"
            description="How you present yourself when you post a gig."
          />
          <CardBody>
            {client === null ? (
              <EmptyPanel
                icon={UserIcon}
                title="No hiring details yet"
                body="Add your company details and hiring categories in settings."
              />
            ) : (
              <dl className="grid gap-6 sm:grid-cols-2">
                <Definition label="Company">
                  {client.companyName?.trim() || "Not added"}
                </Definition>
                <Definition label="What you do">
                  {client.companyType?.trim() || "Not added"}
                </Definition>
                <Definition label="Hiring categories">
                  {client.hireCategories.length > 0
                    ? client.hireCategories.join(", ")
                    : "None added"}
                </Definition>
                <Definition label="Website">
                  {client.website ? (
                    <a
                      href={client.website}
                      target="_blank"
                      rel="noreferrer noopener"
                      className="break-all text-primary hover:underline"
                    >
                      {client.website}
                    </a>
                  ) : (
                    "Not added"
                  )}
                </Definition>
              </dl>
            )}
          </CardBody>
        </Card>
      ) : null}
    </div>
  );
}
