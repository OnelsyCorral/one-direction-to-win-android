import type { Currency, MatchEvent } from '@/features/odi/types';

const currencyFormat: Record<Currency, Intl.NumberFormat> = {
  CUP: new Intl.NumberFormat('es-ES', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
  USD: new Intl.NumberFormat('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }),
};

export function formatMoney(value: number, currency: Currency): string {
  return currencyFormat[currency].format(value);
}

export function formatAmount(value: number): string {
  return value.toFixed(2);
}

export function formatOdds(value: number): string {
  return value.toFixed(2);
}

const weekdayHour = new Intl.DateTimeFormat('es-ES', { hour: '2-digit', minute: '2-digit', hour12: false });

export function formatMatchTime(iso: string): string {
  const date = new Date(iso);
  const now = new Date();
  const time = weekdayHour.format(date);
  const sameDay = date.toDateString() === now.toDateString();
  if (sameDay) return `Hoy ${time}`;
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);
  if (date.toDateString() === tomorrow.toDateString()) return `Mañana ${time}`;
  const day = new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short' }).format(date);
  return `${day} ${time}`;
}

export function formatDay(iso: string): string {
  return new Intl.DateTimeFormat('es-ES', { day: 'numeric', month: 'short', year: 'numeric' }).format(
    new Date(iso),
  );
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat('es-ES', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(new Date(iso));
}

/** "Today 21:00 · 12 matches today" phrasing the design uses. */
export function matchesToday(events: MatchEvent[]): number {
  const today = new Date().toDateString();
  return events.filter((e) => new Date(e.start).toDateString() === today).length;
}
