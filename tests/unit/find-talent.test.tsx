import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { services } from "@/config/services";
import { findTalentPageContent } from "@/content/find-talent";

const { form: copy } = findTalentPageContent;

async function renderForm(siteKey = "") {
  vi.stubEnv("NEXT_PUBLIC_TURNSTILE_SITE_KEY", siteKey);
  vi.resetModules();
  const { FindTalentForm } = await import("@/features/find-talent/find-talent-form");
  return render(<FindTalentForm copy={copy} />);
}

const fill = (label: string | RegExp, value: string) =>
  fireEvent.change(screen.getByLabelText(label), { target: { value } });
const submit = () => fireEvent.submit(screen.getByRole("form"));
const step = (number: number) => screen.getByRole("heading", { name: new RegExp(`^Step ${number} of 4`) });

function completeToLastStep() {
  fill("Role you are hiring for", "Finance Manager");
  fill(copy.locationLabel, "Manchester");
  submit();
  fill(/^Seniority/, "Senior");
  submit();
  fill("Company", "Example Ltd");
  fill("Your name", "Alex Taylor");
  fill("Work email", "alex@example.test");
  submit();
}

const respond = (value: unknown, status: number) => new Response(JSON.stringify(value), { status });
const fetchMock = vi.fn<(url: string, init: RequestInit) => Promise<Response>>();

beforeEach(() => {
  fetchMock.mockReset().mockImplementation(async () => respond({ success: true }, 201));
  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
});

describe("Find Talent form", () => {
  it("stops at a missing field, explains it and moves focus there", async () => {
    await renderForm();
    submit();
    expect(step(1)).toBeInTheDocument();
    const role = screen.getByLabelText("Role you are hiring for");
    expect(role).toHaveFocus();
    expect(role).toHaveAccessibleDescription("Enter the role you are hiring for.");
  });

  it("keeps answers when going back and focuses each step heading", async () => {
    await renderForm();
    fill("Role you are hiring for", "Finance Manager");
    fill(copy.locationLabel, "Manchester");
    submit();
    expect(step(2)).toHaveFocus();
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    expect(step(1)).toHaveFocus();
    expect(screen.getByLabelText("Role you are hiring for")).toHaveValue("Finance Manager");
  });

  it("rejects a malformed email before the last step", async () => {
    await renderForm();
    completeToLastStep();
    fireEvent.click(screen.getByRole("button", { name: "Back" }));
    fill("Work email", "alex");
    submit();
    expect(step(3)).toBeInTheDocument();
    expect(screen.getByText(/in the format name@company.com/)).toBeInTheDocument();
  });

  it("needs consent, then sends every detail once and confirms", async () => {
    await renderForm();
    completeToLastStep();
    submit();
    expect(screen.getByText(/Tick the box/)).toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();

    fireEvent.click(screen.getByRole("checkbox"));
    submit();
    await screen.findByRole("heading", { name: /we have your hiring brief/i });
    expect(fetchMock).toHaveBeenCalledTimes(1);
    const body = fetchMock.mock.calls[0][1].body as FormData;
    expect(body.get("purpose")).toBe("hiring");
    expect(body.get("role")).toBe("Finance Manager");
    expect(body.get("company")).toBe("Example Ltd");
    expect(body.get("email")).toBe("alex@example.test");
    expect(body.get("message")).toContain("Location: Manchester");
    expect(body.get("message")).toContain("Seniority: Senior");
  });

  it("keeps the form and shows the problem when sending fails", async () => {
    fetchMock.mockImplementationOnce(async () => respond({ success: false, message: "Please try again." }, 503));
    await renderForm();
    completeToLastStep();
    fireEvent.click(screen.getByRole("checkbox"));
    submit();
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("Please try again."));
    expect(screen.getByLabelText("Company")).toHaveValue("Example Ltd");
  });

  it("asks for the security check on the last step only, on sites that use one", async () => {
    await renderForm("1x00000000000000000000AA");
    expect(screen.queryByText("Security check")).toBeNull();
    completeToLastStep();
    expect(screen.getByText("Security check")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("checkbox"));
    submit();
    expect(screen.getByRole("alert")).toHaveTextContent(/complete the security check/);
    expect(fetchMock).not.toHaveBeenCalled();
  });
});

describe("Find Talent page content", () => {
  it("links only to services that exist", () => {
    const paths = services.map((service) => `/services/${service.slug}/`);
    for (const item of findTalentPageContent.services.items) expect(paths).toContain(item.href);
  });
});
