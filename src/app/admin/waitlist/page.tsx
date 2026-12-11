"use client";

import { useState } from "react";

import { useMutation, useQuery } from "convex/react";

import { PageHeader } from "@/components/app/page-header";
import { buttonClass } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { errorMessage } from "@/lib/convex-error";
import { formatDate } from "@/lib/format";
import { api } from "../../../../convex/_generated/api";

export default function AdminWaitlistPage() {
  const waitlist = useQuery(api.admin.listWaitlist);
  const removeByEmail = useMutation(api.admin.removeWaitlistByEmail);
  const [removeEmail, setRemoveEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function onRemove(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setError(null);
    setNotice(null);
    try {
      const removed = await removeByEmail({ email: removeEmail.trim() });
      setNotice(
        removed
          ? `${removeEmail.trim()} removed from the waitlist.`
          : "No waitlist entry found for that email.",
      );
      if (removed) setRemoveEmail("");
    } catch (caught) {
      setError(errorMessage(caught, "That didn’t go through."));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-8">
      <PageHeader
        title="Waitlist"
        description="Early-access signups from the landing page. Removal is audited in the server logs."
      />

      <form
        onSubmit={(event) => void onRemove(event)}
        className="flex max-w-xl flex-wrap items-end gap-2"
      >
        <div className="min-w-[14rem] flex-1">
          <label htmlFor="admin-remove-email" className="sr-only">
            Email to remove from the waitlist
          </label>
          <Input
            id="admin-remove-email"
            type="email"
            value={removeEmail}
            onChange={(event) => setRemoveEmail(event.target.value)}
            placeholder="name@example.com"
            required
          />
        </div>
        <button
          type="submit"
          disabled={busy}
          className={buttonClass({ variant: "outline" })}
        >
          {busy ? "Removing…" : "Remove from waitlist"}
        </button>
      </form>

      {notice ? (
        <p className="text-[13px] text-success" role="status">
          {notice}
        </p>
      ) : null}
      {error ? (
        <p role="alert" className="text-[13px] text-danger">
          {error}
        </p>
      ) : null}

      {waitlist === undefined ? (
        <div className="space-y-3" aria-hidden="true">
          {[0, 1, 2].map((key) => (
            <div
              key={key}
              className="h-14 animate-pulse rounded-card bg-surface-soft"
            />
          ))}
        </div>
      ) : waitlist.length === 0 ? (
        <p className="rounded-card border border-dashed border-line bg-surface px-6 py-10 text-center text-[13.5px] text-muted">
          The waitlist is empty.
        </p>
      ) : (
        <ul className="divide-y divide-line rounded-card border border-line bg-card shadow-card">
          {waitlist.map((entry) => (
            <li
              key={entry._id}
              className="flex flex-wrap items-baseline justify-between gap-2 px-5 py-3.5"
            >
              <span className="text-[14px] font-medium text-ink">{entry.email}</span>
              <span className="text-[12.5px] text-muted">
                {entry.intent === "work"
                  ? "Looking for work"
                  : "Looking to hire"}{" "}
                · {formatDate(entry.createdAt)}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
