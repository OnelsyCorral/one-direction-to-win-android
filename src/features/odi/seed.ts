import type {
  ActiveSubscription,
  AppNotification,
  Bet,
  Competition,
  Expert,
  MatchEvent,
  MoneyRequest,
  Pick,
  SavedPick,
  SportID,
  SubscriptionPlan,
  Transaction,
  UserProfile,
} from '@/features/odi/types';

const HOUR = 60 * 60 * 1000;
const DAY = 24 * HOUR;

const at = (offset: number) => new Date(Date.now() + offset).toISOString();

export const SPORTS: { id: SportID; label: string; symbol: string }[] = [
  { id: 'football', label: 'Fútbol', symbol: 'soccerball' },
  { id: 'basketball', label: 'Básquetbol', symbol: 'basketball' },
  { id: 'tennis', label: 'Tenis', symbol: 'tennisball' },
  { id: 'hockey', label: 'Hockey hielo', symbol: 'hockey.puck' },
  { id: 'esports', label: 'eSports', symbol: 'gamecontroller' },
];

export const COMPETITIONS: Competition[] = [
  { id: 'ucl', name: 'UEFA Champions League', short: 'UCL', country: 'Europa', sport: 'football' },
  { id: 'epl', name: 'Premier League', short: 'EPL', country: 'Inglaterra', sport: 'football' },
  { id: 'laliga', name: 'LaLiga', short: 'LL', country: 'España', sport: 'football' },
  { id: 'euroleague', name: 'EuroLeague', short: 'EL', country: 'Europa', sport: 'basketball' },
  { id: 'nba', name: 'NBA', short: 'NBA', country: 'Estados Unidos', sport: 'basketball' },
  { id: 'atp', name: 'ATP Challenger – Poznań', short: 'ATP', country: 'Polonia', sport: 'tennis' },
  { id: 'nhl', name: 'NHL', short: 'NHL', country: 'Estados Unidos', sport: 'hockey' },
];

const competitionOf = (id: string) => COMPETITIONS.find((c) => c.id === id)!;

function footballMarkets(home: number, draw: number, away: number, over: number, under: number): MatchEvent['markets'] {
  return [
    {
      id: '1x2',
      name: 'Ganador del partido',
      outcomes: [
        { id: '1', label: '1', selection: 'Local', price: home, available: true },
        { id: 'x', label: 'X', selection: 'Empate', price: draw, available: true },
        { id: '2', label: '2', selection: 'Visitante', price: away, available: true },
      ],
    },
    {
      id: 'ou25',
      name: 'Más / Menos 2.5 goles',
      outcomes: [
        { id: 'over', label: 'Más 2.5', selection: 'Más de 2.5 goles', price: over, available: true },
        { id: 'under', label: 'Menos 2.5', selection: 'Menos de 2.5 goles', price: under, available: true },
      ],
    },
    {
      id: 'btts',
      name: 'Ambos equipos marcan',
      outcomes: [
        { id: 'yes', label: 'Sí', selection: 'Ambos marcan · Sí', price: 1.72, available: true },
        { id: 'no', label: 'No', selection: 'Ambos marcan · No', price: 2.05, available: true },
      ],
    },
    {
      id: 'dc',
      name: 'Doble oportunidad',
      outcomes: [
        { id: '1x', label: '1X', selection: 'Local o empate', price: 1.24, available: true },
        { id: '12', label: '12', selection: 'Local o visitante', price: 1.36, available: true },
        { id: 'x2', label: 'X2', selection: 'Empate o visitante', price: 1.58, available: true },
      ],
    },
  ];
}

function twoWayMarkets(home: number, away: number, homeSelection: string, awaySelection: string): MatchEvent['markets'] {
  return [
    {
      id: 'winner',
      name: 'Ganador',
      outcomes: [
        { id: '1', label: '1', selection: homeSelection, price: home, available: true },
        { id: '2', label: '2', selection: awaySelection, price: away, available: true },
      ],
    },
    {
      id: 'total',
      name: 'Más / Menos puntos',
      outcomes: [
        { id: 'over', label: 'Más 168.5', selection: 'Más de 168.5 puntos', price: 1.88, available: true },
        { id: 'under', label: 'Menos 168.5', selection: 'Menos de 168.5 puntos', price: 1.92, available: true },
      ],
    },
  ];
}

const team = (name: string, short: string) => ({ name, short });

export function seedEvents(): MatchEvent[] {
  return [
    {
      id: 'm-rm-bayern-live',
      sport: 'football',
      competitionID: 'ucl',
      home: team('Real Madrid', 'RM'),
      away: team('Bayern Múnich', 'FCB'),
      start: at(-1 * HOUR - 7 * 60 * 1000),
      status: 'live',
      clock: "67'",
      score: ['1', '0'],
      markets: footballMarkets(1.72, 3.6, 5.4, 2.15, 1.68),
    },
    {
      id: 'm-fener-efes',
      sport: 'basketball',
      competitionID: 'euroleague',
      home: team('Fenerbahçe', 'FEN'),
      away: team('Anadolu Efes', 'EFS'),
      start: at(-50 * 60 * 1000),
      status: 'live',
      clock: 'Q3 04:32',
      score: ['68', '62'],
      markets: [
        {
          id: 'winner',
          name: 'Ganador',
          outcomes: [
            { id: '1', label: '1', selection: 'Fenerbahçe', price: 1.38, available: true },
            { id: '2', label: '2', selection: 'Anadolu Efes', price: 2.85, available: true },
          ],
        },
        {
          id: 'total',
          name: 'Más / Menos puntos',
          outcomes: [
            { id: 'over', label: 'Más 158.5', selection: 'Más de 158.5 puntos', price: 1.81, available: true },
            { id: 'under', label: 'Menos 158.5', selection: 'Menos de 158.5 puntos', price: 1.99, available: true },
          ],
        },
      ],
    },
    {
      id: 'm-majchrzak-taberner',
      sport: 'tennis',
      competitionID: 'atp',
      home: team('K. Majchrzak', 'MAJ'),
      away: team('M. Taberner', 'TAB'),
      start: at(-2 * HOUR),
      status: 'live',
      clock: 'Set 2 · 3-4',
      score: ['6 3', '4 4'],
      markets: [
        {
          id: 'winner',
          name: 'Ganador del partido',
          outcomes: [
            { id: '1', label: '1', selection: 'K. Majchrzak', price: 1.95, available: true },
            { id: '2', label: '2', selection: 'M. Taberner', price: 1.8, available: true },
          ],
        },
        {
          id: 'sets',
          name: 'Ganador por sets',
          outcomes: [
            { id: '20', label: '2-0', selection: 'Majchrzak 2-0', price: 2.6, available: true },
            { id: '21', label: '2-1', selection: 'Majchrzak 2-1', price: 3.4, available: true },
            { id: '12', label: '1-2', selection: 'Taberner 2-1', price: 3.9, available: true },
          ],
        },
      ],
    },
    {
      id: 'm-arsenal-city',
      sport: 'football',
      competitionID: 'epl',
      home: team('Arsenal', 'ARS'),
      away: team('Manchester City', 'MCI'),
      start: at(3 * HOUR),
      status: 'scheduled',
      markets: footballMarkets(2.3, 3.25, 2.9, 1.95, 1.85),
    },
    {
      id: 'm-liverpool-city',
      sport: 'football',
      competitionID: 'epl',
      home: team('Liverpool', 'LIV'),
      away: team('Manchester City', 'MCI'),
      start: at(2 * HOUR),
      status: 'scheduled',
      markets: footballMarkets(2.45, 3.4, 2.7, 1.91, 1.89),
    },
    {
      id: 'm-barca-atleti',
      sport: 'football',
      competitionID: 'laliga',
      home: team('Barcelona', 'BAR'),
      away: team('Atlético Madrid', 'ATM'),
      start: at(DAY + 3 * HOUR),
      status: 'scheduled',
      markets: footballMarkets(1.72, 3.8, 4.75, 2.05, 1.76),
    },
    {
      id: 'm-inter-juve',
      sport: 'football',
      competitionID: 'ucl',
      home: team('Inter de Milán', 'INT'),
      away: team('Juventus', 'JUV'),
      start: at(5 * HOUR),
      status: 'scheduled',
      markets: footballMarkets(1.98, 3.45, 3.9, 2.2, 1.66),
    },
    {
      id: 'm-dortmund-leipzig',
      sport: 'football',
      competitionID: 'ucl',
      home: team('Borussia Dortmund', 'BVB'),
      away: team('RB Leipzig', 'RBL'),
      start: at(6 * HOUR),
      status: 'scheduled',
      markets: footballMarkets(1.88, 3.7, 3.95, 1.87, 1.93),
    },
    {
      id: 'm-celtics-lakers',
      sport: 'basketball',
      competitionID: 'nba',
      home: team('Boston Celtics', 'BOS'),
      away: team('Los Angeles Lakers', 'LAL'),
      start: at(4 * HOUR),
      status: 'scheduled',
      markets: twoWayMarkets(1.44, 2.7, 'Boston Celtics', 'Los Angeles Lakers'),
    },
    {
      id: 'm-djokovic-alcaraz',
      sport: 'tennis',
      competitionID: 'atp',
      home: team('N. Djokovic', 'DJO'),
      away: team('C. Alcaraz', 'ALC'),
      start: at(7 * HOUR),
      status: 'scheduled',
      markets: twoWayMarkets(2.05, 1.76, 'N. Djokovic', 'C. Alcaraz'),
    },
    {
      id: 'm-rangers-bruins',
      sport: 'hockey',
      competitionID: 'nhl',
      home: team('New York Rangers', 'NYR'),
      away: team('Boston Bruins', 'BOS'),
      start: at(8 * HOUR),
      status: 'scheduled',
      markets: twoWayMarkets(2.15, 1.68, 'New York Rangers', 'Boston Bruins'),
    },
    {
      id: 'm-psg-marsella',
      sport: 'football',
      competitionID: 'ucl',
      home: team('París Saint-Germain', 'PSG'),
      away: team('Olympique de Marsella', 'OM'),
      start: at(9 * HOUR),
      status: 'scheduled',
      markets: footballMarkets(2.1, 3.5, 3.4, 2.02, 1.79),
    },
    {
      id: 'm-t1-g2',
      sport: 'esports',
      competitionID: 'euroleague',
      home: team('T1', 'T1'),
      away: team('G2 Esports', 'G2'),
      start: at(10 * HOUR),
      status: 'scheduled',
      markets: twoWayMarkets(1.62, 2.25, 'T1', 'G2 Esports'),
    },
    {
      id: 'm-finished-psg-inter',
      sport: 'football',
      competitionID: 'ucl',
      home: team('PSG', 'PSG'),
      away: team('Inter de Milán', 'INT'),
      start: at(-DAY),
      status: 'finished',
      clock: 'Final',
      score: ['2', '1'],
      markets: footballMarkets(2.2, 3.4, 3.3, 1.95, 1.86),
    },
  ];
}

export const PLANS: SubscriptionPlan[] = [
  { id: 'starter', name: '1D Starter', days: 30, priceCUP: 500, priceUSD: 5, analyses: 5, tagline: '5 análisis para probar el sistema' },
  { id: 'pro', name: '1D Pro', days: 60, priceCUP: 1200, priceUSD: 10, analyses: 8, tagline: 'Límites más altos. Mejores cuotas. Más recompensas.' },
  { id: 'elite', name: '1D Elite', days: 90, priceCUP: 2500, priceUSD: 20, analyses: null, tagline: 'Análisis ilimitados durante 90 días' },
];

export function seedSubscription(): ActiveSubscription {
  return { planID: 'pro', startedAt: at(-35 * DAY), expiresAt: at(25 * DAY), analysesUsed: 3 };
}

export const EXPERTS: Expert[] = [
  { id: 'guru', name: 'TheGoalGuru', sport: 'Fútbol', winRate: 87, picks: 142 },
  { id: 'stats', name: 'StatsMaster', sport: 'Multideporte', winRate: 76, picks: 210 },
  { id: 'legend', name: 'BetLegend', sport: 'Fútbol · NBA', winRate: 73, picks: 98 },
];

export function seedPicks(): Pick[] {
  return [
    {
      id: 'p1',
      matchID: 'm-rm-bayern-live',
      competitionID: 'ucl',
      matchLabel: 'Real Madrid vs Bayern Múnich',
      start: at(3 * HOUR),
      marketName: 'Ganador del partido',
      selection: 'Real Madrid',
      price: 1.85,
      probability: 62,
      risk: 'Media',
      rationale:
        'El Madrid ha ganado 8 de sus últimos 10 en casa en Champions y marca de media 2.1 goles por partido en eliminatorias. El Bayern llega con dos bajas en defensa.',
      source: 'SportScore · Score24',
      updatedAt: at(-12 * 60 * 1000),
      expertID: 'guru',
      result: 'pending',
    },
    {
      id: 'p2',
      matchID: 'm-liverpool-city',
      competitionID: 'epl',
      matchLabel: 'Liverpool vs Manchester City',
      start: at(2 * HOUR),
      marketName: 'Más / Menos 2.5 goles',
      selection: 'Más de 2.5 goles',
      price: 1.91,
      probability: 58,
      risk: 'Media',
      rationale:
        'Los últimos 4 duelos directos promedian 3.4 goles. Ambos equipos están en el top 4 de tiros a puerta de la Premier esta temporada.',
      source: 'Score24',
      updatedAt: at(-25 * 60 * 1000),
      expertID: 'stats',
      result: 'pending',
    },
    {
      id: 'p3',
      matchID: 'm-barca-atleti',
      competitionID: 'laliga',
      matchLabel: 'Barcelona vs Atlético Madrid',
      start: at(DAY + 3 * HOUR),
      marketName: 'Ganador del partido',
      selection: 'Barcelona',
      price: 1.72,
      probability: 55,
      risk: 'Media',
      rationale:
        'El Barça promedia 2.4 goles en casa en LaLiga y el Atlético solo ha ganado 1 de sus últimos 6 como visitante ante equipos de arriba.',
      source: 'SportScore',
      updatedAt: at(-40 * 60 * 1000),
      expertID: 'legend',
      result: 'pending',
    },
    {
      id: 'p4',
      matchID: 'm-fener-efes',
      competitionID: 'euroleague',
      matchLabel: 'Fenerbahçe vs Anadolu Efes',
      start: at(-50 * 60 * 1000),
      marketName: 'Más / Menos puntos',
      selection: 'Más de 158.5 puntos',
      price: 1.81,
      probability: 61,
      risk: 'Alta',
      rationale:
        'Los dos equipos están en el top 5 de ritmo de la Euroliga; sus cruces promedian 166 puntos esta temporada.',
      source: 'Score24',
      updatedAt: at(-18 * 60 * 1000),
      expertID: 'stats',
      result: 'pending',
    },
    {
      id: 'p5',
      matchID: 'm-majchrzak-taberner',
      competitionID: 'atp',
      matchLabel: 'K. Majchrzak vs M. Taberner',
      start: at(-2 * HOUR),
      marketName: 'Ganador del partido',
      selection: 'K. Majchrzak',
      price: 1.95,
      probability: 54,
      risk: 'Alta',
      rationale:
        'Majchrzak gana el 68% de sus puntos al resto en tierra batida esta temporada, 9 puntos por encima de Taberner.',
      source: 'Score24',
      updatedAt: at(-33 * 60 * 1000),
      expertID: 'legend',
      result: 'pending',
    },
    {
      id: 'p6',
      matchID: 'm-arsenal-city',
      competitionID: 'epl',
      matchLabel: 'Arsenal vs Manchester City',
      start: at(3 * HOUR),
      marketName: 'Ambos equipos marcan',
      selection: 'Ambos marcan · Sí',
      price: 1.72,
      probability: 64,
      risk: 'Alta',
      rationale:
        'Ambos equipos marcaron en 6 de los últimos 7 enfrentamientos directos en la Premier.',
      source: 'SportScore',
      updatedAt: at(-55 * 60 * 1000),
      expertID: 'guru',
      result: 'pending',
    },
  ];
}

export function seedSavedPicks(): SavedPick[] {
  return [
    { pickID: 'p1', savedAt: at(-2 * HOUR), result: 'pending' },
    { pickID: 'p3', savedAt: at(-20 * HOUR), result: 'pending' },
    { pickID: 'p6', savedAt: at(-26 * HOUR), result: 'won' },
    { pickID: 'p2', savedAt: at(-6 * DAY), result: 'lost' },
    { pickID: 'p4', savedAt: at(-7 * DAY), result: 'won' },
    { pickID: 'p5', savedAt: at(-9 * DAY), result: 'lost' },
    { pickID: 'p1', savedAt: at(-11 * DAY), result: 'won' },
    { pickID: 'p3', savedAt: at(-13 * DAY), result: 'won' },
    { pickID: 'p2', savedAt: at(-15 * DAY), result: 'won' },
    { pickID: 'p6', savedAt: at(-18 * DAY), result: 'lost' },
    { pickID: 'p4', savedAt: at(-21 * DAY), result: 'won' },
    { pickID: 'p5', savedAt: at(-24 * DAY), result: 'won' },
  ];
}

export const PROFILE: UserProfile = {
  id: '7824512',
  firstName: 'John',
  lastName: 'Doe',
  username: 'johndoe',
  email: 'john.doe@correo.com',
  country: 'Cuba',
  currency: 'CUP',
  verified: true,
  joinedAt: at(-220 * DAY),
};

function settledBet(
  id: string,
  daysAgo: number,
  currency: 'CUP' | 'USD',
  stake: number,
  price: number,
  status: 'won' | 'lost',
  selectionName: string,
  matchLabel: string,
  competitionID: string,
  matchID: string,
): Bet {
  return {
    id,
    placedAt: at(-daysAgo * DAY),
    settledAt: at(-daysAgo * DAY + HOUR),
    currency,
    stake,
    totalOdds: price,
    potentialReturn: Number((stake * price).toFixed(2)),
    status,
    payout: status === 'won' ? Number((stake * price).toFixed(2)) : 0,
    selections: [
      {
        key: `${id}-s1`,
        matchID,
        matchLabel,
        competitionID,
        marketName: 'Ganador del partido',
        outcomeLabel: '1',
        selection: selectionName,
        price,
        sport: 'football',
      },
    ],
  };
}

export function seedBets(): Bet[] {
  return [
    settledBet('b1', 2, 'CUP', 200, 1.85, 'won', 'Real Madrid', 'Real Madrid vs Bayern Múnich', 'ucl', 'm-rm-bayern-live'),
    settledBet('b2', 3, 'CUP', 150, 1.72, 'won', 'Barcelona', 'Barcelona vs Atlético Madrid', 'laliga', 'm-barca-atleti'),
    settledBet('b3', 4, 'USD', 5, 1.91, 'lost', 'Liverpool', 'Liverpool vs Manchester City', 'epl', 'm-liverpool-city'),
    settledBet('b4', 5, 'CUP', 300, 2.1, 'won', 'Arsenal', 'Arsenal vs Manchester City', 'epl', 'm-arsenal-city'),
    settledBet('b5', 6, 'USD', 3, 1.72, 'lost', 'Ambos marcan · Sí', 'Inter vs Juventus', 'ucl', 'm-inter-juve'),
    settledBet('b6', 8, 'CUP', 120, 1.95, 'won', 'PSG', 'PSG vs Marsella', 'ucl', 'm-psg-marsella'),
    settledBet('b7', 10, 'CUP', 250, 1.68, 'won', 'Bayern Múnich', 'Dortmund vs Leipzig', 'ucl', 'm-dortmund-leipzig'),
    settledBet('b8', 12, 'USD', 2, 2.05, 'lost', 'Taberner', 'Majchrzak vs Taberner', 'atp', 'm-majchrzak-taberner'),
    settledBet('b9', 14, 'CUP', 100, 1.88, 'won', 'Dortmund', 'Dortmund vs Leipzig', 'ucl', 'm-dortmund-leipzig'),
    settledBet('b10', 17, 'CUP', 180, 1.72, 'won', 'Barcelona', 'Barcelona vs Atlético Madrid', 'laliga', 'm-barca-atleti'),
    settledBet('b11', 20, 'USD', 4, 2.3, 'lost', 'Arsenal', 'Arsenal vs Manchester City', 'epl', 'm-arsenal-city'),
    settledBet('b12', 24, 'CUP', 220, 1.85, 'won', 'Real Madrid', 'Real Madrid vs Bayern Múnich', 'ucl', 'm-rm-bayern-live'),
  ];
}

export function seedTransactions(): Transaction[] {
  return [
    { id: 't1', at: at(-30 * DAY), kind: 'deposit', currency: 'CUP', amount: 2000, note: 'Recarga aprobada · Transfermóvil', status: 'completed' },
    { id: 't2', at: at(-22 * DAY), kind: 'deposit', currency: 'USD', amount: 50, note: 'Recarga aprobada · USDT', status: 'completed' },
    { id: 't3', at: at(-20 * DAY), kind: 'subscription', currency: 'CUP', amount: -1200, note: 'Plan 1D Pro · 60 días', status: 'completed' },
    { id: 't4', at: at(-12 * DAY), kind: 'deposit', currency: 'CUP', amount: 1000, note: 'Recarga aprobada · Transfermóvil', status: 'completed' },
    { id: 't5', at: at(-9 * DAY), kind: 'withdrawal', currency: 'USD', amount: -20, note: 'Extracción completada · USDT', status: 'completed' },
    { id: 't6', at: at(-4 * DAY), kind: 'deposit', currency: 'USD', amount: 100, note: 'Recarga aprobada · PayPal', status: 'completed' },
    { id: 't7', at: at(-2 * DAY), kind: 'withdrawal', currency: 'CUP', amount: -500, note: 'Extracción completada · Transfermóvil', status: 'completed' },
  ];
}

export function seedMoneyRequests(): MoneyRequest[] {
  return [
    { id: 'r1', at: at(-3 * HOUR), currency: 'CUP', amount: 500, method: 'Transfermóvil', reference: 'TM-8842190', status: 'pending' },
  ];
}

export function seedNotifications(): AppNotification[] {
  return [
    {
      id: 'n1',
      at: at(-12 * 60 * 1000),
      title: 'Cuota actualizada',
      body: 'Real Madrid vs Bayern Múnich: 1 tomó 1.85. Tu selección guardada sigue activa.',
      kind: 'pick',
      read: false,
    },
    {
      id: 'n2',
      at: at(-1 * HOUR),
      title: 'Apuesta ganada · +170.00 CUP',
      body: 'Real Madrid · 1 @ 1.85 · 200.00 CUP apostados. Ganancia neta 170.00 CUP.',
      kind: 'bet',
      read: false,
    },
    {
      id: 'n3',
      at: at(-20 * HOUR),
      title: 'Recarga en revisión',
      body: 'Solicitud de 500 CUP recibida. Te avisamos al aprobarla.',
      kind: 'money',
      read: true,
    },
    {
      id: 'n4',
      at: at(-2 * DAY),
      title: 'Plan activo',
      body: 'Tu 1D Pro está activo. Te quedan análisis disponibles este período.',
      kind: 'account',
      read: true,
    },
    {
      id: 'n5',
      at: at(-3 * DAY),
      title: 'Mantenimiento programado',
      body: 'El domingo de 02:00 a 03:00 (UTC) el motor de cuotas estará en pausa.',
      kind: 'admin',
      read: true,
    },
  ];
}

export const competitionFor = competitionOf;
