"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { ConvexError } from "convex/values";
import { useMutation } from "convex/react";

import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import {
  dateInputToTimestamp,
  formatDateInput,
  koboToNairaInput,
  parseNairaToKobo,
} from "@/lib/format";
import { GIG_CATEGORIES } from "../../../convex/lib/categories";
import type { Doc } from "../../../convex/_generated/dataModel";
import { api } from "../../../convex/_generated/api";

function messageFrom(cause: unknown, fallback: string) {
  if (cause instanceof ConvexError) {
    const data = cause.data as { message?: unknown } | string | undefined;
    if (typeof data === "string") return data;
    if (data && typeof data.message === "string") return data.message;
  }
  if (cause instanceof Error && cause.message) return cause.message;
  return fallback;
}

export function GigForm({ gig }: { gig?: Doc<"gigs"> }) {
  const router = useRouter();
  const createGig = useMutation(api.gigs.createGig);
  const updateGig = useMutation(api.gigs.updateGig);

  const [title, setTitle] = useState(gig?.title ?? "");
  const [category, setCategory] = useState(gig?.category ?? "");
  const [description, setDescription] = useState(gig?.description ?? "");
  const [skills, setSkills] = useState(gig?.skills.join(", ") ?? "");
  const [remote, setRemote] = useState(gig?.remote ?? false);
  const [location, setLocation] = useState(gig?.location ?? "");
  const [budgetType, setBudgetType] = useState<"fixed" | "daily">(
    gig?.budgetType ?? "fixed",
  );
  const [budgetMin, setBudgetMin] = useState(
    koboToNairaInput(gig?.budgetMinKobo),
  );
  const [budgetMax, setBudgetMax] = useState(
    koboToNairaInput(gig?.budgetMaxKobo),
  );
  const [durationDays, setDurationDays] = useState(
    gig?.durationDays !== undefined ? String(gig.durationDays) : "",
  );
  const [deadline, setDeadline] = useState(formatDateInput(gig?.deadline));

  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState<"publish" | "draft" | "save" | null>(
    null,
  );

  const editing = gig !== undefined;
  const isDraft = gig?.status === "draft";

  async function submit(publish: boolean) {
    setError(null);

    if (title.trim().length < 4) {
      setError("Give the gig a clear title of at least 4 characters.");
      return;
    }
    if (description.trim().length < 20) {
      setError("Describe the work in at least a sentence or two.");
      return;
    }
    if (category === "") {
      setError("Choose a category.");
      return;
    }
    if (!remote && location.trim() === "") {
      setError("Add a location, or mark the gig as remote.");
      return;
    }

    const minKobo = parseNairaToKobo(budgetMin);
    if (minKobo === null) {
      setError("Enter the budget in naira, for example 45000.");
      return;
    }
    let maxKobo: number | undefined;
    if (budgetMax.trim() !== "") {
      const parsed = parseNairaToKobo(budgetMax);
      if (parsed === null) {
        setError("Enter the top of the budget in naira, or leave it empty.");
        return;
      }
      if (parsed < minKobo) {
        setError("The top of the budget cannot be below the starting amount.");
        return;
      }
      maxKobo = parsed;
    }

    let duration: number | undefined;
    if (durationDays.trim() !== "") {
      const parsed = Number(durationDays);
      if (!Number.isInteger(parsed) || parsed < 1 || parsed > 365) {
        setError("Duration must be a whole number of days between 1 and 365.");
        return;
      }
      duration = parsed;
    }

    const deadlineTimestamp = dateInputToTimestamp(deadline);
    if (deadline.trim() !== "" && deadlineTimestamp === undefined) {
      setError("Choose a valid deadline date.");
      return;
    }
    if (deadlineTimestamp !== undefined && deadlineTimestamp <= Date.now()) {
      setError("Choose a deadline in the future.");
      return;
    }

    const payload = {
      title: title.trim(),
      description: description.trim(),
      category,
      skills: skills
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
      location: remote ? undefined : location.trim() || undefined,
      remote,
      budgetType,
      budgetMinKobo: minKobo,
      budgetMaxKobo: maxKobo,
      durationDays: duration,
      deadline: deadlineTimestamp,
    };

    setPending(publish ? "publish" : editing ? "save" : "draft");
    try {
      if (gig !== undefined) {
        await updateGig({
          gigId: gig._id,
          ...payload,
          ...(isDraft ? { publish } : {}),
        });
      } else {
        await createGig({ ...payload, publish });
      }
      router.push("/app/client/gigs");
      router.refresh();
    } catch (caught) {
      setError(
        messageFrom(
          caught,
          "We couldn't save this gig. Check the fields and try again.",
        ),
      );
      setPending(null);
    }
  }

  return (
    <form
      className="space-y-8"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        void submit(editing && !isDraft ? false : true);
      }}
    >
      <section className="rounded-card border border-line bg-card p-5 shadow-card">
        <h2 className="text-[15px] font-semibold text-ink">The work</h2>
        <p className="mt-1 text-[13px] leading-relaxed text-muted">
          State the task clearly. People decide whether to apply from this text
          alone.
        </p>

        <div className="mt-4 space-y-4">
          <Field id="gig-title" label="Gig title">
            <Input
              id="gig-title"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Event photographer for a product launch"
              maxLength={90}
            />
          </Field>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field id="gig-category" label="Category">
              <Select
                id="gig-category"
                value={category}
                onChange={(event) => setCategory(event.target.value)}
              >
                <option value="" disabled>
                  Choose a category
                </option>
                {GIG_CATEGORIES.map((name) => (
                  <option key={name} value={name}>
                    {name}
                  </option>
                ))}
              </Select>
            </Field>

            <Field
              id="gig-skills"
              label="Skills"
              optional
              hint="Separate skills with commas."
            >
              <Input
                id="gig-skills"
                value={skills}
                onChange={(event) => setSkills(event.target.value)}
                placeholder="Photography, Editing"
              />
            </Field>
          </div>

          <Field
            id="gig-description"
            label="Description"
            hint="What needs doing, what finished looks like, and anything they need to bring."
          >
            <Textarea
              id="gig-description"
              value={description}
              onChange={(event) => setDescription(event.target.value)}
              rows={7}
              maxLength={4000}
              placeholder="We need someone to photograph a one-day launch event in Lekki, then deliver 30 edited photos within three days."
            />
          </Field>
        </div>
      </section>

      <section className="rounded-card border border-line bg-card p-5 shadow-card">
        <h2 className="text-[15px] font-semibold text-ink">Where and when</h2>

        <div className="mt-4 space-y-4">
          <div>
            <span className="text-[13.5px] font-medium text-ink">Setting</span>
            <div className="mt-1.5 flex gap-2">
              {[
                { value: false, label: "On-site" },
                { value: true, label: "Remote" },
              ].map((option) => (
                <button
                  key={option.label}
                  type="button"
                  aria-pressed={remote === option.value}
                  onClick={() => setRemote(option.value)}
                  className={cn(
                    "h-10 rounded-full border px-4 text-[13px] font-medium transition-colors",
                    remote === option.value
                      ? "border-primary bg-violet-soft text-primary"
                      : "border-line bg-card text-muted hover:border-primary/50 hover:text-ink",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {!remote ? (
              <Field id="gig-location" label="Location">
                <Input
                  id="gig-location"
                  value={location}
                  onChange={(event) => setLocation(event.target.value)}
                  placeholder="Lekki, Lagos"
                  maxLength={80}
                />
              </Field>
            ) : null}

            <Field id="gig-duration" label="Duration in days" optional>
              <Input
                id="gig-duration"
                type="number"
                inputMode="numeric"
                min={1}
                max={365}
                value={durationDays}
                onChange={(event) => setDurationDays(event.target.value)}
                placeholder="1"
              />
            </Field>

            <Field
              id="gig-deadline"
              label="Application deadline"
              optional
              hint="Applications close at the end of this day."
            >
              <Input
                id="gig-deadline"
                type="date"
                value={deadline}
                onChange={(event) => setDeadline(event.target.value)}
              />
            </Field>
          </div>
        </div>
      </section>

      <section className="rounded-card border border-line bg-card p-5 shadow-card">
        <h2 className="text-[15px] font-semibold text-ink">Budget</h2>
        <p className="mt-1 text-[13px] leading-relaxed text-muted">
          Amounts are in naira. A range is optional, but a clear starting amount
          helps people decide.
        </p>

        <div className="mt-4 space-y-4">
          <div>
            <span className="text-[13.5px] font-medium text-ink">
              How the budget is set
            </span>
            <div className="mt-1.5 flex gap-2">
              {[
                { value: "fixed" as const, label: "Fixed price" },
                { value: "daily" as const, label: "Daily rate" },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  aria-pressed={budgetType === option.value}
                  onClick={() => setBudgetType(option.value)}
                  className={cn(
                    "h-10 rounded-full border px-4 text-[13px] font-medium transition-colors",
                    budgetType === option.value
                      ? "border-primary bg-violet-soft text-primary"
                      : "border-line bg-card text-muted hover:border-primary/50 hover:text-ink",
                  )}
                >
                  {option.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Field
              id="gig-budget-min"
              label={budgetType === "daily" ? "Daily rate (₦)" : "Budget (₦)"}
            >
              <Input
                id="gig-budget-min"
                inputMode="numeric"
                value={budgetMin}
                onChange={(event) => setBudgetMin(event.target.value)}
                placeholder="45000"
              />
            </Field>
            <Field id="gig-budget-max" label="Up to (₦)" optional>
              <Input
                id="gig-budget-max"
                inputMode="numeric"
                value={budgetMax}
                onChange={(event) => setBudgetMax(event.target.value)}
                placeholder="60000"
              />
            </Field>
          </div>
        </div>
      </section>

      {error ? (
        <p
          role="alert"
          className="rounded-field border border-danger/30 bg-danger/5 px-4 py-3 text-[13.5px] text-danger"
        >
          {error}
        </p>
      ) : null}

      <div className="flex flex-wrap items-center gap-3">
        <Button
          type="submit"
          loading={pending === "publish" || pending === "save"}
          disabled={pending !== null}
        >
          {editing ? (isDraft ? "Publish gig" : "Save changes") : "Publish gig"}
        </Button>

        {!editing || isDraft ? (
          <Button
            type="button"
            variant="outline"
            loading={pending === "draft"}
            disabled={pending !== null}
            onClick={() => void submit(false)}
          >
            Save as draft
          </Button>
        ) : null}

        <p className="text-[12.5px] text-muted">
          You can close or reopen a gig at any time from My gigs.
        </p>
      </div>
    </form>
  );
}
