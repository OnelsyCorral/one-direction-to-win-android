import { useOdiStore } from '@/features/odi/store/odi-store';
import type { Selection } from '@/features/odi/types';

/**
 * The one place a screen talks to the cupón: tapping a price adds it (replacing any other
 * selection on the same match, because a real cupón forbids two bets on one event), and
 * tapping the selected price again removes it. The keys let a card highlight what is in.
 */
export function useSlip() {
  const slip = useOdiStore((s) => s.slip);
  const addToSlip = useOdiStore((s) => s.addToSlip);
  const removeFromSlip = useOdiStore((s) => s.removeFromSlip);

  const selectedKeys = slip.map((s) => s.key);

  function toggle(selection: Selection) {
    if (selectedKeys.includes(selection.key)) {
      removeFromSlip(selection.key);
      return;
    }
    addToSlip(selection);
  }

  return { slip, selectedKeys, toggle };
}
