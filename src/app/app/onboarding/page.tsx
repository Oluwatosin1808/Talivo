import type { Metadata } from "next";

import { OnboardingForm } from "@/components/app/onboarding-form";
import { PageHeader } from "@/components/app/page-header";

export const metadata: Metadata = {
  title: "Your details",
};

export default function OnboardingPage() {
  return (
    <div className="space-y-8">
      <PageHeader
        title="Your details"
        description="Tell us who you are and how you use Talivo. Changes save to your profile straight away."
      />
      <OnboardingForm />
    </div>
  );
}
