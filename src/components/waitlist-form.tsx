"use client";

import { useEffect, useState } from "react";
import { useMutation } from "convex/react";
import { api } from "../../convex/_generated/api";
import { cn } from "@/lib/cn";
import { ArrowRightIcon, CheckIcon } from "@/components/icons";

type Intent = "work" | "hire";

const intentOptions: { value: Intent; label: string; hint: string }[] = [
  { value: "work", label: "I am looking for work", hint: "Find gigs that fit" },
  { value: "hire", label: "I need someone to do work", hint: "Post a task or role" },
];

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function WaitlistForm() {
  const joinWaitlist = useMutation(api.waitlist.join);

  const [intent, setIntent] = useState<Intent>("work");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);
  const [alreadyJoined, setAlreadyJoined] = useState(false);

  /* Deep links like #join-hire pre-select the right side of the form. */
  useEffect(() => {
    const sync = () => {
      const hash = window.location.hash;
      if (hash === "#join-hire") setIntent("hire");
      else if (hash === "#join-work") setIntent("work");
    };
    sync();
    window.addEventListener("hashchange", sync);
    return () => window.removeEventListener("hashchange", sync);
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;

    const value = email.trim();

    if (!value) {
      setError("Enter your email address.");
      return;
    }
    if (!emailPattern.test(value)) {
      setError("That email address doesn’t look right.");
      return;
    }

    setError(null);
    setSending(true);

    try {
      const result = await joinWaitlist({ email: value, intent });
      setAlreadyJoined(result.status === "already_joined");
      setDone(true);
    } catch {
      setError("We couldn’t save your spot just now. Please try again.");
    } finally {
      setSending(false);
    }
  }

  if (done) {
    return (
      <div
        className="rounded-xl border border-ink/10 bg-paper p-6 md:p-8"
        role="status"
        aria-live="polite"
      >
        <span
          aria-hidden="true"
          className="grid size-10 place-items-center rounded-full bg-ink text-lavender-soft"
        >
          <CheckIcon className="size-5" strokeWidth={2.25} />
        </span>

        <h3 className="display-4 mt-5">
          {alreadyJoined ? "You’re already on the list." : "You’re on the list."}
        </h3>
        <p className="mt-3 max-w-[30rem] text-[15.5px] leading-relaxed text-muted">
          {alreadyJoined
            ? "That email is already signed up for early access. We’ll be in touch as soon as Talivo opens — no need to do anything else."
            : `We’ll send one email to ${email.trim()} when early access opens. No spam, no account needed, and you can ask us to remove you at any time.`}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => {
              setDone(false);
              setAlreadyJoined(false);
            }}
            className="inline-flex h-11 items-center justify-center rounded-full border border-ink/25 px-5 text-sm font-medium transition-colors hover:border-ink hover:bg-ink hover:text-paper"
          >
            Use a different email
          </button>
          <a
            href="#gigs"
            className="inline-flex h-11 items-center justify-center rounded-full px-5 text-sm font-medium text-ink/70 transition-colors hover:text-ink"
          >
            See what you can find
          </a>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="rounded-xl border border-ink/10 bg-paper p-6 md:p-8"
    >
      <fieldset>
        <legend className="text-[13.5px] font-medium text-ink">
          What brings you here?
        </legend>

        <div className="mt-3 grid gap-3 sm:grid-cols-2">
          {intentOptions.map((option) => {
            const selected = intent === option.value;
            return (
              <label
                key={option.value}
                className={cn(
                  "flex cursor-pointer items-start gap-3 rounded-lg border p-3.5 transition-all duration-200",
                  "has-[:focus-visible]:ring-2 has-[:focus-visible]:ring-ink has-[:focus-visible]:ring-offset-2 has-[:focus-visible]:ring-offset-paper",
                  selected
                    ? "border-ink bg-ink text-paper"
                    : "border-ink/20 bg-card text-ink hover:border-ink/50",
                )}
              >
                <input
                  type="radio"
                  name="intent"
                  value={option.value}
                  checked={selected}
                  onChange={() => setIntent(option.value)}
                  className="sr-only"
                />
                <span
                  aria-hidden="true"
                  className={cn(
                    "mt-0.5 grid size-5 shrink-0 place-items-center rounded-full border transition-colors",
                    selected ? "border-lime bg-lime text-white" : "border-ink/40",
                  )}
                >
                  {selected ? <CheckIcon className="size-3.5" strokeWidth={2.5} /> : null}
                </span>
                <span className="min-w-0">
                  <span className="block text-[14.5px] leading-snug font-medium">
                    {option.label}
                  </span>
                  <span
                    className={cn(
                      "mt-0.5 block text-[12.5px]",
                      selected ? "text-paper/60" : "text-subtle",
                    )}
                  >
                    {option.hint}
                  </span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>

      <div className="mt-6">
        <label htmlFor="waitlist-email" className="text-[13.5px] font-medium">
          Email address
        </label>
        <input
          id="waitlist-email"
          name="email"
          type="email"
          autoComplete="email"
          inputMode="email"
          placeholder="you@example.com"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            if (error) setError(null);
          }}
          aria-invalid={Boolean(error)}
          aria-describedby={
            error
              ? "waitlist-email-error waitlist-email-hint"
              : "waitlist-email-hint"
          }
          className={cn(
            "mt-2 w-full rounded-none border-b-2 bg-transparent pb-2.5 text-[16px] text-ink outline-none transition-colors placeholder:text-ink/40",
            error ? "border-red-700" : "border-ink/40 focus:border-ink",
          )}
        />
        <p id="waitlist-email-hint" className="mt-2 text-[12.5px] text-subtle">
          No spam — one message when Talivo opens.
        </p>
        {error ? (
          <p
            id="waitlist-email-error"
            role="alert"
            className="mt-2 text-[13px] font-medium text-red-800"
          >
            {error}
          </p>
        ) : null}
      </div>

      <button
        type="submit"
        disabled={sending}
        className="mt-7 inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-ink px-6 text-[15px] font-medium text-paper transition-all duration-200 hover:-translate-y-px hover:bg-ink-raise active:translate-y-0 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 sm:w-auto"
      >
        {sending ? "Joining…" : "Join the waitlist"}
        <ArrowRightIcon className="size-4" />
      </button>

      <p className="mt-4 text-[12.5px] text-subtle">
        We’ll only use your email to tell you when Talivo opens.
      </p>
    </form>
  );
}
