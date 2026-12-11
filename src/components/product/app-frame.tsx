import { cn } from "@/lib/cn";
import {
  ChatIcon,
  CompassIcon,
  LayersIcon,
  SearchIcon,
  WalletIcon,
} from "@/components/icons";
import { Wordmark } from "@/components/ui/action";

const sidebarItems = [
  { label: "Discover", icon: CompassIcon, active: true },
  { label: "Applications", icon: LayersIcon, active: false },
  { label: "Messages", icon: ChatIcon, active: false },
  { label: "Payments", icon: WalletIcon, active: false },
];

/** Chrome around the product previews: window bar + primary navigation. */
export function AppFrame({
  children,
  className,
  avatarInitials = "DA",
}: {
  children: React.ReactNode;
  className?: string;
  avatarInitials?: string;
}) {
  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border border-line bg-card",
        "shadow-[0_1px_2px_rgba(23,25,23,0.05),0_30px_60px_-40px_rgba(23,25,23,0.55)]",
        className,
      )}
    >
      <header className="flex items-center gap-3 border-b border-line px-4 py-2.5">
        <Wordmark tone="dark" className="shrink-0" />

        <span className="hidden flex-1 items-center gap-2 rounded-full border border-line bg-paper px-3 py-1.5 text-[12px] text-subtle md:flex">
          <SearchIcon className="size-3.5" />
          Search gigs, skills or locations
        </span>

        <span className="ml-auto flex shrink-0 items-center gap-2.5">
          <span className="hidden text-[11.5px] text-subtle sm:inline">
            Lagos, NG
          </span>
          <span
            aria-hidden="true"
            className="grid size-7 place-items-center rounded-full bg-surface text-[11px] font-semibold"
          >
            {avatarInitials}
          </span>
        </span>
      </header>

      <div className="flex">
        <aside className="hidden w-[164px] shrink-0 flex-col gap-1 border-r border-line bg-paper/60 p-3 md:flex">
          {sidebarItems.map((item) => (
            <span
              key={item.label}
              className={cn(
                "flex items-center gap-2.5 rounded-md px-2.5 py-2 text-[12.5px] transition-colors",
                item.active
                  ? "bg-lime font-medium text-white"
                  : "text-subtle hover:bg-surface",
              )}
            >
              <item.icon className="size-4" />
              {item.label}
            </span>
          ))}

          <span className="mt-auto rounded-md border border-line bg-card px-2.5 py-2 text-center text-[12px] text-subtle">
            Profile · 82% complete
          </span>
        </aside>

        <div className="min-w-0 flex-1 p-3.5 sm:p-4">{children}</div>
      </div>
    </div>
  );
}
