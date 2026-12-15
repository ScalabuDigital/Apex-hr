import { siteConfig } from "@/config/site";

/** Campaign parameters from the current page URL, for lead attribution. */
export function getAttribution(): Record<string, string> {
  const params = new URLSearchParams(window.location.search);
  const fields = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content"];
  return Object.fromEntries(
    fields.flatMap((field) => {
      const value = params.get(field);
      return value ? [[field, value.slice(0, 200)]] : [];
    }),
  );
}

export type EnquiryResult = { ok: true } | { ok: false; message: string };

/**
 * Posts an enquiry to /api/enquiries/ from the browser. The caller supplies
 * the form fields; this adds the page path and campaign attribution.
 */
export async function postEnquiry(body: FormData): Promise<EnquiryResult> {
  body.set("sourcePath", window.location.pathname);
  body.set("attribution", JSON.stringify(getAttribution()));
  try {
    const response = await fetch("/api/enquiries/", { method: "POST", body });
    const result = (await response.json().catch(() => ({}))) as { success?: boolean; message?: string };
    if (!response.ok || !result.success) {
      return {
        ok: false,
        message: result.message || `We couldn't send your enquiry just now. Please try again, or email ${siteConfig.contactEmail}.`,
      };
    }
    return { ok: true };
  } catch {
    return {
      ok: false,
      message: `We couldn't reach our server, so your enquiry has not been sent. Check your connection and try again, or email ${siteConfig.contactEmail}.`,
    };
  }
}
