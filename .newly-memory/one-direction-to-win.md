---
name: one-direction-to-win
description: "What ONE DIRECTION TO WIN is, its locked requirements, and what is still pending."
metadata:
  node_type: memory
  type: project
  originSessionId: d24e0ea8-eb58-431a-94bd-3b55690f9f64
  modified: 2026-12-11T15:48:01.730Z
---

ONE DIRECTION TO WIN — international sports analysis + betting platform (Expo app in this project), dark navy/electric blue identity, built to the owner's five design screenshots.

**Hard constraints from the owner (do not change):**
- No Telegram integration or dependency.
- Never invent events, never present estimated odds as real odds, never claim a financial operation happened when it is only requested.
- No deposit credited from a screenshot without verification; money rules enforced on the server, never only on the phone.
- Do not remove features to simplify. Do not change the agreed money limits.
- Odds must be > 1.20. Not football-only. Exactly 5 daily multi-sport ideas when justified.
- Exactly three plans: Starter 30 days 500 CUP / 5 USD / 5 analyses; Pro 60 days 1200 CUP / 10 USD / 8 analyses; Elite 90 days 2500 CUP / 20 USD / unlimited.
- Two wallets (CUP and USD) with a global 24-hour withdrawal cooldown across currencies.
- CUP: deposit min 50, withdraw min 100, max 10 000. USD: deposit min 0.30, withdraw min 1, max 100.

**Built so far (local-first, Zustand + MMKV store `odi-store-v1`):** five native tabs (Inicio, Deportes, En directo, Predicciones, Mi cuenta), cupón modal with the signature receipt stamp, match detail, league, search, pick detail, plans, wallet (recargar / retirar / transferir / movimientos), apuestas, perfil, notificaciones, seguridad, ajustes. Data is seeded demo data because there is no shared backend yet.

**Pending:** real data provider (SportScore/Score24) and odds ingestion, admin panel with roles, shared backend for accounts/sync between APK and web, web platform, support/content module, notification delivery.

**Why:** the owner wants a real product that earns in USD, run from a phone in Cuba (data/connectivity limits matter).
**How to apply:** keep copy honest about what is requested vs executed; check the money limits and plan prices against this file before touching them.
