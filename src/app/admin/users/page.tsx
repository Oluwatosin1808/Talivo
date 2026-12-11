"use client";

import { useState } from "react";

import { useMutation, useQuery } from "convex/react";

import { PageHeader } from "@/components/app/page-header";
import { buttonClass } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import { errorMessage } from "@/lib/convex-error";
import { formatDate } from "@/lib/format";
import { api } from "../../../../convex/_generated/api";
import type { Id } from "../../../../convex/_generated/dataModel";

const roleLabels = {
  worker: "Worker",
  client: "Client",
  both: "Both",
} as const;

export default function AdminUsersPage() {
  const me = useQuery(api.users.currentUser);
  const [search, setSearch] = useState("");
  const users = useQuery(api.admin.listUsers, {
    search: search.trim() === "" ? undefined : search.trim(),
  });
  const setUserAdmin = useMutation(api.admin.setUserAdmin);
  const setSuspended = useMutation(api.admin.setSuspended);

  const [busyId, setBusyId] = useState<Id<"users"> | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function run(userId: Id<"users">, action: () => Promise<unknown>) {
    setBusyId(userId);
    setError(null);
    try {
      await action();
    } catch (caught) {
      setError(errorMessage(caught, "That didn’t go through."));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Users"
        description="Every Talivo account. Admin access and suspension both take effect immediately and are audited."
      />

      <div className="max-w-md">
        <label htmlFor="admin-user-search" className="sr-only">
          Search users
        </label>
        <Input
          id="admin-user-search"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search by name or email"
        />
      </div>

      {error ? (
        <p
          role="alert"
          className="rounded-field border border-danger/30 bg-danger/5 px-4 py-3 text-[13.5px] text-danger"
        >
          {error}
        </p>
      ) : null}

      {users === undefined ? (
        <div className="space-y-3" aria-hidden="true">
          {[0, 1, 2].map((key) => (
            <div
              key={key}
              className="h-24 animate-pulse rounded-card bg-surface-soft"
            />
          ))}
        </div>
      ) : users.length === 0 ? (
        <p className="rounded-card border border-dashed border-line bg-surface px-6 py-10 text-center text-[13.5px] text-muted">
          No users match that search.
        </p>
      ) : (
        <ul className="space-y-3">
          {users.map((user) => {
            const isSelf = me?._id === user._id;
            const suspended = user.suspendedAt !== undefined;
            const busy = busyId === user._id;
            return (
              <li
                key={user._id}
                className="rounded-card border border-line bg-card p-5 shadow-card"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="flex flex-wrap items-center gap-2 text-[14.5px] font-medium text-ink">
                      <span className="truncate">
                        {user.name.trim() || "Unnamed user"}
                      </span>
                      {user.isAdmin ? (
                        <span className="rounded-full bg-violet-soft px-2 py-0.5 text-[10.5px] font-semibold tracking-wide text-primary uppercase">
                          Admin
                        </span>
                      ) : null}
                      {suspended ? (
                        <span className="rounded-full bg-danger/10 px-2 py-0.5 text-[10.5px] font-semibold tracking-wide text-danger uppercase">
                          Suspended
                        </span>
                      ) : null}
                      {isSelf ? (
                        <span className="text-[11.5px] text-muted">(you)</span>
                      ) : null}
                    </p>
                    <p className="mt-0.5 truncate text-[13px] text-muted">
                      {user.email || "Email pending"}
                    </p>
                    <p className="mt-1 text-[12.5px] text-muted">
                      {roleLabels[user.role]} · joined {formatDate(user.createdAt)}
                      {user.onboardingComplete ? "" : " · onboarding incomplete"}
                    </p>
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-line pt-3">
                  {user.isAdmin ? (
                    <button
                      type="button"
                      disabled={busy || isSelf}
                      onClick={() =>
                        void run(user._id, () =>
                          setUserAdmin({ userId: user._id, isAdmin: false }),
                        )
                      }
                      className={cn(buttonClass({ variant: "outline", size: "sm" }))}
                    >
                      Remove admin
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busy}
                      onClick={() =>
                        void run(user._id, () =>
                          setUserAdmin({ userId: user._id, isAdmin: true }),
                        )
                      }
                      className={buttonClass({ size: "sm" })}
                    >
                      Make admin
                    </button>
                  )}
                  {suspended ? (
                    <button
                      type="button"
                      disabled={busy || isSelf}
                      onClick={() =>
                        void run(user._id, () =>
                          setSuspended({ userId: user._id, suspended: false }),
                        )
                      }
                      className={buttonClass({ variant: "outline", size: "sm" })}
                    >
                      Reinstate
                    </button>
                  ) : (
                    <button
                      type="button"
                      disabled={busy || isSelf}
                      onClick={() => {
                        if (
                          window.confirm(
                            `Suspend ${user.email}? They won't be able to post or apply, and will disappear from the worker directory.`,
                          )
                        ) {
                          void run(user._id, () =>
                            setSuspended({ userId: user._id, suspended: true }),
                          );
                        }
                      }}
                      className={buttonClass({ variant: "ghost", size: "sm" })}
                    >
                      Suspend
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
