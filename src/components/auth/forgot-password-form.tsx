"use client";

import Link from "next/link";
import { useState } from "react";

import { useAction } from "convex/react";

import { ArrowRightIcon, CheckIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { api } from "../../../convex/_generated/api";

export function ForgotPasswordForm() {
  const requestReset = useAction(api.passwordReset.requestPasswordReset);
  const [email, setEmail] = useState("");
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  const [devUrl, setDevUrl] = useState<string | null>(null);

  if (sent) {
    return (
      <div className="space-y-5">
        <div className="flex items-start gap-3 rounded-card border border-success/20 bg-success/5 p-4">
          <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-success/10 text-success">
            <CheckIcon className="size-4" />
          </span>
          <div>
            <p className="text-[14.5px] font-medium text-ink">Check your inbox</p>
            <p className="mt-1 text-[13.5px] leading-relaxed text-muted">
              If an account uses <strong className="text-ink">{email}</strong>, a
              reset link is on its way. It expires in 30 minutes.
            </p>
          </div>
        </div>

        {devUrl ? (
          <div className="rounded-card border border-warning/25 bg-warning/5 p-4">
            <p className="text-[12px] font-medium tracking-[0.12em] text-warning uppercase">
              Development link
            </p>
            <p className="mt-1.5 text-[13px] leading-relaxed text-muted">
              Email delivery is not configured on this deployment. Use the link
              below to test the reset flow.
            </p>
            <Link
              href={devUrl}
              className="mt-2 inline-flex break-all text-[13px] font-medium text-primary hover:underline"
            >
              {devUrl}
            </Link>
          </div>
        ) : null}

        <Link
          href="/login"
          className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-full bg-violet-soft px-6 text-[15px] font-medium text-primary transition-colors hover:bg-lavender-soft/60"
        >
          Back to sign in
        </Link>
      </div>
    );
  }

  return (
    <form
      className="space-y-5"
      noValidate
      onSubmit={async (event) => {
        event.preventDefault();
        setPending(true);
        try {
          const result = await requestReset({
            email: email.trim().toLowerCase(),
          });
          setDevUrl(result.devUrl ?? null);
          setSent(true);
        } finally {
          setPending(false);
        }
      }}
    >
      <Field
        id="forgot-email"
        label="Email address"
        hint="Use the address you signed up with."
      >
        <Input
          id="forgot-email"
          name="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="username"
          inputMode="email"
          placeholder="you@example.com"
          required
          disabled={pending}
        />
      </Field>

      <Button type="submit" size="lg" className="w-full" loading={pending}>
        Send reset link
        <ArrowRightIcon className="size-4" />
      </Button>
    </form>
  );
}
