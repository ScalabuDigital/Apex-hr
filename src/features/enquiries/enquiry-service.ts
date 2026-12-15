import { z } from "zod";
import { siteConfig } from "@/config/site";
import { validateCvFile } from "@/features/jobs/application-validation";
import { ApplicationServiceError, getWordPressEndpoint, verifyTurnstile } from "@/features/jobs/application-service";

/**
 * Website enquiries (contact and training forms). The browser posts here;
 * this server validates the submission, checks Turnstile, and forwards it to
 * the WordPress plugin, which saves it and emails Apex HR. Nothing is sent
 * from the visitor's own email app.
 */

export const ENQUIRY_CONSENT_VERSION = "website-enquiry-v1";
export const ENQUIRY_PURPOSES = ["hiring", "hr-support", "candidate", "training"] as const;
export type EnquiryPurpose = (typeof ENQUIRY_PURPOSES)[number];

/** Which Apex HR website this deployment is. The UK site is "uk". */
export const ENQUIRY_SITE = "uk" as const;

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const UTM_FIELDS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"] as const;
const UNAVAILABLE = `We couldn't send your enquiry just now. Please try again in a moment, or email ${siteConfig.contactEmail}.`;

export class EnquiryServiceError extends Error {
  constructor(
    readonly code: string,
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "EnquiryServiceError";
  }
}

const enquirySchema = z.object({
  purpose: z.enum(ENQUIRY_PURPOSES),
  topic: z.string().max(200),
  name: z.string().min(1).max(160),
  email: z.string().email().max(254),
  phone: z.string().max(40),
  whatsapp: z.string().max(40),
  company: z.string().max(200),
  role: z.string().max(200),
  message: z.string().min(1).max(5_000),
  sourcePath: z.string().max(300).regex(/^\/[a-z0-9\-/]*$/),
  idempotencyKey: z.string().regex(UUID_PATTERN),
});

export type EnquirySubmission = z.infer<typeof enquirySchema> & {
  attribution: Partial<Record<(typeof UTM_FIELDS)[number], string>>;
  cv: File | null;
};

function text(formData: FormData, field: string): string {
  const value = formData.get(field);
  return typeof value === "string" ? value.trim() : "";
}

function readAttribution(value: string): EnquirySubmission["attribution"] {
  let parsed: unknown = {};
  try {
    parsed = JSON.parse(value || "{}");
  } catch {
    return {};
  }
  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) return {};
  const attribution: EnquirySubmission["attribution"] = {};
  for (const field of UTM_FIELDS) {
    const item = (parsed as Record<string, unknown>)[field];
    if (typeof item === "string" && item.length <= 255) attribution[field] = item.trim();
  }
  return attribution;
}

export function parseEnquiry(formData: FormData): EnquirySubmission {
  if (formData.get("privacyConsent") !== "true") {
    throw new EnquiryServiceError("consent-required", 400, "Please confirm you have read the privacy notice.");
  }
  // Honeypot: real visitors never see or fill this field.
  if (text(formData, "website")) {
    throw new EnquiryServiceError("invalid-form", 400, "We could not accept this submission.");
  }

  const parsed = enquirySchema.safeParse({
    purpose: text(formData, "purpose"),
    topic: text(formData, "topic"),
    name: text(formData, "name"),
    email: text(formData, "email"),
    phone: text(formData, "phone"),
    whatsapp: text(formData, "whatsapp"),
    company: text(formData, "company"),
    role: text(formData, "role"),
    message: text(formData, "message"),
    sourcePath: text(formData, "sourcePath"),
    idempotencyKey: text(formData, "idempotencyKey"),
  });
  if (!parsed.success) {
    throw new EnquiryServiceError("invalid-form", 400, "Check the highlighted details and try again.");
  }

  const file = formData.get("cv");
  const cv = typeof File !== "undefined" && file instanceof File && file.size > 0 ? file : null;
  if (cv && parsed.data.purpose !== "candidate") {
    throw new EnquiryServiceError("invalid-form", 400, "Check the highlighted details and try again.");
  }

  return { ...parsed.data, attribution: readAttribution(text(formData, "attribution")), cv };
}

/** The enquiries route sits beside the applications route in the same WordPress plugin. */
function getEnquiriesEndpoint() {
  try {
    const endpoint = getWordPressEndpoint();
    const url = new URL(endpoint.url);
    url.pathname = url.pathname.replace(/\/applications\/?$/, "/enquiries");
    return { ...endpoint, url };
  } catch {
    throw new EnquiryServiceError("service-unavailable", 503, UNAVAILABLE);
  }
}

async function forwardEnquiry(submission: EnquirySubmission): Promise<{ uuid: string; duplicate: boolean }> {
  const { url, username, password } = getEnquiriesEndpoint();
  const body = new FormData();
  body.set("idempotencyKey", submission.idempotencyKey);
  body.set("site", ENQUIRY_SITE);
  body.set("purpose", submission.purpose);
  body.set("topic", submission.topic);
  body.set("name", submission.name);
  body.set("email", submission.email);
  body.set("phone", submission.phone);
  body.set("whatsapp", submission.whatsapp);
  body.set("company", submission.company);
  body.set("role", submission.role);
  body.set("message", submission.message);
  body.set("privacyConsent", "true");
  body.set("consentVersion", ENQUIRY_CONSENT_VERSION);
  body.set("sourceUrl", new URL(submission.sourcePath, siteConfig.productionUrl).toString());
  for (const field of UTM_FIELDS) body.set(field, submission.attribution[field] ?? "");
  if (submission.cv) body.set("cv", submission.cv, submission.cv.name);

  let response: Response;
  try {
    response = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Basic ${Buffer.from(`${username}:${password}`).toString("base64")}`,
        "Idempotency-Key": submission.idempotencyKey,
      },
      body,
      signal: AbortSignal.timeout(15_000),
      cache: "no-store",
      redirect: "error",
    });
  } catch {
    throw new EnquiryServiceError("service-unavailable", 503, UNAVAILABLE);
  }

  if (!response.ok) {
    const result: unknown = await response.json().catch(() => null);
    const code = typeof result === "object" && result !== null && "code" in result ? String(result.code) : "unknown";
    // Log only WordPress's machine code: never the message or any visitor data.
    console.error(`[enquiries] WordPress rejected enquiry (${response.status}, ${code.slice(0, 60)})`);
    if (code === "apex_hr_invalid_cv") {
      throw new EnquiryServiceError(
        "cv-rejected",
        400,
        "We could not accept this CV file. Upload a PDF, DOC or DOCX file up to 5 MB, or send your enquiry without it.",
      );
    }
    if (response.status === 400) {
      throw new EnquiryServiceError("invalid-form", 400, "Check the highlighted details and try again.");
    }
    throw new EnquiryServiceError("service-unavailable", 503, UNAVAILABLE);
  }

  const result: unknown = await response.json().catch(() => null);
  const data = typeof result === "object" && result !== null && "data" in result ? (result.data as Record<string, unknown>) : null;
  if (!data || typeof data.uuid !== "string" || !UUID_PATTERN.test(data.uuid) || typeof data.duplicate !== "boolean") {
    throw new EnquiryServiceError("service-unavailable", 503, UNAVAILABLE);
  }
  return { uuid: data.uuid, duplicate: data.duplicate };
}

export async function submitEnquiry(formData: FormData, ipAddress: string) {
  const submission = parseEnquiry(formData);
  if (submission.cv) {
    const cvError = await validateCvFile(submission.cv);
    if (cvError) {
      throw new EnquiryServiceError(
        cvError,
        400,
        cvError === "cv-too-large" ? "Your CV must be no larger than 5 MB." : "Upload a PDF, DOC or DOCX file.",
      );
    }
  }

  const token = text(formData, "turnstileToken");
  if (!token || token.length > 2_048) {
    throw new EnquiryServiceError("security-check-failed", 400, "Complete the security check before sending.");
  }
  try {
    await verifyTurnstile(token, ipAddress);
  } catch (error) {
    if (error instanceof ApplicationServiceError) {
      throw new EnquiryServiceError(
        error.code,
        error.status,
        error.code === "security-check-failed" ? "Complete the security check before sending." : UNAVAILABLE,
      );
    }
    throw error;
  }

  const result = await forwardEnquiry(submission);
  return { enquiryId: result.uuid, duplicate: result.duplicate };
}
