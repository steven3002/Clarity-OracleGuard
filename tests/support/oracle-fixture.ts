import { Cl } from "@stacks/transactions";
import { btcUsdFeedId, MAX_PRICE_AGE, oracleContract } from "./constants";
import { chainTime } from "./time";

function deployer(): string {
  return simnet.getAccounts().get("deployer")!;
}

export function priceFields(publishTime: number) {
  return {
    price: Cl.uint(6_500_000_000_000),
    conf: Cl.uint(3_000_000_000),
    "ema-price": Cl.uint(6_499_000_000_000),
    "ema-conf": Cl.uint(3_100_000_000),
    expo: Cl.int(-8),
    "publish-time": Cl.uint(publishTime),
    "prev-publish-time": Cl.uint(publishTime - 100),
  };
}

export function setPrice(publishTime: number): void {
  simnet.callPublicFn(
    oracleContract,
    "set-price",
    [btcUsdFeedId, Cl.tuple(priceFields(publishTime))],
    deployer(),
  );
}

export function setFreshPrice(): void {
  setPrice(chainTime());
}

export function setStalePrice(): void {
  setPrice(chainTime() - MAX_PRICE_AGE * 10);
}

export function clearFeed(): void {
  simnet.callPublicFn(oracleContract, "remove-feed", [btcUsdFeedId], deployer());
}
