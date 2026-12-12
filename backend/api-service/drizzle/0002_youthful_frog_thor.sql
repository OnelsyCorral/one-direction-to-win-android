CREATE TABLE "api"."odi_bets" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"placed_at" timestamp with time zone DEFAULT now() NOT NULL,
	"currency" text NOT NULL,
	"stake_cents" integer NOT NULL,
	"total_odds_milli" integer NOT NULL,
	"potential_return_cents" integer NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"selections" jsonb NOT NULL,
	"settled_at" timestamp with time zone,
	"payout_cents" integer
);
--> statement-breakpoint
CREATE TABLE "api"."odi_followed_experts" (
	"user_id" text NOT NULL,
	"expert_id" text NOT NULL,
	CONSTRAINT "odi_followed_experts_user_id_expert_id_pk" PRIMARY KEY("user_id","expert_id")
);
--> statement-breakpoint
CREATE TABLE "api"."odi_money_requests" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"currency" text NOT NULL,
	"amount_cents" integer NOT NULL,
	"method" text NOT NULL,
	"reference" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'pending' NOT NULL,
	"decided_by" text,
	"decided_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "api"."odi_notifications" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"title" text NOT NULL,
	"body" text NOT NULL,
	"kind" text NOT NULL,
	"read" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "api"."odi_profiles" (
	"user_id" text PRIMARY KEY NOT NULL,
	"first_name" text DEFAULT '' NOT NULL,
	"last_name" text DEFAULT '' NOT NULL,
	"username" text NOT NULL,
	"email" text NOT NULL,
	"country" text DEFAULT 'CU' NOT NULL,
	"currency" text DEFAULT 'CUP' NOT NULL,
	"verified" integer DEFAULT 0 NOT NULL,
	"joined_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "odi_profiles_username_unique" UNIQUE("username")
);
--> statement-breakpoint
CREATE TABLE "api"."odi_saved_picks" (
	"user_id" text NOT NULL,
	"pick_id" text NOT NULL,
	"saved_at" timestamp with time zone DEFAULT now() NOT NULL,
	"result" text DEFAULT 'pending' NOT NULL,
	CONSTRAINT "odi_saved_picks_user_id_pick_id_pk" PRIMARY KEY("user_id","pick_id")
);
--> statement-breakpoint
CREATE TABLE "api"."odi_subscriptions" (
	"user_id" text PRIMARY KEY NOT NULL,
	"plan_id" text NOT NULL,
	"started_at" timestamp with time zone NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"analyses_used" integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "api"."odi_transactions" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"kind" text NOT NULL,
	"currency" text NOT NULL,
	"amount_cents" integer NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"status" text NOT NULL,
	"request_id" text
);
--> statement-breakpoint
CREATE TABLE "api"."odi_wallets" (
	"user_id" text PRIMARY KEY NOT NULL,
	"cup_cents" integer DEFAULT 0 NOT NULL,
	"usd_cents" integer DEFAULT 0 NOT NULL,
	"cup_reserved_cents" integer DEFAULT 0 NOT NULL,
	"usd_reserved_cents" integer DEFAULT 0 NOT NULL,
	"last_withdrawal_at" timestamp with time zone
);
--> statement-breakpoint
CREATE INDEX "odi_bets_user_idx" ON "api"."odi_bets" USING btree ("user_id","placed_at");--> statement-breakpoint
CREATE INDEX "odi_money_requests_user_idx" ON "api"."odi_money_requests" USING btree ("user_id","at");--> statement-breakpoint
CREATE INDEX "odi_money_requests_status_idx" ON "api"."odi_money_requests" USING btree ("status");--> statement-breakpoint
CREATE INDEX "odi_notifications_user_idx" ON "api"."odi_notifications" USING btree ("user_id","at");--> statement-breakpoint
CREATE INDEX "odi_transactions_user_idx" ON "api"."odi_transactions" USING btree ("user_id","at");