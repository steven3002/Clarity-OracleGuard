# Clarity OracleGuard

**Clarinet Oracle Failure Fixtures for Bitcoin DeFi on Stacks**

Clarity OracleGuard is a Clarinet-compatible testing toolkit that helps Stacks DeFi builders test
oracle-dependent Clarity contracts against stale, missing, malformed, uncertain, or extreme price
data before mainnet.

This repository is the **pre-grant demo**: a Pyth-like mock oracle, a minimal lending contract whose
borrow path depends on that oracle, and tests proving the borrow path behaves correctly when the
BTC/USD price is fresh, stale, or missing.

## Why this exists

Clarity contracts run in a deterministic sandbox and cannot read external market prices, so DeFi
contracts depend on price-feed oracles for collateral ratios, liquidations, peg logic, and
settlement. Builders can integrate an oracle and write tests by hand, but there is no
beginner-friendly fixture kit focused on what happens when oracle data is **stale, missing, or
malformed**. OracleGuard fills that gap with reusable local fixtures.

## What's in this demo

| Path | Purpose |
|------|---------|
| `contracts/mock-pyth-oracle.clar` | Pyth-like price-feed fixture: store / read / remove a price record per 32-byte feed id. |
| `contracts/demo-lending.clar` | Minimal, illustrative borrow gate that reads the oracle and blocks borrowing on a missing or stale price. |
| `tests/oracle-stale-price.test.ts` | Proves: fresh price allows the borrow, stale price blocks it, missing feed blocks it. |
| `tests/support/` | Small, focused test helpers (constants, chain time, oracle fixtures). |

## Requirements

- Node.js 20 or newer, and npm.
- No global Clarinet install is required — the tests run on the Clarinet simnet through
  [`@stacks/clarinet-sdk`](https://www.npmjs.com/package/@stacks/clarinet-sdk).

## Setup

```bash
git clone https://github.com/steven3002/Clarity-OracleGuard.git
cd clarity-oracleguard
npm install
```

## Run the tests

```bash
npm test
```

### Tests passing locally

![Clarity OracleGuard tests passing](docs/tests-passing.png)

<!-- Capture a screenshot or short GIF of `npm test` and save it at docs/tests-passing.png. -->

```text
 ✓ tests/oracle-stale-price.test.ts > oracle freshness gates the borrow path > allows the borrow when the BTC/USD price is fresh
 ✓ tests/oracle-stale-price.test.ts > oracle freshness gates the borrow path > blocks the borrow when the BTC/USD price is stale
 ✓ tests/oracle-stale-price.test.ts > oracle freshness gates the borrow path > blocks the borrow when the BTC/USD feed is missing
 ✓ tests/mock-pyth-oracle.test.ts > mock-pyth-oracle > returns none for a feed that was never set
 ✓ tests/mock-pyth-oracle.test.ts > mock-pyth-oracle > stores a price record and returns it keyed by feed id
 ✓ tests/mock-pyth-oracle.test.ts > mock-pyth-oracle > forgets a feed after it is removed

 Test Files  2 passed (2)
      Tests  6 passed (6)
```

## How it works

The mock oracle stores a Pyth-like price record — `price`, `conf`, `expo`, `publish-time`, and the
EMA fields — keyed by a 32-byte feed id. An unset feed reads back as `none`.

`demo-lending.clar` exposes `borrow`, which:

1. reads the BTC/USD price from the oracle — a missing feed returns `ERR-NO-FEED` (`u100`);
2. rejects a price older than `MAX-PRICE-AGE` seconds with `ERR-STALE-PRICE` (`u101`);
3. otherwise approves the borrow.

The tests drive the mock into each state and assert the borrow result. The lending logic is
intentionally trivial — the point is the oracle-failure handling, not the lending math.

## Non-goals

Clarity OracleGuard is a local testing toolkit, **not** an oracle or a protocol. It does not fetch
live prices, verify Pyth VAA messages, run a DIA relayer, or replace Pyth, DIA, Clarinet, audits, or
formal verification, and `demo-lending.clar` is not a real lending protocol. See
[`docs/non-goals.md`](docs/non-goals.md) for the full list.

## Roadmap (if funded)

An 8-week, three-milestone plan:

- **Milestone 1 (weeks 1–2)** — mock oracle contracts and baseline fixtures; public repo and
  Clarinet scaffold; first scenarios (fresh, missing, zero).
- **Milestone 2 (weeks 3–5)** — failure-mode scenario pack (stale, crash, spike, wrong decimals /
  exponent, wide confidence, delayed update, liquidation boundary) and a minimal lending demo.
- **Milestone 3 (weeks 6–8)** — settlement / perps demo, CLI, full documentation, demo media, and a
  release package.

## Planned MVP if funded

- A **DIA-like** mock oracle (pair, value, timestamp, decimals, status).
- The full **failure-scenario pack** (10–12 scenarios).
- A reusable **TypeScript helper** package for Clarinet / Vitest.
- A minimal **settlement / perps** demo contract.
- A **CLI**: `npx clarity-oracleguard init` and `npx clarity-oracleguard list-scenarios`.
- Expanded **documentation** and a **release** (npm-ready or GitHub package).

