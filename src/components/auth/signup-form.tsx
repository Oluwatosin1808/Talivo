"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useSignUpWithUsernamePassword } from "@convex-dev/auth/methods/username-password/react";
import { ConvexError } from "convex/values";
import { useMutation } from "convex/react";

import { ArrowRightIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { api } from "../../../convex/_generated/api";

const MIN_PASSWORD_LENGTH = 10;

/** Pull the human-readable message out of a thrown Convex error. */
function messageFrom(cause: unknown, fallback: string) {
  if (cause instanceof ConvexError) {
    const data = cause.data as { message?: unknown } | string | undefined;
    if (typeof data === "string") return data;
    if (data && typeof data.message === "string") return data.message;
  }
  if (cause instanceof Error && cause.message) {
    return cause.message;
  }
  return fallback;
}

export function SignUpForm() {
  const { signUp } = useSignUpWithUsernamePassword(api.auth);
  const syncIdentity = useMutation(api.users.syncIdentity);
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  return (
    <form
      className="space-y-5"
      noValidate
      onSubmit={async (event) => {
        event.preventDefault();
        setError(null);

        const normalized = email.trim().toLowerCase();
        if (!normalized.includes("@")) {
          setError("Enter your email address.");
          return;
        }
        if (password.length < MIN_PASSWORD_LENGTH) {
          setError(
            `Use at least ${MIN_PASSWORD_LENGTH} characters for your password.`,
          );
          return;
        }
        if (!accepted) {
          setError("Accept the terms and privacy policy to continue.");
          return;
        }

        setSubmitting(true);
        const result = await signUp({ username: normalized, password });

        if (result.status === "complete") {
          try {
            await syncIdentity({});
          } catch {
            /* The identity sync retries on the next authenticated page. */
          }
          router.replace("/app/onboarding");
          router.refresh();
          return;
        }

        setSubmitting(false);

        if (result.userError.error === "USERNAME_TAKEN") {
          setError("An account already uses that email address. Sign in instead.");
          return;
        }
        if (
          result.userError.error === "USERNAME_TOO_SHORT" ||
          result.userError.error === "USERNAME_TOO_LONG" ||
          result.userError.error === "USERNAME_HAS_SURROUNDING_WHITESPACE" ||
          result.userError.error === "USERNAME_HAS_INVALID_CHARACTERS"
        ) {
          setError("Enter a valid email address.");
          return;
        }
        if (result.userError.error === "PASSWORD_TOO_SHORT") {
          setError(
            `Use at least ${result.userError.minimumLength} characters for your password.`,
          );
          return;
        }
        if (result.userError.error === "PASSWORD_TOO_LONG") {
          setError(
            `Keep your password under ${result.userError.maximumLength} characters.`,
          );
          return;
        }
        if (result.userError.error === "PASSWORD_HAS_SURROUNDING_WHITESPACE") {
          setError("Passwords can't start or end with a space.");
          return;
        }
        if (result.userError.error === "PASSWORD_TOO_COMMON") {
          setError("That password is too common. Choose a different one.");
          return;
        }

        setError(
          messageFrom(
            result.userError.cause,
            "We couldn't create your account. Please try again.",
          ),
        );
      }}
    >
      <Field id="signup-email" label="Email address">
        <Input
          id="signup-email"
          name="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="username"
          inputMode="email"
          placeholder="you@example.com"
          required
          disabled={submitting}
          invalid={error !== null}
        />
      </Field>

      <Field
        id="signup-password"
        label="Password"
        hint={`At least ${MIN_PASSWORD_LENGTH} characters.`}
      >
        <Input
          id="signup-password"
          name="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="new-password"
          required
          disabled={submitting}
          invalid={error !== null}
        />
      </Field>

      <label className="flex items-start gap-2.5 text-[13px] leading-relaxed text-muted">
        <input
          type="checkbox"
          checked={accepted}
          onChange={(event) => setAccepted(event.target.checked)}
          className="mt-0.5 size-4 shrink-0 rounded border-line accent-[var(--tv-violet)]"
          disabled={submitting}
        />
        <span>
          I agree to the{" "}
          <Link href="/terms" className="font-medium text-primary hover:underline">
            Terms
          </Link>{" "}
          and{" "}
          <Link href="/privacy" className="font-medium text-primary hover:underline">
            Privacy Policy
          </Link>
          .
        </span>
      </label>

      {error ? (
        <p
          role="alert"
          className="rounded-field border border-danger/20 bg-danger/5 px-3.5 py-2.5 text-[13.5px] text-danger"
        >
          {error}
        </p>
      ) : null}

      <Button type="submit" size="lg" className="w-full" loading={submitting}>
        Create account
        <ArrowRightIcon className="size-4" />
      </Button>
    </form>
  );
}
