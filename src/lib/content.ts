/* ==========================================================================
   Single source of truth for landing page copy and illustrative product data.
   Everything in `gigs`, `workers`, `reviews` and similar collections is
   sample data used to preview the product — it is not live Talivo data.
   ========================================================================== */

export const site = {
  name: "Talivo",
  tagline: "Get work. Get hired. Get paid.",
  description:
    "Talivo connects people looking for flexible work with people who need things done.",
  metaDescription:
    "Talivo is an upcoming Nigerian marketplace for short-term gigs. Find flexible work, hire capable people for the tasks you need done, and work with clearer job details and a more structured process. Join the early-access list.",
  /* Static so the page can be prerendered — bump manually each year. */
  copyrightYear: 2026,
};

export const navLinks = [
  { label: "Find Gigs", href: "#gigs" },
  { label: "How It Works", href: "#how-it-works" },
  { label: "For Businesses", href: "#businesses" },
  { label: "Why Talivo", href: "#why" },
  { label: "FAQs", href: "#faqs" },
] as const;

/* --------------------------------------------------------------------------
   Illustrative product data
   -------------------------------------------------------------------------- */

export type IconKey =
  | "camera"
  | "megaphone"
  | "calendar"
  | "pen"
  | "text"
  | "ticket"
  | "code"
  | "inbox"
  | "pin";

export type Gig = {
  id: string;
  title: string;
  location: string;
  price: string;
  duration: string;
  category: string;
  summary: string;
  icon: IconKey;
};

export const gigs: Gig[] = [
  {
    id: "gig-1",
    title: "Event Photographer",
    location: "Lagos, Nigeria",
    price: "₦45,000",
    duration: "One-day gig",
    category: "Photography & Video",
    summary:
      "Cover a product launch from setup to wrap. Six hours across two venues, edited selects delivered within 48 hours.",
    icon: "camera",
  },
  {
    id: "gig-2",
    title: "Social Media Assistant",
    location: "Remote",
    price: "₦25,000",
    duration: "Two weeks · part-time",
    category: "Marketing & Social Media",
    summary:
      "Schedule posts, draft captions and pull a simple weekly report for a growing fashion label.",
    icon: "megaphone",
  },
  {
    id: "gig-3",
    title: "Event Crew Member",
    location: "Ikeja",
    price: "₦40,000",
    duration: "One-day gig",
    category: "Events & Hospitality",
    summary:
      "Guest check-in, seating and teardown at a 200-guest reception. Saturday, 8am call time.",
    icon: "ticket",
  },
  {
    id: "gig-4",
    title: "Brand Designer",
    location: "Remote",
    price: "₦65,000",
    duration: "One-week project",
    category: "Design & Creative",
    summary:
      "Logo suite and a short brand guide for a new food delivery service, ready for social and packaging.",
    icon: "pen",
  },
  {
    id: "gig-5",
    title: "Data Entry Support",
    location: "Abuja",
    price: "₦30,000",
    duration: "Three days",
    category: "Admin & Virtual Assistance",
    summary:
      "Clean up a supplier spreadsheet, fill missing fields and prepare a tidy weekly inventory file.",
    icon: "inbox",
  },
];

export type Worker = {
  id: string;
  name: string;
  initials: string;
  role: string;
  location: string;
  rating: string;
  reviews: string;
  skills: string[];
};

export const workers: Worker[] = [
  {
    id: "worker-1",
    name: "Daniel A.",
    initials: "DA",
    role: "Photographer & Visual Creator",
    location: "Lagos",
    rating: "4.8",
    reviews: "sample",
    skills: ["Photography", "Editing", "Events"],
  },
  {
    id: "worker-2",
    name: "Amaka O.",
    initials: "AO",
    role: "Social Media Manager",
    location: "Abuja",
    rating: "4.6",
    reviews: "sample",
    skills: ["Content", "Scheduling", "Analytics"],
  },
];

export const jobStatusSteps = [
  { label: "Application received", state: "done" },
  { label: "Worker selected", state: "done" },
  { label: "Job in progress", state: "current" },
  { label: "Work submitted", state: "upcoming" },
] as const;

/* --------------------------------------------------------------------------
   Navigation targets
   -------------------------------------------------------------------------- */

export const categories = [
  {
    name: "Design & Creative",
    hint: "Logos, brand kits, social assets",
    icon: "pen" as IconKey,
  },
  {
    name: "Photography & Video",
    hint: "Events, products, short-form edits",
    icon: "camera" as IconKey,
  },
  {
    name: "Writing & Content",
    hint: "Copy, articles, scripts, captions",
    icon: "text" as IconKey,
  },
  {
    name: "Events & Hospitality",
    hint: "Crew, ushers, setup and teardown",
    icon: "ticket" as IconKey,
  },
  {
    name: "Marketing & Social Media",
    hint: "Campaigns, community, reporting",
    icon: "megaphone" as IconKey,
  },
  {
    name: "Technology & Development",
    hint: "Sites, fixes, small automations",
    icon: "code" as IconKey,
  },
  {
    name: "Admin & Virtual Assistance",
    hint: "Inboxes, data, scheduling",
    icon: "inbox" as IconKey,
  },
  {
    name: "Local Services",
    hint: "Errands, deliveries, on-site help",
    icon: "pin" as IconKey,
  },
];

/* --------------------------------------------------------------------------
   How it works
   -------------------------------------------------------------------------- */

export const workerSteps = [
  {
    title: "Create your profile",
    body: "Show what you do, where you work and the kind of gigs you want.",
  },
  {
    title: "Discover available gigs",
    body: "Browse openings that match your skills, location and availability.",
  },
  {
    title: "Apply for a suitable opportunity",
    body: "Send a short note or accept the gig when it fits your schedule.",
  },
  {
    title: "Complete the job",
    body: "Keep the client updated through the platform and submit the work.",
  },
  {
    title: "Receive payment",
    body: "Get paid following the process agreed for that gig.",
  },
];

export const clientSteps = [
  {
    title: "Create an account",
    body: "Set up a profile so workers know who they are working with.",
  },
  {
    title: "Post a gig with clear requirements",
    body: "Describe the task, timing, location and budget up front.",
  },
  {
    title: "Review interested workers",
    body: "Compare profiles, skills, portfolios and ratings in one place.",
  },
  {
    title: "Select the right person",
    body: "Choose who you want to work with and confirm the details.",
  },
  {
    title: "Confirm completion",
    body: "Sign off on the work and follow the agreed payment process.",
  },
];

/* --------------------------------------------------------------------------
   Trust principles (intended product principles — not live features)
   -------------------------------------------------------------------------- */

export const trustPrinciples = [
  {
    title: "Clear job descriptions and expectations",
    body: "Scope, timing, location and budget are written down before anyone starts.",
  },
  {
    title: "Worker profiles and ratings",
    body: "Skills, portfolios and reviews sit next to every application.",
  },
  {
    title: "Transparent job status",
    body: "Both sides can see where a gig stands: applied, selected, in progress, submitted.",
  },
  {
    title: "Structured payment processes",
    body: "Agreed prices and a defined payment step, instead of vague promises in a chat.",
  },
  {
    title: "A clear process for handling disagreements",
    body: "A defined route to raise an issue when something does not go to plan.",
  },
];

/* --------------------------------------------------------------------------
   FAQs
   -------------------------------------------------------------------------- */

export const faqs = [
  {
    q: "What is Talivo?",
    a: "Talivo is an upcoming marketplace for short-term work in Nigeria. It is being built to help people find flexible gigs, and to help individuals and businesses find capable people for the tasks they need done — with clearer job details, visible profiles and a more structured way of working together.",
  },
  {
    q: "Who can use Talivo?",
    a: "Anyone looking for flexible short-term work — students, freelancers, creatives, skilled professionals and event workers — and anyone who needs something done: small businesses, event planners, founders, teams and individuals. Talivo has not launched yet, so access will begin with early members.",
  },
  {
    q: "What types of gigs can I find?",
    a: "Design and creative work, photography and video, writing and content, events and hospitality, marketing and social media, technology and development, admin and virtual assistance, and local services. The range will grow with the people posting on Talivo.",
  },
  {
    q: "How do I post a gig?",
    a: "Once Talivo opens, you will create an account, describe what needs to be done — scope, timing, location and budget — and publish it so interested workers can apply. The flow shown on this page is a preview of that experience.",
  },
  {
    q: "How does payment work?",
    a: "Talivo is being designed around agreed prices and a clear, structured payment process, so both sides know what to expect before work begins. Payment handling is not live yet, and the exact flow will be confirmed before launch. Talivo does not offer escrow or guaranteed payments.",
  },
  {
    q: "Is Talivo available across Nigeria?",
    a: "Not yet. Talivo is being designed for Nigerian cities as well as remote work, but the platform has not launched anywhere. Join the early-access list to hear when it opens in your area.",
  },
  {
    q: "When will Talivo launch?",
    a: "Talivo is at an early stage and no date is being announced yet. People on the early-access list will be the first to know when it is ready to try.",
  },
];

/* --------------------------------------------------------------------------
   Audience groups
   -------------------------------------------------------------------------- */

export const workerAudience = [
  "Students",
  "Freelancers",
  "Creatives",
  "Skilled professionals",
  "Event workers",
  "Anyone after flexible short-term work",
];

export const hirerAudience = [
  "Small businesses",
  "Event planners",
  "Founders",
  "Individuals",
  "Teams that need reliable hands",
];
