import { Hono, type Context } from 'hono'
import { and, desc, eq, isNull, sql } from 'drizzle-orm'
import { z } from 'zod'
import type { HonoEnv } from '../env'
import { createDb, type DB } from '../db/client'
import {
  odiBets,
  odiFollowedExperts,
  odiMoneyRequests,
  odiNotifications,
  odiProfiles,
  odiSavedPicks,
  odiSubscriptions,
  odiTransactions,
  odiWallets,
} from '../db/schema'
import { authMiddleware } from '../middleware/auth'
import { requireRole } from '../access'

// ---------------------------------------------------------------------------
// ONE DIRECTION TO WIN — the account, the two wallets and every money rule.
// The app never sends a balance, a status or a price the server trusts: it sends
// an intent ("place this bet", "request this withdrawal") and this file decides.
// ---------------------------------------------------------------------------

export const MONEY_LIMITS = {
  CUP: { depositMin: 50, withdrawMin: 100, withdrawMax: 10000 },
  USD: { depositMin: 0.3, withdrawMin: 1, withdrawMax: 100 },
} as const

const WITHDRAW_COOLDOWN_MS = 24 * 60 * 60 * 1000
const MIN_ODDS_MILLI = 1200 // strictly above 1.20

const PLANS = {
  starter: { days: 30, priceCUP: 500, priceUSD: 5, analyses: 5 },
  pro: { days: 60, priceCUP: 1200, priceUSD: 10, analyses: 8 },
  elite: { days: 90, priceCUP: 2500, priceUSD: 20, analyses: null },
} as const

type PlanID = keyof typeof PLANS
type Currency = 'CUP' | 'USD'

const currency = z.enum(['CUP', 'USD'])
const toCents = (units: number) => Math.round(units * 100)
const toUnits = (cents: number) => Math.round(cents) / 100
const newID = (prefix: string) => `${prefix}_${crypto.randomUUID()}`

const db = (c: Context<HonoEnv>) => createDb(c.env.DATABASE_URL)
const uid = (c: Context<HonoEnv>) => c.get('userId')

async function readBody<T extends z.ZodTypeAny>(c: Context<HonoEnv>, schema: T): Promise<z.infer<T> | null> {
  const parsed = schema.safeParse(await c.req.json().catch(() => null))
  return parsed.success ? parsed.data : null
}

const badRequest = (c: Context<HonoEnv>, error: string, message: string) => c.json({ error, message }, 400)

/** Creates the profile and the empty wallet on the account's first request. */
async function ensureAccount(database: DB, userId: string, email: string) {
  const [existing] = await database.select().from(odiProfiles).where(eq(odiProfiles.user_id, userId)).limit(1)
  if (existing) return existing

  const base = (email.split('@')[0] || 'jugador').toLowerCase().replace(/[^a-z0-9_]/g, '').slice(0, 16) || 'jugador'
  let username = base
  for (let attempt = 0; attempt < 5; attempt += 1) {
    const [taken] = await database
      .select({ user_id: odiProfiles.user_id })
      .from(odiProfiles)
      .where(eq(odiProfiles.username, username))
      .limit(1)
    if (!taken) break
    username = `${base}${Math.floor(1000 + Math.random() * 9000)}`.slice(0, 20)
  }

  await database.insert(odiWallets).values({ user_id: userId }).onConflictDoNothing()
  const [created] = await database
    .insert(odiProfiles)
    .values({ user_id: userId, username, email })
    .onConflictDoNothing()
    .returning()
  if (created) return created
  const [row] = await database.select().from(odiProfiles).where(eq(odiProfiles.user_id, userId)).limit(1)
  return row!
}

async function walletOf(database: DB, userId: string) {
  const [row] = await database.select().from(odiWallets).where(eq(odiWallets.user_id, userId)).limit(1)
  if (row) return row
  const [created] = await database.insert(odiWallets).values({ user_id: userId }).onConflictDoNothing().returning()
  if (created) return created
  const [again] = await database.select().from(odiWallets).where(eq(odiWallets.user_id, userId)).limit(1)
  return again!
}

type WalletRow = Awaited<ReturnType<typeof walletOf>>

const centsOf = (wallet: WalletRow, cur: Currency) => (cur === 'CUP' ? wallet.cup_cents : wallet.usd_cents)
const reservedOf = (wallet: WalletRow, cur: Currency) => (cur === 'CUP' ? wallet.cup_reserved_cents : wallet.usd_reserved_cents)

function balanceColumn(cur: Currency) {
  return cur === 'CUP' ? odiWallets.cup_cents : odiWallets.usd_cents
}

async function addCents(database: DB, userId: string, cur: Currency, delta: number) {
  const column = balanceColumn(cur)
  await database
    .update(odiWallets)
    .set(cur === 'CUP' ? { cup_cents: sql`${column} + ${delta}` } : { usd_cents: sql`${column} + ${delta}` })
    .where(eq(odiWallets.user_id, userId))
}

async function notify(
  database: DB,
  userId: string,
  kind: 'bet' | 'money' | 'pick' | 'account' | 'admin',
  title: string,
  body: string,
) {
  await database.insert(odiNotifications).values({ id: newID('n'), user_id: userId, kind, title, body })
}

async function recordTransaction(
  database: DB,
  row: {
    userId: string
    kind: 'deposit' | 'withdrawal' | 'bet' | 'refund' | 'subscription' | 'win'
    currency: Currency
    amountCents: number
    note: string
    status: 'pending' | 'completed' | 'rejected'
    requestID?: string | null
  },
) {
  const [created] = await database
    .insert(odiTransactions)
    .values({
      id: newID('tx'),
      user_id: row.userId,
      kind: row.kind,
      currency: row.currency,
      amount_cents: row.amountCents,
      note: row.note,
      status: row.status,
      request_id: row.requestID ?? null,
    })
    .returning()
  return created!
}

// --- shapes the app consumes ------------------------------------------------

const txnJSON = (t: typeof odiTransactions.$inferSelect) => ({
  id: t.id,
  at: t.at.toISOString(),
  kind: t.kind,
  currency: t.currency,
  amount: toUnits(t.amount_cents),
  note: t.note,
  status: t.status,
})

const requestJSON = (r: typeof odiMoneyRequests.$inferSelect) => ({
  id: r.id,
  at: r.at.toISOString(),
  currency: r.currency,
  amount: toUnits(r.amount_cents),
  method: r.method,
  reference: r.reference,
  status: r.status,
})

const betJSON = (b: typeof odiBets.$inferSelect) => ({
  id: b.id,
  placedAt: b.placed_at.toISOString(),
  currency: b.currency,
  stake: toUnits(b.stake_cents),
  totalOdds: b.total_odds_milli / 1000,
  potentialReturn: toUnits(b.potential_return_cents),
  status: b.status,
  selections: b.selections,
  settledAt: b.settled_at?.toISOString(),
  payout: b.payout_cents == null ? undefined : toUnits(b.payout_cents),
})

const walletJSON = (w: WalletRow) => ({
  balances: { CUP: toUnits(w.cup_cents), USD: toUnits(w.usd_cents) },
  reserved: { CUP: toUnits(w.cup_reserved_cents), USD: toUnits(w.usd_reserved_cents) },
  lastCompletedWithdrawalAt: w.last_withdrawal_at?.toISOString() ?? null,
})

const profileJSON = (p: typeof odiProfiles.$inferSelect) => ({
  id: p.user_id,
  firstName: p.first_name,
  lastName: p.last_name,
  username: p.username,
  email: p.email,
  country: p.country,
  currency: p.currency,
  verified: p.verified === 1,
  joinedAt: p.joined_at.toISOString(),
})

export const odiRoutes = new Hono<HonoEnv>()
odiRoutes.use('*', authMiddleware)

// --- bootstrap --------------------------------------------------------------

odiRoutes.get('/odi/bootstrap', async (c) => {
  const database = db(c)
  const userId = uid(c)
  const profile = await ensureAccount(database, userId, c.get('email') ?? '')
  const wallet = await walletOf(database, userId)

  const [bets, transactions, requests, subscription, notifications, saved, followed] = await Promise.all([
    database.select().from(odiBets).where(eq(odiBets.user_id, userId)).orderBy(desc(odiBets.placed_at)).limit(200),
    database
      .select()
      .from(odiTransactions)
      .where(eq(odiTransactions.user_id, userId))
      .orderBy(desc(odiTransactions.at))
      .limit(300),
    database
      .select()
      .from(odiMoneyRequests)
      .where(eq(odiMoneyRequests.user_id, userId))
      .orderBy(desc(odiMoneyRequests.at))
      .limit(200),
    database.select().from(odiSubscriptions).where(eq(odiSubscriptions.user_id, userId)).limit(1),
    database
      .select()
      .from(odiNotifications)
      .where(eq(odiNotifications.user_id, userId))
      .orderBy(desc(odiNotifications.at))
      .limit(100),
    database.select().from(odiSavedPicks).where(eq(odiSavedPicks.user_id, userId)),
    database.select().from(odiFollowedExperts).where(eq(odiFollowedExperts.user_id, userId)),
  ])

  const active = subscription[0]
  return c.json({
    profile: profileJSON(profile),
    ...walletJSON(wallet),
    bets: bets.map(betJSON),
    transactions: transactions.map(txnJSON),
    requests: requests.map(requestJSON),
    subscription: active
      ? {
          planID: active.plan_id,
          startedAt: active.started_at.toISOString(),
          expiresAt: active.expires_at.toISOString(),
          analysesUsed: active.analyses_used,
        }
      : null,
    notifications: notifications.map((n) => ({
      id: n.id,
      at: n.at.toISOString(),
      title: n.title,
      body: n.body,
      kind: n.kind,
      read: n.read === 1,
    })),
    savedPicks: saved.map((s) => ({ pickID: s.pick_id, savedAt: s.saved_at.toISOString(), result: s.result })),
    followedExperts: followed.map((f) => f.expert_id),
  })
})

// --- profile ----------------------------------------------------------------

const profileBody = z.object({
  firstName: z.string().trim().max(60).optional(),
  lastName: z.string().trim().max(60).optional(),
  email: z.string().trim().email().max(320).optional(),
})

odiRoutes.post('/odi/profile', async (c) => {
  const body = await readBody(c, profileBody)
  if (!body) return badRequest(c, 'invalid_request', 'Revisa los datos del perfil.')
  const database = db(c)
  const userId = uid(c)
  await ensureAccount(database, userId, c.get('email') ?? '')
  const [updated] = await database
    .update(odiProfiles)
    .set({
      ...(body.firstName !== undefined ? { first_name: body.firstName } : {}),
      ...(body.lastName !== undefined ? { last_name: body.lastName } : {}),
      ...(body.email !== undefined ? { email: body.email } : {}),
      updated_at: new Date(),
    })
    .where(eq(odiProfiles.user_id, userId))
    .returning()
  return c.json({ profile: profileJSON(updated!) })
})

// --- bets -------------------------------------------------------------------

const selectionBody = z.object({
  key: z.string().min(1).max(120),
  matchID: z.string().min(1).max(120),
  matchLabel: z.string().min(1).max(200),
  competitionID: z.string().min(1).max(120),
  marketName: z.string().min(1).max(120),
  outcomeLabel: z.string().max(60).default(''),
  selection: z.string().min(1).max(120),
  price: z.number().positive().max(1000),
  sport: z.string().min(1).max(40),
})

const betBody = z.object({
  currency,
  stake: z.number().positive().max(1_000_000),
  selections: z.array(selectionBody).min(1).max(20),
})

odiRoutes.post('/odi/bets', async (c) => {
  const body = await readBody(c, betBody)
  if (!body) return badRequest(c, 'invalid_request', 'El cupón no tiene datos válidos.')

  const uniqueMatches = new Set(body.selections.map((s) => s.matchID))
  if (uniqueMatches.size !== body.selections.length) {
    return badRequest(c, 'same_match', 'Solo puedes elegir una opción por partido dentro de una combinada.')
  }
  const lowOdds = body.selections.find((s) => Math.round(s.price * 1000) <= MIN_ODDS_MILLI)
  if (lowOdds) {
    return badRequest(c, 'odds_too_low', `La cuota de ${lowOdds.selection} es ${lowOdds.price.toFixed(2)}. La cuota mínima es 1.21.`)
  }

  const database = db(c)
  const userId = uid(c)
  await ensureAccount(database, userId, c.get('email') ?? '')
  const wallet = await walletOf(database, userId)
  const stakeCents = toCents(body.stake)
  if (stakeCents <= 0) return badRequest(c, 'invalid_stake', 'Introduce un importe válido.')
  if (stakeCents > centsOf(wallet, body.currency)) {
    return badRequest(c, 'insufficient_funds', `Saldo ${body.currency} insuficiente. Recarga tu billetera.`)
  }

  const totalOddsMilli = body.selections.reduce((acc, s) => acc * Math.round(s.price * 1000), 1000)
  const potentialCents = Math.round((stakeCents * totalOddsMilli) / 1000)

  const [bet] = await database
    .insert(odiBets)
    .values({
      id: newID('bet'),
      user_id: userId,
      currency: body.currency,
      stake_cents: stakeCents,
      total_odds_milli: totalOddsMilli,
      potential_return_cents: potentialCents,
      status: 'pending',
      selections: body.selections,
    })
    .returning()

  await addCents(database, userId, body.currency, -stakeCents)
  await recordTransaction(database, {
    userId,
    kind: 'bet',
    currency: body.currency,
    amountCents: -stakeCents,
    note: body.selections.length === 1 ? 'Apuesta simple' : `Combinada de ${body.selections.length}`,
    status: 'completed',
  })
  await notify(
    database,
    userId,
    'bet',
    'Apuesta confirmada',
    `${body.selections.length === 1 ? 'Simple' : `Combinada de ${body.selections.length}`} · cuota ${(totalOddsMilli / 1000).toFixed(2)} · ${body.stake.toFixed(2)} ${body.currency}`,
  )

  const after = await walletOf(database, userId)
  return c.json({ bet: betJSON(bet!), ...walletJSON(after) })
})

// --- deposits ---------------------------------------------------------------

const depositBody = z.object({
  currency,
  amount: z.number().positive().max(1_000_000),
  method: z.string().trim().min(1).max(60),
  reference: z.string().trim().max(120).default(''),
})

odiRoutes.post('/odi/deposits', async (c) => {
  const body = await readBody(c, depositBody)
  if (!body) return badRequest(c, 'invalid_request', 'Revisa los datos de la recarga.')
  const limits = MONEY_LIMITS[body.currency]
  if (body.amount < limits.depositMin) {
    return badRequest(c, 'below_minimum', `La recarga mínima en ${body.currency} es ${limits.depositMin} ${body.currency}.`)
  }

  const database = db(c)
  const userId = uid(c)
  await ensureAccount(database, userId, c.get('email') ?? '')
  const amountCents = toCents(body.amount)

  const [request] = await database
    .insert(odiMoneyRequests)
    .values({
      id: newID('req'),
      user_id: userId,
      currency: body.currency,
      amount_cents: amountCents,
      method: body.method,
      reference: body.reference,
      status: 'pending',
    })
    .returning()
  const transaction = await recordTransaction(database, {
    userId,
    kind: 'deposit',
    currency: body.currency,
    amountCents,
    note: `Recarga ${body.method} · pendiente de revisión`,
    status: 'pending',
    requestID: request!.id,
  })
  await notify(
    database,
    userId,
    'money',
    'Recarga en revisión',
    `Solicitud de ${body.amount.toFixed(2)} ${body.currency} recibida. Te avisamos al aprobarla.`,
  )

  return c.json({
    request: requestJSON(request!),
    transaction: txnJSON(transaction),
    message: `Recarga de ${body.amount.toFixed(2)} ${body.currency} en revisión`,
  })
})

// --- withdrawals ------------------------------------------------------------

const withdrawalBody = z.object({
  currency,
  amount: z.number().positive().max(1_000_000),
  method: z.string().trim().min(1).max(60),
})

odiRoutes.post('/odi/withdrawals', async (c) => {
  const body = await readBody(c, withdrawalBody)
  if (!body) return badRequest(c, 'invalid_request', 'Revisa los datos de la extracción.')
  const limits = MONEY_LIMITS[body.currency]
  if (body.amount < limits.withdrawMin) {
    return badRequest(c, 'below_minimum', `La extracción mínima en ${body.currency} es ${limits.withdrawMin} ${body.currency}.`)
  }
  if (body.amount > limits.withdrawMax) {
    return badRequest(c, 'above_maximum', `La extracción máxima en ${body.currency} es ${limits.withdrawMax} ${body.currency}.`)
  }

  const database = db(c)
  const userId = uid(c)
  await ensureAccount(database, userId, c.get('email') ?? '')
  const amountCents = toCents(body.amount)

  // One statement: the guard, the reserve, the request and the ledger row land together or
  // not at all. The HTTP driver has no interactive transactions, so the wallet row is locked
  // and re-read inside this statement — two taps at once cannot both reserve the same money.
  const requestID = newID('req')
  const transactionID = newID('tx')
  const txNote = `Extracción ${body.method} · en revisión`
  const inserted = await database.execute(sql`
    WITH w AS (
      SELECT cup_cents, usd_cents, last_withdrawal_at
      FROM api.odi_wallets WHERE user_id = ${userId} FOR UPDATE
    ),
    guard AS (
      SELECT
        EXISTS (SELECT 1 FROM w) AS has_wallet,
        COALESCE((SELECT CASE WHEN ${body.currency}::text = 'CUP' THEN cup_cents ELSE usd_cents END FROM w), 0) >= ${amountCents} AS has_funds,
        NOT EXISTS (
          SELECT 1 FROM api.odi_money_requests
          WHERE user_id = ${userId} AND status = 'pending' AND amount_cents < 0
        ) AS no_pending,
        COALESCE((SELECT last_withdrawal_at <= now() - interval '24 hours' FROM w), TRUE) AS cooled
    ),
    ins AS (
      INSERT INTO api.odi_money_requests (id, user_id, currency, amount_cents, method, reference, status)
      SELECT ${requestID}, ${userId}, ${body.currency}, ${-amountCents}, ${body.method}, '', 'pending'
      FROM guard WHERE has_wallet AND has_funds AND no_pending AND cooled
      RETURNING id
    ),
    ledger AS (
      INSERT INTO api.odi_transactions (id, user_id, kind, currency, amount_cents, note, status, request_id)
      SELECT ${transactionID}, ${userId}, 'withdrawal', ${body.currency}, ${-amountCents}, ${txNote}, 'pending', id
      FROM ins
      RETURNING id
    ),
    reserved AS (
      UPDATE api.odi_wallets SET
        cup_cents = CASE WHEN ${body.currency}::text = 'CUP' THEN cup_cents - ${amountCents} ELSE cup_cents END,
        usd_cents = CASE WHEN ${body.currency}::text = 'USD' THEN usd_cents - ${amountCents} ELSE usd_cents END,
        cup_reserved_cents = CASE WHEN ${body.currency}::text = 'CUP' THEN cup_reserved_cents + ${amountCents} ELSE cup_reserved_cents END,
        usd_reserved_cents = CASE WHEN ${body.currency}::text = 'USD' THEN usd_reserved_cents + ${amountCents} ELSE usd_reserved_cents END
      WHERE user_id = ${userId} AND EXISTS (SELECT 1 FROM ins)
      RETURNING user_id
    )
    SELECT (SELECT count(*) FROM ins) AS inserted, (SELECT count(*) FROM reserved) AS reserved
  `)
  const first = (inserted.rows as Array<{ inserted: number | string; reserved: number | string }>)[0]
  const created = Number(first?.inserted ?? 0) > 0 && Number(first?.reserved ?? 0) > 0

  if (!created) {
    // Nothing changed: read why, so the person gets the rule that stopped them, not a generic error.
    const [wallet] = await database.select().from(odiWallets).where(eq(odiWallets.user_id, userId)).limit(1)
    if (!wallet) return c.json({ error: 'not_found' }, 404)
    const pending = await database
      .select({ id: odiMoneyRequests.id })
      .from(odiMoneyRequests)
      .where(
        and(
          eq(odiMoneyRequests.user_id, userId),
          eq(odiMoneyRequests.status, 'pending'),
          sql`${odiMoneyRequests.amount_cents} < 0`,
        ),
      )
      .limit(1)
    if (pending.length > 0) {
      return badRequest(
        c,
        'pending_withdrawal',
        'Tienes una extracción pendiente. Espera a que se resuelva antes de solicitar otra.',
      )
    }
    const last = wallet.last_withdrawal_at?.getTime() ?? null
    if (last && Date.now() - last < WITHDRAW_COOLDOWN_MS) {
      const hours = Math.ceil((WITHDRAW_COOLDOWN_MS - (Date.now() - last)) / 3_600_000)
      return badRequest(
        c,
        'cooldown',
        `Solo puedes retirar una vez cada 24 horas (en cualquier moneda). Próxima extracción en ${hours} h.`,
      )
    }
    return badRequest(c, 'insufficient_funds', `Saldo ${body.currency} insuficiente.`)
  }

  const [request] = await database.select().from(odiMoneyRequests).where(eq(odiMoneyRequests.id, requestID)).limit(1)
  const [transaction] = await database.select().from(odiTransactions).where(eq(odiTransactions.id, transactionID)).limit(1)
  await notify(
    database,
    userId,
    'money',
    'Extracción solicitada',
    `${body.amount.toFixed(2)} ${body.currency} reservados. Se liberan si la solicitud se rechaza.`,
  )
  const after = await walletOf(database, userId)
  return c.json({
    request: requestJSON(request!),
    transaction: txnJSON(transaction!),
    ...walletJSON(after),
    message: `Extracción de ${body.amount.toFixed(2)} ${body.currency} enviada a revisión`,
  })
})

// --- subscription and analyses ---------------------------------------------

const subscribeBody = z.object({ planID: z.enum(['starter', 'pro', 'elite']), currency })

odiRoutes.post('/odi/subscriptions', async (c) => {
  const body = await readBody(c, subscribeBody)
  if (!body) return badRequest(c, 'invalid_request', 'Plan no válido.')
  const plan = PLANS[body.planID as PlanID]
  const price = body.currency === 'CUP' ? plan.priceCUP : plan.priceUSD
  const priceCents = toCents(price)

  const database = db(c)
  const userId = uid(c)
  await ensureAccount(database, userId, c.get('email') ?? '')
  const wallet = await walletOf(database, userId)
  if (centsOf(wallet, body.currency) < priceCents) {
    return badRequest(c, 'insufficient_funds', `Saldo ${body.currency} insuficiente para este plan.`)
  }

  const startedAt = new Date()
  const expiresAt = new Date(startedAt.getTime() + plan.days * 24 * 60 * 60 * 1000)
  await database
    .insert(odiSubscriptions)
    .values({ user_id: userId, plan_id: body.planID, started_at: startedAt, expires_at: expiresAt, analyses_used: 0 })
    .onConflictDoUpdate({
      target: odiSubscriptions.user_id,
      set: { plan_id: body.planID, started_at: startedAt, expires_at: expiresAt, analyses_used: 0 },
    })
  await addCents(database, userId, body.currency, -priceCents)
  await recordTransaction(database, {
    userId,
    kind: 'subscription',
    currency: body.currency,
    amountCents: -priceCents,
    note: `Plan ${body.planID} · ${plan.days} días`,
    status: 'completed',
  })
  await notify(
    database,
    userId,
    'account',
    'Suscripción activada',
    `Plan ${body.planID} activo hasta el ${expiresAt.toISOString().slice(0, 10)}.`,
  )
  const after = await walletOf(database, userId)
  return c.json({
    subscription: {
      planID: body.planID,
      startedAt: startedAt.toISOString(),
      expiresAt: expiresAt.toISOString(),
      analysesUsed: 0,
    },
    ...walletJSON(after),
  })
})

odiRoutes.post('/odi/analyses/spend', async (c) => {
  const database = db(c)
  const userId = uid(c)
  const [sub] = await database.select().from(odiSubscriptions).where(eq(odiSubscriptions.user_id, userId)).limit(1)
  if (!sub) return badRequest(c, 'no_plan', 'Necesitas un plan activo para abrir análisis.')
  if (sub.expires_at.getTime() < Date.now()) return badRequest(c, 'plan_expired', 'Tu plan venció. Renueva para seguir abriendo análisis.')
  const plan = PLANS[sub.plan_id as PlanID]
  if (plan.analyses !== null && sub.analyses_used >= plan.analyses) {
    return badRequest(c, 'analyses_exhausted', `Agotaste los ${plan.analyses} análisis del plan.`)
  }
  const [updated] = await database
    .update(odiSubscriptions)
    .set({ analyses_used: sql`${odiSubscriptions.analyses_used} + 1` })
    .where(eq(odiSubscriptions.user_id, userId))
    .returning()
  return c.json({ analysesUsed: updated!.analyses_used })
})

// --- saved picks, followed experts, notifications ---------------------------

const savedPickBody = z.object({
  pickID: z.string().min(1).max(120),
  matchLabel: z.string().max(200).default(''),
  selection: z.string().max(120).default(''),
  price: z.number().positive().max(1000).default(1),
})

odiRoutes.post('/odi/saved-picks', async (c) => {
  const body = await readBody(c, savedPickBody)
  if (!body) return badRequest(c, 'invalid_request', 'Predicción no válida.')
  const database = db(c)
  const userId = uid(c)
  await database
    .insert(odiSavedPicks)
    .values({ user_id: userId, pick_id: body.pickID })
    .onConflictDoNothing()
  await notify(
    database,
    userId,
    'pick',
    'Predicción guardada',
    `${body.matchLabel} · ${body.selection} @ ${body.price.toFixed(2)}`,
  )
  return c.json({ saved: true })
})

odiRoutes.delete('/odi/saved-picks/:pickID', async (c) => {
  const database = db(c)
  const userId = uid(c)
  await database
    .delete(odiSavedPicks)
    .where(and(eq(odiSavedPicks.user_id, userId), eq(odiSavedPicks.pick_id, c.req.param('pickID'))))
  return c.json({ saved: false })
})

odiRoutes.post('/odi/experts/:expertID/follow', async (c) => {
  const database = db(c)
  const userId = uid(c)
  const expertID = c.req.param('expertID')
  const [existing] = await database
    .select()
    .from(odiFollowedExperts)
    .where(and(eq(odiFollowedExperts.user_id, userId), eq(odiFollowedExperts.expert_id, expertID)))
    .limit(1)
  if (existing) {
    await database
      .delete(odiFollowedExperts)
      .where(and(eq(odiFollowedExperts.user_id, userId), eq(odiFollowedExperts.expert_id, expertID)))
    return c.json({ following: false })
  }
  await database.insert(odiFollowedExperts).values({ user_id: userId, expert_id: expertID }).onConflictDoNothing()
  return c.json({ following: true })
})

odiRoutes.post('/odi/notifications/read', async (c) => {
  const database = db(c)
  await database.update(odiNotifications).set({ read: 1 }).where(eq(odiNotifications.user_id, uid(c)))
  return c.json({ read: true })
})

// --- operator resolution (the admin panel of phase 3 uses these) ------------

const resolveBody = z.object({
  decision: z.enum(['approve', 'reject']),
  note: z.string().trim().max(300).default(''),
})

odiRoutes.post('/odi/admin/requests/:requestID/resolve', requireRole('operator'), async (c) => {
  const body = await readBody(c, resolveBody)
  if (!body) return badRequest(c, 'invalid_request', 'Decisión no válida.')
  const database = db(c)
  const requestID = c.req.param('requestID')
  const operator = uid(c)

  const [request] = await database.select().from(odiMoneyRequests).where(eq(odiMoneyRequests.id, requestID)).limit(1)
  if (!request) return c.json({ error: 'not_found' }, 404)
  if (request.status !== 'pending') return badRequest(c, 'already_resolved', 'Esta solicitud ya fue resuelta.')

  const [transaction] = await database
    .select()
    .from(odiTransactions)
    .where(eq(odiTransactions.request_id, requestID))
    .limit(1)

  if (body.decision === 'approve') {
    if (request.amount_cents > 0) {
      // A deposit credits only now, when a person has verified the payment.
      await addCents(database, request.user_id, request.currency, request.amount_cents)
    } else {
      // A withdrawal leaves the reserved bucket and starts the global 24-hour clock.
      await database
        .update(odiWallets)
        .set(
          request.currency === 'CUP'
            ? { cup_reserved_cents: sql`GREATEST(${odiWallets.cup_reserved_cents} - ${-request.amount_cents}, 0)`, last_withdrawal_at: new Date() }
            : { usd_reserved_cents: sql`GREATEST(${odiWallets.usd_reserved_cents} - ${-request.amount_cents}, 0)`, last_withdrawal_at: new Date() },
        )
        .where(eq(odiWallets.user_id, request.user_id))
    }
    await database
      .update(odiMoneyRequests)
      .set({ status: 'completed', decided_by: operator, decided_at: new Date() })
      .where(eq(odiMoneyRequests.id, requestID))
    if (transaction) {
      await database.update(odiTransactions).set({ status: 'completed' }).where(eq(odiTransactions.id, transaction.id))
    }
    await notify(
      database,
      request.user_id,
      'money',
      request.amount_cents > 0 ? 'Recarga acreditada' : 'Extracción pagada',
      request.amount_cents > 0
        ? `${toUnits(request.amount_cents).toFixed(2)} ${request.currency} acreditados en tu billetera.`
        : `${toUnits(-request.amount_cents).toFixed(2)} ${request.currency} pagados. La próxima extracción se habilita en 24 h.`,
    )
  } else {
    if (request.amount_cents < 0) {
      // Rejected withdrawal: the reserved money goes back to the available balance.
      const amount = -request.amount_cents
      await addCents(database, request.user_id, request.currency, amount)
      await database
        .update(odiWallets)
        .set(
          request.currency === 'CUP'
            ? { cup_reserved_cents: sql`GREATEST(${odiWallets.cup_reserved_cents} - ${amount}, 0)` }
            : { usd_reserved_cents: sql`GREATEST(${odiWallets.usd_reserved_cents} - ${amount}, 0)` },
        )
        .where(eq(odiWallets.user_id, request.user_id))
    }
    await database
      .update(odiMoneyRequests)
      .set({ status: 'rejected', decided_by: operator, decided_at: new Date() })
      .where(eq(odiMoneyRequests.id, requestID))
    if (transaction) {
      await database.update(odiTransactions).set({ status: 'rejected' }).where(eq(odiTransactions.id, transaction.id))
    }
    await notify(
      database,
      request.user_id,
      'money',
      request.amount_cents > 0 ? 'Recarga rechazada' : 'Extracción rechazada',
      body.note || (request.amount_cents > 0 ? 'No pudimos verificar el pago.' : 'El importe volvió a tu saldo disponible.'),
    )
  }

  const [updated] = await database.select().from(odiMoneyRequests).where(eq(odiMoneyRequests.id, requestID)).limit(1)
  const wallet = await database.select().from(odiWallets).where(eq(odiWallets.user_id, request.user_id)).limit(1)
  return c.json({
    request: requestJSON(updated!),
    user: { balances: wallet[0] ? walletJSON(wallet[0] as WalletRow).balances : null },
  })
})
