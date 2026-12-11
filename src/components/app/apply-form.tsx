"use client";

import { useState } from "react";

import { ConvexError } from "convex/values";
import { useMutation } from "convex/react";

import { Button } from "@/components/ui/button";
import { Field, Input, Textarea } from "@/components/ui/field";
import { parseNairaToKobo } from "@/lib/format";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";

function messageFrom(cause: unknown) {
  if (cause instanceof ConvexError) {
    const data = cause.data as { message?: unknown } | string | undefined;
    if (typeof data === "string") return data;
    if (data && typeof data.message === "string") return data.message;
  }
  return "We couldn't send your application. Please try again.";
}

export function ApplyForm({ gigId }: { gigId: Id<"gigs"> }) {
  const apply = useMutation(api.applications.applyToGig);
  const [pitch, setPitch] = useState("");
  const [rate, setRate] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);

  if (sent) {
    return (
      <p className="rounded-field border border-success/30 bg-success/5 px-4 py-3 text-[13.5px] text-success">
        Application sent. The client will see it under their gig.
      </p>
    );
  }

  return (
    <form
      className="space-y-4"
      noValidate
      onSubmit={async (event) => {
        event.preventDefault();
        setError(null);

        if (pitch.trim().length < 20) {
          setError(
            "Write a short pitch of at least 20 characters: what you'll do and why you fit.",
          );
          return;
        }

        let proposedRateKobo: number | undefined;
        if (rate.trim() !== "") {
          const parsed = parseNairaToKobo(rate);
          if (parsed === null) {
            setError("Enter your rate in naira, or leave it empty.");
            return;
          }
          proposedRateKobo = parsed;
        }

        setPending(true);
        try {
          await apply({
            gigId,
            pitch: pitch.trim(),
            proposedRateKobo,
          });
          setSent(true);
        } catch (caught) {
          setError(messageFrom(caught));
          setPending(false);
        }
      }}
    >
      <Field
        id="application-pitch"
        label="Your pitch"
        hint="Your name, skills and availability are shared with the client. Your email and phone are not."
      >
        <Textarea
          id="application-pitch"
          value={pitch}
          onChange={(event) => setPitch(event.target.value)}
          rows={5}
          maxLength={1500}
          placeholder="I have photographed three product launches this year. I can cover the full event and deliver edited photos within two days."
        />
      </Field>

      <Field
        id="application-rate"
        label="Your rate (₦)"
        optional
        hint="Leave empty to accept the stated budget."
      >
        <Input
          id="application-rate"
          inputMode="numeric"
          value={rate}
          onChange={(event) => setRate(event.target.value)}
          placeholder="45000"
        />
      </Field>

      {error ? (
        <p role="alert" className="text-[12.5px] text-danger">
          {error}
        </p>
      ) : null}

      <Button type="submit" loading={pending} className="w-full">
        Send application
      </Button>
    </form>
  );
}
