# Design plan — ONE DIRECTION TO WIN

## The four things

- **Subject.** A sports-analysis and betting platform: live scores, decimal odds, daily
  predictions, a bet slip, two wallets (CUP and USD) and paid analysis plans. Its world is
  floodlit night football, scoreboards, blue LED, a lion crest.
- **Who.** A sports fan in Cuba running their picks from a mid-range Android phone on mobile
  data: one hand, bright rooms, sometimes a weak signal. They want prices and a quick,
  decisive bet, not a magazine.
- **Core action.** Build a bet: tap a price, watch the cupón fill, place it, and see the money
  move in the wallet.
- **Moment of use.** Thirty seconds standing up, thumb already low on the screen, between
  checking a score and closing the app.

## Three directions

1. **Broadcast night** — true black, electric blue, condensed scoreboard numerals, the
   match card as the unit, everything reads like a live TV graphic.
2. **Punter's ledger** — warm paper-and-ink, a betting book with monospaced columns, the odds
   as the only colour.
3. **Booth blue** *(chosen)* — the deep navy-to-electric-blue gradient world of the reference
   art, one glowing lion as the only ornament, prices in tight numbered buttons, balances
   always in the header.

Direction 1 loses because true black plus a condensed face reads colder and more arcade than
the reference, and its type fights 10 pt labels. Direction 2 loses because the user chose a
dark sportsbook look and a paper ledger would not feel like the platform they asked for.

## Palette (measured from the design files)

| name | hex | token | use |
| --- | --- | --- | --- |
| Pitch black | `#04080F` | `--background` | every page |
| Card navy | `#081422` | `--surface` | cards, tiles |
| Raised navy | `#0A1A2E` | `--surface-secondary` | search field, pill, chips |
| Hairline | `#16283F` | `--border` | card borders, dividers |
| Electric | `#0668FF` | `--accent` | buttons, active tab, selected price, links |
| Chalk | `#EEF4FF` | `--foreground` | primary text |
| Steel | `#93A7C4` | `--muted` | secondary text |
| Green | `#00A052` | `--success` | won, live football clock |
| Red | `#F31C3B` | `--danger` | lost, alerts, live dot |
| Amber | `#F5A524` | `--warning` | medium confidence, warnings |

Dark only, by design: the app is dark whatever the phone is set to, as the pictures are.

## Type

SF Pro (the system face) throughout — it is what the reference uses. The voice comes from
size and weight: 20 pt bold section headings, 13–14 pt semibold row titles, 10–11 pt steel
secondary lines, and 14 pt bold tabular numerals for every price and balance. Numerals are
the loudest thing after the lion, so prices sit in pills that read as buttons. No display
font: a second face would soften a scoreboard.

## Photographic / art style

One asset family only, cut from the user's own files: the "1D" wordmark and the chrome-blue
lion (with football, with balls, with a rising chart). Each tab's hero carries the lion that
its picture carries, bleeding off the right edge, fading left into the navy card. Nothing
else is illustrated; club crests in the pictures are third-party trademarks, so competitions
and clubs get **monogram badges** drawn in the same blue (a square with the club's initials),
which is honest and consistent.

## Shell

```
┌──────────────────────────────────────┐
│ 1D ONE DIRECTION      (CUP)(USD) pill│  brand block + balance pill, scrolls away
│                                      │
│  [ 🔍 Search teams, leagues…        ]│
│  ┌ hero (lion right, gradient) ────┐ │
│  └─────────────────────────────────┘ │
│  ▪ sports rail (horizontal)          │
│  section heading        See all →    │
│  ┌ cards / rows ────────────────────┐│
│  …                                   │
│  ┌ cupón bar (when selections) ─────┐│  floats over content
│  └──────────────────────────────────┘│
│   ⌂      ⚽      ((•))     ◎      ☺   │  translucent native tab bar
└──────────────────────────────────────┘
```

The header (brand + balances) repeats identically on all five tabs, so the money is always
one glance away; everything scrolls under the floating tab bar with `pb-safe-offset-22`.

## Screens

### Inicio — the thesis screen

```
1D ONE DIRECTION                (CUP)(USD)
[ search ………………………………… ]
┌─ TODAY'S TASKS ────────── lion ┐
│ 3 live matches                 │
│ to analyse                     │
│ Complete your predictions…     │
│ ( View matches → )             │
└────────────────────────────────┘
[⚽][🏀][🎾][🏒][🎮][…]  ← rail
┌ Featured Competitions  See all ┐
│ [UCL][EPL][LaLiga]             │
└────────────────────────────────┘
● Live Now  3 matches   See all →
┌ one card, three divided events ┐
└────────────────────────────────┘
Upcoming  12 matches today  →
```

Drawn a second way — hero as a full-bleed photo above a stat grid — and rejected: the
reference's inset card with the lion bleeding right is what makes the app's first screen
unmistakable, and a stat grid would be the default look the plan warns about.

### Deportes

Header, search, hero ("More sports. More action." with lion + balls), the sports rail, a
Popular Leagues card of three league tiles, a chip row of filters (All / Live / Today /
Tomorrow / Top Leagues / Filters), then Upcoming Matches as one card with a section per
competition: teams on the left, three numbered price buttons (1 / X / 2) on the right.

### En directo

Header, search, hero ("Feel the game in real time"), the rail, then Live Now as one card per
event: competition and clock, two scoring rows, a stats button, and a full-width row of live
prices. Below it, Upcoming Live continues under the bar.

### Predicciones

Header, big title and a two-line subtitle with the lion top-right, a segmented row
(For You / Top Experts / My Picks) inside a pill, the "Smart picks. Bigger wins." hero, three
expert cards with Follow, Recommended Picks rows with a price pill and a confidence badge,
and a My Predictions stat strip computed from settled picks.

### Mi cuenta

Header, a profile card with the lion, avatar, ID, Verified pill and a Bets / Won / Win-rate
strip; a Wallet Balances card with CUP and USD tiles and Deposit / Withdraw / Transfer /
Transactions; the subscription banner; four tiles (Profile, Notifications, Security,
Settings); Bet History rows with Won / Lost pills.

## Pushed screens (same look, no tab bar)

Search, match detail (with every market in a cupón-ready list), the cupón sheet, bet receipt,
wallet deposit / withdraw flows with the real limits, transactions, plans (500 CUP/5 USD ·
1 200 CUP/10 USD · 2 500 CUP/20 USD), pick analysis, notifications, profile, security,
settings, help.

## Signature moment — "the slip locks"

Tapping a price does three things in one beat: the button fills electric blue with a short
scale press, a light haptic fires, and the cupón bar rises from the bottom with the new
selection and a total that counts up. Placing the bet then stamps the receipt: a "Bet
placed" seal scales in with a ring, the success haptic fires, and the stake leaves the wallet
in the header at the same moment. That double is the app's one celebration; nothing else on
screen animates on its own.

## Unmistakable because

The header's CUP/USD pill, the glowing lion bleeding off the right of every hero, and prices
as numbered pills everywhere: three things no other app on this starter would have.
