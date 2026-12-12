import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { apiGet, apiPost, ApiError } from '@/lib/api';
import { zustandStorage } from '@/lib/storage';

import { EXPERTS, PLANS, PROFILE, seedEvents, seedPicks } from '@/features/odi/seed';
import type {
  ActiveSubscription,
  AppNotification,
  Bet,
  Currency,
  MatchEvent,
  MoneyRequest,
  Pick,
  SavedPick,
  Selection,
  SubscriptionPlan,
  Transaction,
  UserProfile,
} from '@/features/odi/types';

export const MONEY_LIMITS = {
  CUP: { depositMin: 50, withdrawMin: 100, withdrawMax: 10000, symbol: 'CUP' },
  USD: { depositMin: 0.3, withdrawMin: 1, withdrawMax: 100, symbol: 'USD' },
} as const;

export type MoneyResult = { ok: true; message: string } | { ok: false; message: string };

/** What the app knows about its own account: everything else in the store is interface state. */
interface ServerSnapshot {
  profile: UserProfile;
  balances: Record<Currency, number>;
  reserved: Record<Currency, number>;
  lastCompletedWithdrawalAt: string | null;
  bets: Bet[];
  transactions: Transaction[];
  requests: MoneyRequest[];
  subscription: ActiveSubscription | null;
  notifications: AppNotification[];
  savedPicks: SavedPick[];
  followedExperts: string[];
}

export type SyncStatus = 'idle' | 'loading' | 'ready' | 'error';

interface OdiState {
  profile: UserProfile;
  events: MatchEvent[];
  balances: Record<Currency, number>;
  reserved: Record<Currency, number>;
  transactions: Transaction[];
  requests: MoneyRequest[];
  lastCompletedWithdrawalAt: string | null;
  bets: Bet[];
  subscription: ActiveSubscription | null;
  plans: SubscriptionPlan[];
  picks: Pick[];
  savedPicks: SavedPick[];
  followedExperts: string[];
  notifications: AppNotification[];
  slip: Selection[];
  slipCurrency: Currency;
  stake: number;

  syncStatus: SyncStatus;
  syncError: string | null;
  /** Reads the account from the server. Runs on sign-in, on foreground and after every change. */
  refresh: () => Promise<void>;
  /** Forgets the local copy when the person signs out. */
  clearAccount: () => void;

  addToSlip: (selection: Selection) => void;
  removeFromSlip: (key: string) => void;
  clearSlip: () => void;
  setStake: (value: number) => void;
  setSlipCurrency: (currency: Currency) => void;
  placeBet: () => Promise<MoneyResult>;

  requestDeposit: (
    currency: Currency,
    amount: number,
    method: string,
    reference: string,
  ) => Promise<MoneyResult>;
  requestWithdrawal: (currency: Currency, amount: number, method: string) => Promise<MoneyResult>;

  subscribe: (planID: SubscriptionPlan['id'], currency: Currency) => Promise<MoneyResult>;
  spendAnalysis: () => Promise<MoneyResult>;

  toggleFollowExpert: (expertID: string) => Promise<void>;
  savePick: (pickID: string) => Promise<void>;

  markNotificationsRead: () => Promise<void>;
  updateProfile: (patch: Partial<UserProfile>) => Promise<MoneyResult>;
  resetLocalCopy: () => Promise<void>;
}

const EMPTY_BALANCES: Record<Currency, number> = { CUP: 0, USD: 0 };

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

/** A fresh account before the server answers: no balances, no history — never invented money. */
function emptyAccount(): ServerSnapshot {
  return {
    profile: PROFILE,
    balances: { ...EMPTY_BALANCES },
    reserved: { ...EMPTY_BALANCES },
    lastCompletedWithdrawalAt: null,
    bets: [],
    transactions: [],
    requests: [],
    subscription: null,
    notifications: [],
    savedPicks: [],
    followedExperts: [],
  };
}

const failure = (error: unknown): MoneyResult => ({
  ok: false,
  message: error instanceof ApiError ? error.message : 'No se pudo conectar con el servidor. Revisa tu conexión.',
});

export const useOdiStore = create<OdiState>()(
  persist(
    (set, get) => {
      function apply(snapshot: Partial<ServerSnapshot>) {
        set(snapshot as Partial<OdiState>);
      }

      async function loadAccount() {
        set({ syncStatus: 'loading', syncError: null });
        try {
          const snapshot = await apiGet<ServerSnapshot>('/odi/bootstrap');
          apply(snapshot);
          set({ syncStatus: 'ready', syncError: null });
        } catch (error) {
          set({
            syncStatus: 'error',
            syncError: error instanceof ApiError ? error.message : 'Sin conexión con el servidor.',
          });
        }
      }

      return {
        ...emptyAccount(),
        events: seedEvents(),
        plans: PLANS,
        picks: seedPicks(),
        slip: [],
        slipCurrency: 'CUP',
        stake: 50,
        syncStatus: 'idle',
        syncError: null,

        refresh: loadAccount,

        clearAccount: () =>
          set({
            ...emptyAccount(),
            slip: [],
            stake: 50,
            syncStatus: 'idle',
            syncError: null,
          }),

        addToSlip: (selection) => {
          const { slip } = get();
          const withoutSameMatch = slip.filter((s) => s.matchID !== selection.matchID);
          set({ slip: [...withoutSameMatch.filter((s) => s.key !== selection.key), selection] });
        },

        removeFromSlip: (key) => set((state) => ({ slip: state.slip.filter((s) => s.key !== key) })),

        clearSlip: () => set({ slip: [] }),

        setStake: (value) => set({ stake: Math.max(0, value) }),

        setSlipCurrency: (currency) => set({ slipCurrency: currency }),

        placeBet: async () => {
          const { slip, stake, slipCurrency } = get();
          if (slip.length === 0) return { ok: false, message: 'Añade al menos una selección.' };
          if (!Number.isFinite(stake) || stake <= 0) return { ok: false, message: 'Introduce un importe válido.' };
          try {
            await apiPost('/odi/bets', {
              currency: slipCurrency,
              stake,
              selections: slip.map((s) => ({
                key: s.key,
                matchID: s.matchID,
                matchLabel: s.matchLabel,
                competitionID: s.competitionID,
                marketName: s.marketName,
                outcomeLabel: s.outcomeLabel,
                selection: s.selection,
                price: s.price,
                sport: s.sport,
              })),
            });
            set({ slip: [], stake: 50 });
            await loadAccount();
            return { ok: true, message: 'Apuesta confirmada' };
          } catch (error) {
            return failure(error);
          }
        },

        requestDeposit: async (currency, amount, method, reference) => {
          try {
            const result = await apiPost<{ message: string }>('/odi/deposits', {
              currency,
              amount: round2(amount),
              method,
              reference,
            });
            await loadAccount();
            return { ok: true, message: result.message };
          } catch (error) {
            return failure(error);
          }
        },

        requestWithdrawal: async (currency, amount, method) => {
          try {
            const result = await apiPost<{ message: string }>('/odi/withdrawals', {
              currency,
              amount: round2(amount),
              method,
            });
            await loadAccount();
            return { ok: true, message: result.message };
          } catch (error) {
            return failure(error);
          }
        },

        subscribe: async (planID, currency) => {
          try {
            await apiPost('/odi/subscriptions', { planID, currency });
            await loadAccount();
            return { ok: true, message: 'Plan activado' };
          } catch (error) {
            return failure(error);
          }
        },

        spendAnalysis: async () => {
          try {
            await apiPost('/odi/analyses/spend', {});
            await loadAccount();
            return { ok: true, message: 'Análisis abierto' };
          } catch (error) {
            return failure(error);
          }
        },

        toggleFollowExpert: async (expertID) => {
          try {
            await apiPost(`/odi/experts/${expertID}/follow`, {});
            await loadAccount();
          } catch {
            // Following an expert is a personalisation, not data that must never be lost.
          }
        },

        savePick: async (pickID) => {
          const pick = get().picks.find((p) => p.id === pickID);
          if (!pick) return;
          try {
            await apiPost('/odi/saved-picks', {
              pickID,
              matchLabel: pick.matchLabel,
              selection: pick.selection,
              price: pick.price,
            });
            await loadAccount();
          } catch {
            // A saved pick that did not reach the server is not shown as saved.
          }
        },

        markNotificationsRead: async () => {
          try {
            await apiPost('/odi/notifications/read', {});
            await loadAccount();
          } catch {
            // The unread dot stays until the server confirms.
          }
        },

        updateProfile: async (patch) => {
          try {
            const result = await apiPost<{ profile: UserProfile }>('/odi/profile', {
              firstName: patch.firstName,
              lastName: patch.lastName,
              email: patch.email,
            });
            set({ profile: result.profile });
            return { ok: true, message: 'Cambios guardados en tu cuenta' };
          } catch (error) {
            return failure(error);
          }
        },

        resetLocalCopy: async () => {
          set(emptyAccount());
          await loadAccount();
        },
      };
    },
    {
      name: 'odi-store-v2',
      storage: createJSONStorage(() => zustandStorage),
      version: 2,
      // Only interface state survives a relaunch; the account is read from the server every time.
      partialize: (state) => ({
        slip: state.slip,
        slipCurrency: state.slipCurrency,
        stake: state.stake,
      }),
    },
  ),
);

/** Selector helpers used by several screens. */
export const selectTotalOdds = (slip: Selection[]) => round2(slip.reduce((acc, s) => acc * s.price, 1));
export const selectLiveMatches = (events: MatchEvent[]) => events.filter((e) => e.status === 'live');
export const selectUpcomingMatches = (events: MatchEvent[]) =>
  events.filter((e) => e.status === 'scheduled').sort((a, b) => a.start.localeCompare(b.start));
export const expertsList = EXPERTS;
