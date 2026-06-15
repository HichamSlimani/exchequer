# EXCHEQUER

A fixed communal bounty, split among rival petitions by an on-chain AI. You do not get a verdict and a row in a list. You get a share of a pool that everyone is pulling at, and every new grant dilutes the rest.

## What settles on chain

A petition is never judged in isolation. The exchequer reads your plea against the funding criteria, assigns a merit weight, and then the entire fixed pool is re-normalized across every funded petition. Your share is relative. It moves when others arrive, and it fades when the season turns.

## The split, in plain terms

- `POOL` is a constant (100000 units). It never grows.
- Each funded petition holds a `weight` from 0 to 100.
- `share = weight / sum(all weights) * POOL`, derived live in the UI.
- `DENY` sets weight to 0. `PARTIAL` is capped at 50. `GRANT` keeps the full weight.
- `advance_season` erodes every weight to four fifths of itself, reopening the treasury.

## Contract surface

| Method | Kind | Effect |
| --- | --- | --- |
| `petition(title, plea)` | write, AI consensus | the exchequer rules a tier and weight; the petition enters the split |
| `advance_season()` | write, deterministic | turns the season and erodes all standing weights |
| `get_stats()` | view | petitions, funded count, pool, season, total weight |
| `get_petitions(start)` | view | a page of petitions with their weights |
| `get_chronicle(start)` | view | recent rulings and season turns, newest first |

## Consensus

The tier and weight come from `gl.nondet.exec_prompt` under `gl.vm.run_nondet_unsafe`. Validators re-run the ruling and compare the tier exactly and the weight within a tolerance band. Never `strict_eq` on the model. A deterministic backstop enforces the tier floors before any weight is stored, so the prompt persuades but the code decides.

## Build

```
cd frontend
npm run build   # static export to out/, no basePath (served from a domain root)
node ../scripts/no-emoji.js
```

The petitioner pays only network fees in test GEN, mostly refunded after an AI write settles. There is no custody and no deposit.

## Deployment

| Field | Value |
| --- | --- |
| Live | https://exchequer.pages.dev/ |
| Network | GenLayer Bradbury Testnet (chain id 4221) |
| Contract | `0xeBC4bAe5d3022d00427AC160d3708bd39B4e9620` |
| Explorer | https://explorer-bradbury.genlayer.com/address/0xeBC4bAe5d3022d00427AC160d3708bd39B4e9620 |
| Deploy tx | `0x7f494b6ed32b0a783c65f6f0f4797fd52f3f28a089da442d1a653ec18cf28c46` |
| Faucet | https://testnet-faucet.genlayer.foundation/ |
