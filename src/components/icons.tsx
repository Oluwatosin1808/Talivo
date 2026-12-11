import type { SVGProps } from "react";
import type { IconKey } from "@/lib/content";

type IconProps = SVGProps<SVGSVGElement>;

function Base({ children, ...props }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.5}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      {children}
    </svg>
  );
}

/* ---- Category icons ----------------------------------------------------- */

export function CameraIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M3 9a1.5 1.5 0 0 1 1.5-1.5h2.1a1.5 1.5 0 0 0 1.28-.73l.8-1.37A1.5 1.5 0 0 1 10.03 4.5h3.94a1.5 1.5 0 0 1 1.28.73l.8 1.37a1.5 1.5 0 0 0 1.28.73h2.1A1.5 1.5 0 0 1 21 9v8.5A1.5 1.5 0 0 1 19.5 19h-15A1.5 1.5 0 0 1 3 17.5z" />
      <circle cx="12" cy="13" r="3.25" />
    </Base>
  );
}

export function MegaphoneIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M4 10v4a1 1 0 0 0 1 1h2.2L14 19V5L7.2 9H5a1 1 0 0 0-1 1z" />
      <path d="M17.5 9.2a4 4 0 0 1 0 5.6" />
      <path d="M7.6 15v3.4a1.4 1.4 0 0 0 2.8 0V15.2" />
    </Base>
  );
}

export function CalendarIcon(props: IconProps) {
  return (
    <Base {...props}>
      <rect x="3.5" y="5" width="17" height="15" rx="1.5" />
      <path d="M3.5 9.5h17M8 3.5v3M16 3.5v3" />
      <path d="M7.5 13.5h3M7.5 16.5h6" />
    </Base>
  );
}

export function PenIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M4 20h4L20.2 7.8a2.05 2.05 0 0 0-2.9-2.9L5 16.1z" />
      <path d="M14.8 6.4l2.9 2.9" />
      <path d="M4 16.1l4 3.9" />
    </Base>
  );
}

export function TextIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M5 6.5h14M5 11h14M5 15.5h9M5 20h5.5" />
    </Base>
  );
}

export function TicketIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M4 9.2V7.5A1.5 1.5 0 0 1 5.5 6h13A1.5 1.5 0 0 1 20 7.5v1.7a2.4 2.4 0 0 0 0 5.6v1.7a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 16.5v-1.7a2.4 2.4 0 0 0 0-5.6z" />
      <path d="M14.5 6.6v1.9M14.5 11.1v1.9M14.5 15.6v1.9" />
    </Base>
  );
}

export function CodeIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M8.6 8.2 4.4 12l4.2 3.8M15.4 8.2 19.6 12l-4.2 3.8" />
      <path d="M13.4 4.8l-2.8 14.4" />
    </Base>
  );
}

export function InboxIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M4 13.2l2.2-7.1A1.2 1.2 0 0 1 7.37 5h9.26a1.2 1.2 0 0 1 1.17.94L20 13.2" />
      <path d="M4 13.2h4.1l1.2 2.1h5.4l1.2-2.1H20v4.3a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 17.5z" />
    </Base>
  );
}

export function PinIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M12 21s6.6-5.9 6.6-10.6a6.6 6.6 0 1 0-13.2 0C5.4 15.1 12 21 12 21z" />
      <circle cx="12" cy="10.4" r="2.4" />
    </Base>
  );
}

const categoryIcons = {
  camera: CameraIcon,
  megaphone: MegaphoneIcon,
  calendar: CalendarIcon,
  pen: PenIcon,
  text: TextIcon,
  ticket: TicketIcon,
  code: CodeIcon,
  inbox: InboxIcon,
  pin: PinIcon,
};

export function CategoryIcon({ name, ...props }: IconProps & { name: IconKey }) {
  const Icon = categoryIcons[name];
  return <Icon {...props} />;
}

/* ---- Interface icons ---------------------------------------------------- */

export function ArrowRightIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M4.5 12h14M13 6.5l5.5 5.5L13 17.5" />
    </Base>
  );
}

export function ArrowUpRightIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M7 17 17 7M8.5 7H17v8.5" />
    </Base>
  );
}

export function SearchIcon(props: IconProps) {
  return (
    <Base {...props}>
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" />
    </Base>
  );
}

export function StarIcon(props: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      focusable="false"
      {...props}
    >
      <path d="m12 3.6 2.5 5.3 5.6.75-4.1 3.9 1.06 5.65L12 16.4l-5.06 2.8L8 13.55l-4.1-3.9 5.6-.75z" />
    </svg>
  );
}

export function CheckIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="m5 12.5 4.5 4.5L19 7.5" />
    </Base>
  );
}

export function ClockIcon(props: IconProps) {
  return (
    <Base {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M12 7.5V12l3 1.8" />
    </Base>
  );
}

export function ChatIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M20 12.4c0 3.6-3.6 6.5-8 6.5-.9 0-1.8-.12-2.6-.35L4.6 20.2l1.3-3.4C4.4 15.6 4 14.05 4 12.4 4 8.8 7.6 5.9 12 5.9s8 2.9 8 6.5z" />
    </Base>
  );
}

export function WalletIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M4 8.5A1.5 1.5 0 0 1 5.5 7h11A1.5 1.5 0 0 1 18 8.5V9h1.5A1.5 1.5 0 0 1 21 10.5v7A1.5 1.5 0 0 1 19.5 19h-14A1.5 1.5 0 0 1 4 17.5z" />
      <path d="M18 10.5h3v4h-3a2 2 0 0 1 0-4z" />
    </Base>
  );
}

export function UserIcon(props: IconProps) {
  return (
    <Base {...props}>
      <circle cx="12" cy="8.5" r="3.75" />
      <path d="M4.75 19.5a7.25 7.25 0 0 1 14.5 0" />
    </Base>
  );
}

export function LayersIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="m12 3.8 8 4.1-8 4.1-8-4.1z" />
      <path d="m4 12.4 8 4.1 8-4.1M4 16.4l8 4.1 8-4.1" />
    </Base>
  );
}

export function CompassIcon(props: IconProps) {
  return (
    <Base {...props}>
      <circle cx="12" cy="12" r="8.5" />
      <path d="m14.9 9.1-1.6 4.2-4.2 1.6 1.6-4.2z" />
    </Base>
  );
}

export function PlusIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M12 5.5v13M5.5 12h13" />
    </Base>
  );
}

export function MinusIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M5.5 12h13" />
    </Base>
  );
}

export function MenuIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M4 7.5h16M4 12h16M4 16.5h16" />
    </Base>
  );
}

export function CloseIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="m6.5 6.5 11 11M17.5 6.5l-11 11" />
    </Base>
  );
}

export function ShieldIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M12 3.5 5 6v6c0 4.2 3 7.3 7 8.5 4-1.2 7-4.3 7-8.5V6z" />
      <path d="m9 12 2.2 2.2L15.2 10" />
    </Base>
  );
}

export function HomeIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M4.5 10.5 12 4l7.5 6.5" />
      <path d="M6.5 9.5V20h11V9.5" />
      <path d="M10 20v-5h4v5" />
    </Base>
  );
}

export function BriefcaseIcon(props: IconProps) {
  return (
    <Base {...props}>
      <rect x="3.5" y="7.5" width="17" height="12" rx="1.75" />
      <path d="M9 7.5V6a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 6v1.5" />
      <path d="M3.5 12.5h17M10.5 12.5v2h3v-2" />
    </Base>
  );
}

export function UsersIcon(props: IconProps) {
  return (
    <Base {...props}>
      <circle cx="9" cy="8.5" r="3.25" />
      <path d="M3.5 19a5.5 5.5 0 0 1 11 0" />
      <path d="M16 5.6a3.4 3.4 0 0 1 0 6.4M17.2 14.2A5.2 5.2 0 0 1 20.5 19" />
    </Base>
  );
}

export function SettingsIcon(props: IconProps) {
  return (
    <Base {...props}>
      <circle cx="12" cy="12" r="3.1" />
      <path d="M12 3.5v2.1M12 18.4v2.1M4.9 7.6l1.8 1.05M17.3 15.35l1.8 1.05M4.9 16.4l1.8-1.05M17.3 8.65l1.8-1.05" />
    </Base>
  );
}

export function LogOutIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M9.5 4.5h-4A1.5 1.5 0 0 0 4 6v12a1.5 1.5 0 0 0 1.5 1.5h4" />
      <path d="M14.5 8 19 12l-4.5 4M9 12h10" />
    </Base>
  );
}

export function BellIcon(props: IconProps) {
  return (
    <Base {...props}>
      <path d="M6 9.5a6 6 0 1 1 12 0c0 4 1.8 5.5 1.8 5.5H4.2S6 13.5 6 9.5" />
      <path d="M10.2 19a2 2 0 0 0 3.6 0" />
    </Base>
  );
}
