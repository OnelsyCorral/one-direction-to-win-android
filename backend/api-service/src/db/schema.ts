import { pgSchema, text, integer, timestamp, jsonb, index, primaryKey } from 'drizzle-orm/pg-core';

// api-service tables live in their own Postgres schema so the auth-service
// (which shares the tenant Neon DB) can migrate without touching api
// tables / sequences, and vice versa. The Worker connects
// with the default search_path; queries against these tables use the
// schema-qualified names emitted by drizzle.
export const apiSchema = pgSchema('api');

export const newlyMeta = apiSchema.table(
  '_newly_meta',
  {
    id: integer('id').primaryKey().generatedByDefaultAsIdentity(),
    project_id: text('project_id').notNull(),
    env: text('env').notNull(),
    template_version: text('template_version').notNull(),
  },
  (table) => ({
    projectIdIdx: index('_newly_meta_project_id_idx').on(table.project_id),
  }),
);

export type NewlyMetaRow = typeof newlyMeta.$inferSelect;
export type NewlyMetaInsert = typeof newlyMeta.$inferInsert;

export const kvEntries = apiSchema.table(
  'kv_entries',
  {
    key: text('key').primaryKey(),
    value: jsonb('value'),
    expires_at: timestamp('expires_at', { withTimezone: true }),
  },
  (table) => ({
    expiresAtIdx: index('kv_entries_expires_at_idx').on(table.expires_at),
  }),
);

export type KvEntriesRow = typeof kvEntries.$inferSelect;
export type KvEntriesInsert = typeof kvEntries.$inferInsert;

// App access (src/access): who may see the app's private areas. Roles are free-form
// strings the app picks; 'admin' is the one that manages access.
export const appMembers = apiSchema.table('app_members', {
  user_id: text('user_id').primaryKey(),
  role: text('role').notNull(),
  added_by: text('added_by'),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const appInvites = apiSchema.table('app_invites', {
  id: text('id').primaryKey(),
  token_hash: text('token_hash').notNull().unique(),
  role: text('role').notNull(),
  // Null when Newly sent it (an admin invite the owner asked for).
  created_by: text('created_by'),
  // Who it was emailed to, for display only: access never matches on email.
  email: text('email'),
  expires_at: timestamp('expires_at', { withTimezone: true }).notNull(),
  max_uses: integer('max_uses').notNull().default(1),
  uses: integer('uses').notNull().default(0),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const appJoinRequests = apiSchema.table('app_join_requests', {
  id: text('id').primaryKey(),
  user_id: text('user_id').notNull().unique(),
  note: text('note'),
  status: text('status', { enum: ['pending', 'approved', 'declined'] }).notNull().default('pending'),
  role: text('role'),
  decided_by: text('decided_by'),
  created_at: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  decided_at: timestamp('decided_at', { withTimezone: true }),
});

// Nonces of the platform's signed requests: the primary key makes each request single-use.
export const appPlatformNonces = apiSchema.table('app_platform_nonces', {
  nonce: text('nonce').primaryKey(),
  used_at: timestamp('used_at', { withTimezone: true }).notNull().defaultNow(),
});

// ---------------------------------------------------------------------------
// ONE DIRECTION TO WIN — tenant tables.
// Every money amount is an integer count of cents (2 decimals) so arithmetic is
// exact; the API converts to currency units at the edge. Nothing here is ever
// written by the app: the API service owns every balance change.
// ---------------------------------------------------------------------------

/** The account's public profile. `user_id` is the auth-service user id (JWT `sub`). */
export const odiProfiles = apiSchema.table('odi_profiles', {
  user_id: text('user_id').primaryKey(),
  first_name: text('first_name').notNull().default(''),
  last_name: text('last_name').notNull().default(''),
  username: text('username').notNull().unique(),
  email: text('email').notNull(),
  country: text('country').notNull().default('CU'),
  currency: text('currency', { enum: ['CUP', 'USD'] }).notNull().default('CUP'),
  verified: integer('verified').notNull().default(0),
  joined_at: timestamp('joined_at', { withTimezone: true }).notNull().defaultNow(),
  updated_at: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

/** Two wallets per account, in cents, plus the global 24-hour withdrawal clock. */
export const odiWallets = apiSchema.table('odi_wallets', {
  user_id: text('user_id').primaryKey(),
  cup_cents: integer('cup_cents').notNull().default(0),
  usd_cents: integer('usd_cents').notNull().default(0),
  cup_reserved_cents: integer('cup_reserved_cents').notNull().default(0),
  usd_reserved_cents: integer('usd_reserved_cents').notNull().default(0),
  last_withdrawal_at: timestamp('last_withdrawal_at', { withTimezone: true }),
});

/** Every movement that changes a wallet, with the status it really has. */
export const odiTransactions = apiSchema.table(
  'odi_transactions',
  {
    id: text('id').primaryKey(),
    user_id: text('user_id').notNull(),
    at: timestamp('at', { withTimezone: true }).notNull().defaultNow(),
    kind: text('kind', { enum: ['deposit', 'withdrawal', 'bet', 'refund', 'subscription', 'win'] }).notNull(),
    currency: text('currency', { enum: ['CUP', 'USD'] }).notNull(),
    amount_cents: integer('amount_cents').notNull(),
    note: text('note').notNull().default(''),
    status: text('status', { enum: ['pending', 'completed', 'rejected'] }).notNull(),
    request_id: text('request_id'),
  },
  (table) => ({
    userIdx: index('odi_transactions_user_idx').on(table.user_id, table.at),
  }),
);

/** Deposit (positive) and withdrawal (negative) requests waiting for a person to resolve. */
export const odiMoneyRequests = apiSchema.table(
  'odi_money_requests',
  {
    id: text('id').primaryKey(),
    user_id: text('user_id').notNull(),
    at: timestamp('at', { withTimezone: true }).notNull().defaultNow(),
    currency: text('currency', { enum: ['CUP', 'USD'] }).notNull(),
    amount_cents: integer('amount_cents').notNull(),
    method: text('method').notNull(),
    reference: text('reference').notNull().default(''),
    status: text('status', { enum: ['pending', 'rejected', 'completed'] }).notNull().default('pending'),
    decided_by: text('decided_by'),
    decided_at: timestamp('decided_at', { withTimezone: true }),
  },
  (table) => ({
    userIdx: index('odi_money_requests_user_idx').on(table.user_id, table.at),
    statusIdx: index('odi_money_requests_status_idx').on(table.status),
  }),
);

export const odiBets = apiSchema.table(
  'odi_bets',
  {
    id: text('id').primaryKey(),
    user_id: text('user_id').notNull(),
    placed_at: timestamp('placed_at', { withTimezone: true }).notNull().defaultNow(),
    currency: text('currency', { enum: ['CUP', 'USD'] }).notNull(),
    stake_cents: integer('stake_cents').notNull(),
    total_odds_milli: integer('total_odds_milli').notNull(),
    potential_return_cents: integer('potential_return_cents').notNull(),
    status: text('status', { enum: ['pending', 'won', 'lost', 'void'] }).notNull().default('pending'),
    selections: jsonb('selections').notNull(),
    settled_at: timestamp('settled_at', { withTimezone: true }),
    payout_cents: integer('payout_cents'),
  },
  (table) => ({
    userIdx: index('odi_bets_user_idx').on(table.user_id, table.placed_at),
  }),
);

export const odiSubscriptions = apiSchema.table('odi_subscriptions', {
  user_id: text('user_id').primaryKey(),
  plan_id: text('plan_id', { enum: ['starter', 'pro', 'elite'] }).notNull(),
  started_at: timestamp('started_at', { withTimezone: true }).notNull(),
  expires_at: timestamp('expires_at', { withTimezone: true }).notNull(),
  analyses_used: integer('analyses_used').notNull().default(0),
});

export const odiNotifications = apiSchema.table(
  'odi_notifications',
  {
    id: text('id').primaryKey(),
    user_id: text('user_id').notNull(),
    at: timestamp('at', { withTimezone: true }).notNull().defaultNow(),
    title: text('title').notNull(),
    body: text('body').notNull(),
    kind: text('kind', { enum: ['bet', 'money', 'pick', 'account', 'admin'] }).notNull(),
    read: integer('read').notNull().default(0),
  },
  (table) => ({
    userIdx: index('odi_notifications_user_idx').on(table.user_id, table.at),
  }),
);

export const odiSavedPicks = apiSchema.table(
  'odi_saved_picks',
  {
    user_id: text('user_id').notNull(),
    pick_id: text('pick_id').notNull(),
    saved_at: timestamp('saved_at', { withTimezone: true }).notNull().defaultNow(),
    result: text('result', { enum: ['pending', 'won', 'lost'] }).notNull().default('pending'),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.user_id, table.pick_id] }),
  }),
);

export const odiFollowedExperts = apiSchema.table(
  'odi_followed_experts',
  {
    user_id: text('user_id').notNull(),
    expert_id: text('expert_id').notNull(),
  },
  (table) => ({
    pk: primaryKey({ columns: [table.user_id, table.expert_id] }),
  }),
);
