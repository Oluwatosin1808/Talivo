"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { useMutation } from "convex/react";

import { ArrowRightIcon, CheckIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { api } from "../../../convex/_generated/api";

const MIN_PASSWORD_LENGTH = 10;

export function ResetPasswordForm() {
  const params = useSearchParams();
  const token = params.get("token");
  const resetPassword = useMutation(api.passwordReset.resetPassword);
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  if (token === null || token.trim() === "") {
    return (
      <div className="space-y-4">
        <p className="rounded-field border border-danger/20 bg-danger/5 px-3.5 py-2.5 text-[13.5px] text-danger">
          This link is incomplete. Open the link from your reset email again.
        </p>
        <Link href="/forgot-password" className="text-[14px] font-medium text-primary hover:underline">
          Request a new link
        </Link>
      </div>
    );
  }

  if (done) {
    return (
      <div className="space-y-5">
        <div className="flex items-start gap-3 rounded-card border border-success/20 bg-success/5 p-4">
          <span className="mt-0.5 grid size-6 shrink-0 place-items-center rounded-full bg-success/10 text-success">
            <CheckIcon className="size-4" />
          </span>
          <div>
            <p className="text-[14.5px] font-medium text-ink">Password updated</p>
            <p className="mt-1 text-[13.5px] leading-relaxed text-muted">
              Your other sessions were signed out. Sign in again with your new
              password.
            </p>
          </div>
        </div>
        <Button
          type="button"
          size="lg"
          className="w-full"
          onClick={() => router.push("/login")}
        >
          Go to sign in
          <ArrowRightIcon className="size-4" />
        </Button>
      </div>
    );
  }

  return (
    <form
      className="space-y-5"
      noValidate
      onSubmit={async (event) => {
        event.preventDefault();
        setError(null);
        if (password.length < MIN_PASSWORD_LENGTH) {
          setError(`Use at least ${MIN_PASSWORD_LENGTH} characters.`);
          return;
        }
        if (password !== confirm) {
          setError("Those passwords don't match.");
          return;
        }

        setPending(true);
        try {
          const result = await resetPassword({ token, newPassword: password });
          if (result.success) {
            setDone(true);
            return;
          }
          switch (result.error) {
            case "INVALID_TOKEN":
              setError(
                "This reset link is no longer valid. Request a new one.",
              );
              break;
            case "PASSWORD_TOO_SHORT":
              setError(`Use at least ${MIN_PASSWORD_LENGTH} characters.`);
              break;
            case "PASSWORD_TOO_LONG":
              setError("That password is too long.");
              break;
            case "PASSWORD_HAS_SURROUNDING_WHITESPACE":
              setError("Passwords can't start or end with a space.");
              break;
            case "PASSWORD_TOO_COMMON":
              setError("That password is too common. Choose a different one.");
              break;
            default:
              setError("We couldn't update your password. Please try again.");
          }
        } finally {
          setPending(false);
        }
      }}
    >
      <Field
        id="reset-password"
        label="New password"
        hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
      >
        <Input
          id="reset-password"
          name="new-password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="new-password"
          required
          disabled={pending}
        />
      </Field>

      <Field id="reset-confirm" label="Confirm new password">
        <Input
          id="reset-confirm"
          name="confirm-password"
          type="password"
          value={confirm}
          onChange={(event) => setConfirm(event.target.value)}
          autoComplete="new-password"
          required
          disabled={pending}
        />
      </Field>

      {error ? (
        <p
          role="alert"
          className="rounded-field border border-danger/20 bg-danger/5 px-3.5 py-2.5 text-[13.5px] text-danger"
        >
          {error}
        </p>
      ) : null}

      <Button type="submit" size="lg" className="w-full" loading={pending}>
        Choose new password
        <ArrowRightIcon className="size-4" />
      </Button>
    </form>
  );
}
