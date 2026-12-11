/* Deterministic formatting shared by server and client renderers. Everything
   here avoids locale-dependent output so a value never changes between the
   server-rendered HTML and the browser. */

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function groupThousands(value: number): string {
  return String(Math.round(value)).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
}

/** Amounts are stored in kobo. ₦45,000 is 4_500_000 kobo. */
export function formatNaira(kobo: number): string {
  return `₦${groupThousands(kobo / 100)}`;
}

export function formatBudget(
  minKobo: number,
  maxKobo: number | undefined,
  type: "fixed" | "daily",
): string {
  const range =
    maxKobo !== undefined && maxKobo > minKobo
      ? `${formatNaira(minKobo)}–${formatNaira(maxKobo)}`
      : formatNaira(minKobo);
  return type === "daily" ? `${range} / day` : range;
}

/** Read a naira input such as "45,000" into kobo, or null when unusable. */
export function parseNairaToKobo(value: string): number | null {
  const cleaned = value.replace(/[₦,\s]/g, "");
  if (cleaned === "") return null;
  const amount = Number(cleaned);
  if (!Number.isFinite(amount) || amount <= 0) return null;
  return Math.round(amount * 100);
}

/** Format a naira input value for editing, without decimals or symbol. */
export function koboToNairaInput(kobo: number | undefined): string {
  if (kobo === undefined) return "";
  return groupThousands(kobo / 100);
}

export function formatDate(timestamp: number): string {
  const date = new Date(timestamp);
  return `${date.getUTCDate()} ${MONTHS[date.getUTCMonth()]} ${date.getUTCFullYear()}`;
}

/** Date plus UTC time (HH:MM), for message timestamps. */
export function formatTime(timestamp: number): string {
  const date = new Date(timestamp);
  const hours = String(date.getUTCHours()).padStart(2, "0");
  const minutes = String(date.getUTCMinutes()).padStart(2, "0");
  return `${formatDate(timestamp)} · ${hours}:${minutes}`;
}

export function formatDateInput(timestamp: number | undefined): string {
  if (timestamp === undefined) return "";
  return new Date(timestamp).toISOString().slice(0, 10);
}

/** A date input is a calendar date; store it as the end of that day in UTC. */
export function dateInputToTimestamp(value: string): number | undefined {
  if (value === "") return undefined;
  const timestamp = Date.parse(`${value}T23:59:59.000Z`);
  return Number.isNaN(timestamp) ? undefined : timestamp;
}

/** One-decimal display for an average rating such as 4.7. */
export function formatAverageRating(average: number): string {
  return average.toFixed(1);
}

export function formatDuration(days: number | undefined): string | null {
  if (days === undefined) return null;
  if (days === 1) return "1 day";
  if (days % 7 === 0) {
    const weeks = days / 7;
    return weeks === 1 ? "1 week" : `${weeks} weeks`;
  }
  return `${days} days`;
}
