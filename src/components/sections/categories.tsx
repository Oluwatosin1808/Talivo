import { categories } from "@/lib/content";
import { ArrowUpRightIcon, CategoryIcon } from "@/components/icons";
import { Reveal } from "@/components/reveal";

/** Browse by category — a strip on phones, a grid on larger screens. */
export function Categories() {
  return (
    <section className="relative border-t border-line bg-paper py-20 md:py-28">
      <div className="shell">
        <Reveal className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-[38rem]">
            <h2 className="display-2">There’s more than one way to earn.</h2>
          </div>
          <p className="max-w-[26rem] text-[15.5px] leading-relaxed text-muted">
            Browse by what you’re good at — or by what you need done. The
            range grows with the people posting on Talivo.
          </p>
        </Reveal>

        <p
          className="mt-8 text-[12.5px] text-subtle md:hidden"
          aria-hidden="true"
        >
          Scroll to browse →
        </p>

        <ul
          className="no-scrollbar -mx-5 mt-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 sm:-mx-8 sm:px-8 md:mx-0 md:grid md:grid-cols-4 md:overflow-visible md:px-0 md:pb-0"
          role="list"
        >
          {categories.map((category, index) => (
            <Reveal
              as="li"
              key={category.name}
              className="w-[230px] shrink-0 snap-start md:w-auto"
              style={
                { "--reveal-delay": `${index * 45}ms` } as React.CSSProperties
              }
            >
              <a
                href="#join-work"
                className="group flex h-full flex-col rounded-xl border border-line bg-surface p-5 transition-all duration-300 hover:-translate-y-1 hover:border-ink hover:bg-ink hover:text-paper"
                aria-label={`${category.name} — join the list to see these gigs`}
              >
                <span
                  aria-hidden="true"
                  className="grid size-10 place-items-center rounded-lg border border-line bg-card text-ink transition-colors duration-300 group-hover:border-line-dark group-hover:bg-lime group-hover:text-white"
                >
                  <CategoryIcon name={category.icon} className="size-5" />
                </span>

                <h3 className="mt-6 font-display text-[19px] leading-tight tracking-[-0.02em]">
                  {category.name}
                </h3>
                <p className="mt-2 text-[13.5px] leading-snug text-subtle transition-colors duration-300 group-hover:text-paper/65">
                  {category.hint}
                </p>

                <span
                  aria-hidden="true"
                  className="mt-5 flex items-center gap-1.5 text-[12.5px] text-subtle transition-colors duration-300 group-hover:text-lavender-soft"
                >
                  See gigs
                  <ArrowUpRightIcon className="size-3.5" />
                </span>
              </a>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}
