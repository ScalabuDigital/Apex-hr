"use client";

import { useCallback, useState, type ChangeEvent, type FormEvent } from "react";
import Link from "next/link";
import { Send } from "lucide-react";
import { TurnstileControl } from "@/components/jobs/turnstile-control";
import { postEnquiry } from "@/features/enquiries/client";
import { cn } from "@/lib/utils";
import { StaggerContainer, StaggerItem } from "@/components/motion/stagger";

const MAX_CV_SIZE_BYTES = 5 * 1024 * 1024;
const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? "";
const ACCEPTED_CV_EXTENSIONS = [".pdf", ".doc", ".docx"];

type PurposeId = "hiring" | "hr-support" | "candidate";

interface PurposeOption {
  id: PurposeId;
  label: string;
  legendReason: string;
  defaultTopic: string;
}

const purposeOptions: PurposeOption[] = [
  { id: "hiring", label: "I need to hire", legendReason: "Hiring support", defaultTopic: "Recruitment & talent acquisition" },
  { id: "hr-support", label: "I need HR support", legendReason: "HR support", defaultTopic: "Outsourced HR support" },
  { id: "candidate", label: "I'm a candidate", legendReason: "Candidate enquiry", defaultTopic: "Candidate support" },
];

const roleFieldByPurpose: Record<PurposeId, { label: string; placeholder: string } | null> = {
  hiring: { label: "Role you are hiring for", placeholder: "e.g. HR Manager, Software Engineer" },
  "hr-support": null,
  candidate: { label: "Role you are applying for", placeholder: "e.g. HR Manager, Software Engineer" },
};

const topicOptions = [
  "Recruitment & talent acquisition",
  "Outsourced HR support",
  "Employment law & employee relations",
  "Compensation, reward & benefits",
  "Learning & leadership development",
  "Strategic HR & workforce advisory",
  "Candidate support",
];

const inputClasses =
  "rounded-md border border-border-subtle bg-surface-page px-3 py-2.5 text-body text-navy outline-none transition-colors duration-(--duration-fast) focus-visible:border-navy";

/**
 * Contact page enquiry form, adapted from the approved reference layout,
 * also embedded (via FaqWithContactForm) beside every other FAQ section
 * site-wide. The purpose tabs are genuine client-side behaviour (they
 * change the default topic, show/hide the Company field, and swap or hide
 * the Role field's label — "Role you are hiring for" for I need to hire,
 * "Role you are applying for" for I'm a candidate, hidden entirely for I
 * need HR support, where neither framing fits).
 *
 * Submitting posts the enquiry to /api/enquiries/, which checks Turnstile
 * and forwards it to the WordPress plugin; the plugin saves it and emails
 * Apex HR. The visitor's own email app is never involved. A candidate's
 * optional CV travels with the enquiry and is stored privately. The
 * Turnstile check loads only once the visitor starts filling the form in,
 * because this form is embedded on many pages.
 *
 * The form's fields reveal progressively from top to bottom on first
 * scroll into view (StaggerContainer/StaggerItem, site-wide "Layered Rise
 * and Reveal" system) — purely a one-time entrance. Fields that appear
 * later from user interaction (switching purpose, e.g. the CV upload
 * field) render immediately visible rather than re-playing that entrance,
 * since they're a direct response to a click, not a scroll event.
 *
 * `short` (blog articles) asks only for what an adviser needs to reply:
 * the WhatsApp, hiring role and topic fields are left out, and the
 * article's own subject is sent as the topic instead.
 */
interface ContactEnquiryFormProps {
  short?: boolean;
  purpose?: Exclude<PurposeId, "candidate">;
  topic?: string;
}

export function ContactEnquiryForm({ short = false, purpose = "hiring", topic: subject }: ContactEnquiryFormProps = {}) {
  const topicFor = (option: PurposeOption) =>
    subject && option.id !== "candidate" ? subject : option.defaultTopic;
  const initialPurpose = purposeOptions.find((option) => option.id === purpose) ?? purposeOptions[0];
  const [purposeId, setPurposeId] = useState<PurposeId>(initialPurpose.id);
  const [topic, setTopic] = useState(topicFor(initialPurpose));
  const [status, setStatus] = useState<{ kind: "sent" | "error"; text: string } | null>(null);
  const [sending, setSending] = useState(false);
  const [engaged, setEngaged] = useState(false);
  const [turnstileToken, setTurnstileToken] = useState("");
  const [turnstileKey, setTurnstileKey] = useState(0);
  const [idempotencyKey, setIdempotencyKey] = useState<string | null>(null);
  const verifyTurnstile = useCallback((token: string) => setTurnstileToken(token), []);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [cvError, setCvError] = useState<string | null>(null);

  const activePurpose = purposeOptions.find((option) => option.id === purposeId) ?? purposeOptions[0];
  const showCompany = purposeId !== "candidate";
  const showCvUpload = purposeId === "candidate";
  const roleField = short && purposeId !== "candidate" ? null : roleFieldByPurpose[purposeId];

  function selectPurpose(option: PurposeOption) {
    setPurposeId(option.id);
    setTopic(topicFor(option));
    if (option.id !== "candidate") {
      setCvFile(null);
      setCvError(null);
    }
  }

  function handleCvChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0] ?? null;
    if (!file) {
      setCvFile(null);
      setCvError(null);
      return;
    }

    const hasAcceptedExtension = ACCEPTED_CV_EXTENSIONS.some((extension) =>
      file.name.toLowerCase().endsWith(extension),
    );
    if (!hasAcceptedExtension) {
      setCvFile(null);
      setCvError("Please upload a PDF, DOC or DOCX file.");
      event.target.value = "";
      return;
    }
    if (file.size > MAX_CV_SIZE_BYTES) {
      setCvFile(null);
      setCvError("That file is larger than 5 MB. Please upload a smaller file.");
      event.target.value = "";
      return;
    }

    setCvFile(file);
    setCvError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (sending) return;
    setStatus(null);
    if (!turnstileToken) {
      setStatus({ kind: "error", text: "Please complete the security check, then press Send again." });
      return;
    }

    const form = event.currentTarget;
    const data = new FormData(form);
    const submissionKey = idempotencyKey ?? crypto.randomUUID();
    if (!idempotencyKey) setIdempotencyKey(submissionKey);

    const body = new FormData();
    body.set("purpose", purposeId);
    body.set("topic", topic);
    for (const field of ["name", "email", "phone", "whatsapp", "message", "website"]) {
      body.set(field, String(data.get(field) ?? "").trim());
    }
    body.set("role", roleField ? String(data.get("role") ?? "").trim() : "");
    body.set("company", showCompany ? String(data.get("company") ?? "").trim() : "");
    if (showCvUpload && cvFile) body.set("cv", cvFile, cvFile.name);
    body.set("privacyConsent", data.get("privacyConsent") === "true" ? "true" : "false");
    body.set("turnstileToken", turnstileToken);
    body.set("idempotencyKey", submissionKey);

    setSending(true);
    try {
      const result = await postEnquiry(body);
      if (!result.ok) {
        setStatus({ kind: "error", text: result.message });
        // A Turnstile token is single-use, so ask for a fresh check before retrying.
        setTurnstileToken("");
        setTurnstileKey((key) => key + 1);
        return;
      }
      setStatus({ kind: "sent", text: "Thank you. Your enquiry has been sent to Apex HR, and we'll reply by email." });
      form.reset();
      selectPurpose(activePurpose);
      setCvFile(null);
      setIdempotencyKey(null);
      setTurnstileToken("");
      setTurnstileKey((key) => key + 1);
    } finally {
      setSending(false);
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      onFocusCapture={() => setEngaged(true)}
      className="rounded-md border border-border-subtle bg-surface-card p-6 sm:p-8"
    >
      <StaggerContainer className="flex flex-col gap-6">
      <StaggerItem as="fieldset" className="flex flex-col gap-3">
        <legend className="text-body-lg font-semibold text-navy">I&apos;m contacting Apex HR because&hellip;</legend>
        <div role="group" aria-label="Reason for enquiry" className="flex flex-wrap gap-2">
          {purposeOptions.map((option) => {
            const isActive = option.id === purposeId;
            return (
              <button
                key={option.id}
                type="button"
                aria-pressed={isActive}
                onClick={() => selectPurpose(option)}
                className={cn(
                  "rounded-full border px-4 py-2 text-small font-semibold transition-colors duration-(--duration-fast)",
                  isActive
                    ? "border-navy bg-navy text-white"
                    : "border-border-subtle bg-surface-page text-navy hover:border-navy",
                )}
              >
                {option.label}
              </button>
            );
          })}
        </div>
      </StaggerItem>

      <StaggerItem as="div" className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="contact-name" className="text-small font-semibold text-navy">
            Your name
          </label>
          <input id="contact-name" name="name" type="text" autoComplete="name" required placeholder="Full name" className={inputClasses} />
        </div>

        {roleField && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="contact-role" className="text-small font-semibold text-navy">
              {roleField.label}
            </label>
            <input
              id="contact-role"
              name="role"
              type="text"
              placeholder={roleField.placeholder}
              className={inputClasses}
            />
          </div>
        )}

        {showCompany && (
          <div className="flex flex-col gap-1.5">
            <label htmlFor="contact-company" className="text-small font-semibold text-navy">
              Company
            </label>
            <input id="contact-company" name="company" type="text" autoComplete="organization" placeholder="Organisation name" className={inputClasses} />
          </div>
        )}

        {showCvUpload && (
          <div className="flex flex-col gap-1.5 sm:col-span-2">
            <label htmlFor="contact-cv" className="text-small font-semibold text-navy">
              Upload your CV <span className="font-normal text-text-secondary">(optional)</span>
            </label>
            <input
              id="contact-cv"
              name="cv"
              type="file"
              accept=".pdf,.doc,.docx"
              onChange={handleCvChange}
              aria-describedby="contact-cv-hint"
              className={cn(
                inputClasses,
                "file:mr-3 file:rounded-full file:border-0 file:bg-navy file:px-4 file:py-2 file:text-small file:font-semibold file:text-white",
              )}
            />
            <p id="contact-cv-hint" className="text-small text-text-secondary">
              PDF, DOC or DOCX, up to 5 MB. It is sent with your enquiry and stored privately.
            </p>
            {cvError && (
              <p role="alert" className="text-small text-error">
                {cvError}
              </p>
            )}
          </div>
        )}

        <div className="flex flex-col gap-1.5">
          <label htmlFor="contact-email" className="text-small font-semibold text-navy">
            Email address
          </label>
          <input id="contact-email" name="email" type="email" autoComplete="email" required placeholder="you@company.com" className={inputClasses} />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="contact-phone" className="text-small font-semibold text-navy">
            Phone number{short && <span className="font-normal text-text-secondary"> (optional)</span>}
          </label>
          <input id="contact-phone" name="phone" type="tel" autoComplete="tel" placeholder="Your preferred number" className={inputClasses} />
        </div>

        {!short && <div className="flex flex-col gap-1.5">
          <label htmlFor="contact-whatsapp" className="text-small font-semibold text-navy">
            WhatsApp number
          </label>
          <input
            id="contact-whatsapp"
            name="whatsapp"
            type="tel"
            placeholder="If different from your phone number"
            className={inputClasses}
          />
        </div>}

        {!short && <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor="contact-topic" className="text-small font-semibold text-navy">
            How can we help?
          </label>
          <select
            id="contact-topic"
            name="topic"
            value={topic}
            onChange={(event) => setTopic(event.target.value)}
            className={inputClasses}
          >
            {topicOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>}

        <div className="flex flex-col gap-1.5 sm:col-span-2">
          <label htmlFor="contact-message" className="text-small font-semibold text-navy">
            A little context
          </label>
          <textarea
            id="contact-message"
            name="message"
            required
            rows={4}
            placeholder="Tell us about the challenge, role or support you need&hellip;"
            className={cn(inputClasses, "resize-y")}
          />
        </div>
      </StaggerItem>

      <StaggerItem as="div">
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
      </StaggerItem>

      {engaged && (
        <div>
          <TurnstileControl key={turnstileKey} siteKey={TURNSTILE_SITE_KEY} onVerify={verifyTurnstile} />
        </div>
      )}

      <div className="sr-only" aria-hidden="true">
        <label htmlFor="contact-website">Website</label>
        <input id="contact-website" name="website" tabIndex={-1} autoComplete="off" />
      </div>

      <StaggerItem as="div">
        <button
          type="submit"
          disabled={sending}
          className="inline-flex w-fit items-center gap-2 rounded-full bg-gold px-6 py-3 text-body font-bold text-navy transition-transform duration-(--duration-fast) hover:scale-[1.02] disabled:cursor-wait disabled:opacity-70"
        >
          {sending ? "Sending…" : "Send my enquiry"}
          <Send aria-hidden="true" className="h-4 w-4" />
        </button>
      </StaggerItem>
      </StaggerContainer>

      <div aria-live="polite" className="mt-4 min-h-6">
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
