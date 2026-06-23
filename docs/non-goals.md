# Non-goals

Clarity OracleGuard is a **local testing toolkit**, not an oracle and not a protocol. To keep its
scope honest, the following are explicit non-goals.

## It is not an oracle or price source
- It does not fetch or serve live prices.
- It does not verify Pyth VAA / Wormhole messages or any production oracle payload.
- It does not run a DIA relayer or any off-chain updater.
- The mock contracts return only the values a test gives them; they are **fixtures**, not feeds, and
  have no access control.

## It does not replace existing tools
- Not a replacement for **Pyth** or **DIA** — those provide oracle data; this tests how *your*
  contract reacts to that data.
- Not a replacement for **Clarinet** — it builds on Clarinet's local testing.
- Not an **audit**, a **formal verifier**, or a security guarantee.

## It is not a DeFi protocol
- `demo-lending.clar` is an intentionally minimal, illustrative borrow gate — **not** a lending
  protocol. It exists only to show oracle-failure handling.
- The project does not build a stablecoin, AMM, or perps/derivatives exchange.

## This repository's scope (pre-grant demo)
It ships exactly:
- one Pyth-like mock oracle,
- one minimal lending demo,
- three tests: fresh price allows the borrow, stale price blocks it, missing feed blocks it.

A DIA-like mock, the full failure-scenario pack, a TypeScript helper package, a settlement/perps
demo, and a CLI are future, funded work — see the roadmap in the [README](../README.md).
