import { Cl } from "@stacks/transactions";
import { describe, expect, it } from "vitest";
import { btcUsdFeedId, oracleContract } from "./support/constants";
import { clearFeed, priceFields, setPrice } from "./support/oracle-fixture";

const deployer = simnet.getAccounts().get("deployer")!;
const publishTime = 1_700_000_000;

function getPrice() {
  return simnet.callReadOnlyFn(
    oracleContract,
    "get-price",
    [btcUsdFeedId],
    deployer,
  ).result;
}

describe("mock-pyth-oracle", () => {
  it("returns none for a feed that was never set", () => {
    clearFeed();
    expect(getPrice()).toBeNone();
  });

  it("stores a price record and returns it keyed by feed id", () => {
    setPrice(publishTime);
    expect(getPrice()).toBeSome(
      Cl.tuple({ "price-identifier": btcUsdFeedId, ...priceFields(publishTime) }),
    );
  });

  it("forgets a feed after it is removed", () => {
    setPrice(publishTime);
    clearFeed();
    expect(getPrice()).toBeNone();
  });
});
