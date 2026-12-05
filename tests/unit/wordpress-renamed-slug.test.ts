import { afterEach, describe, expect, it, vi } from "vitest";

/**
 * findRenamedPostSlug follows WordPress's own old-slug redirect, but only
 * to a published post, and never WordPress's prefix-based 404 "guesses".
 */
async function loadWordPress() {
  vi.resetModules();
  vi.stubEnv("WORDPRESS_API_URL", "https://blog.apexhrllc.co.uk/wp-json/wp/v2");
  vi.stubEnv("WORDPRESS_SITE_URL", "https://blog.apexhrllc.co.uk");
  return import("@/lib/wordpress");
}

const publishedPost = (slug: string) =>
  new Response(JSON.stringify([{ id: 1, slug, status: "publish", title: { rendered: "T" }, content: { rendered: "" }, excerpt: { rendered: "" } }]), {
    status: 200,
    headers: { "Content-Type": "application/json" },
  });

function redirectTo(location: string, status = 301) {
  return new Response(null, { status, headers: { Location: location } });
}

function stubFetch(lookup: Response, posts: Response = publishedPost("new-slug")) {
  const fetchMock = vi.fn(async (input: RequestInfo | URL) => (String(input).includes("/wp-json/") ? posts : lookup));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe("findRenamedPostSlug", () => {
  it("returns the new slug when WordPress redirects an old slug to a published post", async () => {
    const fetchMock = stubFetch(redirectTo("https://blog.apexhrllc.co.uk/new-slug/"));
    const { findRenamedPostSlug } = await loadWordPress();

    await expect(findRenamedPostSlug("old-slug")).resolves.toBe("new-slug");
    const [url, init] = fetchMock.mock.calls[0] as unknown as [string, RequestInit];
    expect(url).toBe("https://blog.apexhrllc.co.uk/old-slug/");
    expect(init.redirect).toBe("manual");
  });

  it("ignores WordPress's prefix guesses for unknown addresses", async () => {
    stubFetch(redirectTo("https://blog.apexhrllc.co.uk/fractional-hr-director-cost-warwickshire/"), publishedPost("fractional-hr-director-cost-warwickshire"));
    const { findRenamedPostSlug } = await loadWordPress();

    await expect(findRenamedPostSlug("fractional-hr")).resolves.toBeNull();
  });

  it("ignores redirects to another host, a nested path or a non-post", async () => {
    const { findRenamedPostSlug } = await loadWordPress();

    stubFetch(redirectTo("https://evil.example.com/new-slug/"));
    await expect(findRenamedPostSlug("old-slug")).resolves.toBeNull();

    stubFetch(redirectTo("https://blog.apexhrllc.co.uk/category/new-slug/"));
    await expect(findRenamedPostSlug("old-slug")).resolves.toBeNull();

    stubFetch(redirectTo("https://blog.apexhrllc.co.uk/new-slug/"), new Response("[]", { status: 200 }));
    await expect(findRenamedPostSlug("old-slug")).resolves.toBeNull();
  });

  it("returns null for a plain 404, a failure or an unusual slug, without throwing", async () => {
    const { findRenamedPostSlug } = await loadWordPress();

    stubFetch(new Response(null, { status: 404 }));
    await expect(findRenamedPostSlug("missing")).resolves.toBeNull();

    vi.stubGlobal("fetch", vi.fn(async () => { throw new Error("network down"); }));
    await expect(findRenamedPostSlug("old-slug")).resolves.toBeNull();

    const fetchMock = stubFetch(redirectTo("https://blog.apexhrllc.co.uk/new-slug/"));
    await expect(findRenamedPostSlug("Old_Slug%2F..")).resolves.toBeNull();
    expect(fetchMock).not.toHaveBeenCalled();
  });
});
