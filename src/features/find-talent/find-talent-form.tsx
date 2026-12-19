"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Check, CircleAlert, Send } from "lucide-react";
import { TurnstileControl } from "@/components/jobs/turnstile-control";
import { Button } from "@/components/ui/button";
import { postEnquiry } from "@/features/enquiries/client";
import { cn } from "@/lib/utils";
import type { FindTalentFormCopy } from "@/content/find-talent";

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

const STEPS = ["The role", "What you need", "Your details", "Review and send"] as const;
const LAST_STEP = STEPS.length - 1;

const employmentTypes = ["Permanent", "Contract", "Temporary or interim", "Part-time", "Graduate or early careers", "Not sure yet"];
const vacancyCounts = ["1", "2–5", "6–10", "More than 10"];
const seniorityLevels = ["Entry level", "Mid level", "Senior", "Manager or head of department", "Director or executive"];
const timelines = ["As soon as possible", "Within 1 month", "1–3 months", "More than 3 months", "Just exploring"];
const companySizes = ["1–9", "10–49", "50–249", "250–999", "1,000+"];

/** Fields checked before leaving each step, in visual order. */
const REQUIRED: { name: string; message: string }[][] = [
  [
    { name: "role", message: "Enter the role you are hiring for." },
    { name: "location", message: "Enter where the role is based." },
  ],
  [],
  [
    { name: "company", message: "Enter your company name." },
    { name: "name", message: "Enter your name." },
    { name: "email", message: "Enter your work email." },
  ],
  [{ name: "privacyConsent", message: "Tick the box so we can use these details to reply to you." }],
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const controlClasses =
  "min-h-12 w-full scroll-mt-36 rounded-md border border-border-subtle bg-surface-card px-3 py-2.5 text-body text-navy outline-none transition-colors duration-(--duration-fast) focus-visible:border-navy aria-invalid:border-error";

interface ControlProps {
  id: string;
  name: string;
  className: string;
  "aria-invalid"?: true;
  "aria-describedby"?: string;
}

interface FieldProps {
  name: string;
  label: string;
  error?: string;
  optional?: boolean;
  wide?: boolean;
  children: (props: ControlProps) => ReactNode;
}

function FieldError({ id, children }: { id: string; children: ReactNode }) {
  return (
    <p id={id} className="flex items-center gap-1.5 text-small font-semibold text-error">
      <CircleAlert aria-hidden="true" className="h-4 w-4 shrink-0" />
      {children}
    </p>
  );
}

function Field({ name, label, error, optional = false, wide = false, children }: FieldProps) {
  const id = `find-talent-${name}`;
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", wide && "sm:col-span-2")}>
      <label htmlFor={id} className="text-small font-semibold text-navy">
        {label}
        {optional && <span className="font-normal text-text-secondary"> (optional)</span>}
      </label>
      {children({
        id,
        name,
        className: controlClasses,
        ...(error ? { "aria-invalid": true, "aria-describedby": `${id}-error` } : {}),
      })}
      {error && <FieldError id={`${id}-error`}>{error}</FieldError>}
    </div>
  );
}

function Options({ values }: { values: string[] }) {
  return (
    <>
      <option value="">Select</option>
      {values.map((value) => (
        <option key={value} value={value}>
          {value}
        </option>
      ))}
    </>
  );
}

type ReadField = (name: string) => string;

function readForm(form: HTMLFormElement): ReadField {
  const data = new FormData(form);
  return (name) => String(data.get(name) ?? "").trim();
}

/** The hiring details that were filled in, for the review step and the message. */
function hiringDetails(value: ReadField): [string, string][] {
  const details: [string, string][] = [
    ["Role", value("role")],
    ["Location", value("location")],
    ["Employment type", value("employmentType")],
    ["Vacancies", value("vacancies")],
    ["Seniority", value("seniority")],
    ["Timeline", value("timeline")],
    ["Salary range", value("salary")],
    ["Must-haves", value("skills")],
  ];
  return details.filter(([, detail]) => detail);
}

/**
 * Four-step Find Talent form, per CLAUDE.md section 13 and DESIGN.md
 * section 15.3. All steps stay mounted and are only hidden, so going back
 * and forth never loses what was typed. It posts to the same
 * /api/enquiries/ route as the contact form; hiring details that have no
 * field of their own travel in the message. The security check, where this
 * site has one, loads on the last step only.
 */
export function FindTalentForm({ copy }: { copy: FindTalentFormCopy }) {
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState("");
  const [summary, setSummary] = useState<[string, string][]>([]);
  const [sending, setSending] = useState(false);
  const [sent, setSent] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileKey, setTurnstileKey] = useState(0);
  const [idempotencyKey, setIdempotencyKey] = useState<string | null>(null);
  const verifyTurnstile = useCallback((token: string) => setTurnstileToken(token), []);
  const headingRef = useRef<HTMLHeadingElement>(null);
  const moved = useRef(false);

  // Focus the new step's heading so keyboard and screen-reader users follow the change.
  useEffect(() => {
    const heading = headingRef.current;
    if (!moved.current || !heading) return;
    heading.focus({ preventScroll: true });
    // Steps differ in height, so the browser's own smooth scroll can stop short of the heading.
    const { top } = heading.getBoundingClientRect();
    if (top < 96 || top > window.innerHeight / 2) heading.scrollIntoView?.({ block: "start", behavior: "instant" });
  }, [step, sent]);

  function goTo(next: number) {
    moved.current = true;
    setErrors({});
    setFormError("");
    setTurnstileToken("");
    setStep(next);
  }

  function validate(form: HTMLFormElement, value: ReadField): boolean {
    const found: Record<string, string> = {};
    for (const { name, message } of REQUIRED[step]) {
      if (!value(name)) found[name] = message;
      else if (name === "email" && !EMAIL_PATTERN.test(value(name))) {
        found[name] = "Enter an email address in the format name@company.com.";
      }
    }
    setErrors(found);
    const first = Object.keys(found)[0];
    if (first) form.querySelector<HTMLElement>(`[name="${first}"]`)?.focus();
    return !first;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    const form = event.currentTarget;
    const value = readForm(form);
    if (!validate(form, value)) return;

    if (step < LAST_STEP) {
      setSummary(hiringDetails(value));
      goTo(step + 1);
      return;
    }

    setFormError("");
    if (TURNSTILE_SITE_KEY && !turnstileToken) {
      setFormError("Please complete the security check, then press Send brief again.");
      return;
    }

    const submissionKey = idempotencyKey ?? crypto.randomUUID();
    if (!idempotencyKey) setIdempotencyKey(submissionKey);
    const lines = hiringDetails(value).map(([label, detail]) => `${label}: ${detail}`);
    if (value("companySize")) lines.push(`Company size: ${value("companySize")}`);

    const body = new FormData();
    body.set("purpose", "hiring");
    body.set("topic", "Find Talent: hiring brief");
    for (const name of ["role", "company", "name", "email", "phone", "website"]) body.set(name, value(name));
    body.set("whatsapp", "");
    body.set("message", [...lines, "", value("context") || "(No further details given.)"].join("\n"));
    body.set("privacyConsent", value("privacyConsent") === "true" ? "true" : "false");
    body.set("turnstileToken", turnstileToken);
    body.set("idempotencyKey", submissionKey);

    setSending(true);
    const result = await postEnquiry(body);
    setSending(false);
    // A security token is single-use, so the next attempt needs a fresh check.
    setTurnstileToken("");
    setTurnstileKey((key) => key + 1);
    if (!result.ok) {
      setFormError(result.message);
      return;
    }
    moved.current = true;
    setIdempotencyKey(null);
    setSent(true);
  }

  if (sent) {
    return (
      <div className="rounded-md bg-surface-page p-6 text-navy sm:p-10">
        <span className="grid h-12 w-12 place-items-center rounded-full bg-navy text-gold">
          <Check aria-hidden="true" className="h-6 w-6" />
        </span>
        <h2 ref={headingRef} tabIndex={-1} className="mt-6 scroll-mt-40 font-display text-h2 font-bold outline-none">
          Thank you. We have your hiring brief.
        </h2>
        <p className="mt-4 text-body-lg text-text-secondary">
          An Apex HR adviser will read it and reply by email to arrange a conversation about the role.
        </p>
        <Button
          type="button"
          variant="secondary"
          className="mt-8"
          onClick={() => {
            setSent(false);
            goTo(0);
          }}
        >
          Send another role
        </Button>
      </div>
    );
  }

  return (
    <form
      noValidate
      onSubmit={handleSubmit}
      aria-label="Find Talent hiring brief"
      className="rounded-md bg-surface-page p-5 text-navy sm:p-8"
    >
      <div className="flex items-baseline justify-between gap-4">
        <h2 ref={headingRef} tabIndex={-1} className="scroll-mt-32 font-display text-h3 font-bold outline-none">
          <span className="sr-only">{`Step ${step + 1} of ${STEPS.length}: `}</span>
          {STEPS[step]}
        </h2>
        <p aria-hidden="true" className="shrink-0 text-small font-semibold text-text-secondary">
          {`Step ${step + 1} of ${STEPS.length}`}
        </p>
      </div>
      <div aria-hidden="true" className="mt-4 grid grid-cols-4 gap-1.5">
        {STEPS.map((title, index) => (
          <span key={title} className={cn("h-1 rounded-full", index <= step ? "bg-gold" : "bg-navy/15")} />
        ))}
      </div>

      <div hidden={step !== 0} className="mt-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field name="role" label="Role you are hiring for" error={errors.role} wide>
            {(props) => <input {...props} type="text" required maxLength={200} placeholder="e.g. Finance Manager" />}
          </Field>
          <Field name="location" label={copy.locationLabel} error={errors.location} wide>
            {(props) => <input {...props} type="text" required maxLength={200} placeholder={copy.locationPlaceholder} />}
          </Field>
          <Field name="employmentType" label="Employment type" optional>
            {(props) => (
              <select {...props} defaultValue="">
                <Options values={employmentTypes} />
              </select>
            )}
          </Field>
          <Field name="vacancies" label="Number of vacancies" optional>
            {(props) => (
              <select {...props} defaultValue="">
                <Options values={vacancyCounts} />
              </select>
            )}
          </Field>
        </div>
      </div>

      <div hidden={step !== 1} className="mt-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field name="seniority" label="Seniority" optional>
            {(props) => (
              <select {...props} defaultValue="">
                <Options values={seniorityLevels} />
              </select>
            )}
          </Field>
          <Field name="timeline" label="When do you need them?" optional>
            {(props) => (
              <select {...props} defaultValue="">
                <Options values={timelines} />
              </select>
            )}
          </Field>
          <Field name="salary" label="Salary range" optional wide>
            {(props) => <input {...props} type="text" maxLength={200} placeholder={copy.salaryPlaceholder} />}
          </Field>
          <Field name="skills" label="Must-have skills or experience" optional wide>
            {(props) => <textarea {...props} rows={3} maxLength={1000} className={cn(props.className, "resize-y")} />}
          </Field>
        </div>
      </div>

      <div hidden={step !== 2} className="mt-6">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Field name="company" label="Company" error={errors.company}>
            {(props) => <input {...props} type="text" required maxLength={200} autoComplete="organization" />}
          </Field>
          <Field name="companySize" label="Company size" optional>
            {(props) => (
              <select {...props} defaultValue="">
                <Options values={companySizes} />
              </select>
            )}
          </Field>
          <Field name="name" label="Your name" error={errors.name} wide>
            {(props) => <input {...props} type="text" required maxLength={160} autoComplete="name" />}
          </Field>
          <Field name="email" label="Work email" error={errors.email}>
            {(props) => <input {...props} type="email" required maxLength={254} autoComplete="email" />}
          </Field>
          <Field name="phone" label="Phone or WhatsApp" optional>
            {(props) => <input {...props} type="tel" maxLength={40} autoComplete="tel" />}
          </Field>
        </div>
      </div>

      <div hidden={step !== LAST_STEP} className="mt-6">
        <div className="flex flex-col gap-5">
          <dl className="flex flex-col gap-1.5 rounded-md border border-border-subtle bg-surface-card p-4 text-small">
            {summary.map(([label, detail]) => (
              <div key={label} className="grid grid-cols-[7.5rem_1fr] gap-3">
                <dt className="font-semibold">{label}</dt>
                <dd className="min-w-0 break-words text-text-secondary">{detail}</dd>
              </div>
            ))}
          </dl>
          <Field name="context" label="Anything else we should know?" optional>
            {(props) => (
              <textarea
                {...props}
                rows={3}
                maxLength={2000}
                placeholder={copy.contextPlaceholder}
                className={cn(props.className, "resize-y")}
              />
            )}
          </Field>
          <div className="flex flex-col gap-1.5">
            <label className="flex items-start gap-3 text-small text-text-secondary">
              <input
                type="checkbox"
                name="privacyConsent"
                value="true"
                required
                aria-invalid={errors.privacyConsent ? true : undefined}
                aria-describedby={errors.privacyConsent ? "find-talent-consent-error" : undefined}
                className="mt-0.5 h-5 w-5 shrink-0 accent-navy"
              />
              <span>
                I agree that Apex HR may use these details to respond to my enquiry in line with its{" "}
                <Link href="/privacy-policy/" className="font-semibold text-navy underline underline-offset-4">
                  privacy policy
                </Link>
                .
              </span>
            </label>
            {errors.privacyConsent && <FieldError id="find-talent-consent-error">{errors.privacyConsent}</FieldError>}
          </div>
          {step === LAST_STEP && TURNSTILE_SITE_KEY && (
            <TurnstileControl key={turnstileKey} siteKey={TURNSTILE_SITE_KEY} onVerify={verifyTurnstile} />
          )}
        </div>
      </div>

      <div className="sr-only" aria-hidden="true">
        <label htmlFor="find-talent-website">Website</label>
        <input id="find-talent-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      {formError && (
        <p role="alert" className="mt-5 text-body font-semibold text-error">
          {formError}
        </p>
      )}

      <div className="mt-6 flex items-center justify-between gap-3">
        {step > 0 ? (
          <Button type="button" variant="secondary" disabled={sending} onClick={() => goTo(step - 1)}>
            <ArrowLeft aria-hidden="true" className="h-4 w-4" />
            Back
          </Button>
        ) : (
          <p className="text-small text-text-secondary">No account needed.</p>
        )}
        <Button type="submit" disabled={sending}>
          {step < LAST_STEP ? "Continue" : sending ? "Sending…" : "Send brief"}
          {step < LAST_STEP ? (
            <ArrowRight aria-hidden="true" className="h-4 w-4" />
          ) : (
            <Send aria-hidden="true" className="h-4 w-4" />
          )}
        </Button>
      </div>
    </form>
  );
}
