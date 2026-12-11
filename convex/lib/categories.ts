/* The categories a gig can be posted in. These names are shown in the gig
   form and validated on the server, so the two can never drift apart. */

export const GIG_CATEGORIES = [
  "Design & Creative",
  "Photography & Video",
  "Writing & Content",
  "Events & Hospitality",
  "Marketing & Social Media",
  "Technology & Development",
  "Admin & Virtual Assistance",
  "Local Services",
] as const;

export type GigCategory = (typeof GIG_CATEGORIES)[number];

export function isGigCategory(value: string): value is GigCategory {
  return (GIG_CATEGORIES as readonly string[]).includes(value);
}
