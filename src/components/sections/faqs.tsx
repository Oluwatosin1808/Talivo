import { faqs } from "@/lib/content";
import { FaqList } from "@/components/faq-list";
import { Reveal } from "@/components/reveal";

export function Faqs() {
  return (
    <section
      id="faqs"
      className="relative border-t border-line bg-surface py-20 md:py-28"
    >
      <div className="shell">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-10">
          <Reveal className="lg:col-span-4">
            <h2 className="display-2">Questions? We’ve got answers.</h2>
            <p className="mt-5 max-w-[24rem] text-[15.5px] leading-relaxed text-muted">
              Everything here reflects where Talivo is today: an early-stage
              product on its way to launch.
            </p>
          </Reveal>

          <Reveal
            className="lg:col-span-7 lg:col-start-6"
            style={{ "--reveal-delay": "100ms" } as React.CSSProperties}
          >
            <FaqList items={faqs} />
          </Reveal>
        </div>
      </div>
    </section>
  );
}
