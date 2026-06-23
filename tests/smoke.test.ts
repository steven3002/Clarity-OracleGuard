import { describe, expect, it } from "vitest";

describe("toolchain", () => {
  it("boots the clarinet simnet environment", () => {
    expect(simnet).toBeDefined();
    expect(typeof simnet.blockHeight).toBe("number");
    expect(simnet.getAccounts().size).toBeGreaterThan(0);
  });
});
