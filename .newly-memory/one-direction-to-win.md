---
name: one-direction-to-win
description: "What ONE DIRECTION TO WIN is, its locked requirements, and what is still pending."
metadata:
  node_type: memory
  type: project
  originSessionId: d24e0ea8-eb58-431a-94bd-3b55690f9f64
  modified: 2026-12-11T16:18:17.446Z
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

**Phases the owner set (in order, each tested before the next):** 1) real backend + central DB, accounts/login/recovery, server-side users, profiles, balances, bets, movements, subscriptions with secure auth; 2) one shared account across Android and web with sync; 3) separate protected web admin panel (users, subscriptions, recharges, withdrawals, bets, statistics, providers, roles, audit log); 4) real SportScore / Score24 + real-odds provider integration with automatic event/result/odds lookup; 5) internal notifications + Android push + email, never Telegram.

**Built:** five native tabs (Inicio, Deportes, En directo, Predicciones, Mi cuenta), cupón modal with the signature receipt stamp, match detail, league, search, pick detail, plans, wallet (recargar / retirar / transferir / movimientos), apuestas, perfil, notificaciones, seguridad, ajustes. Sports catalogue (events, picks, experts) is still seeded locally — Phase 4 replaces it.

**PHASE 1 (backend) done and verified on the live dev backend:** Newly Backend with `backend/auth-service` (Better Auth) + `backend/api-service` (Drizzle over Neon Postgres). Tables: odi_profiles, odi_wallets, odi_transactions, odi_money_requests, odi_bets, odi_subscriptions, odi_notifications, odi_saved_picks, odi_followed_experts. Routes in `backend/api-service/src/routes/odi.ts` under `/odi/*`: bootstrap, profile, bets, deposits, withdrawals, subscriptions, analyses/spend, saved-picks, experts/:id/follow, notifications/read, and `admin/requests/:id/resolve` (requireRole('operator')). Money is integer cents; odds integer milli; the withdrawal is ONE atomic CTE (the Neon HTTP driver has no interactive transactions). App side: `src/lib/auth.ts` (Better Auth client, tokenStorage, AUTH_URL/API_URL dev URLs), `src/lib/api.ts`, `src/features/auth/*` (provider, gate in root layout), `src/app/entrar.tsx` (sign in / sign up / recover / reset), server-backed store `odi-store-v2` (`GET /odi/bootstrap`, all mutations POST then re-read). **Verified on device:** gate, sign-up landing on home with 0,00 balances, deposit request pending without crediting.

**CIERRE DEL 2026-12-11 (punto exacto de continuación):** Fase 1 terminada y probada en dispositivo: pantalla de entrada, roles de la sesión, guardado de perfil contra el servidor ("Cambios guardados en tu cuenta"), cierre de sesión vuelve a "Entrar" sin barra de pestañas, solicitud de recarga queda pendiente sin acreditar saldo, saldos a 0,00 para cuenta nueva. `bun run typecheck` y `bun run lint:slop` limpios; git limpio en `dev` (último commit de build `53d10c2`). **El APK de producción NO se generó:** el build se detuvo en prebuild con "This app calls its backend, which is not in production yet" — hay que publicar el backend a producción (Settings > Project > Deploy backend to prod) y volver a pedir el APK. No existe build web público; solo la vista previa web de prueba. Próximo paso mañana: publicar backend prod + APK, luego Fase 2 (misma cuenta Android/web).

**Still missing and to say plainly:** real payment rails (Transfermóvil/EnZona or aggregator, plus a USD channel) and legal authorization for real-money betting; a verified email domain for sign-up verification / password reset; provider keys for Phase 4; backups are the owner's.

**Why:** the owner wants a real product that earns in USD, run from a phone in Cuba (data/connectivity limits matter).
**How to apply:** keep copy honest about what is requested vs executed; check the money limits and plan prices against this file before touching them.

**APK por GitHub Actions (2026-12-11):** `.github/workflows/android-apk.yml` compila una APK de **release** con el bundle incrustado y la deja como artifact de 30 días. Se dispara con `workflow_dispatch` (entrada `flavour`: `test` o `prod`; por defecto `test`) y con push a `main` **o `dev`** — por eso basta que `dev` se suba, sin fusionar a `main`. Ayudantes en `scripts/ci/`: `apply-backend-env.mjs` (test conserva las direcciones del código; prod **rechaza** direcciones `-dev.`), `apply-android-identity.mjs` (applicationId `app.onedirectiontowin.android` y escribe `.newly/build-provenance.json`, que el plugin del proyecto exige y falla en un clon limpio sin él), `apply-signing.mjs` (firma `odiRelease` si hay `ODI_KEYSTORE_*`; si no, clave debug con aviso). `typecheck` va **después** de prebuild porque `expo-env.d.ts` está en gitignore. Verificado en clon limpio: install con `--frozen-lockfile`, prebuild y applicationId correctos. **Sin ejecutar aún en GitHub** (no hay runs y la sesión no tiene token de GitHub).
