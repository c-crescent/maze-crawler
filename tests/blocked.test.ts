import { describe, expect, it } from "vitest";
import { blockOf } from "../src/ui/battle/blocked";

describe("blockOf", () => {
  it("sorts the reasons options.ts writes", () => {
    expect(blockOf("Not enough AP").kind).toBe("ap");
    expect(blockOf("Ready in 2 rounds")).toEqual({ kind: "cooldown", n: 2 });
    expect(blockOf("No target in range").kind).toBe("target");
    expect(blockOf("No adjacent enemy").kind).toBe("target");
    expect(blockOf("Nowhere to go").kind).toBe("target");
    expect(blockOf("Needs 3 Blood").kind).toBe("resource");
    expect(blockOf("Already guarded").kind).toBe("used");
    expect(blockOf("Already shifted this turn").kind).toBe("used");
    expect(blockOf("Needs the Bow").kind).toBe("locked");
    expect(blockOf("Rooted").kind).toBe("locked");
    expect(blockOf("At most 2 minions").kind).toBe("locked");
  });
});
