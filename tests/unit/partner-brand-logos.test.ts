import { readdirSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { partnerBrands } from "@/content/home";

describe("partner brand logos", () => {
  // Compared against the directory listing, not existsSync: Windows ignores
  // letter case in file names, but the live server does not.
  const files = readdirSync(path.join(process.cwd(), "public/images/partner-brands"));

  it.each(partnerBrands)("$name points to a real file", ({ imageSrc }) => {
    expect(path.posix.dirname(imageSrc)).toBe("/images/partner-brands");
    expect(files).toContain(path.posix.basename(imageSrc));
  });
});
