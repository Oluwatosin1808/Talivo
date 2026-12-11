"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { useAuthActions } from "@convex-dev/auth/react";
import { useQuery } from "convex/react";

import { PageHeader } from "@/components/app/page-header";
import { LogOutIcon, ShieldIcon } from "@/components/icons";
import { Button, buttonClass } from "@/components/ui/button";
import { Card, CardBody, CardHeader } from "@/components/ui/card";
import { api } from "../../../../convex/_generated/api";

const roleLabels = {
  worker: "Find work",
  client: "Hire people",
  both: "Find work and hire",
} as const;

export default function SettingsPage() {
  const me = useQuery(api.users.currentUser);
  const { signOut } = useAuthActions();
  const router = useRouter();
  const [signingOut, setSigningOut] = useState(false);

  return (
    <div className="space-y-8">
      <PageHeader
        title="Settings"
        description="Your account details and sign-in security."
      />

      <Card>
        <CardHeader
          title="Account"
          description="This email is also your sign-in name."
        />
        <CardBody>
          {me === undefined ? (
            <div
              className="h-24 animate-pulse rounded-field bg-surface-soft"
              aria-hidden="true"
            />
          ) : me === null ? null : (
            <dl className="grid gap-5 sm:grid-cols-2">
              <div>
                <dt className="text-[12px] font-medium tracking-[0.1em] text-muted uppercase">
                  Email
                </dt>
                <dd className="mt-1 text-[14px] break-all text-ink">
                  {me.email || "Not synced yet"}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] font-medium tracking-[0.1em] text-muted uppercase">
                  Name
                </dt>
                <dd className="mt-1 text-[14px] text-ink">
                  {me.name.trim() || "Not set"}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] font-medium tracking-[0.1em] text-muted uppercase">
                  How you use Talivo
                </dt>
                <dd className="mt-1 text-[14px] text-ink">
                  {roleLabels[me.role]}
                </dd>
              </div>
              <div>
                <dt className="text-[12px] font-medium tracking-[0.1em] text-muted uppercase">
                  Access
                </dt>
                <dd className="mt-1 flex items-center gap-1.5 text-[14px] text-ink">
                  {me.isAdmin ? (
                    <>
                      <ShieldIcon className="size-4 text-primary" />
                      Administrator
                    </>
                  ) : (
                    "Standard"
                  )}
                </dd>
              </div>
            </dl>
          )}

          <div className="mt-6 flex flex-wrap gap-2 border-t border-line pt-5">
            <Link
              href="/app/onboarding"
              className={buttonClass({ variant: "secondary", size: "md" })}
            >
              Update details
            </Link>
            <Link
              href="/forgot-password"
              className={buttonClass({ variant: "outline", size: "md" })}
            >
              Change password
            </Link>
          </div>
        </CardBody>
      </Card>

      <Card>
        <CardHeader
          title="Sign-in"
          description="Changing your password signs out every other session."
        />
        <CardBody className="space-y-4">
          <p className="max-w-[46rem] text-[13.5px] leading-relaxed text-muted">
            We email a single-use link to your address. It expires after 30
            minutes. If you are signed in on another device, that session ends
            when the password changes.
          </p>
          <div className="flex flex-wrap gap-2">
            <Link
              href="/forgot-password"
              className={buttonClass({ variant: "secondary", size: "md" })}
            >
              Send a reset link
            </Link>
            <Button
              variant="ghost"
              loading={signingOut}
              onClick={async () => {
                setSigningOut(true);
                try {
                  await signOut();
                  router.replace("/");
                  router.refresh();
                } finally {
                  setSigningOut(false);
                }
              }}
            >
              <LogOutIcon className="size-4" />
              Sign out
            </Button>
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
