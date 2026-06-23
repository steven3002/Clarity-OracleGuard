import { Cl } from "@stacks/transactions";
import { describe, expect, it } from "vitest";
import { ERR_NO_FEED, ERR_STALE_PRICE, lendingContract } from "./support/constants";
import { clearFeed, setFreshPrice, setStalePrice } from "./support/oracle-fixture";

const borrower = simnet.getAccounts().get("wallet_1")!;

function borrow(amount: number) {
  return simnet.callPublicFn(
    lendingContract,
    "borrow",
    [Cl.uint(amount)],
    borrower,
  ).result;
}

describe("oracle freshness gates the borrow path", () => {
  it("allows the borrow when the BTC/USD price is fresh", () => {
    setFreshPrice();
    expect(borrow(1000)).toBeOk(Cl.uint(1000));
  });

  it("blocks the borrow when the BTC/USD price is stale", () => {
    setStalePrice();
    expect(borrow(1000)).toBeErr(ERR_STALE_PRICE);
  });

  it("blocks the borrow when the BTC/USD feed is missing", () => {
    clearFeed();
    expect(borrow(1000)).toBeErr(ERR_NO_FEED);
  });
});
