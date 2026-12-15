"use client";

import { useCallback, useState, type FormEvent } from "react";
import Link from "next/link";
import { Send } from "lucide-react";
import { TurnstileControl } from "@/components/jobs/turnstile-control";
import { postEnquiry } from "@/features/enquiries/client";
import { cn } from "@/lib/utils";
import type { TrainingAudience } from "@/config/training";

interface TrainingEnquiryFormProps {
  audience: TrainingAudience;
  /** Programme names offered in the "interested in" list. */
  programmeOptions: string[];
  /** Pre-selected programme, when the form sits on a programme page. */
  defaultProgramme?: string;
}

const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";

const inputClasses =
  "rounded-md border border-border-subtle bg-surface-page px-3 py-2.5 text-body text-navy outline-none transition-colors duration-(--duration-fast) focus-visible:border-navy";

const corporateSizes = ["1–9", "10–49", "50–249", "250–999", "1,000+"];
const corporateFormats = ["At our premises", "At a venue", "Online", "A mix", "Not sure yet"];
const professionalFormats = ["Online", "In person", "Either", "Not sure yet"];

function Field({ id, label, children, wide = false }: { id: string; label: string; children: React.ReactNode; wide?: boolean }) {
  return (
    <div className={cn("flex flex-col gap-1.5", wide && "sm:col-span-2")}>
      <label htmlFor={id} className="text-small font-semibold text-navy">
        {label}
      </label>
      {children}
    </div>
  );
}

/**
 * Enquiry form for the UK training pages. Like the site's contact form
 * (src/components/content/contact-enquiry-form.tsx), submitting sends the
 * enquiry to /api/enquiries/, which saves it in WordPress and emails Apex
 * HR. Corporate and professional versions ask for the fields listed in
 * docs/TRAINING-UK.md; the extra fields travel in the message.
 */
export function TrainingEnquiryForm({ audience, programmeOptions, defaultProgramme }: TrainingEnquiryFormProps) {
  const [status, setStatus] = useState<{ kind: "sent" | "error"; text: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileKey, setTurnstileKey] = useState(0);
  const [idempotencyKey, setIdempotencyKey] = useState<string | null>(null);
  const verifyTurnstile = useCallback((token: string) => setTurnstileToken(token), []);
  const isCorporate = audience === "corporate";
  const idPrefix = `training-${audience}`;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    setStatus(null);
    if (!turnstileToken) {
      setStatus({ kind: "error", text: "Please complete the security check, then press the button again." });
      return;
    }

    const form = event.currentTarget;
    const data = new FormData(form);
    const value = (name: string) => String(data.get(name) ?? "").trim();
    const programme = value("programme");

    const details = isCorporate
      ? [
          "Enquiry type: Corporate training (UK)",
          `Programme: ${programme}`,
          value("industry") && `Industry: ${value("industry")}`,
          value("employees") && `Number of employees: ${value("employees")}`,
          value("format") && `Preferred delivery: ${value("format")}`,
          value("timing") && `Proposed timing: ${value("timing")}`,
        ]
      : [
          "Enquiry type: Exam preparation (UK)",
          `Programme: ${programme}`,
          value("level") && `Level or papers: ${value("level")}`,
          value("format") && `Preferred format: ${value("format")}`,
          value("start") && `Preferred start: ${value("start")}`,
        ];
    const message = [...details.filter((line): line is string => Boolean(line)), "", value("message") || "(No further details given.)"].join("\n");

    const submissionKey = idempotencyKey ?? crypto.randomUUID();
    if (!idempotencyKey) setIdempotencyKey(submissionKey);
    const body = new FormData();
    body.set("purpose", "training");
    body.set("topic", isCorporate ? `Training proposal: ${programme}` : `Exam preparation: ${programme}`);
    body.set("name", value("name"));
    body.set("email", value("email"));
    body.set("phone", value("phone"));
    body.set("whatsapp", "");
    body.set("company", isCorporate ? value("organisation") : "");
    body.set("role", isCorporate ? value("jobTitle") : "");
    body.set("message", message);
    body.set("website", value("website"));
    body.set("privacyConsent", data.get("privacyConsent") === "true" ? "true" : "false");
    body.set("turnstileToken", turnstileToken);
    body.set("idempotencyKey", submissionKey);

    setSending(true);
    const result = await postEnquiry(body);
    setSending(false);
    setTurnstileToken("");
    setTurnstileKey((key) => key + 1);
    if (!result.ok) {
      setStatus({ kind: "error", text: result.message });
      return;
    }
    setStatus({ kind: "sent", text: "Thank you. Your enquiry has been sent to Apex HR, and we'll reply by email." });
    form.reset();
    setIdempotencyKey(null);
  }

  return (
    <form
      onSubmit={handleSubmit}
      onFocusCapture={() => setEngaged(true)}
      className="flex flex-col gap-6 rounded-md border border-border-subtle bg-surface-card p-6 sm:p-8"
    >
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Field id={`${idPrefix}-programme`} label="Programme" wide>
          <select
            id={`${idPrefix}-programme`}
            name="programme"
            defaultValue={defaultProgramme ?? programmeOptions[0]}
            className={inputClasses}
          >
            {programmeOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
            <option value="Not sure yet">Not sure yet</option>
          </select>
        </Field>

        {isCorporate && (
          <>
            <Field id={`${idPrefix}-organisation`} label="Organisation">
              <input id={`${idPrefix}-organisation`} name="organisation" type="text" required autoComplete="organization" className={inputClasses} />
            </Field>
            <Field id={`${idPrefix}-industry`} label="Industry">
              <input id={`${idPrefix}-industry`} name="industry" type="text" placeholder="e.g. Professional services, Healthcare" className={inputClasses} />
            </Field>
          </>
        )}

        <Field id={`${idPrefix}-name`} label="Your name">
          <input id={`${idPrefix}-name`} name="name" type="text" required autoComplete="name" className={inputClasses} />
        </Field>

        {isCorporate ? (
          <>
            <Field id={`${idPrefix}-job-title`} label="Your job title">
              <input id={`${idPrefix}-job-title`} name="jobTitle" type="text" autoComplete="organization-title" className={inputClasses} />
            </Field>
            <Field id={`${idPrefix}-employees`} label="Number of employees">
              <select id={`${idPrefix}-employees`} name="employees" defaultValue="" className={inputClasses}>
                <option value="">Select</option>
                {corporateSizes.map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </Field>
            <Field id={`${idPrefix}-format`} label="Preferred delivery">
              <select id={`${idPrefix}-format`} name="format" defaultValue="" className={inputClasses}>
                <option value="">Select</option>
                {corporateFormats.map((format) => (
                  <option key={format} value={format}>
                    {format}
                  </option>
                ))}
              </select>
            </Field>
            <Field id={`${idPrefix}-timing`} label="Proposed timing">
              <input id={`${idPrefix}-timing`} name="timing" type="text" placeholder="e.g. Q2 2027" className={inputClasses} />
            </Field>
          </>
        ) : (
          <>
            <Field id={`${idPrefix}-level`} label="Level or papers">
              <input id={`${idPrefix}-level`} name="level" type="text" placeholder="e.g. SHRM-CP, ACCA Applied Skills" className={inputClasses} />
            </Field>
            <Field id={`${idPrefix}-format`} label="Preferred format">
              <select id={`${idPrefix}-format`} name="format" defaultValue="" className={inputClasses}>
                <option value="">Select</option>
                {professionalFormats.map((format) => (
                  <option key={format} value={format}>
                    {format}
                  </option>
                ))}
              </select>
            </Field>
            <Field id={`${idPrefix}-start`} label="When would you like to start?">
              <input id={`${idPrefix}-start`} name="start" type="text" placeholder="e.g. Next month" className={inputClasses} />
            </Field>
          </>
        )}

        <Field id={`${idPrefix}-email`} label={isCorporate ? "Business email" : "Email address"}>
          <input id={`${idPrefix}-email`} name="email" type="email" required autoComplete="email" className={inputClasses} />
        </Field>
        <Field id={`${idPrefix}-phone`} label={isCorporate ? "Phone number" : "Phone or WhatsApp"}>
          <input id={`${idPrefix}-phone`} name="phone" type="tel" autoComplete="tel" className={inputClasses} />
        </Field>

        <Field id={`${idPrefix}-message`} label={isCorporate ? "What do your teams need?" : "Anything else we should know?"} wide>
          <textarea id={`${idPrefix}-message`} name="message" rows={4} className={cn(inputClasses, "resize-y")} />
        </Field>
      </div>

      <label className="flex items-start gap-3 text-small text-text-secondary">
        <input type="checkbox" name="privacyConsent" value="true" required className="mt-1 h-4 w-4 shrink-0 accent-navy" />
        <span>
          I agree that Apex HR may use these details to respond to my enquiry in line with its{" "}
          <Link href="/privacy-policy/" className="font-semibold text-navy underline underline-offset-4">
            privacy policy
          </Link>
          .
        </span>
      </label>

      {engaged && <TurnstileControl key={turnstileKey} siteKey={TURNSTILE_SITE_KEY} onVerify={verifyTurnstile} />}

      <div className="sr-only" aria-hidden="true">
        <label htmlFor={`${idPrefix}-website`}>Website</label>
        <input id={`${idPrefix}-website`} name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <button
        type="submit"
        disabled={sending}
        className="inline-flex w-fit items-center gap-2 rounded-full bg-gold px-6 py-3 text-body font-bold text-navy transition-transform duration-(--duration-fast) hover:scale-[1.02] disabled:cursor-wait disabled:opacity-70"
      >
        {sending ? "Sending…" : isCorporate ? "Request a training proposal" : "Send my enquiry"}
        <Send aria-hidden="true" className="h-4 w-4" />
      </button>

      <div aria-live="polite" className="min-h-6">
        {status && (
          <p
            role={status.kind === "error" ? "alert" : "status"}
            className={cn("text-body", status.kind === "error" ? "text-error" : "font-semibold text-navy")}
          >
            {status.text}
          </p>
        )}
      </div>
    </form>
  );
}
