import { Cl } from "@stacks/transactions";
import { describe, expect, it } from "vitest";

const oracle = "mock-pyth-oracle";
const deployer = simnet.getAccounts().get("deployer")!;

const btcUsdId = Cl.bufferFromHex(
  "e62df6c8b4a85fe1a67db44dc12de5db330f7ac66b72dc658afedf0f4a415b43",
);

const sampleData = {
  price: Cl.uint(6_500_000_000_000),
  conf: Cl.uint(3_000_000_000),
  "ema-price": Cl.uint(6_499_000_000_000),
  "ema-conf": Cl.uint(3_100_000_000),
  expo: Cl.int(-8),
  "publish-time": Cl.uint(1_700_000_000),
  "prev-publish-time": Cl.uint(1_699_999_900),
};

describe("mock-pyth-oracle", () => {
  it("returns none for a feed that was never set", () => {
    const { result } = simnet.callReadOnlyFn(
      oracle,
      "get-price",
      [btcUsdId],
      deployer,
    );
    expect(result).toBeNone();
  });

  it("stores a price record and returns it keyed by feed id", () => {
    const set = simnet.callPublicFn(
      oracle,
      "set-price",
      [btcUsdId, Cl.tuple(sampleData)],
      deployer,
    );
    expect(set.result).toBeOk(Cl.bool(true));

    const { result } = simnet.callReadOnlyFn(
      oracle,
      "get-price",
      [btcUsdId],
      deployer,
    );
    expect(result).toBeSome(
      Cl.tuple({ "price-identifier": btcUsdId, ...sampleData }),
    );
  });

  it("forgets a feed after it is removed", () => {
    simnet.callPublicFn(
      oracle,
      "set-price",
      [btcUsdId, Cl.tuple(sampleData)],
      deployer,
    );
    const removed = simnet.callPublicFn(
      oracle,
      "remove-feed",
      [btcUsdId],
      deployer,
    );
    expect(removed.result).toBeOk(Cl.bool(true));

    const { result } = simnet.callReadOnlyFn(
      oracle,
      "get-price",
      [btcUsdId],
      deployer,
    );
    expect(result).toBeNone();
  });
});
