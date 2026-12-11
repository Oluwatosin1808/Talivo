"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";

import { ConvexError } from "convex/values";
import { useMutation, useQuery } from "convex/react";

import { ArrowRightIcon, CheckIcon, UsersIcon, BriefcaseIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/field";
import { cn } from "@/lib/cn";
import { categories } from "@/lib/content";
import { api } from "../../../convex/_generated/api";

type Role = "worker" | "client" | "both";

const roleOptions: {
  value: Role;
  title: string;
  body: string;
  icon: typeof BriefcaseIcon;
}[] = [
  {
    value: "worker",
    title: "Find work",
    body: "Apply for gigs and get paid for the work you deliver.",
    icon: BriefcaseIcon,
  },
  {
    value: "client",
    title: "Hire people",
    body: "Post gigs, review applicants and manage the work.",
    icon: UsersIcon,
  },
  {
    value: "both",
    title: "Both",
    body: "Find work and hire people from one account.",
    icon: CheckIcon,
  },
];

function splitList(value: string) {
  return value
    .split(",")
    .map((item) => item.trim())
    .filter(Boolean);
}

export function OnboardingForm() {
  const me = useQuery(api.users.currentUser);
  const completeOnboarding = useMutation(api.onboarding.completeOnboarding);
  const router = useRouter();

  const [role, setRole] = useState<Role | null>(null);
  const [name, setName] = useState("");
  const [location, setLocation] = useState("");
  const [phone, setPhone] = useState("");
  const [headline, setHeadline] = useState("");
  const [bio, setBio] = useState("");
  const [skills, setSkills] = useState("");
  const [workerCategories, setWorkerCategories] = useState<string[]>([]);
  const [availability, setAvailability] = useState("Part-time");
  const [yearsExperience, setYearsExperience] = useState("");
  const [portfolioUrl, setPortfolioUrl] = useState("");
  const [companyName, setCompanyName] = useState("");
  const [companyType, setCompanyType] = useState("");
  const [website, setWebsite] = useState("");
  const [hireCategories, setHireCategories] = useState<string[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [pending, setPending] = useState(false);
  const [hydrated, setHydrated] = useState(false);

  // Prefill once the account loads, without overwriting anything the person
  // has already typed.
  if (!hydrated && me) {
    setHydrated(true);
    setRole(me.role);
    setName(me.name ?? "");
    setLocation(me.location ?? "");
    setPhone(me.phone ?? "");
    setHeadline(me.headline ?? "");
    setBio(me.bio ?? "");
    setSkills(me.workerProfile?.skills.join(", ") ?? "");
    setWorkerCategories(me.workerProfile?.categories ?? []);
    setAvailability(me.workerProfile?.availability ?? "Part-time");
    setYearsExperience(
      me.workerProfile?.yearsExperience !== undefined
        ? String(me.workerProfile.yearsExperience)
        : "",
    );
    setPortfolioUrl(me.workerProfile?.portfolioUrl ?? "");
    setCompanyName(me.clientProfile?.companyName ?? "");
    setCompanyType(me.clientProfile?.companyType ?? "");
    setWebsite(me.clientProfile?.website ?? "");
    setHireCategories(me.clientProfile?.hireCategories ?? []);
  }

  const isWorker = role === "worker" || role === "both";
  const isClient = role === "client" || role === "both";
  const categoryNames = useMemo(() => categories.map((item) => item.name), []);

  function toggle(list: string[], setList: (value: string[]) => void, value: string) {
    setList(
      list.includes(value) ? list.filter((item) => item !== value) : [...list, value],
    );
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (role === null) {
      setError("Choose how you want to use Talivo.");
      return;
    }
    if (name.trim().length < 2) {
      setError("Enter your full name.");
      return;
    }
    if (isWorker && splitList(skills).length === 0) {
      setError("Add at least one skill.");
      return;
    }
    if (isClient && hireCategories.length === 0) {
      setError("Choose at least one category you might hire for.");
      return;
    }

    setPending(true);
    try {
      await completeOnboarding({
        name: name.trim(),
        role,
        location: location.trim() || undefined,
        phone: phone.trim() || undefined,
        headline: headline.trim() || undefined,
        bio: bio.trim() || undefined,
        skills: isWorker ? splitList(skills) : undefined,
        categories: isWorker ? workerCategories : undefined,
        availability: isWorker ? availability : undefined,
        portfolioUrl: isWorker ? portfolioUrl.trim() || undefined : undefined,
        yearsExperience:
          isWorker && yearsExperience !== ""
            ? Number(yearsExperience)
            : undefined,
        companyName: isClient ? companyName.trim() || undefined : undefined,
        companyType: isClient ? companyType.trim() || undefined : undefined,
        website: isClient ? website.trim() || undefined : undefined,
        hireCategories: isClient ? hireCategories : undefined,
      });
      router.replace("/app");
      router.refresh();
    } catch (caught) {
      if (caught instanceof ConvexError) {
        const data = caught.data as
          | { message?: unknown }
          | string
          | undefined;
        if (typeof data === "string") {
          setError(data);
        } else if (data && typeof data.message === "string") {
          setError(data.message);
        } else {
          setError("We couldn't save your details. Check the fields and try again.");
        }
      } else {
        setError("We couldn't save your details. Please try again.");
      }
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} className="space-y-9" noValidate>
      <section>
        <h2 className="text-[15px] font-semibold text-ink">How will you use Talivo?</h2>
        <div className="mt-3 grid gap-3 sm:grid-cols-3">
          {roleOptions.map(({ value, title, body, icon: Icon }) => {
            const active = role === value;
            return (
              <button
                key={value}
                type="button"
                onClick={() => setRole(value)}
                aria-pressed={active}
                className={cn(
                  "rounded-card border p-4 text-left transition-colors",
                  active
                    ? "border-primary bg-violet-soft"
                    : "border-muted/50 bg-surface hover:border-primary/60",
                )}
              >
                <Icon
                  className={cn(
                    "size-5",
                    active ? "text-primary" : "text-muted",
                  )}
                />
                <p className="mt-3 text-[14px] font-medium text-ink">{title}</p>
                <p className="mt-1 text-[12.5px] leading-relaxed text-muted">{body}</p>
              </button>
            );
          })}
        </div>
      </section>

      <section className="grid gap-5 sm:grid-cols-2">
        <Field id="onboarding-name" label="Full name">
          <Input
            id="onboarding-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            autoComplete="name"
            required
            maxLength={80}
            disabled={pending}
          />
        </Field>
        <Field id="onboarding-location" label="Location" optional>
          <Input
            id="onboarding-location"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            autoComplete="address-level2"
            placeholder="Lagos, Nigeria"
            maxLength={80}
            disabled={pending}
          />
        </Field>
        <Field id="onboarding-phone" label="Phone number" optional>
          <Input
            id="onboarding-phone"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            autoComplete="tel"
            inputMode="tel"
            placeholder="+234 800 000 0000"
            maxLength={32}
            disabled={pending}
          />
        </Field>
        <Field
          id="onboarding-headline"
          label="Headline"
          hint="A short line people see on your profile."
          optional
        >
          <Input
            id="onboarding-headline"
            value={headline}
            onChange={(event) => setHeadline(event.target.value)}
            placeholder="Photographer and retoucher"
            maxLength={120}
            disabled={pending}
          />
        </Field>
      </section>

      <section>
        <Field
          id="onboarding-bio"
          label="About you"
          hint="What you do, how you work, and what people should know."
          optional
        >
          <Textarea
            id="onboarding-bio"
            value={bio}
            onChange={(event) => setBio(event.target.value)}
            maxLength={600}
            disabled={pending}
          />
        </Field>
      </section>

      {isWorker ? (
        <section className="space-y-5 rounded-card border border-muted/30 bg-surface p-5">
          <h2 className="text-[15px] font-semibold text-ink">Your work</h2>
          <Field
            id="onboarding-skills"
            label="Skills"
            hint="Separate each skill with a comma."
          >
            <Input
              id="onboarding-skills"
              value={skills}
              onChange={(event) => setSkills(event.target.value)}
              placeholder="Event photography, lighting, photo editing"
              disabled={pending}
            />
          </Field>

          <fieldset>
            <legend className="text-[13.5px] font-medium text-ink">
              Categories you work in
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {categoryNames.map((category) => {
                const active = workerCategories.includes(category);
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      toggle(workerCategories, setWorkerCategories, category)
                    }
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-[12.5px] transition-colors",
                      active
                        ? "border-primary bg-primary text-white"
                        : "border-muted/60 bg-surface text-subtle hover:border-primary/60",
                    )}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="onboarding-availability" label="Availability">
              <Select
                id="onboarding-availability"
                value={availability}
                onChange={(event) => setAvailability(event.target.value)}
                disabled={pending}
              >
                <option>Full-time</option>
                <option>Part-time</option>
                <option>Weekends</option>
                <option>Evenings</option>
                <option>On request</option>
              </Select>
            </Field>
            <Field id="onboarding-years" label="Years of experience" optional>
              <Input
                id="onboarding-years"
                type="number"
                min={0}
                max={60}
                value={yearsExperience}
                onChange={(event) => setYearsExperience(event.target.value)}
                disabled={pending}
              />
            </Field>
          </div>

          <Field
            id="onboarding-portfolio"
            label="Portfolio or work link"
            hint="A full URL starting with https://"
            optional
          >
            <Input
              id="onboarding-portfolio"
              type="url"
              value={portfolioUrl}
              onChange={(event) => setPortfolioUrl(event.target.value)}
              placeholder="https://"
              disabled={pending}
            />
          </Field>
        </section>
      ) : null}

      {isClient ? (
        <section className="space-y-5 rounded-card border border-muted/30 bg-surface p-5">
          <h2 className="text-[15px] font-semibold text-ink">Your hiring</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            <Field id="onboarding-company" label="Company or team name" optional>
              <Input
                id="onboarding-company"
                value={companyName}
                onChange={(event) => setCompanyName(event.target.value)}
                autoComplete="organization"
                maxLength={80}
                disabled={pending}
              />
            </Field>
            <Field id="onboarding-company-type" label="What do you do?" optional>
              <Input
                id="onboarding-company-type"
                value={companyType}
                onChange={(event) => setCompanyType(event.target.value)}
                placeholder="Agency, startup, restaurant…"
                maxLength={60}
                disabled={pending}
              />
            </Field>
          </div>

          <fieldset>
            <legend className="text-[13.5px] font-medium text-ink">
              Categories you might hire for
            </legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {categoryNames.map((category) => {
                const active = hireCategories.includes(category);
                return (
                  <button
                    key={category}
                    type="button"
                    aria-pressed={active}
                    onClick={() =>
                      toggle(hireCategories, setHireCategories, category)
                    }
                    className={cn(
                      "rounded-full border px-3 py-1.5 text-[12.5px] transition-colors",
                      active
                        ? "border-primary bg-primary text-white"
                        : "border-muted/60 bg-surface text-subtle hover:border-primary/60",
                    )}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <Field
            id="onboarding-website"
            label="Website"
            hint="A full URL starting with https://"
            optional
          >
            <Input
              id="onboarding-website"
              type="url"
              value={website}
              onChange={(event) => setWebsite(event.target.value)}
              placeholder="https://"
              disabled={pending}
            />
          </Field>
        </section>
      ) : null}

      {error ? (
        <p
          role="alert"
          className="rounded-field border border-danger/20 bg-danger/5 px-3.5 py-2.5 text-[13.5px] text-danger"
        >
          {error}
        </p>
      ) : null}

      <Button type="submit" size="lg" loading={pending} className="w-full sm:w-auto">
        Finish setup
        <ArrowRightIcon className="size-4" />
      </Button>
    </form>
  );
}
