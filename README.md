# GHOST Finance — Privacy-Preserving P2P Lending on Midnight

> **The first peer-to-peer lending protocol on Midnight** — sealed-bid rate auctions with ZK privacy, MEV-free matching, and on-chain settlement.

[![Midnight Network](https://img.shields.io/badge/Network-Midnight%20Localnet-6366f1)](https://midnight.network)
[![License: Apache-2.0](https://img.shields.io/badge/License-Apache--2.0-blue.svg)](LICENSE)

---

## What is GHOST Finance?

GHOST is a privacy-first lending protocol where lenders and borrowers post sealed intents with hidden rates. An off-chain clearing engine matches them at a uniform rate that maximizes volume — no front-running, no rate sniping. Settlement happens as direct wallet-to-wallet NIGHT transfers on the Midnight blockchain.

```
Lender (CLI A)                   Borrower (CLI B)
     │                                │
     │  lend 1000 NIGHT @ 5% min      │  borrow 1000 NIGHT @ 8% max
     │──────────────►                  │──────────────►
     │               ghost-server      │
     │           (matching engine)     │
     │        rMax(800) >= rMin(500)   │
     │◄──────── MATCH @ 650 bps ──────►│
     │                                 │
     │  settle: send 1000 NIGHT ──────►│
     │         (on-chain transfer)     │
     └─────────────────────────────────┘
```

---

## Deployed Contracts

### Localnet (midnight-local-dev)

| Component | Details |
|-----------|---------|
| GHOST Contract (Compact) | Deployed via `ghost-contract/` — sealed-bid lend/borrow/match/repay circuits |
| Node | `midnightntwrk/midnight-node:0.21.0` on `:9944` |
| Indexer | `midnightntwrk/indexer-standalone:3.1.0` on `:8087` |
| Proof Server | `midnightntwrk/proof-server:7.0.0` on `:6300` |

### Preprod

| Contract | Address |
|----------|---------|
| GHOST Contract | `81b3053a8b521a91cf075204f443f8216c81a29ac7e1c37d9532fd81ef531cfb` |
| Admin Key | `14fdfbd80de345d1280a7c54552a5992cfc8fa01df75caf47787fe2eb3bd35f4` |

---

## Features

- **Sealed-Bid Auctions** — Lenders post `rMin`, borrowers post `rMax`; rates are hidden until clearing
- **Uniform Clearing Rate** — Engine finds `r*` that maximizes matched volume every 5s epoch
- **MEV Protection** — Bots can't see or front-run sealed bids
- **ZK Smart Contract** — 9 Compact circuits (deposit, withdraw, submit/reveal bids, settle, repay)
- **On-Chain Settlement** — Matched loans settle as unshielded NIGHT transfers with DUST fees
- **HD Wallet** — BIP-44 mnemonic derivation, persistent storage, DUST auto-registration
- **Match Polling** — Background poller notifies lender/borrower when matched

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Smart Contract | Compact (Midnight ZK DSL) — 9 circuits, 4-phase epoch |
| CLI Wallet | Node.js, Midnight SDK v1, HD wallet (BIP-44) |
| Matching Server | Hono v4, JSON file store, clearing-rate auction |
| Frontend | Next.js 16, React 19, Tailwind, shadcn/ui, Lace connector |
| Blockchain | Midnight (localnet + preprod) |
| Proof Server | Docker (`midnightntwrk/proof-server:7.0.0`) |

---

## Project Structure

```
ghost-midnight/
├── ghost-cli/            # Mnemonic CLI wallet (SDK v1)
│   ├── src/
│   │   ├── index.ts          # Interactive menu + match poller + contract flows
│   │   ├── api.ts            # Contract provider setup + 9 circuit wrappers
│   │   ├── wallet-api.ts     # HD derivation, transfers, DUST registration
│   │   ├── wallet-store.ts   # Mnemonic persistence (~/.ghost/wallet.json)
│   │   ├── server-client.ts  # HTTP client for ghost-server
│   │   ├── config.ts         # Network endpoints
│   │   └── logger.ts         # Pino with custom levels
│   └── scripts/
│       ├── fund-wallets.ts   # Standalone funding script
│       └── derive-address.ts # Address derivation utility
│
├── ghost-server/         # Intent matching backend (Hono)
│   ├── src/
│   │   ├── index.ts          # HTTP server + matching loop
│   │   ├── matcher.ts        # Clearing-rate auction algorithm
│   │   └── store.ts          # JSON file persistence
│   └── data/
│       └── ghost-data.json   # Intents + loans (auto-created)
│
├── ghost-contract/       # Compact ZK smart contract
│   └── src/
│       └── ghost.compact     # 9 circuits: deposit, withdraw,
│                             # submit/reveal lend/borrow,
│                             # settle, repay, advance_phase
│
├── deploy-preprod/       # Preprod deployment (SDK 4.x)
│   ├── src/deploy.ts         # Deploy script
│   └── deployment.json       # Deployed addresses
│
├── client/               # Next.js dashboard (Lace connector)
│   └── src/                  # React UI shell
│
└── docs/                 # Protocol design documents
    ├── ghost-protocol.md     # Sealed-bid auction spec
    ├── ghost-finance.md      # Problem statement + mechanism
    └── v0-architecture.md    # End-to-end demo architecture
```

---

## Quick Start

### Prerequisites

- Node.js >= 22
- Docker and Docker Compose v2
- [midnight-local-dev](../midnight-local-dev/) repo (sibling directory)

### 1. Start Localnet

```bash
cd ../midnight-local-dev
docker compose -f standalone.yml up -d
```

Wait ~30s, then verify:

```bash
curl -sf http://127.0.0.1:9944/health && echo "node ok"
curl -sf http://127.0.0.1:8087/api/v3/graphql \
  -H 'content-type: application/json' \
  -d '{"query":"{__typename}"}' && echo " indexer ok"
```

### 2. Fund Wallets (NIGHT + DUST)

Two wallets needed — one lender, one borrower. Edit `midnight-local-dev/accounts.json`:

```json
{
  "accounts": [
    { "name": "Lender",   "mnemonic": "<24-word mnemonic>" },
    { "name": "Borrower", "mnemonic": "<24-word mnemonic>" }
  ]
}
```

```bash
cd ../midnight-local-dev
node --experimental-specifier-resolution=node --loader ts-node/esm fund-ghost.ts
```

Transfers 50,000 NIGHT + registers DUST for each wallet (~2 min).

### 3. Start Ghost Server

```bash
cd ghost-server
npm install && npm start
```

Verify: `curl -s http://localhost:8080/health`

### 4. Start CLI Wallets

```bash
# Terminal A — Lender
cd ghost-cli
npm install && npm start
# paste lender mnemonic

# Terminal B — Borrower (after Terminal A reaches menu)
HOME=/tmp/ghost-wallet2 npm start
# paste borrower mnemonic
```

---

## Demo: Lend / Borrow / Settle

### Submit Lend Intent (Terminal A)

```
Choice: 1
Lend amount (microNIGHT): 1000000000
Min rate (basis points):  500
```

### Submit Borrow Intent (Terminal B)

```
Choice: 2
Borrow amount (microNIGHT): 1000000000
Max rate (basis points):    800
Collateral (microNIGHT):    1500000000
```

`rMax (800) >= rMin (500)` — server matches within ~5s. Both CLIs log a match notification.

### Settle (Terminal A)

```
Choice: 5
Pick loan # (or 0 to cancel): 1
```

### Verify

```
Terminal A → 9   (balance decreased ~1000 NIGHT)
Terminal B → 9   (balance increased 1000 NIGHT)
Either    → 4   (my loans: "active")
Either    → 3   (0 open intents, 1 active loan)
```

---

## Smart Contract: ghost.compact

The GHOST contract implements a 4-phase sealed-bid auction:

| Phase | Name | What Happens |
|-------|------|-------------|
| 0 | Bidding | Lenders/borrowers submit hidden bids (commit hash) |
| 1 | Reveal | Bids revealed with ZK proof of balance/collateral |
| 2 | Clearing | Operator matches pairs, locks funds |
| 3 | Active | Loans are live; borrowers can repay |

### Circuits (9)

| Circuit | Description |
|---------|-------------|
| `deposit` | Add NIGHT to on-chain balance |
| `withdraw` | Remove NIGHT from balance |
| `submit_lend` | Commit hidden lend bid |
| `submit_borrow` | Commit hidden borrow bid |
| `reveal_lend` | Reveal bid, prove sufficient balance |
| `reveal_borrow` | Reveal bid, prove 150% collateral |
| `settle` | Match pair, lock lender funds + borrower collateral |
| `repay` | Borrower repays, unlocks collateral, credits lender |
| `advance_phase` | Operator transitions epoch phase (0 → 1 → 2 → 3 → 0) |

**Constraints:** Max 8 lend + 8 borrow bids per epoch. 150% minimum collateral ratio.

---

## Ghost Server: Matching Engine

The off-chain server runs a clearing-rate auction every 5 seconds:

1. Sort lend intents by `rMin` ascending
2. Sort borrow intents by `rMax` descending
3. Find rate `r*` that maximizes matched volume
4. Greedily pair lends with borrows where `lend.amount >= borrow.amount`

### API Endpoints

| Method | Path | Description |
|--------|------|-------------|
| `GET` | `/health` | Liveness + intent/loan counts |
| `POST` | `/api/v1/intents/lend` | Submit lend intent |
| `POST` | `/api/v1/intents/borrow` | Submit borrow intent |
| `POST` | `/api/v1/intents/:id/cancel` | Cancel open intent |
| `GET` | `/api/v1/intents` | List all intents + loans |
| `GET` | `/api/v1/intents/by/:addr` | Intents for address |
| `GET` | `/api/v1/matches/:addr` | Loans for address |
| `POST` | `/api/v1/loans/:id/settle` | Confirm settlement with txId |

---

## CLI Menu Reference

```
1. Lend Intent           Submit a lending offer
2. Borrow Intent         Submit a borrow request
3. List All Intents      View open intents and loans
4. My Loans              View loans involving your address
5. Settle Loan (lender)  Transfer principal to borrower on-chain
6. Send (raw)            Direct unshielded NIGHT transfer
7. Receive               Show your wallet address
8. Fund Wallet           Pull NIGHT from genesis (localnet only)
9. Refresh Wallet Info   Re-display balances
0. Exit
```

---

## On-Chain Contract Flow

`ghost-cli/src/index.ts` contains two functions that wire the Compact contract end-to-end (not yet menu-exposed):

- **`contractLendingFlow`** — deploy → deposit → submit_lend(commit) → advance_phase → reveal_lend → advance_phase → settle → repay → withdraw. Exercises all 9 circuits as the operator+lender.
- **`contractBorrowFlow`** — join existing contract → deposit collateral → submit_borrow(commit) → reveal_borrow. Counterparty flow for the borrower side.

These will replace the off-chain server path once the SDK v1/v4 mismatch is resolved.

---

## Full Reset

```bash
# 1. Stop all CLIs and ghost-server (Ctrl+C)

# 2. Reset chain
cd ../midnight-local-dev
docker compose -f standalone.yml down
docker compose -f standalone.yml up -d
# wait ~30s

# 3. Re-fund wallets
node --experimental-specifier-resolution=node --loader ts-node/esm fund-ghost.ts

# 4. Clear app state
rm -f ghost-server/data/ghost-data.json
rm -f ~/.ghost/wallet.json /tmp/ghost-wallet2/.ghost/wallet.json

# 5. Start ghost-server → CLI A → CLI B
```

---

## Roadmap (Next Milestone)

- [ ] Partial fills in matching (split large intents)
- [ ] Loan repayment + liquidation flows
- [ ] Next.js client wired to ghost-server API
- [ ] Preprod end-to-end testing

---

## License

Apache-2.0

---

*Built on [Midnight Network](https://midnight.network) — privacy-preserving blockchain.*
