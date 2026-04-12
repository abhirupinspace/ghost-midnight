# GHOST Finance

Privacy-preserving DeFi lending protocol on Midnight Network. Uses sealed-bid batch auctions for price discovery with zero-knowledge proofs ensuring bids remain confidential until reveal.

## Contract Address (Preprod)

```
TBD - deploy via ghost-cli or ghost-frontend to get address
```

Once deployed, set the address in `ghost-frontend/.env`:

## Architecture

```
ghost-contract/    Compact smart contract (9 ZK circuits, ~260 lines)
ghost-cli/         Node.js CLI for contract interaction on localnet
ghost-frontend/    React frontend with Lace wallet integration
docs/              Protocol documentation
```

### Epoch Lifecycle

The protocol runs in 4-phase epochs:

```
BIDDING -> REVEAL -> CLEARING -> ACTIVE -> (next epoch)
```

- BIDDING: users submit SHA-256 commitment hashes hiding amount and rate
- REVEAL: users prove their bids match their commitments
- CLEARING: operator settles matched pairs at the clearing rate
- ACTIVE: borrowers repay loans, collateral returned

### Contract Circuits

| Circuit | Phase | Description |
|---------|-------|-------------|
| deposit | any | Add funds to protocol |
| withdraw | any | Remove unlocked funds |
| submit_lend | BIDDING | Submit sealed lend commitment |
| submit_borrow | BIDDING | Submit sealed borrow commitment |
| reveal_lend | REVEAL | Reveal lend bid with proof |
| reveal_borrow | REVEAL | Reveal borrow bid, verify 150% collateral |
| settle | CLEARING | Create loan from matched pair |
| repay | ACTIVE | Repay loan, return collateral |
| advance_phase | any | Operator-only phase transition |

## Prerequisites

- Node.js >= 18
- npm
- Compact compiler (for contract compilation): `compact compile +0.28.0`
- Docker (for proof server): `midnightntwrk/proof-server`
- Lace browser extension with Midnight support enabled

## Setup

### 1. Build the contract

```bash
cd ghost-contract
npm install
npm run compact    # compile ghost.compact -> managed artifacts
npm run build      # typescript -> dist/
```

### 2. Run tests

```bash
cd ghost-contract
npm test
```

Tests use an in-memory simulator covering:
- Deposit and withdraw
- Phase management
- Full epoch cycle (commit, reveal, clear, repay)
- Undercollateralization rejection
- Rate satisfaction checks

### 3. Start the proof server

```bash
docker run -p 6300:6300 midnightntwrk/proof-server:8.0.3
```

### 4. Run the CLI (localnet)

Requires a running Midnight localnet (node on :9944, indexer on :8088).

```bash
cd ghost-cli
npm install
npm run build
npm start
```

The CLI uses a hardcoded Alice mnemonic for localnet and provides an interactive menu for all 9 circuit operations.

### 5. Run the frontend (preprod)

```bash
cd ghost-frontend
npm install
npm run prepare:zk    # copies ZK artifacts from ghost-contract
cp .env.example .env  # edit with your contract address
npm run dev           # starts on http://localhost:3007
```

The frontend connects to Midnight preprod via:
- Indexer: https://indexer.preprod.midnight.network/api/v4/graphql
- Node: wss://rpc.preprod.midnight.network
- Proof server: http://localhost:6300 (local docker)

### 6. Deploy the contract

Option A -- via CLI (localnet):
```bash
cd ghost-cli
npm start
# select deploy from menu
```

Option B -- via frontend: connect Lace wallet, the SDK handles deployment if no contract address is configured.

After deployment, copy the contract address and set `VITE_CONTRACT_ADDRESS` in `ghost-frontend/.env`.

## Frontend Pages

| Page | Purpose |
|------|---------|
| Dashboard | Phase indicator, protocol stats, deposit/withdraw |
| Lend | Submit and reveal sealed lend bids |
| Borrow | Submit and reveal sealed borrow bids with collateral |
| Loans | View active loans, repay |
| Operator | Advance phase, settle matches (requires operator key) |

The UI is phase-gated: bid submission only works in BIDDING, reveals only in REVEAL, settlement only in CLEARING, repayment only in ACTIVE.

Sealed bid commitments are stored in browser localStorage so users can reveal after page refresh.

## Tech Stack

- Contract: Compact language (Midnight's ZK DSL)
- CLI: TypeScript, midnight-js SDK, wallet-sdk
- Frontend: React 18, Vite, TypeScript, Tailwind CSS, Zustand
- Wallet: Lace via @midnight-ntwrk/dapp-connector-api
- Proofs: Groth16 SNARKs via Midnight proof server

## Network Configuration

### Localnet (CLI)
```
Indexer:      http://127.0.0.1:8088/api/v3/graphql
Node:         http://127.0.0.1:9944
Proof server: http://127.0.0.1:6300
```

### Preprod (Frontend)
```
Indexer:      https://indexer.preprod.midnight.network/api/v4/graphql
Node:         wss://rpc.preprod.midnight.network
Proof server: http://localhost:6300  (run locally via docker)
```

## License

Apache-2.0
