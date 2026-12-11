"use client";

import Link from "next/link";
import { useState } from "react";

import { useQuery } from "convex/react";

import { EmptyPanel } from "@/components/app/empty-panel";
import { GigCard } from "@/components/app/gig-card";
import { PageHeader } from "@/components/app/page-header";
import { CompassIcon, PlusIcon, SearchIcon } from "@/components/icons";
import { buttonClass } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/field";
import { GIG_CATEGORIES } from "../../../../convex/lib/categories";
import { api } from "../../../../convex/_generated/api";

function Skeleton() {
  return (
    <div className="grid gap-4 xl:grid-cols-2" aria-hidden="true">
      {[0, 1, 2, 3].map((key) => (
        <div
          key={key}
          className="h-56 animate-pulse rounded-card bg-surface-soft"
        />
      ))}
    </div>
  );
}

export default function GigsPage() {
  const me = useQuery(api.users.currentUser);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");

  const gigs = useQuery(api.gigs.openGigs, {
    search: search.trim() === "" ? undefined : search.trim(),
    category: category === "" ? undefined : category,
  });

  const canHire = me?.role === "client" || me?.role === "both";
  const filtering = search.trim() !== "" || category !== "";

  return (
    <div className="space-y-8">
      <PageHeader
        title="Find gigs"
        description="Open gigs from clients, with the task, budget and deadline stated up front."
        actions={
          canHire ? (
            <Link href="/app/client/gigs/new" className={buttonClass({ size: "md" })}>
              <PlusIcon className="size-4" />
              Post a gig
            </Link>
          ) : null
        }
      />

      <div className="flex flex-col gap-3 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <SearchIcon className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted" />
          <label htmlFor="gig-search" className="sr-only">
            Search gigs
          </label>
          <Input
            id="gig-search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by title, skill or place"
            className="pl-10"
          />
        </div>
        <div className="sm:w-64">
          <label htmlFor="gig-category-filter" className="sr-only">
            Filter by category
          </label>
          <Select
            id="gig-category-filter"
            value={category}
            onChange={(event) => setCategory(event.target.value)}
          >
            <option value="">All categories</option>
            {GIG_CATEGORIES.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </Select>
        </div>
      </div>

      {filtering ? (
        <div className="flex flex-wrap items-center gap-3 text-[13px] text-muted">
          <span>
            {gigs === undefined
              ? "Searching…"
              : `${gigs.length} ${gigs.length === 1 ? "gig" : "gigs"} found`}
          </span>
          <button
            type="button"
            onClick={() => {
              setSearch("");
              setCategory("");
            }}
            className="font-medium text-primary hover:underline"
          >
            Clear filters
          </button>
        </div>
      ) : null}

      {gigs === undefined ? (
        <Skeleton />
      ) : gigs.length === 0 ? (
        <EmptyPanel
          icon={CompassIcon}
          title={filtering ? "No gigs match those filters" : "No open gigs yet"}
          body={
            filtering
              ? "Try a different skill, category or place. New gigs appear as soon as clients post them."
              : "Gigs appear here as soon as clients post them. Check back shortly, or make sure your profile is ready so clients can find you."
          }
          action={
            filtering ? (
              <button
                type="button"
                onClick={() => {
                  setSearch("");
                  setCategory("");
                }}
                className={buttonClass({ variant: "outline", size: "sm" })}
              >
                Clear filters
              </button>
            ) : (
              <Link
                href="/app/profile"
                className={buttonClass({ variant: "outline", size: "sm" })}
              >
                Check your profile
              </Link>
            )
          }
        />
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          {gigs.map((gig) => (
            <GigCard
              key={gig._id}
              gig={gig}
              clientName={gig.client.companyName ?? gig.client.name}
            />
          ))}
        </div>
      )}
    </div>
  );
}
