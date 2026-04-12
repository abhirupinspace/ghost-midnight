# GHOST CLI Wallet

Mnemonic-based CLI wallet for GHOST Finance on Midnight Network. Supports peer-to-peer lending/borrowing via an off-chain matching server with on-chain settlement.

## Prerequisites

- **Node.js** >= 22
- **Docker** and **Docker Compose** v2
- **midnight-local-dev** repo (sibling directory) for localnet
- **ghost-server** running on `localhost:8080`

## 1. Start Localnet

```bash
cd ../../../midnight-local-dev
docker compose -f standalone.yml up -d
```

Wait ~30s, then verify:

```bash
curl -sf http://127.0.0.1:9944/health && echo "node ok"
curl -sf http://127.0.0.1:8087/api/v3/graphql \
  -H 'content-type: application/json' \
  -d '{"query":"{__typename}"}' && echo " indexer ok"
```

Services:

| Service      | Port |
|--------------|------|
| Node         | 9944 |
| Indexer      | 8087 |
| Proof Server | 6300 |

## 2. Fund Wallets (NIGHT + DUST)

Two wallets are needed: one lender, one borrower. Each needs NIGHT tokens and DUST (for tx fees).

Edit `midnight-local-dev/accounts.json` with your wallet mnemonics:

```json
{
  "accounts": [
    { "name": "Lender",   "mnemonic": "<24-word mnemonic>" },
    { "name": "Borrower", "mnemonic": "<24-word mnemonic>" }
  ]
}
```

Then run the funding script:

```bash
cd ../../../midnight-local-dev
node --experimental-specifier-resolution=node --loader ts-node/esm fund-ghost.ts
```

This transfers 50,000 NIGHT from the genesis wallet and registers DUST generation for each account (~2 min total). Wait for `All 2 accounts funded with NIGHT + DUST`.

## 3. Start Ghost Server

```bash
cd ../ghost-server
npm start
```

Verify: `curl -s http://localhost:8080/health` should return `{"ok":true, ...}`.

## 4. Start Ghost CLI

### Terminal A — Lender

```bash
cd ghost-cli
npm install
npm start
```

Paste the lender's 24-word mnemonic when prompted. The CLI syncs, verifies funds, registers DUST, then shows the main menu.

### Terminal B — Borrower

A second CLI instance needs its own wallet storage. Override `HOME` so the saved mnemonic doesn't collide:

```bash
HOME=/tmp/ghost-wallet2 npm start
```

Paste the borrower's mnemonic. Wait until the menu appears.

> **Important**: start Terminal B only AFTER Terminal A reaches the menu. Running both simultaneously can cause proof-server contention.

## 5. Demo: Lend/Borrow/Settle

### Submit a Lend Intent (Terminal A)

```
Choice: 1
Lend amount (microNIGHT): 1000000000
Min rate (basis points):  500
```

### Submit a Borrow Intent (Terminal B)

```
Choice: 2
Borrow amount (microNIGHT): 1000000000
Max rate (basis points):    800
Collateral (microNIGHT):    1500000000
```

Since `rMax (800) >= rMin (500)`, the server matches the intents within ~5 seconds. Both CLIs log a match notification.

### Settle the Loan (Terminal A)

The lender settles by transferring the principal on-chain:

```
Choice: 5
Pick loan # (or 0 to cancel): 1
```

### Verify

```
Terminal A → 9   (refresh: balance decreased by ~1000 NIGHT + fees)
Terminal B → 9   (refresh: balance increased by 1000 NIGHT)
Terminal A → 4   (my loans: shows loan as "active")
Terminal B → 4   (my loans: shows loan as "active")
Terminal A → 3   (list all: 0 open intents, 1 active loan)
```

## Menu Reference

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

## Full Reset

To start completely fresh (e.g. before a demo recording):

```bash
# 1. Stop all CLIs and ghost-server (Ctrl+C)

# 2. Reset the chain
cd ../../../midnight-local-dev
docker compose -f standalone.yml down
docker compose -f standalone.yml up -d
# wait ~30s for healthy

# 3. Re-fund wallets
node --experimental-specifier-resolution=node --loader ts-node/esm fund-ghost.ts

# 4. Clear application state
rm -f ../ghost-midnight/ghost-server/data/ghost-data.json
rm -f ~/.ghost/wallet.json /tmp/ghost-wallet2/.ghost/wallet.json

# 5. Restart ghost-server, then both CLIs
```

## Configuration

Network endpoints in `src/config.ts`:

```typescript
indexer     = 'http://127.0.0.1:8087/api/v3/graphql';
indexerWS   = 'ws://127.0.0.1:8087/api/v3/graphql/ws';
node        = 'http://127.0.0.1:9944';
proofServer = 'http://127.0.0.1:6300';
serverUrl   = process.env.GHOST_SERVER_URL ?? 'http://localhost:8080';
```

## Architecture

| File | Purpose |
|------|---------|
| `src/index.ts` | Interactive CLI and menu loop |
| `src/wallet-api.ts` | Wallet SDK integration (HD derivation, transfers, DUST registration) |
| `src/wallet-store.ts` | Mnemonic persistence (`~/.ghost/wallet.json`) |
| `src/server-client.ts` | HTTP client for ghost-server (intents, matching, settlement) |
| `src/config.ts` | Network endpoint configuration |
| `src/logger.ts` | Pino logger with custom log levels |

## Troubleshooting

**"Waiting for sync..." loops forever**
- Localnet not running. Start it with `docker compose -f standalone.yml up -d`.

**"No dust tokens found"**
- DUST not registered. Re-run `fund-ghost.ts` from `midnight-local-dev`.

**"Custom error: 139" on transaction submit**
- Chain ran too long on dev preset. Do a full reset (see above).

**"Transaction got dropped, mempool likely full"**
- Don't start both CLIs simultaneously. Start lender first, wait for menu, then start borrower.

**Settlement fails but match succeeded**
- Verify DUST balance via menu option 9. If DUST is 0, re-run funding.

## License

Apache-2.0
