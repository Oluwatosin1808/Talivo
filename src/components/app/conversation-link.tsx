"use client";

import Link from "next/link";
import type { ReactNode } from "react";

import { useQuery } from "convex/react";

import { ChatIcon } from "@/components/icons";
import { buttonClass } from "@/components/ui/button";
import { cn } from "@/lib/cn";
import { api } from "../../../convex/_generated/api";
import type { Id } from "../../../convex/_generated/dataModel";

/**
 * A "Message …" button that deep-links into the conversation for an
 * application, once one exists (it is created when the application is
 * accepted). Renders nothing until then.
 */
export function ConversationLink({
  applicationId,
  label = "Message",
  className,
}: {
  applicationId: Id<"applications">;
  label?: ReactNode;
  className?: string;
}) {
  const conversationId = useQuery(api.messages.forApplication, {
    applicationId,
  });

  if (!conversationId) return null;

  return (
    <Link
      href={`/app/messages?conversation=${conversationId}`}
      className={cn(
        buttonClass({ variant: "outline", size: "sm" }),
        className,
      )}
    >
      <ChatIcon className="size-4" />
      {label}
    </Link>
  );
}
