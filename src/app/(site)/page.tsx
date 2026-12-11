import { Audiences } from "@/components/sections/audiences";
import { Categories } from "@/components/sections/categories";
import { Faqs } from "@/components/sections/faqs";
import { FinalCta } from "@/components/sections/final-cta";
import { Hero } from "@/components/sections/hero";
import { HowItWorks } from "@/components/sections/how-it-works";
import { Marketplace } from "@/components/sections/marketplace";
import { Problem } from "@/components/sections/problem";
import { Solution } from "@/components/sections/solution";
import { Trust } from "@/components/sections/trust";
import { Waitlist } from "@/components/sections/waitlist";

export default function Home() {
  return (
    <>
      <Hero />
      <Marketplace />
      <Problem />
      <Solution />
      <HowItWorks />
      <Trust />
      <Categories />
      <Audiences />
      <Waitlist />
      <Faqs />
      <FinalCta />
    </>
  );
}
