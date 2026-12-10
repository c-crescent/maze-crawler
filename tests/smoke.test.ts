import { describe, expect, it } from "vitest";
import { SAVE_VERSION } from "../src/core/version";

describe("tooling", () => {
  it("runs tests against core", () => {
    expect(SAVE_VERSION).toBeGreaterThanOrEqual(1);
  });
});
