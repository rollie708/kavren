# KAVREN

KAVREN is a self-contained Vite trading terminal concept for Elysium Mainnet.

## Routes

- `/` — product overview, market intelligence and KAVREN community entry points
- `/trade` — chart-first perpetual trading terminal with order ticket and account tabs
- `/markets` — searchable, filterable multi-market directory
- `/portfolio` — private account and wallet view with empty states

## Product state

The interface is deliberately marked as **demo execution**. It does not claim to execute live trades or fabricate a blockchain transaction. The application includes:

- A modular EVM wallet connector using the injected `window.ethereum` provider
- Elysium Mainnet network switching/addition flow
- Elysium configuration using chain ID `1339` (`0x53b`), PYR native currency, official RPC endpoints and explorer configuration
- A market-data adapter that attempts a public crypto feed and falls back to clearly labeled sample data when the feed is unavailable
- Demo order validation/preview with leverage, position size, liquidation estimate and fee estimate

Before production use, connect a documented Elysium-compatible market-data service and execution/matching infrastructure. Smart-contract addresses, oracle configuration, liquidity, risk controls, authentication, persistence and server-side authorization remain deployment configuration rather than being implied by this frontend.

## Development

```bash
npm install
npm run dev
npm run build
```

Official X: https://x.com/kavrentradee

Elysium references used for the network configuration:

- https://elysiumchain.tech/
- https://chainid.network/chains.json
