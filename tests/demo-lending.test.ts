import { Cl } from "@stacks/transactions";
import { describe, expect, it } from "vitest";

const oracle = "mock-pyth-oracle";
const lending = "demo-lending";
const deployer = simnet.getAccounts().get("deployer")!;
const borrower = simnet.getAccounts().get("wallet_1")!;

const btcUsdId = Cl.bufferFromHex(
  "e62df6c8b4a85fe1a67db44dc12de5db330f7ac66b72dc658afedf0f4a415b43",
);

const ERR_NO_FEED = Cl.uint(100);
const ERR_STALE_PRICE = Cl.uint(101);

function setPrice(publishTime: number) {
  simnet.callPublicFn(
    oracle,
    "set-price",
    [
      btcUsdId,
      Cl.tuple({
        price: Cl.uint(6_500_000_000_000),
        conf: Cl.uint(3_000_000_000),
        "ema-price": Cl.uint(6_499_000_000_000),
        "ema-conf": Cl.uint(3_100_000_000),
        expo: Cl.int(-8),
        "publish-time": Cl.uint(publishTime),
        "prev-publish-time": Cl.uint(publishTime - 100),
      }),
    ],
    deployer,
  );
}

const chainTime = () => Number(simnet.getBlockTime());

describe("demo-lending borrow gate", () => {
  it("allows the borrow when the price is fresh", () => {
    setPrice(chainTime());
    const { result } = simnet.callPublicFn(
      lending,
      "borrow",
      [Cl.uint(1000)],
      borrower,
    );
    expect(result).toBeOk(Cl.uint(1000));
  });

  it("blocks the borrow when the price is stale", () => {
    setPrice(chainTime() - 100_000);
    const { result } = simnet.callPublicFn(
      lending,
      "borrow",
      [Cl.uint(1000)],
      borrower,
    );
    expect(result).toBeErr(ERR_STALE_PRICE);
  });

  it("blocks the borrow when the feed is missing", () => {
    simnet.callPublicFn(oracle, "remove-feed", [btcUsdId], deployer);
    const { result } = simnet.callPublicFn(
      lending,
      "borrow",
      [Cl.uint(1000)],
      borrower,
    );
    expect(result).toBeErr(ERR_NO_FEED);
  });
});
