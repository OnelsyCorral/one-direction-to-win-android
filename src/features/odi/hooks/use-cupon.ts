import { useState } from 'react';
import { Presets } from 'react-native-pulsar';

import { selectTotalOdds, useOdiStore } from '@/features/odi/store/odi-store';
import type { Currency } from '@/features/odi/types';
import { confirmDelete } from '@/lib/confirm';

export interface Receipt {
  odds: number;
  payout: number;
  stake: number;
  currency: Currency;
}

/**
 * The cupón's logic: what is in the slip, the stake, the currency, placing the bet and
 * emptying the slip (which asks first — a cupón of five selections is not thrown away on
 * one tap). The screen only renders this.
 */
export function useCupon() {
  const slip = useOdiStore((s) => s.slip);
  const currency = useOdiStore((s) => s.slipCurrency);
  const setCurrency = useOdiStore((s) => s.setSlipCurrency);
  const stake = useOdiStore((s) => s.stake);
  const setStake = useOdiStore((s) => s.setStake);
  const dropFromSlip = useOdiStore((s) => s.removeFromSlip);
  const clearSlip = useOdiStore((s) => s.clearSlip);
  const placeBet = useOdiStore((s) => s.placeBet);
  const balances = useOdiStore((s) => s.balances);

  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [placing, setPlacing] = useState(false);

  const total = selectTotalOdds(slip);
  const potential = Number((stake * total).toFixed(2));

  async function submit() {
    if (placing) return;
    setPlacing(true);
    const result = await placeBet();
    setPlacing(false);
    if (!result.ok) {
      setError(result.message);
      Presets.System.notificationWarning();
      return;
    }
    Presets.System.notificationSuccess();
    setError(null);
    setReceipt({ odds: total, payout: potential, stake, currency });
  }

  function dropSelection(key: string) {
    dropFromSlip(key);
  }

  function emptySlip() {
    confirmDelete({
      title: '¿Vaciar el cupón?',
      message: 'Se quitan todas las selecciones. Las cuotas siguen disponibles para volver a elegirlas.',
      confirmLabel: 'Vaciar',
      onConfirm: clearSlip,
    });
  }

  return {
    slip,
    currency,
    setCurrency,
    stake,
    setStake,
    balances,
    total,
    potential,
    error,
    receipt,
    placing,
    submit,
    dropSelection,
    emptySlip,
  };
}
