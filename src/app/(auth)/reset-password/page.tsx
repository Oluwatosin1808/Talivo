import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { AuthShell } from "@/components/auth/auth-shell";
import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata: Metadata = {
  title: "Choose a new password",
  robots: { index: false, follow: false },
};

function FormFallback() {
  return (
    <div
      className="h-[16rem] animate-pulse rounded-card border border-line bg-surface-soft"
      aria-hidden="true"
    />
  );
}

export default function ResetPasswordPage() {
  return (
    <AuthShell
      title="Choose a new password"
      subtitle="Pick something you haven't used before. This link works once and expires after 30 minutes."
      footer={
        <p>
          Need a new link?{" "}
          <Link
            href="/forgot-password"
            className="font-medium text-primary hover:underline"
          >
            Request another one
          </Link>
        </p>
      }
    >
      <Suspense fallback={<FormFallback />}>
        <ResetPasswordForm />
      </Suspense>
    </AuthShell>
  );
}
