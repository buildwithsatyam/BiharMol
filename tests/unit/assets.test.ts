import { afterEach, describe, expect, it } from "vitest";
import { getPublicAssetPath } from "../../src/lib/assets";

describe("getPublicAssetPath", () => {
  afterEach(() => {
    delete process.env.NEXT_PUBLIC_BASE_PATH;
  });

  it("returns a root-relative asset path in local deployments", () => {
    expect(getPublicAssetPath("/biharmol-logo.webp")).toBe("/biharmol-logo.webp");
  });

  it("adds the configured base path in hosted deployments", () => {
    process.env.NEXT_PUBLIC_BASE_PATH = "/BiharMol";

    expect(getPublicAssetPath("biharmol-logo.webp")).toBe("/BiharMol/biharmol-logo.webp");
  });
});
