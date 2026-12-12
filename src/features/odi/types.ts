export type SportID = 'football' | 'basketball' | 'tennis' | 'hockey' | 'esports';

export type MatchStatus = 'scheduled' | 'live' | 'finished';

export type Currency = 'CUP' | 'USD';

export type BetStatus = 'pending' | 'won' | 'lost' | 'void';

export type PickStatus = 'pending' | 'won' | 'lost';

export type PickRisk = 'Alta' | 'Media';

export interface Team {
  name: string;
  short: string;
}

export interface Competition {
  id: string;
  name: string;
  short: string;
  country: string;
  sport: SportID;
}

export interface Outcome {
  /** Stable id, e.g. "1", "X", "2", "over". */
  id: string;
  /** Short label shown inside the price button: 1 / X / 2 / Over 2.5. */
  label: string;
  /** Full selection name stored on the bet, e.g. "Real Madrid". */
  selection: string;
  price: number;
  /** false → the market has no price for this outcome (shows an em dash). */
  available: boolean;
}

export interface Market {
  id: string;
  name: string;
  outcomes: Outcome[];
}

export interface MatchEvent {
  id: string;
  sport: SportID;
  competitionID: string;
  home: Team;
  away: Team;
  /** ISO timestamp of kickoff. */
  start: string;
  status: MatchStatus;
  /** Clock / period line, e.g. "67'", "Q3 04:32", "Set 2 3-4". */
  clock?: string;
  /** Score lines already formatted per sport, e.g. ["1","0"] or ["6 3","4 4"]. */
  score?: [string, string];
  markets: Market[];
}

export interface Selection {
  key: string;
  matchID: string;
  matchLabel: string;
  competitionID: string;
  marketName: string;
  outcomeLabel: string;
  selection: string;
  price: number;
  sport: SportID;
}

export interface Bet {
  id: string;
  placedAt: string;
  currency: Currency;
  stake: number;
  totalOdds: number;
  potentialReturn: number;
  status: BetStatus;
  selections: Selection[];
  settledAt?: string;
  payout?: number;
}

export interface Transaction {
  id: string;
  at: string;
  kind: 'deposit' | 'withdrawal' | 'bet' | 'refund' | 'subscription' | 'win';
  currency: Currency;
  amount: number;
  note: string;
  status: 'pending' | 'completed' | 'rejected';
}

export interface MoneyRequest {
  id: string;
  at: string;
  currency: Currency;
  amount: number;
  method: string;
  reference: string;
  status: 'pending' | 'rejected' | 'completed';
}

export interface SubscriptionPlan {
  id: 'starter' | 'pro' | 'elite';
  name: string;
  days: number;
  priceCUP: number;
  priceUSD: number;
  /** null → unlimited analyses. */
  analyses: number | null;
  tagline: string;
}

export interface ActiveSubscription {
  planID: SubscriptionPlan['id'];
  startedAt: string;
  expiresAt: string;
  analysesUsed: number;
}

export interface Expert {
  id: string;
  name: string;
  sport: string;
  winRate: number;
  picks: number;
}

export interface Pick {
  id: string;
  matchID: string;
  competitionID: string;
  matchLabel: string;
  start: string;
  marketName: string;
  selection: string;
  price: number;
  probability: number;
  risk: PickRisk;
  rationale: string;
  source: string;
  updatedAt: string;
  expertID: string;
  result: PickStatus;
}

export interface SavedPick {
  pickID: string;
  savedAt: string;
  result: PickStatus;
}

export interface AppNotification {
  id: string;
  at: string;
  title: string;
  body: string;
  kind: 'bet' | 'money' | 'pick' | 'account' | 'admin';
  read: boolean;
}

export interface UserProfile {
  id: string;
  firstName: string;
  lastName: string;
  username: string;
  email: string;
  country: string;
  currency: Currency;
  verified: boolean;
  joinedAt: string;
}
