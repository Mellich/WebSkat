# In-game screen (`src/ui/game/`)

`GameScreen.tsx` renders one dealt game from `view` + `view.game`. It is shown by `TableScreen`
under the `TopBar` and is re-mounted for each game number.

## 1. Areas and what they show

| Area (CSS grid name) | Content | Test id |
|---|---|---|
| `oppL`, `oppR` | `OpponentSeat` of the two other **active** players: `oppL` = next player in clockwise seat order after the viewer, `oppR` = the one after (`seats.ts` `opponentsOf`). Role text, "· Dealer" if dealer, card count, backs or ouvert cards, glow on turn; bid bubble below the box (§9) | `opponent-seat`, `bid-bubble-left`, `bid-bubble-right` |
| `table` | `TableCenter.tsx` (felt: `TableCenter.module.css`, test id `felt`): the club logo stamped into the felt (`felt-stamp`, §2), `SkatPile` (`skat-pile`) (bidding, Skat decision, and the whole Ramsch: the Skat is public), `TrickArea` with three fixed positions (left = `oppL` player, right = `oppR` player, bottom = the viewer, or the third active player for sitting-out viewers; `game/trickPositions.ts`), each card's player name as a label on the card, the "last trick" bubble, the bid bubble of the bottom seat (§9) | `trick-area`, `trick-slot-left`, `trick-slot-right`, `trick-slot-bottom`, `last-trick`, `bid-bubble-bottom` |
| `status` | `StatusArea.tsx`: status line (`aria-live`; hidden with `visibility: hidden` + `aria-hidden` while a phase panel covers it, so its height stays), "Last trick" toggle button, declarer summary line ("Anna won the bidding at 23 · took the Skat", §9; in a Ramsch "Ramsch: everybody plays alone; fewest points win"), sitting-out line (4+ players: "Sitting out: X, Y · Dealer: Z") | `status-line`, `bid-summary`, `sitting-out` |
| overlay over `table` + `status` | phase panel (§3, `PhasePanel.module.css`), stacked at the bottom of the felt and status rows; the bottom bid bubble sits on top of it. Not rendered during `playing`/`finished`. Its first block (`PanelInfo.tsx`) repeats what the covered status row says and the panel needs: the reconnect wait, the declarer line, the Bock line, the host's Abort button | `phase-panel`, `panel-info`, `panel-status`, `panel-summary`, `panel-bock` |
| `hand` | the viewer's `Hand`; "You are sitting out this game … Dealer: X." for sitting-out viewers | `hand-card-<ID>`, `sitting-out-you` |
| overlay | `ResultDialog` when finished (after the trick hold) | `result-dialog` |

A card is drawn where its player sits, not in play order: the leader's card is not always on the left. Positions come only from player ids and `opponentsOf`, so the trick and the seat boxes always agree.

Sitting-out viewers see the table like a spectator: backs, trick, status; no hand. The document
title gets a `● ` prefix while it is the viewer's turn.

## 2. Responsive layout (`GameScreen.module.css`, `styles/tokens.css`)

Hard requirement: **the game screen never scrolls** at any viewport from 360×640 / 640×360 to large
desktops. `e2e/layout.spec.ts` checks 7 viewports (`dev/e2e.md` §5). Only dialogs scroll inside
(`max-height: calc(100dvh - 16px)`).

| Layout | Media query | Grid |
|---|---|---|
| Portrait / default (mobile first) | — | areas `"oppL oppR" "table table" "status status" "hand hand"`, rows `auto minmax(0,1fr) auto auto`, `max-width: 960px`; the phase panel overlay spans rows 2–3 |
| Large screens | `(min-width: 900px) and (min-height: 600px)` | portrait areas, `max-width: 1040px`, `max-height: 900px` |
| Side layout (wide, not much height: phones sideways, laptops, tablets in landscape) | `(orientation: landscape) and (max-height: 900px)` | areas `"oppL table oppR" "oppL status oppR" "hand hand hand"`, columns `minmax(96px, min(20%, 240px)) 1fr …`, `max-width: 1400px`; the phase panel overlay covers the middle column (`grid-area: 1 / 2 / 3 / 3`) |
| Compact extras (phones held sideways) | `(orientation: landscape) and (max-height: 520px)` | side layout, smaller gaps; headings/legends in the panel hidden; trick cards at most `0.8 × --card-w` |

**The phase panel never resizes the felt:** it lies over the felt and the status row (z-index 2, near-opaque),
anchored at their bottom, at most their height (it scrolls inside). The status area stays in the grid
but hidden, so the felt keeps its size when a panel opens or closes.

**Cards always on the felt** (`TableCenter.module.css`): the felt is a size container (`container-type: size`)
with a rounded-rectangle shape (`--felt-radius: clamp(36px, 14vmin, 140px)`, rim `--felt-rim: 9px`).
`--card-w-trick` is the smallest of `--card-w × --trick-scale` (0.95; 0.8 compact), the felt height
divided by the trick triangle (1.55 card heights) plus the Skat while it lies there (`.withSkat`:
0.47 card heights + 6 px gap), and half the felt width minus the rounded corners. The Skat backs are
`0.44 × --card-w-trick`. `e2e/layout.spec.ts` checks that every Skat and trick card corner lies inside
the rim (`dev/e2e.md` §5).

**Stamp:** `.stamp` (inset 12 % / 14 %, under the cards, `aria-hidden`) masks a darker baize with
`public/felt-stamp.webp` (`stampUrl()`, passed as `--felt-stamp`); a 1 px light drop shadow below and a
dark one above make it look pressed in (`docs/assets.md` §5).

Card size tokens (`tokens.css`):
```css
--card-w: clamp(44px, min((100vw - 24px) / 5.2, 17dvh), 100px);   /* ≈ 61–70 px on phones, 100 px cap */
--card-h: calc(var(--card-w) * 178 / 128);
--card-w-opponent: calc(var(--card-w) * 0.42);
--card-w-trick: calc(var(--card-w) * 0.95);   /* on the felt: fitted to the felt, see above */
```

Hand overlap is pure CSS: `Hand` sets `--hand-n` (card count, min 2); each card after the first
gets `margin-left: clamp(-0.7·w, (100% − n·w)/(n − 1), −0.15·w)`, so 10 or 12 cards always fit.
The **left edge** of each card is the visible part, so clicks (and the e2e robot) target the left
edge. Hover raise only under `@media (hover: hover)`.

Compact parts (`max-width: 600px` or compact landscape): TopBar icon-only buttons; opponent seats
show at most 4 backs (the count badge shows the real number); ouvert cards wrap; the bidding
panel is two short lines; `DeclarationPicker` tiles are 3 × 2.

Status lines never cut text off: the status text, the declarer line and the Bock line wrap
(`text-wrap: balance`); the status text column may shrink beside the buttons.

## 3. Phase panel by `game.phase`

| Phase | Viewer on turn | Others |
|---|---|---|
| `bidding` | `BiddingPanel`: only the current bid ("Current bid: 20 (Anna)" or "No bid yet.", `bid-current`) and who bids to whom ("Anna bids, Ben answers", `bid-turn`), then buttons from `legal`: **Bid N** (`bid-submit`, N = the single `legal.bidValues` entry), **Hold at N** (`bid-hold`), **Play (18)** (`bid-claim`, claim stage), **Pass** (`bid-pass`). Every single bid is shown as a bubble at its player (§9) | the same panel without buttons |
| `skat-decision` | `SkatDecision`: **Pick up Skat** (`pickup`), **Play Hand** (`play-hand`) | "Waiting for X…" (the panel's declarer line says "X won the bidding at N") |
| `discarding` | `DiscardPanel`: "n of 2 selected" + **Discard** (`discard-submit`, enabled with exactly 2). The hand shows 12 cards, the two Skat cards highlighted; tapping toggles selection (max 2) | "Waiting for X" |
| `declaring` | `DeclarationPicker` (§4) | "Waiting for X to declare the game…" |
| `doubling` | `DoublingPanel` (`DoublingPanel.tsx`): **Kontra** (`kontra`, defenders, once), **Re** (`re`, declarer after Kontra), **No Kontra** / **No Re** (`no-double`) | "Waiting for X" |
| `playing`, `finished` | no panel | — |

During bidding the hand is shown at full brightness but not clickable (`showAll`).

## 4. DeclarationPicker (`DeclarationPicker.tsx`)

1. Six game tiles `declare-option-0..5`: ♣ Clubs, ♠ Spades, ♥ Hearts, ♦ Diamonds, Grand, Null.
   A tile is disabled when no entry of `legal.declarations` has that game. The chosen tile has
   `aria-pressed="true"` and is lit in brass (`GameScreen.module.css`, `.declare-games button[aria-pressed='true']`).
2. Extras appear when the chosen game offers more than one variant: a `SegmentedControl`
   (`declare-announce`) with Normal / Schneider announced / Schwarz announced, and an Ouvert switch (only the combinations present
   in `legal.declarations`, e.g. Ouvert for suit/Grand only with Hand + Schwarz).
3. Hint line: "minimum value N" from `declarationFloorValue(option, spitzen)` (spitzen from
   `game.declarerSpitzen`) and, if below the bid, a warning that the game would be overbid. The
   warning never blocks.
4. **Declare** (`declare-submit`) sends the matching entry of `legal.declarations` (never a
   self-built declaration).

## 5. Playing and the trick display (`useShownTrick.ts`)

- Clicking a card in `legal.playableCards` sends `play`. Two-tap mode (setting `confirmPlay`:
  `auto` on coarse pointers, or `always`): the first tap raises the card, the second plays it.
  Illegal cards are disabled buttons (`disabled`, `aria-disabled="true"`, grey overlay). While a
  trick is held the legal cards are disabled too, but keep their normal look — unless it is the
  viewer's turn: then the hand stays clickable, and playing a card ends the hold at once, so the
  shown cards leave the table and the played card appears in the current trick.
- The engine clears the trick when the third card is played. `useShownTrick(game, trickDisplayMs)`
  holds a **newly completed** `lastTrick` on the table for the viewer's `trickDisplayMs`
  (slider 0–5 s in 0.2 s steps, default 0.6 s; 0 = off). While holding:
  - cards of the next trick are not drawn yet; the winner's card is highlighted;
  - the hand is paused (looks normal, no click handlers) and a pending two-tap selection is cleared;
    on the viewer's own turn it is not paused and playing a card dismisses the hold;
  - the status line says "{name} takes the trick" ("Your turn" wins when it is the viewer's turn);
  - clicking the trick area (`trick-dismiss`) ends the hold for this viewer only;
  - `ResultDialog` opens only after the hold ends.
  A trick already present on the first render (reload/reconnect) does not start a hold. A new
  trick during a hold restarts it. Bots are never delayed by the host; this client-side hold is
  what makes finished tricks visible.
- "Last trick" button (when a trick exists) toggles a bubble over the table: one line per play
  "Name ♥10" (`CardChip`), the winner marked.

## 6. Status line texts (priority order)

In a Bock game (skat-rules §13) the status area shows one more line below the status row:
`bock-info` ("Bock game: points ×2 · {count} Bock games left incl. this one"); it wraps like the
declarer line. While a phase panel covers the status area, the panel shows the declarer line, the Bock
line and (only while the player on turn is disconnected) the status text instead (§1).

1. Holding a trick → "{winner} takes the trick" (on the viewer's own turn: "Your turn" instead).
2. Finished → empty.
3. Viewer's turn → "Your turn".
4. Player on turn is disconnected (`waitingFor`) → "Waiting for {name} to reconnect…".
5. Otherwise → "Waiting for {name}…".

Host only: while the game runs and the player on turn is disconnected (`waitingFor`), the status row
(or, while a phase panel covers it, the panel's info block) also shows an **Abort game** button (`data-testid="abort-game"`, `AbortGameButton.tsx`). A confirm
dialog comes first; the confirmed click sends `abort-game`, and the next game is dealt.

## 7. ResultDialog (`ResultDialog.tsx`)

A Bock game (played or Ramsch, not passed in) shows "Bock game: points doubled."; a 60 : 60 game
that starts Bock games shows "60 : 60 — the next 3 games are Bock games." Both lines come from the
record (`bock`, `bockTriggered`), below the result text. Kontra and Re add a line each ("Kontra: points doubled." / "Re: points quadrupled.") above the points.

A bottom sheet whose backdrop lets clicks through, so TopBar (Stats, Settings) stays usable.

- Passed in: "Everybody passed".
- Ramsch (`RamschResult.tsx`, table rule, skat-rules §12): headline "{names} lost the Ramsch" or
  "{name} took every trick: Durchmarsch!"; a Jungfrau line when a player took no trick; a table with
  name, card points and the score change of the selected system; the Skat chips (visible after a
  Ramsch). No declarer, bid or calculation line.
- Played: headline "{name} won/lost {game}", overbid line (bid vs value), calculation
  ("base × multiplier = value" or the Null value), card points declarer–defenders, tricks, Skat and
  discarded cards as `CardChips`.
- Score table: one row per seated player with the delta of the **selected** scoring system
  (setting `scoring`, default standard), taken from the game's `GameRecord` in the session store
  (`records`, matched by `record.number === game.number`). Cells show `…` until the record has
  arrived. The caption names the system ("Score change (Standard)" / "Score change (Seeger–Fabian)").
  The dialog computes no scores itself.
- **Analyze game** (`open-analysis`): opens the finished game in a new tab at `#/analysis?g=…`
  (`openAnalysis`, `window.open(…, '_blank', 'noopener')`). `analysisInputFromView(view)` builds the
  link data; the button is shown only when the view is a finished game that carries
  `game.initialHands` (any outcome). The analysis shows every dealt hand and the Skat, a replay and
  the card scores (`docs/ui.md` §11). Nothing is stored or sent; the link carries the game.
- **Continue** (`continue`) sends `ready`; then it is disabled and shows "Waiting for: A, B"
  (connected humans not yet ready).

## 7a. Series end (`SeriesDialog.tsx`)

With a game limit (lobby select `game-limit`), the ResultDialog of the last game says so, its button
reads "Final standings", and the host gets `add-rounds` (one more game per seat). When everyone
continued, `table.seriesOver` is true: ResultDialog is hidden and `SeriesDialog` (`series-dialog`)
shows the podium of the best three (`podium`, `podium-1..3`), `series-stats` (total, declared, won,
win rate, best, worst by the chosen scoring), CSS-only `Fireworks` (off for reduced motion) and, for
the host, `add-rounds`. Closing it is local; a new round reopens it at the next end.

## 8. Accessibility notes

Real buttons; `aria-pressed` on toggles and selected cards; illegal cards are disabled buttons
(`disabled` and `aria-disabled="true"`, grey overlay, skipped by Tab); status line
`aria-live="polite"`; dialogs close on Esc; suits have symbols and colors (♥ ♦ red). Hand cards
are buttons, so Tab + Enter/Space plays them.

## 9. Bid bubbles and the declarer summary

**Bid bubbles** (`useBidBubbles.ts`, `bidBubbles.ts`, `components/SpeechBubble.tsx`):

- Every new bidding event shows a bubble at the player who made it, for the viewer's
  `bidBubbleMs` (setting, `ui.md` §6: Off, 0.5, 1 (default), 2 or 3 s). Text: the bid value
  ("20"), "Yes" for `hold`, "Pass" for `pass`, "Play" for `claim`.
- Position: the left and right seat boxes (`bid-bubble-left`, `bid-bubble-right`) and the bottom
  position (`bid-bubble-bottom`): the viewer, or the third active player while the viewer sits out.
  On compact landscape the side bubbles sit inside the seat box.
- A newer event of the same player replaces its bubble and restarts its time; other players'
  events do not extend it. Several events in one update (bots) give one bubble per player, the latest.
- The bubbles are derived from the growth of `bidding.history` on the client. Events already in the
  history when the screen opens (reload) show no bubble. `GameScreen` is keyed by the game number,
  so bubbles reset per game. Bubbles never block clicks and do not change the grid.

**Declarer summary** (`declarerSummary.ts`, line `bid-summary` in `StatusArea`), shown to everyone
once somebody has won the bidding:

| Phase | Text |
|---|---|
| `skat-decision` | "Anna won the bidding at 23" |
| `discarding` | "… · took the Skat" |
| `declaring` | "… · took the Skat" or "… · plays Hand" |
| `doubling`, `playing`, `finished` | "Grand Hand by Anna (bid 23)", plus "· took the Skat" when the Skat was taken, plus "· Kontra" or "· Re" once said |

Nothing is shown during the bidding and for a round that was passed in.

## 10. Tutorial hint highlight

The hand highlights the cards of the tutorial hint (`HintCardsProvider`, `hintContext.ts`) when
a card to play is suggested. Outside the tutorial the context is empty, so the highlight is unchanged
for normal tables. While discarding, the two Skat cards stay highlighted as before.
