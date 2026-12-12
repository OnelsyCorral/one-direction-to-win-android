import { useEffect } from 'react';
import { AppState } from 'react-native';

/**
 * Keeps the account current while the app is open: one read when a session appears, and
 * another every time the person returns to the app. A deposit approved or a bet settled
 * elsewhere shows up without reopening anything.
 */
export function useAccountRefresh(userID: string | undefined, refresh: () => Promise<void>) {
  useEffect(() => {
    if (!userID) return;
    refresh();
    const listener = AppState.addEventListener('change', (state) => {
      if (state === 'active') refresh();
    });
    return () => listener.remove();
  }, [userID]);
}
