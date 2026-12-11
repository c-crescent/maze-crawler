import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS, parseSettings, resolveLayout } from "../src/app/settings";

describe("settings", () => {
  it("Auto follows the screen's shape; a fixed choice ignores it", () => {
    expect(resolveLayout("auto", true)).toBe("list");
    expect(resolveLayout("auto", false)).toBe("wheel");
    expect(resolveLayout("wheel", true)).toBe("wheel");
    expect(resolveLayout("list", false)).toBe("list");
  });

  it("reads a stored layout and falls back to Auto for anything else", () => {
    expect(parseSettings('{"layout":"list"}')).toEqual({ layout: "list" });
    expect(parseSettings(null)).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings("not json")).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings('{"layout":"grid"}')).toEqual(DEFAULT_SETTINGS);
    expect(parseSettings("null")).toEqual(DEFAULT_SETTINGS);
  });
});
