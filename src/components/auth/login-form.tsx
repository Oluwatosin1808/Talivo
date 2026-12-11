"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { useSignInWithUsernamePassword } from "@convex-dev/auth/methods/username-password/react";

import { ArrowRightIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/field";
import { api } from "../../../convex/_generated/api";

export function LoginForm() {
  const { signIn, pending } = useSignInWithUsernamePassword(api.auth);
  const router = useRouter();
  const params = useSearchParams();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const requested = params.get("next");
  const justReset = params.get("reset") === "1";
  const destination =
    requested !== null &&
    requested.startsWith("/") &&
    !requested.startsWith("//")
      ? requested
      : "/app";

  const busy = pending || submitting;

  return (
    <form
      className="space-y-5"
      noValidate
      onSubmit={async (event) => {
        event.preventDefault();
        setError(null);
        setSubmitting(true);
        const result = await signIn({
          username: email.trim().toLowerCase(),
          password,
        });
        setSubmitting(false);

        if (result.status === "complete") {
          router.replace(destination);
          router.refresh();
          return;
        }

        switch (result.userError.error) {
          case "USER_NOT_FOUND":
            setError("No account uses that email address yet.");
            break;
          case "INVALID_CREDENTIALS":
            setError("That email and password don't match.");
            break;
          case "RATE_LIMITED":
            setError(
              `Too many attempts. Try again in ${Math.ceil(
                result.userError.retryAfterMs / 1000,
              )} seconds.`,
            );
            break;
          case "PASSWORD_TOO_SHORT":
          case "PASSWORD_TOO_LONG":
            setError("That password doesn't look right. Check it and try again.");
            break;
          case "PASSWORD_HAS_SURROUNDING_WHITESPACE":
            setError("Passwords can't start or end with a space.");
            break;
          default:
            setError("We couldn't sign you in. Please try again.");
        }
      }}
    >
      {justReset ? (
        <p className="rounded-field border border-success/20 bg-success/5 px-3.5 py-2.5 text-[13.5px] text-success">
          Password updated. Sign in with your new password.
        </p>
      ) : null}

      <Field id="login-email" label="Email address">
        <Input
          id="login-email"
          name="email"
          type="email"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          autoComplete="username"
          inputMode="email"
          placeholder="you@example.com"
          required
          disabled={busy}
          invalid={error !== null}
        />
      </Field>

      <Field
        id="login-password"
        label="Password"
        hint={
          <span>
            Forgot it?{" "}
            <Link
              href="/forgot-password"
              className="font-medium text-primary hover:underline"
            >
              Reset your password
            </Link>
          </span>
        }
      >
        <Input
          id="login-password"
          name="password"
          type="password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          autoComplete="current-password"
          required
          disabled={busy}
          invalid={error !== null}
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

      <Button type="submit" size="lg" className="w-full" loading={busy}>
        Sign in
        <ArrowRightIcon className="size-4" />
      </Button>
    </form>
  );
}
