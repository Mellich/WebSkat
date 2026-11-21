# Research: what a Skat tutorial must teach

This file is the **content source** for the lesson data (step 05) and the texts (step 06). It is not
an implementation step.

## 1. Sources looked at

- Pagat, *Skat* rules page (auction, contracts, game value, play): https://www.pagat.com/schafkopf/skat.html
- Skatinsel Academy, rules and beginner strategy: https://www.skatinsel.academy/en/how-to-skat/rules,
  https://skatinsel.academy/en/how-to-skat/strategy-for-novices
- Deutscher Skatverband (DSkV), course notes "Skatkurs V3" and "Skat gewusst wie":
  https://dskv.de/app/uploads/2021/03/Skatkurs-V3-Notizen.pdf, https://dskv.de/app/uploads/2021/03/Skat_gewusst-wie.indd_.pdf
- International Skat Order (ISkO): https://dskv.de/app/uploads/sites/18/2020/08/ISKO.pdf
- Leipziger Internetzeitung, "Skat lernen" (beginner advice: learn suit games first, leave Null and
  Ramsch for later, use a value table while bidding): https://www.l-iz.de/leben/gesellschaft/2024/08/wenigstens-sind-wir-aus-dem-schneider-skat-lernen-eines-der-schwierigsten-aber-auch-seines-der-spannendsten-kartenspiele-601031
- Glossary of Skat terms (lead rule "long suit when the declarer sits in middlehand, short suit when
  the partner does"): https://exl.pages.dev/Glossary_of_Skat_terms
- **The app's own rules: `docs/skat-rules.md`. Where a source and that file differ, the file wins**
  (for example: the app has no jump bids, §4.1; Kontra/Re is an optional table rule, §14).

## 2. Findings: how beginners learn Skat

1. Every course starts with the **cards and their points** (Augen; 120 in total; 61 wins), then
   **tricks and following suit**, then **trumps**. Only then bidding. Bidding is the part beginners
   find hardest; courses teach it *after* the player has seen a game.
2. Courses teach the **suit game first** (most common game, about two thirds of all games), then
   **Grand** (only four trumps, easy to count), then **Null** (a different goal: no trick). Ramsch and
   Bock are table rules for later.
3. The **two parties** must be explicit: in Skat the *declarer* (Alleinspieler) plays alone against
   the two *defenders* (Gegenspieler), who play together and add up their points. The partner is not
   fixed: it changes every game. (Note on the user's wording "Re and Kontra party": these are
   Doppelkopf terms for the two teams. In Skat the teams are declarer vs. defenders; *Kontra* and
   *Re* are **doublings**: a defender says Kontra, the declarer may answer Re. The tutorial explains
   both and says which is which.)
4. Bidding is easiest to learn as **"What is my hand worth?"**: base value × (Spitzen + 1, + extras).
   Beginners need a small table of the base values (♦ 9, ♥ 10, ♠ 11, ♣ 12, Grand 24, Null 23/35/46/59)
   and the first bid values (18 20 22 23 24 27 30 33 35 36 40 …). The words *Sagen* (the caller
   names a value) and *Hören* (the listener says "yes"/holds or "pass") need a picture of who talks to
   whom (middlehand → forehand, then hindhand → the survivor).
5. The **Skat and discarding** deserve their own explanation: discarded cards count for the
   declarer, so discard *points* you cannot protect and short suits (to be able to trump them).
   Hand games skip the Skat and are worth one level more.
6. Learning works best with **one concrete guided game per game type** plus short explanations at
   the moment they matter (bidding when bidding starts, trumps when the first trick starts), and a
   few **quiz questions** (count a trick, which card is legal, what is this game worth).
7. Typical beginner mistakes to address: forgetting that **Jacks are trumps and not part of their
   suit**; thinking 60 points win (it is 61); not following suit with a trump when trump is led;
   overbidding (the game value must reach the bid); leading the declarer's long suit as a defender;
   not giving points to the partner ("schmieren") when the partner wins the trick.

## 3. Curriculum and the facts the texts must match

Each line names the rule section the text must agree with. The lesson column says where it is
taught (`basics` slides, `scoring` slides, or a coach step in a guided lesson).

| # | Topic | Fact (as implemented) | Rules | Lesson |
|---|---|---|---|---|
| C1 | The deck | 32 cards, four suits ♣ ♠ ♥ ♦, ranks 7 8 9 10 J Q K A | §1 | basics |
| C2 | Card points | A 11, 10 10, K 4, Q 3, J 2, 9/8/7 0; 120 in total | §1 | basics (+ quiz) |
| C3 | Players and roles | Three play: forehand (leads first), middlehand, hindhand; the dealer deals 10 each and 2 to the Skat; with 4+ players the dealer sits out | §2, §3, §9 | basics |
| C4 | Tricks | Everyone plays one card clockwise; the winner takes the trick and leads next; 10 tricks | §6.5 | basics |
| C5 | Following suit | You must play the led suit if you can (trump counts as one suit); otherwise any card | §6.4 | basics (+ quiz), coach in every game |
| C6 | Parties | Declarer alone against two defenders; the defenders add up their points; the partner changes every game | §2, §8 | basics, defense |
| C7 | Goal | Suit and Grand: the declarer needs **61** card points (Skat included); 60 is lost | §8, §10.3 | basics, suit |
| C8 | Trumps in a suit game | the four Jacks (♣J ♠J ♥J ♦J) + the 7 other cards of the trump suit = 11 trumps; order ♣J ♠J ♥J ♦J A 10 K Q 9 8 7 | §6.1, §6.2 | suit |
| C9 | Jacks are not their suit | ♦J is a trump in a Hearts game, not a Diamond | §6.3 | suit (+ quiz) |
| C10 | Non-trump order | A 10 K Q 9 8 7 (the 10 is high!) | §6.2 | basics, suit |
| C11 | Grand | only the four Jacks are trump; base 24 | §6.1, §10.1 | grand |
| C12 | Null | no trumps; order A K Q J 10 9 8 7; the declarer must take **no trick**; the game ends at the declarer's first trick; fixed values 23/35/46/59 | §6.1, §6.2, §6.6, §10.1 | null |
| C13 | Bidding procedure | middlehand says values to forehand; forehand holds or passes; then hindhand to the survivor; whoever passes is out; if both pass without a bid, forehand may play for 18 or pass (then nobody plays) | §4.2 | suit, grand, null |
| C14 | Bid values | 18 20 22 23 24 27 30 33 35 36 40 44 45 46 48 50 …; **in this app one step at a time** (house rule) | §4.1 | suit |
| C15 | What a hand is worth | base × (Spitzen + 1 + extras); Spitzen "with n" / "without n" counted from ♣J | §7, §10.2 | scoring, suit |
| C16 | Skat | the declarer picks up the Skat and discards 2 cards (they count for the declarer), or plays Hand | §5 | suit, null |
| C17 | Hand / Schneider / Schwarz / Ouvert | +1 each; Schneider = the losers have ≤ 30 points (≥ 90 for the declarer); Schwarz = no trick; announcing needs Hand; Ouvert = open cards | §5.1, §10.2 | scoring, grand |
| C18 | Overbidding | if the game value is below the bid, the declarer loses | §10.4 | scoring |
| C19 | Score | won: + game value; lost: − 2 × game value (standard); Seeger–Fabian adds 50 / −50 and 40 for each opponent at 3 players | §10.5, §10.6 | scoring |
| C20 | Kontra and Re | optional table rule; after the declaration a defender may say Kontra (×2), then the declarer Re (×4); bots never double | §14 | defense |
| C21 | Ramsch, Bock | optional table rules; Ramsch when everybody passes (fewest points win), Bock doubles after a 60 : 60 | §12, §13 | scoring (one slide, "for later") |

### Strategy tips (marked "Tip" in the texts, never "rule")

| # | Tip | Lesson |
|---|---|---|
| T1 | As declarer: play trumps first to pull the defenders' trumps, then cash your aces and 10s | suit, grand |
| T2 | Discard high cards of a short suit (a lonely 10) or make a suit empty, so you can trump it later | suit |
| T3 | Count the trumps: 11 in a suit game, 4 in a Grand | suit, grand |
| T4 | In Null keep low cards; get rid of high cards (Aces, Kings) when discarding | null |
| T5 | Defender: if the declarer sits right after you (in middlehand when you lead), lead a long suit; if your partner sits right after you, lead a short suit | defense |
| T6 | Defender: when your partner will win the trick, give points ("schmieren": an Ace or a 10) | defense |
| T7 | Defender: the declarer has to reach 61 — every 10 and Ace you win counts | defense |

## 4. Mapping to the lessons

- `basics` (slides only, no game): C1–C7, C10 and two quiz questions (points of a trick; which
  cards are legal).
- `suit` (guided game, human = middlehand, bids 18): intro C8, C9, C14; coach for bidding (C13),
  Skat and discard (C16, T2), declaration (C15 with the shown Spitzen), first trick (T1, T3),
  following suit (C5), result (C7, C17 "almost Schneider: 88 points").
- `grand` (guided game, human = forehand, plays for 18): intro C11; coach for the claim stage (C13
  end), declaration (Grand, Spitzen "with 3"), play (T1, T3), result (Schwarz, C17).
- `null` (guided game, human = forehand, holds 18–22): intro C12; coach for holding (C13), Skat and
  discard (T4), declaration (Null; Null Hand/Ouvert values), play, result.
- `defense` (guided game, human = middlehand defender, Kontra/Re on): intro C6, C20; coach for
  passing, the Kontra window (C20), leading (T5), schmieren (T6), counting (T7), result.
- `scoring` (slides, offered after each guided game and in the picker footer): C15, C17, C18, C19,
  C21 and a quiz question (value of a Clubs game "with 2").
