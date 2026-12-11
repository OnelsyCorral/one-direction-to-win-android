import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import { zustandStorage } from '@/lib/storage';

import {
  EXPERTS,
  PLANS,
  PROFILE,
  seedBets,
  seedEvents,
  seedMoneyRequests,
  seedNotifications,
  seedPicks,
  seedSavedPicks,
  seedSubscription,
  seedTransactions,
} from '@/features/odi/seed';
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

const WITHDRAW_COOLDOWN_MS = 24 * 60 * 60 * 1000;

export type MoneyResult = { ok: true; message: string } | { ok: false; message: string };

interface OdiState {
  profile: UserProfile;
  events: MatchEvent[];
  balances: Record<Currency, number>;
  reserved: Record<Currency, number>;
  transactions: Transaction[];
  requests: MoneyRequest[];
  lastCompletedWithdrawalAt: string | null;
  bets: Bet[];
  subscription: ActiveSubscription;
  plans: SubscriptionPlan[];
  picks: Pick[];
  savedPicks: SavedPick[];
  followedExperts: string[];
  notifications: AppNotification[];
  slip: Selection[];
  slipCurrency: Currency;
  stake: number;

  addToSlip: (selection: Selection) => void;
  removeFromSlip: (key: string) => void;
  clearSlip: () => void;
  setStake: (value: number) => void;
  setSlipCurrency: (currency: Currency) => void;
  placeBet: () => MoneyResult;

  requestDeposit: (currency: Currency, amount: number, method: string, reference: string) => MoneyResult;
  requestWithdrawal: (currency: Currency, amount: number, method: string) => MoneyResult;

  subscribe: (planID: SubscriptionPlan['id'], currency: Currency) => MoneyResult;
  spendAnalysis: () => MoneyResult;

  toggleFollowExpert: (expertID: string) => void;
  savePick: (pickID: string) => void;
  settleSavedPick: (pickID: string, result: SavedPick['result']) => void;

  markNotificationsRead: () => void;
  updateProfile: (patch: Partial<UserProfile>) => void;
  resetDemo: () => void;
}

const initialBalances: Record<Currency, number> = { CUP: 2480.5, USD: 321.75 };

function makeID(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

function round2(value: number): number {
  return Math.round(value * 100) / 100;
}

export const useOdiStore = create<OdiState>()(
  persist(
    (set, get) => ({
      profile: PROFILE,
      events: seedEvents(),
      balances: initialBalances,
      reserved: { CUP: 0, USD: 0 },
      transactions: seedTransactions(),
      requests: seedMoneyRequests(),
      lastCompletedWithdrawalAt: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000).toISOString(),
      bets: seedBets(),
      subscription: seedSubscription(),
      plans: PLANS,
      picks: seedPicks(),
      savedPicks: seedSavedPicks(),
      followedExperts: ['guru'],
      notifications: seedNotifications(),
      slip: [],
      slipCurrency: 'CUP',
      stake: 50,

      addToSlip: (selection) => {
        const { slip } = get();
        const withoutSameMatch = slip.filter((s) => s.matchID !== selection.matchID);
        set({ slip: [...withoutSameMatch.filter((s) => s.key !== selection.key), selection] });
      },

      removeFromSlip: (key) => set((state) => ({ slip: state.slip.filter((s) => s.key !== key) })),

      clearSlip: () => set({ slip: [] }),

      setStake: (value) => set({ stake: Math.max(0, value) }),

      setSlipCurrency: (currency) => set({ slipCurrency: currency }),

      placeBet: () => {
        const { slip, stake, slipCurrency, balances, bets, transactions } = get();
        if (slip.length === 0) return { ok: false, message: 'Añade al menos una selección.' };
        if (!Number.isFinite(stake) || stake <= 0) return { ok: false, message: 'Introduce un importe válido.' };
        if (stake > balances[slipCurrency]) {
          return { ok: false, message: `Saldo ${slipCurrency} insuficiente. Recarga tu billetera.` };
        }
        const totalOdds = round2(slip.reduce((acc, s) => acc * s.price, 1));
        const potentialReturn = round2(stake * totalOdds);
        const bet: Bet = {
          id: makeID('bet'),
          placedAt: new Date().toISOString(),
          currency: slipCurrency,
          stake: round2(stake),
          totalOdds,
          potentialReturn,
          status: 'pending',
          selections: slip,
        };
        const transaction: Transaction = {
          id: makeID('tx'),
          at: bet.placedAt,
          kind: 'bet',
          currency: slipCurrency,
          amount: -bet.stake,
          note: slip.length === 1 ? 'Apuesta simple' : `Combinada de ${slip.length}`,
          status: 'completed',
        };
        set({
          bets: [bet, ...bets],
          balances: { ...balances, [slipCurrency]: round2(balances[slipCurrency] - bet.stake) },
          transactions: [transaction, ...transactions],
          slip: [],
          stake: 50,
          notifications: [
            {
              id: makeID('n'),
              at: bet.placedAt,
              title: 'Apuesta confirmada',
              body: `${slip.length === 1 ? 'Simple' : `Combinada de ${slip.length}`} · cuota ${totalOdds.toFixed(2)} · ${bet.stake.toFixed(2)} ${slipCurrency}`,
              kind: 'bet',
              read: false,
            },
            ...get().notifications,
          ],
        });
        return { ok: true, message: 'Apuesta confirmada' };
      },

      requestDeposit: (currency, amount, method, reference) => {
        const limits = MONEY_LIMITS[currency];
        if (!Number.isFinite(amount) || amount <= 0) return { ok: false, message: 'Introduce un importe válido.' };
        if (amount < limits.depositMin) {
          return { ok: false, message: `La recarga mínima en ${currency} es ${limits.depositMin} ${currency}.` };
        }
        const request: MoneyRequest = {
          id: makeID('req'),
          at: new Date().toISOString(),
          currency,
          amount: round2(amount),
          method,
          reference,
          status: 'pending',
        };
        set((state) => ({
          requests: [request, ...state.requests],
          transactions: [
            {
              id: makeID('tx'),
              at: request.at,
              kind: 'deposit',
              currency,
              amount: round2(amount),
              note: `Recarga ${method} · pendiente de revisión`,
              status: 'pending',
            },
            ...state.transactions,
          ],
          notifications: [
            {
              id: makeID('n'),
              at: request.at,
              title: 'Recarga en revisión',
              body: `Solicitud de ${round2(amount).toFixed(2)} ${currency} recibida. Te avisamos al aprobarla.`,
              kind: 'money',
              read: false,
            },
            ...state.notifications,
          ],
        }));
        return { ok: true, message: `Recarga de ${round2(amount).toFixed(2)} ${currency} en revisión` };
      },

      requestWithdrawal: (currency, amount, method) => {
        const limits = MONEY_LIMITS[currency];
        const { balances, requests, lastCompletedWithdrawalAt, notifications, transactions } = get();
        if (!Number.isFinite(amount) || amount <= 0) return { ok: false, message: 'Introduce un importe válido.' };
        if (amount < limits.withdrawMin) {
          return { ok: false, message: `La extracción mínima en ${currency} es ${limits.withdrawMin} ${currency}.` };
        }
        if (amount > limits.withdrawMax) {
          return { ok: false, message: `La extracción máxima en ${currency} es ${limits.withdrawMax} ${currency}.` };
        }
        if (amount > balances[currency]) {
          return { ok: false, message: `Saldo ${currency} insuficiente.` };
        }
        const hasPending = requests.some((r) => r.status === 'pending' && r.amount < 0);
        if (hasPending) {
          return {
            ok: false,
            message: 'Tienes una extracción pendiente. Espera a que se resuelva antes de solicitar otra.',
          };
        }
        if (lastCompletedWithdrawalAt) {
          const elapsed = Date.now() - new Date(lastCompletedWithdrawalAt).getTime();
          if (elapsed < WITHDRAW_COOLDOWN_MS) {
            const hours = Math.ceil((WITHDRAW_COOLDOWN_MS - elapsed) / (60 * 60 * 1000));
            return {
              ok: false,
              message: `Solo puedes retirar una vez cada 24 horas (en cualquier moneda). Próxima extracción en ${hours} h.`,
            };
          }
        }
        const now = new Date();
        set({
          balances: { ...balances, [currency]: round2(balances[currency] - amount) },
          reserved: { ...get().reserved, [currency]: round2(get().reserved[currency] + amount) },
          requests: [
            {
              id: makeID('req'),
              at: now.toISOString(),
              currency,
              amount: round2(-amount),
              method,
              reference: '',
              status: 'pending',
            },
            ...requests,
          ],
          transactions: [
            {
              id: makeID('tx'),
              at: now.toISOString(),
              kind: 'withdrawal',
              currency,
              amount: round2(-amount),
              note: `Extracción ${method} · en revisión`,
              status: 'pending',
            },
            ...transactions,
          ],
          notifications: [
            {
              id: makeID('n'),
              at: now.toISOString(),
              title: 'Extracción solicitada',
              body: `${round2(amount).toFixed(2)} ${currency} reservados. Se liberan si la solicitud se rechaza.`,
              kind: 'money',
              read: false,
            },
            ...notifications,
          ],
        });
        return { ok: true, message: `Extracción de ${round2(amount).toFixed(2)} ${currency} enviada a revisión` };
      },

      subscribe: (planID, currency) => {
        const plan = get().plans.find((p) => p.id === planID);
        if (!plan) return { ok: false, message: 'Plan no disponible.' };
        const price = currency === 'CUP' ? plan.priceCUP : plan.priceUSD;
        const { balances } = get();
        if (balances[currency] < price) {
          return { ok: false, message: `Saldo ${currency} insuficiente para ${plan.name}.` };
        }
        const now = new Date();
        set((state) => ({
          balances: { ...state.balances, [currency]: round2(state.balances[currency] - price) },
          subscription: {
            planID: plan.id,
            startedAt: now.toISOString(),
            expiresAt: new Date(now.getTime() + plan.days * 24 * 60 * 60 * 1000).toISOString(),
            analysesUsed: 0,
          },
          transactions: [
            {
              id: makeID('tx'),
              at: now.toISOString(),
              kind: 'subscription',
              currency,
              amount: -price,
              note: `${plan.name} · ${plan.days} días`,
              status: 'completed',
            },
            ...state.transactions,
          ],
          notifications: [
            {
              id: makeID('n'),
              at: now.toISOString(),
              title: 'Suscripción activada',
              body: `${plan.name} activo hasta el ${new Date(now.getTime() + plan.days * 24 * 60 * 60 * 1000).toLocaleDateString('es-ES')}.`,
              kind: 'account',
              read: false,
            },
            ...state.notifications,
          ],
        }));
        return { ok: true, message: `${plan.name} activado` };
      },

      spendAnalysis: () => {
        const { subscription, plans } = get();
        const plan = plans.find((p) => p.id === subscription.planID);
        if (!plan) return { ok: false, message: 'Necesitas un plan activo para abrir análisis.' };
        if (new Date(subscription.expiresAt).getTime() < Date.now()) {
          return { ok: false, message: 'Tu plan venció. Renueva para seguir abriendo análisis.' };
        }
        if (plan.analyses !== null && subscription.analysesUsed >= plan.analyses) {
          return { ok: false, message: `Agotaste los ${plan.analyses} análisis del plan ${plan.name}.` };
        }
        set({ subscription: { ...subscription, analysesUsed: subscription.analysesUsed + 1 } });
        return { ok: true, message: 'Análisis abierto' };
      },

      toggleFollowExpert: (expertID) => {
        const { followedExperts } = get();
        const following = followedExperts.includes(expertID);
        set({
          followedExperts: following
            ? followedExperts.filter((id) => id !== expertID)
            : [...followedExperts, expertID],
        });
      },

      savePick: (pickID) => {
        const { savedPicks, picks } = get();
        if (savedPicks.some((p) => p.pickID === pickID)) return;
        const pick = picks.find((p) => p.id === pickID);
        if (!pick) return;
        set({
          savedPicks: [{ pickID, savedAt: new Date().toISOString(), result: 'pending' }, ...savedPicks],
          notifications: [
            {
              id: makeID('n'),
              at: new Date().toISOString(),
              title: 'Predicción guardada',
              body: `${pick.matchLabel} · ${pick.selection} @ ${pick.price.toFixed(2)}`,
              kind: 'pick',
              read: false,
            },
            ...get().notifications,
          ],
        });
      },

      settleSavedPick: (pickID, result) =>
        set((state) => ({
          savedPicks: state.savedPicks.map((p) =>
            p.pickID === pickID && p.savedAt === state.savedPicks.find((x) => x.pickID === pickID)?.savedAt
              ? { ...p, result }
              : p,
          ),
        })),

      markNotificationsRead: () =>
        set((state) => ({ notifications: state.notifications.map((n) => ({ ...n, read: true })) })),

      updateProfile: (patch) => set((state) => ({ profile: { ...state.profile, ...patch } })),

      resetDemo: () =>
        set({
          profile: PROFILE,
          events: seedEvents(),
          balances: initialBalances,
          reserved: { CUP: 0, USD: 0 },
          transactions: seedTransactions(),
          requests: seedMoneyRequests(),
          bets: seedBets(),
          subscription: seedSubscription(),
          plans: PLANS,
          picks: seedPicks(),
          savedPicks: seedSavedPicks(),
          followedExperts: EXPERTS.slice(0, 1).map((e) => e.id),
          notifications: seedNotifications(),
          slip: [],
          slipCurrency: 'CUP',
          stake: 50,
        }),
    }),
    {
      name: 'odi-store-v1',
      storage: createJSONStorage(() => zustandStorage),
      version: 1,
    },
  ),
);

/** Selector helpers used by several screens. */
export const selectTotalOdds = (slip: Selection[]) => round2(slip.reduce((acc, s) => acc * s.price, 1));
export const selectLiveMatches = (events: MatchEvent[]) => events.filter((e) => e.status === 'live');
export const selectUpcomingMatches = (events: MatchEvent[]) =>
  events.filter((e) => e.status === 'scheduled').sort((a, b) => a.start.localeCompare(b.start));
