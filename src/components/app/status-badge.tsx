import { cn } from "@/lib/cn";

type GigStatus = "draft" | "open" | "closed" | "filled";
type ApplicationStatus =
  | "submitted"
  | "shortlisted"
  | "accepted"
  | "declined"
  | "withdrawn";
type JobStatus =
  | "agreed"
  | "in_progress"
  | "submitted"
  | "completed"
  | "cancelled";
type PaymentStatus = "pending" | "paid" | "confirmed";

const base =
  "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11.5px] font-medium";

const gigTones: Record<GigStatus, string> = {
  draft: "border-line bg-surface-soft text-muted",
  open: "border-success/25 bg-success/10 text-success",
  closed: "border-line bg-surface-soft text-muted",
  filled: "border-primary/20 bg-violet-soft text-primary",
};

const gigLabels: Record<GigStatus, string> = {
  draft: "Draft",
  open: "Open",
  closed: "Closed",
  filled: "Filled",
};

export function GigStatusBadge({
  status,
  className,
}: {
  status: GigStatus;
  className?: string;
}) {
  return (
    <span className={cn(base, gigTones[status], className)}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {gigLabels[status]}
    </span>
  );
}

const applicationTones: Record<ApplicationStatus, string> = {
  submitted: "border-primary/20 bg-violet-soft text-primary",
  shortlisted: "border-warning/25 bg-warning/10 text-warning",
  accepted: "border-success/25 bg-success/10 text-success",
  declined: "border-line bg-surface-soft text-muted",
  withdrawn: "border-line bg-surface-soft text-muted",
};

const applicationLabels: Record<ApplicationStatus, string> = {
  submitted: "Submitted",
  shortlisted: "Shortlisted",
  accepted: "Accepted",
  declined: "Not selected",
  withdrawn: "Withdrawn",
};

export function ApplicationStatusBadge({
  status,
  className,
}: {
  status: ApplicationStatus;
  className?: string;
}) {
  return (
    <span className={cn(base, applicationTones[status], className)}>
      {applicationLabels[status]}
    </span>
  );
}

const jobTones: Record<JobStatus, string> = {
  agreed: "border-primary/20 bg-violet-soft text-primary",
  in_progress: "border-warning/25 bg-warning/10 text-warning",
  submitted: "border-primary/20 bg-violet-soft text-primary",
  completed: "border-success/25 bg-success/10 text-success",
  cancelled: "border-line bg-surface-soft text-muted",
};

const jobLabels: Record<JobStatus, string> = {
  agreed: "Agreed",
  in_progress: "In progress",
  submitted: "Submitted",
  completed: "Completed",
  cancelled: "Cancelled",
};

export function JobStatusBadge({
  status,
  className,
}: {
  status: JobStatus;
  className?: string;
}) {
  return (
    <span className={cn(base, jobTones[status], className)}>
      <span aria-hidden="true" className="size-1.5 rounded-full bg-current" />
      {jobLabels[status]}
    </span>
  );
}

const paymentTones: Record<PaymentStatus, string> = {
  pending: "border-warning/25 bg-warning/10 text-warning",
  paid: "border-primary/20 bg-violet-soft text-primary",
  confirmed: "border-success/25 bg-success/10 text-success",
};

const paymentLabels: Record<PaymentStatus, string> = {
  pending: "Payment pending",
  paid: "Marked paid",
  confirmed: "Payment confirmed",
};

export function PaymentStatusBadge({
  status,
  className,
}: {
  status: PaymentStatus;
  className?: string;
}) {
  return (
    <span className={cn(base, paymentTones[status], className)}>
      {paymentLabels[status]}
    </span>
  );
}
