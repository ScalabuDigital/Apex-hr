#!/usr/bin/env node
/**
 * Checks the hreflang pairs between the UK site and the global site
 * (docs/URL-DECISION-REGISTER.md D-022) on the deployed sites.
 *
 * Each repository's unit tests can only see its own pages, so this is the
 * check that a renamed, removed or hidden page on one site has not left the
 * other site pointing at it. It reads every URL in both sitemaps and, for
 * each page with a cross-site hreflang link, checks that:
 *
 * - the linked page answers 200 directly (no redirect), is indexable and is
 *   its own canonical;
 * - the linked page links back (UK `en`/`x-default` ↔ global `en-GB`).
 *
 * Usage:
 *   npm run check:hreflang
 *   node scripts/check-hreflang-pairs.mjs --uk http://localhost:3003 --global http://localhost:3002
 *
 * The optional base URLs let it run against local production builds; page
 * links are still compared using the production hosts. Exits 1 on problems.
 */

const PROD = { uk: "https://www.apexhrllc.co.uk", global: "https://www.apexhrllc.com" };
const args = process.argv.slice(2);
const base = {
  uk: argValue("--uk") ?? PROD.uk,
  global: argValue("--global") ?? PROD.global,
};

function argValue(flag) {
  const index = args.indexOf(flag);
  return index >= 0 ? args[index + 1]?.replace(/\/+$/, "") : undefined;
}

/** Production URL → the URL actually fetched (local or production). */
function toFetchUrl(url) {
  for (const site of ["uk", "global"]) {
    if (url.startsWith(PROD[site])) return base[site] + url.slice(PROD[site].length);
  }
  return url;
}

/** Treat "https://host" and "https://host/" as the same URL. */
function normalise(url) {
  const parsed = new URL(url);
  return parsed.origin + (parsed.pathname || "/");
}

async function fetchText(url) {
  const response = await fetch(toFetchUrl(url), { redirect: "manual", signal: AbortSignal.timeout(60_000) });
  return { status: response.status, text: response.status === 200 ? await response.text() : "" };
}

async function sitemapUrls(site) {
  const index = await fetchText(`${PROD[site]}/sitemap.xml`);
  const sitemaps = [...index.text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  const urls = [];
  for (const sitemap of sitemaps) {
    const { text } = await fetchText(sitemap);
    urls.push(...[...text.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]));
  }
  return urls;
}

function attr(tag, name) {
  return new RegExp(`${name}="([^"]*)"`).exec(tag)?.[1];
}

function parsePage(html) {
  const head = html.slice(0, html.indexOf("</head>") + 7 || undefined);
  const links = [...head.matchAll(/<link\b[^>]*>/g)].map((m) => m[0]);
  const hreflang = {};
  let canonical;
  for (const tag of links) {
    const rel = attr(tag, "rel");
    if (rel === "alternate" && attr(tag, "hrefLang") !== undefined) hreflang[attr(tag, "hrefLang")] = normalise(attr(tag, "href"));
    else if (rel === "alternate" && attr(tag, "hreflang") !== undefined) hreflang[attr(tag, "hreflang")] = normalise(attr(tag, "href"));
    else if (rel === "canonical") canonical = normalise(attr(tag, "href"));
  }
  const robots = /<meta[^>]*name="robots"[^>]*content="([^"]*)"/.exec(head)?.[1] ?? "";
  return { hreflang, canonical, noindex: /noindex/i.test(robots) };
}

async function mapLimit(items, limit, fn) {
  const results = new Array(items.length);
  let next = 0;
  await Promise.all(
    Array.from({ length: limit }, async () => {
      while (next < items.length) {
        const index = next++;
        results[index] = await fn(items[index]);
      }
    }),
  );
  return results;
}

const pages = new Map();
async function load(url) {
  const key = normalise(url);
  if (!pages.has(key)) {
    pages.set(
      key,
      fetchText(key).then(({ status, text }) => ({ status, ...(status === 200 ? parsePage(text) : { hreflang: {} }) })),
    );
  }
  return pages.get(key);
}

const problems = [];
function checkTarget(from, to, target, backKey) {
  if (target.status !== 200) return problems.push(`${from} → ${to}: linked page answers ${target.status}`);
  if (target.noindex) return problems.push(`${from} → ${to}: linked page is noindex`);
  if (target.canonical !== to) return problems.push(`${from} → ${to}: linked page's canonical is ${target.canonical}`);
  if (target.hreflang[backKey] !== from) problems.push(`${from} → ${to}: no return link (${backKey} is ${target.hreflang[backKey] ?? "missing"})`);
}

const [ukUrls, globalUrls] = await Promise.all([sitemapUrls("uk"), sitemapUrls("global")]);
console.log(`Sitemaps: ${ukUrls.length} UK URLs, ${globalUrls.length} global URLs`);

let ukPairs = 0;
let globalPairs = 0;
await mapLimit([...ukUrls, ...globalUrls], 8, async (url) => {
  const from = normalise(url);
  const page = await load(from);
  if (page.status !== 200) return;

  if (from.startsWith(PROD.uk)) {
    const to = page.hreflang.en;
    if (!to) return;
    ukPairs++;
    if (page.hreflang["x-default"] !== to) problems.push(`${from}: x-default (${page.hreflang["x-default"]}) differs from en (${to})`);
    if (page.hreflang["en-GB"] !== from) problems.push(`${from}: en-GB should point to itself`);
    checkTarget(from, to, await load(to), "en-GB");
  } else {
    const to = page.hreflang["en-GB"];
    if (!to) return;
    globalPairs++;
    checkTarget(from, to, await load(to), "en");
  }
});

console.log(`Pairs: ${ukPairs} UK pages with a global link, ${globalPairs} global pages with a UK link`);
if (ukPairs !== globalPairs) problems.push(`Pair counts differ: ${ukPairs} UK vs ${globalPairs} global`);

if (problems.length > 0) {
  console.error(`\n${problems.length} problem(s):`);
  for (const problem of problems) console.error(`  - ${problem}`);
  process.exit(1);
}
console.log("All hreflang pairs are reciprocal and point at live, indexable, self-canonical pages.");
