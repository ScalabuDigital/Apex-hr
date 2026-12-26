import { afterEach, describe, expect, it, vi } from "vitest";

/**
 * getAllPublishedPostsForSitemap must ask WordPress only for the fields the
 * sitemap uses, so the response stays well under Next.js's 2 MB data-cache
 * limit, while producing the same slug, date and image as before.
 */
async function loadWordPress() {
  vi.resetModules();
  vi.stubEnv("WORDPRESS_API_URL", "https://blog.apexhrllc.co.uk/wp-json/wp/v2");
  vi.stubEnv("WORDPRESS_SITE_URL", "https://blog.apexhrllc.co.uk");
  vi.stubEnv("NEXT_PUBLIC_SITE_URL", "https://www.apexhrllc.co.uk");
  return import("@/lib/wordpress");
}

function jsonResponse(body: unknown, headers: Record<string, string> = {}) {
  return new Response(JSON.stringify(body), { status: 200, headers: { "Content-Type": "application/json", ...headers } });
}

function slimPost(id: number, overrides: Record<string, unknown> = {}) {
  return {
    id,
    slug: `post-${id}`,
    status: "publish",
    title: { rendered: `Post ${id} &#8211; title` },
    modified: "2026-11-01T10:00:00",
    modified_gmt: "2026-11-01T09:00:00",
    featured_media: 10 + id,
    _embedded: {
      "wp:featuredmedia": [
        { source_url: `https://blog.apexhrllc.co.uk/wp-content/uploads/${id}.jpg`, alt_text: `Alt ${id}`, media_details: { width: 1200, height: 630 } },
      ],
    },
    ...overrides,
  };
}

afterEach(() => {
  vi.unstubAllEnvs();
  vi.unstubAllGlobals();
  vi.resetModules();
});

describe("slim sitemap post fetch", () => {
  it("requests only the sitemap fields, with featured media embedded and no article bodies", async () => {
    const fetchMock = vi.fn(async () => jsonResponse([slimPost(1)], { "X-WP-TotalPages": "1" }));
    vi.stubGlobal("fetch", fetchMock);
    const { getAllPublishedPostsForSitemap } = await loadWordPress();

    await getAllPublishedPostsForSitemap();

    const url = new URL(String((fetchMock.mock.calls[0] as unknown[])[0]));
    expect(url.pathname).toMatch(/\/posts$/);
    expect(url.searchParams.get("_embed")).toBe("wp:featuredmedia");
    const fields = url.searchParams.get("_fields")?.split(",") ?? [];
    expect(fields).toEqual(expect.arrayContaining(["slug", "modified_gmt", "featured_media", "_embedded"]));
    expect(fields).not.toContain("content");
    expect(fields).not.toContain("excerpt");
    expect(url.searchParams.get("per_page")).toBe("100");
  });

  it("keeps the slug, modified date and featured image, and falls back sensibly", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async () =>
        jsonResponse(
          [
            slimPost(1),
            slimPost(2, { _embedded: { "wp:featuredmedia": [{ source_url: "https://example.com/2.jpg", alt_text: "" }] } }),
            slimPost(3, { _embedded: {}, yoast_head_json: { og_image: [{ url: "https://example.com/og.jpg", width: 1200, height: 630 }] } }),
            slimPost(4, { _embedded: {}, featured_media: 0 }),
            slimPost(5, { status: "draft" }),
          ],
          { "X-WP-TotalPages": "1" },
        ),
      ),
    );
    const { getAllPublishedPostsForSitemap } = await loadWordPress();

    const posts = await getAllPublishedPostsForSitemap();

    expect(posts.map((post) => post.slug)).toEqual(["post-1", "post-2", "post-3", "post-4"]);
    expect(posts[0]).toEqual({
      slug: "post-1",
      title: "Post 1 – title",
      modifiedAt: "2026-11-01T09:00:00Z",
      featuredImage: { url: "https://blog.apexhrllc.co.uk/wp-content/uploads/1.jpg", alt: "Alt 1", width: 1200, height: 630 },
    });
    expect(posts[1].featuredImage?.alt).toBe("Post 2 – title");
    expect(posts[2].featuredImage?.url).toBe("https://example.com/og.jpg");
    expect(posts[3].featuredImage).toBeNull();
  });

  it("pages through every result page", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce(jsonResponse([slimPost(1), slimPost(2)], { "X-WP-TotalPages": "2" }))
      .mockResolvedValueOnce(jsonResponse([slimPost(3)], { "X-WP-TotalPages": "2" }));
    vi.stubGlobal("fetch", fetchMock);
    const { getAllPublishedPostsForSitemap } = await loadWordPress();

    const posts = await getAllPublishedPostsForSitemap();

    expect(posts.map((post) => post.slug)).toEqual(["post-1", "post-2", "post-3"]);
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(new URL(String(fetchMock.mock.calls[1][0])).searchParams.get("page")).toBe("2");
  });

  it("returns no posts, without throwing, when WordPress fails", async () => {
    vi.stubGlobal("fetch", vi.fn(async () => new Response("error", { status: 500 })));
    const { getAllPublishedPostsForSitemap } = await loadWordPress();

    await expect(getAllPublishedPostsForSitemap()).resolves.toEqual([]);
  });
});
