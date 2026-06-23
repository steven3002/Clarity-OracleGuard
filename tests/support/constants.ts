import { Cl } from "@stacks/transactions";

export const oracleContract = "mock-pyth-oracle";
export const lendingContract = "demo-lending";

export const btcUsdFeedId = Cl.bufferFromHex(
  "e62df6c8b4a85fe1a67db44dc12de5db330f7ac66b72dc658afedf0f4a415b43",
);

export const ERR_NO_FEED = Cl.uint(100);
export const ERR_STALE_PRICE = Cl.uint(101);

export const MAX_PRICE_AGE = 3600;
