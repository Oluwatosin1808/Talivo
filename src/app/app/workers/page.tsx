"use client";

import Link from "next/link";
import { useState } from "react";

import { useQuery } from "convex/react";

import { EmptyPanel } from "@/components/app/empty-panel";
import { RatingStars } from "@/components/app/job-review";
import { PageHeader } from "@/components/app/page-header";
import { PinIcon, SearchIcon, UsersIcon } from "@/components/icons";
import { Input } from "@/components/ui/field";
import { formatAverageRating } from "@/lib/format";
import { api } from "../../../../convex/_generated/api";

export default function WorkersPage() {
  const [search, setSearch] = useState("");
  const workers = useQuery(api.profiles.listWorkers, {
    search: search.trim() === "" ? undefined : search.trim(),
  });

  return (
    <div className="space-y-8">
      <PageHeader
        title="Browse workers"
        description="People on Talivo who are looking for work, with skills and ratings from completed jobs."
      />

      <div className="relative max-w-md">
        <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
        <label htmlFor="worker-search" className="sr-only">
          Search workers
        </label>
        <Input
          id="worker-search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name, skill or place"
          className="pl-10"
        />
      </div>

      {workers === undefined ? (
        <div className="grid gap-4 xl:grid-cols-2" aria-hidden="true">
          {[0, 1, 2, 3].map((key) => (
            <div
              key={key}
              className="h-44 animate-pulse rounded-card bg-surface-soft"
            />
          ))}
        </div>
      ) : workers.length === 0 ? (
        <EmptyPanel
          icon={UsersIcon}
          title={
            search.trim() === ""
              ? "No workers yet"
              : "No workers match that search"
          }
          body={
            search.trim() === ""
              ? "Workers appear here as soon as they finish setting up a profile with their skills."
              : "Try a different skill, category or place."
          }
          action={
            search.trim() !== "" ? (
              <button
                type="button"
                onClick={() => setSearch("")}
                className="text-[13px] font-medium text-primary hover:underline"
              >
                Clear search
              </button>
            ) : undefined
          }
        />
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {workers.map((worker) => (
            <article
              key={worker.userId}
              className="flex flex-col rounded-card border border-line bg-card p-5 shadow-card transition-colors hover:border-primary/35"
            >
              <div className="flex items-start gap-3.5">
                <span
                  aria-hidden="true"
                  className="grid size-11 shrink-0 place-items-center rounded-full bg-primary/10 text-[14px] font-semibold text-primary"
                >
                  {(worker.name.trim()[0] ?? "T").toUpperCase()}
                </span>
                <div className="min-w-0">
                  <h2 className="text-[15.5px] leading-snug font-semibold text-ink">
                    <Link
                      href={`/app/workers/${worker.userId}`}
                      className="hover:text-primary"
                    >
                      {worker.name}
                    </Link>
                  </h2>
                  <p className="mt-0.5 truncate text-[13px] text-muted">
                    {worker.headline ?? "Talivo worker"}
                  </p>
                  <p className="mt-1 flex items-center gap-1.5 text-[12.5px] text-muted">
                    <RatingStars value={worker.rating.average} />
                    <span>
                      {worker.rating.average !== null
                        ? `${formatAverageRating(worker.rating.average)} · ${worker.rating.count} review${worker.rating.count === 1 ? "" : "s"}`
                        : "No reviews yet"}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>
                      {worker.completedJobs} completed job
                      {worker.completedJobs === 1 ? "" : "s"}
                    </span>
                  </p>
                </div>
              </div>

              <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[12.5px] text-muted">
                <li className="flex items-center gap-1.5">
                  <PinIcon className="size-3.5 shrink-0" />
                  {worker.location ?? "Location not stated"}
                </li>
                {worker.availability ? <li>{worker.availability}</li> : null}
                {worker.yearsExperience !== null ? (
                  <li>
                    {worker.yearsExperience} yr
                    {worker.yearsExperience === 1 ? "" : "s"} experience
                  </li>
                ) : null}
              </ul>

              {worker.skills.length > 0 ? (
                <ul className="mt-3 flex flex-wrap gap-1.5">
                  {worker.skills.slice(0, 5).map((skill) => (
                    <li
                      key={skill}
                      className="rounded-full border border-line px-2 py-0.5 text-[11.5px] text-ink/80"
                    >
                      {skill}
                    </li>
                  ))}
                  {worker.skills.length > 5 ? (
                    <li className="px-1 py-0.5 text-[11.5px] text-muted">
                      +{worker.skills.length - 5} more
                    </li>
                  ) : null}
                </ul>
              ) : null}
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
