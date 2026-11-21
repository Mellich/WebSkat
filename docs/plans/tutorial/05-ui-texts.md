# Step 05: all tutorial texts, English and German (ui, i18n)

**Read first:** `research.md` (§3 is the list of facts every text must match), `docs/ui.md` §9
(i18n), `docs/skat-rules.md` (check every number you type), `src/ui/i18n/en.ts`.

**Goal:** every text of the tutorial exists in both languages **before** the lesson data (step 06)
references the keys, so the typecheck catches every missing or misspelt key.

## 1. Files

| File | Keys |
|---|---|
| `src/ui/i18n/parts/enTutorial.ts` / `deTutorial.ts` (from step 04) | add §3 (coach UI, hints, common tips, lesson end) |
| `src/ui/i18n/parts/enTutorialBasics.ts` / `deTutorialBasics.ts` (new) | §4 (`basics`) and §5 (`scoring`) |
| `src/ui/i18n/parts/enTutorialLessons.ts` / `deTutorialLessons.ts` (new) | §6–§9 (`suit`, `grand`, `null`, `defense`) |
| `src/ui/i18n/en.ts`, `de.ts` | merge the new parts |

Each file must stay below 300 lines. If one grows too long, split it once more (for example
`enTutorialDefense.ts`), never shorten the texts to fit.

## 2. Writing rules

- Placeholders use `{name}` as everywhere in the app. Card names in texts use the suit symbols and
  rank letters of the **English** UI in English (`♣J`, `♥10`, `♦A`) and the German letters in
  German (`♣B` for Bube, `♥D` for Dame, `♥K`, `♥A`, `♥10`), matching `cardShort` (`game/labels.ts`).
  Check the German rank letters in `deGame.ts` (`rankShort.*`) and use the same ones.
- Name buttons exactly as the game shows them (EN / DE): "Bid 18" / "Reize 18", "Hold 18" / "Ja zu 18",
  "Pass" / "Weg", "Play (18)" / "Spielen (18)", "Pick up Skat" / "Skat aufnehmen", "Play Hand" /
  "Hand spielen", "Discard" / "Drücken", "Declare" / "Ansagen", "Kontra" / "Kontra", "No Kontra" /
  "Kein Kontra", "Continue" / "Weiter".
- German uses "du". German Skat terms: Reizen, Sagen, Hören, Weg/Passe, Alleinspieler,
  Gegenspieler, Vorhand/Mittelhand/Hinterhand, Geber, Stich, Augen, Trumpf, Bedienen, Drücken,
  Schmieren, Spitzen ("mit 2", "ohne 3"), Schneider, Schwarz, Hand, Ouvert, Überreizen.
- Strategy is introduced with "Tip:" / "Tipp:".
- Keep each body ≤ 4 short sentences (the coach dialog must fit a 360 × 640 phone).

## 3. App-level keys (`enTutorial.ts` / `deTutorial.ts`)

| Key | English | German |
|---|---|---|
| `tutorial.you` | You | Du |
| `tutorial.tableName` | Tutorial | Tutorial |
| `tutorial.slides.next` | Next | Weiter |
| `tutorial.slides.back` | Back | Zurück |
| `tutorial.slides.startGame` | Start the game | Spiel starten |
| `tutorial.slides.finish` | Done | Fertig |
| `tutorial.slides.skip` | Skip the explanation | Erklärung überspringen |
| `tutorial.slides.progress` | {n} of {total} | {n} von {total} |
| `tutorial.quiz.title` | Quick question | Kurze Frage |
| `tutorial.quiz.correct` | Correct! | Richtig! |
| `tutorial.quiz.wrong` | Not quite. | Nicht ganz. |
| `tutorial.quiz.tryAgain` | Try again | Nochmal versuchen |
| `tutorial.coach.title` | Coach | Trainer |
| `tutorial.coach.ok` | Got it | Verstanden |
| `tutorial.coach.hint` | Hint | Tipp |
| `tutorial.coach.hide` | Hide the coach | Trainer ausblenden |
| `tutorial.coach.show` | Show the coach | Trainer einblenden |
| `tutorial.coach.exit` | End the lesson | Lektion beenden |
| `tutorial.hint.bid` | Hint: bid {value}. | Tipp: Reize {value}. |
| `tutorial.hint.hold` | Hint: say yes (Hold). | Tipp: Sag Ja. |
| `tutorial.hint.pass` | Hint: pass. | Tipp: Sag Weg. |
| `tutorial.hint.claim` | Hint: play for 18. | Tipp: Spiel für 18. |
| `tutorial.hint.pickup` | Hint: pick up the Skat. | Tipp: Nimm den Skat auf. |
| `tutorial.hint.hand` | Hint: play Hand. | Tipp: Spiel Hand. |
| `tutorial.hint.discard` | Hint: discard {cards}. | Tipp: Drücke {cards}. |
| `tutorial.hint.declare` | Hint: declare {game}. | Tipp: Sag {game} an. |
| `tutorial.hint.noDouble` | Hint: no Kontra. | Tipp: Kein Kontra. |
| `tutorial.hint.play` | Hint: play {card} (highlighted). | Tipp: Spiel {card} (hervorgehoben). |
| `tutorial.hint.none` | Nothing to do right now. | Gerade ist nichts zu tun. |
| `tutorial.tip.bid` | Your turn in the bidding: bid, hold or pass. | Du bist beim Reizen dran: reizen, Ja sagen oder Weg. |
| `tutorial.tip.claim` | Nobody has bid. Play for 18 or pass. | Niemand hat gereizt. Spiel für 18 oder sag Weg. |
| `tutorial.tip.skat` | Pick up the Skat or play Hand. | Nimm den Skat auf oder spiel Hand. |
| `tutorial.tip.discard` | Tap 2 cards to put away, then press Discard. | Tippe 2 Karten zum Drücken an, dann auf Drücken. |
| `tutorial.tip.declare` | Choose the game and press Declare. | Wähle das Spiel und tippe auf Ansagen. |
| `tutorial.tip.doubling` | Kontra doubles the game. Say Kontra or No Kontra. | Kontra verdoppelt das Spiel. Sag Kontra oder Kein Kontra. |
| `tutorial.tip.lead` | Your lead: you may play any card. | Du spielst aus: jede Karte ist erlaubt. |
| `tutorial.tip.follow` | Follow suit if you can. Only the cards you may play are active. | Bediene, wenn du kannst. Nur erlaubte Karten sind aktiv. |
| `tutorial.tip.wait` | {name} is playing… | {name} ist dran… |
| `tutorial.tip.finished` | The game is over. Press Continue. | Das Spiel ist vorbei. Tippe auf Weiter. |
| `tutorial.end.title` | Lesson complete | Lektion abgeschlossen |
| `tutorial.end.won` | Well played! You won this game. | Gut gespielt! Du hast dieses Spiel gewonnen. |
| `tutorial.end.lost` | This time it did not work out – repeat the lesson and follow the hints. | Diesmal hat es nicht geklappt – wiederhole die Lektion und folge den Tipps. |
| `tutorial.end.slidesDone` | You know the basics now. Next: play a suit game. | Jetzt kennst du die Grundlagen. Als Nächstes: ein Farbspiel. |
| `tutorial.end.repeat` | Repeat the lesson | Lektion wiederholen |
| `tutorial.end.next` | Next lesson: {title} | Nächste Lektion: {title} |
| `tutorial.end.free` | Keep playing freely | Frei weiterspielen |
| `tutorial.end.scoring` | Scoring and extras | Abrechnung und Extras |
| `tutorial.end.lessons` | All lessons | Alle Lektionen |

## 4. `basics` slides (`enTutorialBasics.ts` / `deTutorialBasics.ts`)

Each slide has `.title` and `.body`; quiz keys are listed below their slide.

| Key prefix | English | German |
|---|---|---|
| `tutorial.basics.welcome.title` | Welcome to Skat | Willkommen beim Skat |
| `tutorial.basics.welcome.body` | Skat is played by three. In every game one player – the declarer – plays alone against the other two, the defenders. This lesson explains the cards, the points and how a trick works. | Skat spielen drei. In jedem Spiel spielt einer – der Alleinspieler – gegen die beiden anderen, die Gegenspieler. Diese Lektion erklärt die Karten, die Augen und wie ein Stich funktioniert. |
| `tutorial.basics.deck.title` | 32 cards | 32 Karten |
| `tutorial.basics.deck.body` | Skat uses 32 cards: four suits – Clubs ♣, Spades ♠, Hearts ♥ and Diamonds ♦ – each with 7, 8, 9, 10, Jack, Queen, King and Ace. | Skat hat 32 Karten: vier Farben – Kreuz ♣, Pik ♠, Herz ♥ und Karo ♦ – jeweils mit 7, 8, 9, 10, Bube, Dame, König und Ass. |
| `tutorial.basics.points.title` | Card points | Augen |
| `tutorial.basics.points.body` | Each card is worth points: Ace 11, Ten 10, King 4, Queen 3, Jack 2; 9, 8 and 7 are worth nothing. All cards together are worth 120 points. | Jede Karte zählt Augen: Ass 11, Zehn 10, König 4, Dame 3, Bube 2; 9, 8 und 7 zählen nichts. Alle Karten zusammen sind 120 Augen. |
| `tutorial.basics.points.quiz` | A trick holds ♥A, ♥10 and ♥K. How many points is it worth? | In einem Stich liegen ♥A, ♥10 und ♥K. Wie viele Augen ist er wert? |
| `tutorial.basics.points.a1` | 21 | 21 |
| `tutorial.basics.points.a2` | 25 | 25 |
| `tutorial.basics.points.a3` | 14 | 14 |
| `tutorial.basics.points.explain` | 11 + 10 + 4 = 25. | 11 + 10 + 4 = 25. |
| `tutorial.basics.roles.title` | Dealer, forehand, middlehand, hindhand | Geber, Vorhand, Mittelhand, Hinterhand |
| `tutorial.basics.roles.body` | The dealer gives each player 10 cards; the last 2 cards lie face down: the Skat. The player after the dealer is forehand and plays the first card, then come middlehand and hindhand. With more than three at the table the dealer sits out. | Der Geber gibt jedem 10 Karten; die letzten 2 liegen verdeckt: der Skat. Links vom Geber sitzt Vorhand und spielt die erste Karte aus, dann folgen Mittelhand und Hinterhand. Sind mehr als drei am Tisch, setzt der Geber aus. |
| `tutorial.basics.trick.title` | Tricks | Stiche |
| `tutorial.basics.trick.body` | Everyone plays one card in turn, clockwise: that is a trick. The highest card of the suit that was led wins – unless a trump was played, then the highest trump wins. The winner takes the trick and leads the next one. Ten tricks are played. | Reihum im Uhrzeigersinn legt jeder eine Karte: das ist ein Stich. Die höchste Karte der ausgespielten Farbe gewinnt – außer es liegt ein Trumpf, dann gewinnt der höchste Trumpf. Wer den Stich gewinnt, spielt den nächsten aus. Es gibt zehn Stiche. |
| `tutorial.basics.order.title` | The order in a suit | Die Reihenfolge in einer Farbe |
| `tutorial.basics.order.body` | Within a suit the order is Ace, Ten, King, Queen, 9, 8, 7. Yes: the Ten beats the King! The Jacks are special: in suit games and Grand they are trumps (the next lessons explain it). | In einer Farbe gilt: Ass, Zehn, König, Dame, 9, 8, 7. Ja: Die Zehn sticht den König! Die Buben sind besonders: Im Farbspiel und im Grand sind sie Trumpf (das erklären die nächsten Lektionen). |
| `tutorial.basics.follow.title` | Follow suit | Bedienen |
| `tutorial.basics.follow.body` | You must follow suit: if you hold a card of the suit that was led, you must play one. Only if you have none, you may play any card – a trump, for example, to win the trick. The game shows only the cards you may play as active. | Du musst bedienen: Hast du eine Karte der ausgespielten Farbe, musst du sie spielen. Nur wenn du keine hast, darfst du jede Karte spielen – zum Beispiel einen Trumpf, um den Stich zu gewinnen. Das Spiel zeigt nur die erlaubten Karten aktiv. |
| `tutorial.basics.follow.quiz` | Spades are led (♠9). You hold ♠8, ♥A and ♦10. Which cards may you play? | Pik wird ausgespielt (♠9). Du hast ♠8, ♥A und ♦10. Welche Karten darfst du spielen? |
| `tutorial.basics.follow.a1` | Only ♠8 | Nur ♠8 |
| `tutorial.basics.follow.a2` | Any of the three | Jede der drei |
| `tutorial.basics.follow.a3` | ♥A or ♦10 | ♥A oder ♦10 |
| `tutorial.basics.follow.explain` | You hold a Spade, so you must play it. | Du hast ein Pik, also musst du es spielen. |
| `tutorial.basics.parties.title` | The two parties | Die beiden Parteien |
| `tutorial.basics.parties.body` | The bidding decides who becomes the declarer. The other two are the defenders: they play together and add up their points. Your partner changes from game to game. (In Doppelkopf the teams are called Re and Kontra; in Skat, Kontra and Re are doublings – see the Defending lesson.) | Das Reizen entscheidet, wer Alleinspieler wird. Die anderen beiden sind Gegenspieler: Sie spielen zusammen und zählen ihre Augen zusammen. Dein Partner wechselt von Spiel zu Spiel. (Beim Doppelkopf heißen die Parteien Re und Kontra; beim Skat sind Kontra und Re Verdopplungen – siehe die Lektion Gegenspiel.) |
| `tutorial.basics.goal.title` | 61 wins | 61 gewinnt |
| `tutorial.basics.goal.body` | The Skat's points count for the declarer. In a suit game or Grand the declarer needs at least 61 of the 120 points – 60 is not enough. With 90 points the defenders are Schneider; if they take no trick, they are Schwarz. In Null the declarer must not take any trick at all. | Die Augen im Skat zählen für den Alleinspieler. Im Farbspiel und im Grand braucht er mindestens 61 der 120 Augen – 60 reichen nicht. Mit 90 Augen sind die Gegenspieler Schneider; machen sie keinen Stich, sind sie Schwarz. Beim Null darf der Alleinspieler gar keinen Stich machen. |
| `tutorial.basics.flow.title` | A game in short | Ein Spiel im Überblick |
| `tutorial.basics.flow.body` | Deal → bidding → the declarer picks up the Skat and puts 2 cards away, or plays Hand → the declarer names the game → 10 tricks → scoring. The game lessons go through every step with you. | Geben → Reizen → der Alleinspieler nimmt den Skat auf und drückt 2 Karten oder spielt Hand → er sagt das Spiel an → 10 Stiche → Abrechnung. Die Spiel-Lektionen gehen jeden Schritt mit dir durch. |

## 5. `scoring` slides (same files)

| Key prefix | English | German |
|---|---|---|
| `tutorial.scoring.value.title` | The game value | Der Spielwert |
| `tutorial.scoring.value.body` | Every game has a value: base value × multiplier. Base values: ♦ 9, ♥ 10, ♠ 11, ♣ 12, Grand 24. Null has fixed values: Null 23, Null Hand 35, Null Ouvert 46, Null Ouvert Hand 59. | Jedes Spiel hat einen Wert: Grundwert × Stufen. Grundwerte: ♦ 9, ♥ 10, ♠ 11, ♣ 12, Grand 24. Null hat feste Werte: Null 23, Null Hand 35, Null Ouvert 46, Null Ouvert Hand 59. |
| `tutorial.scoring.spitzen.title` | Spitzen: with and without | Spitzen: mit und ohne |
| `tutorial.scoring.spitzen.body` | Count the trumps from ♣J downwards: how many you hold in a row ("with 2" = ♣J and ♠J) or, without ♣J, how many you miss in a row ("without 3" = no ♣J, ♠J, ♥J). The Skat counts too. Add 1 for the game. Example: Hearts with 2 = (2 + 1) × 10 = 30. | Zähle die Trümpfe ab ♣B abwärts: wie viele du lückenlos hast ("mit 2" = ♣B und ♠B) oder, ohne ♣B, wie viele dir lückenlos fehlen ("ohne 3" = kein ♣B, ♠B, ♥B). Der Skat zählt mit. Dazu 1 für das Spiel. Beispiel: Herz mit 2 = (2 + 1) × 10 = 30. |
| `tutorial.scoring.extras.title` | Extra levels | Weitere Stufen |
| `tutorial.scoring.extras.body` | Each of these adds 1: Hand (the Skat was not picked up), Schneider (losers have 30 points or less), Schneider announced, Schwarz (losers took no trick), Schwarz announced, Ouvert (open cards). Announcing is only possible in a Hand game; a suit or Grand Ouvert needs Schwarz announced. | Jedes davon zählt 1 Stufe mehr: Hand (Skat nicht aufgenommen), Schneider (Verlierer haben höchstens 30 Augen), Schneider angesagt, Schwarz (Verlierer ohne Stich), Schwarz angesagt, Ouvert (offene Karten). Ansagen geht nur im Handspiel; Farb- und Grand-Ouvert verlangen Schwarz angesagt. |
| `tutorial.scoring.bids.title` | Why 18, 20, 22 …? | Warum 18, 20, 22 …? |
| `tutorial.scoring.bids.body` | Every bid is a value that some game can reach: 18 = Diamonds with 1, 20 = Hearts with 1, 22 = Spades with 1, 23 = Null, 24 = Clubs with 1 … Bid only up to the value of the game you want to play. In this app you always bid the next value; jumps are not possible. | Jedes Gebot ist ein Wert, den ein Spiel erreichen kann: 18 = Karo mit 1, 20 = Herz mit 1, 22 = Pik mit 1, 23 = Null, 24 = Kreuz mit 1 … Reize nur bis zum Wert des Spiels, das du spielen willst. In dieser App reizt du immer den nächsten Wert; Sprünge gibt es nicht. |
| `tutorial.scoring.overbid.title` | Overbidding | Überreizen |
| `tutorial.scoring.overbid.body` | If the game value at the end is lower than the bid, the declarer has overbid and loses – even with 61 points or more. Example: you held 24, but your Hearts game with 1 is worth only 20. | Ist der Spielwert am Ende kleiner als das Gebot, hat sich der Alleinspieler überreizt und verliert – auch mit 61 Augen oder mehr. Beispiel: Du hast 24 gehalten, aber dein Herz mit 1 ist nur 20 wert. |
| `tutorial.scoring.score.title` | The score | Die Abrechnung |
| `tutorial.scoring.score.body` | Won: the declarer gets the game value. Lost: the declarer loses twice the game value; the defenders get nothing. In the Seeger–Fabian counting (a setting) the declarer also gets +50 for a win or −50 for a loss, and each opponent gets 40 points when the declarer loses (with 3 players). | Gewonnen: Der Alleinspieler bekommt den Spielwert. Verloren: Er verliert den doppelten Spielwert; die Gegenspieler bekommen nichts. Bei der Seeger-Fabian-Liste (Einstellung) gibt es zusätzlich +50 für einen Sieg oder −50 für eine Niederlage, und jeder Gegner bekommt 40 Punkte, wenn der Alleinspieler verliert (bei 3 Spielern). |
| `tutorial.scoring.quiz` | Clubs game, you hold ♣J and ♠J but not ♥J, no Hand, no Schneider. What is it worth? | Kreuzspiel, du hast ♣B und ♠B, aber nicht ♥B, kein Hand, kein Schneider. Was ist es wert? |
| `tutorial.scoring.a1` | 24 | 24 |
| `tutorial.scoring.a2` | 36 | 36 |
| `tutorial.scoring.a3` | 48 | 48 |
| `tutorial.scoring.explain` | With 2, plus 1 for the game: 3 × 12 = 36. | Mit 2, dazu 1 für das Spiel: 3 × 12 = 36. |
| `tutorial.scoring.tableRules.title` | Table rules for later | Tischregeln für später |
| `tutorial.scoring.tableRules.body` | The host can switch these on in the lobby. Kontra and Re: the defenders and the declarer may double the score. Ramsch: when everybody passes, everyone plays alone and the one with the most points loses. Bockrunden: after a 60 : 60 game the next 3 games count double. | Der Gastgeber kann sie in der Lobby einschalten. Kontra und Re: Gegenspieler und Alleinspieler können die Punkte verdoppeln. Ramsch: Wenn alle passen, spielt jeder für sich, und wer die meisten Augen hat, verliert. Bockrunden: Nach einem 60 : 60 zählen die nächsten 3 Spiele doppelt. |

## 6. `suit` lesson (`enTutorialLessons.ts` / `deTutorialLessons.ts`)

Intro slides (`.title` / `.body`), then coach steps (`.title` / `.body`). Step ids are used by step 06.

| Key prefix | English | German |
|---|---|---|
| `tutorial.suit.trump.title` | One suit is trump | Eine Farbe ist Trumpf |
| `tutorial.suit.trump.body` | In a suit game the declarer chooses a trump suit. A trump beats every card of the other suits – but you may only play a trump when you cannot follow suit, or when trumps are led. | Im Farbspiel bestimmt der Alleinspieler eine Trumpffarbe. Ein Trumpf sticht jede Karte der anderen Farben – aber du darfst ihn nur spielen, wenn du nicht bedienen kannst oder Trumpf ausgespielt wird. |
| `tutorial.suit.order.title` | The 11 trumps of a Hearts game | Die 11 Trümpfe im Herzspiel |
| `tutorial.suit.order.body` | Highest first: the four Jacks ♣J ♠J ♥J ♦J, then ♥A, ♥10, ♥K, ♥Q, ♥9, ♥8, ♥7. | Von oben: die vier Buben ♣B ♠B ♥B ♦B, dann ♥A, ♥10, ♥K, ♥D, ♥9, ♥8, ♥7. |
| `tutorial.suit.jacks.title` | Jacks belong to the trumps | Buben gehören zum Trumpf |
| `tutorial.suit.jacks.body` | The Jacks are never part of their printed suit. ♦J is a trump in a Hearts game – it does not count as a Diamond. | Die Buben gehören nie zu ihrer aufgedruckten Farbe. ♦B ist im Herzspiel Trumpf – er zählt nicht als Karo. |
| `tutorial.suit.jacks.quiz` | Hearts game. Diamonds are led; you hold ♦J and ♣7, no other Diamond. What may you play? | Herzspiel. Karo wird ausgespielt; du hast ♦B und ♣7, sonst kein Karo. Was darfst du spielen? |
| `tutorial.suit.jacks.a1` | Only ♦J – it is a Diamond | Nur ♦B – er ist ein Karo |
| `tutorial.suit.jacks.a2` | Either card – I have no Diamond | Beide – ich habe kein Karo |
| `tutorial.suit.jacks.explain` | ♦J is a trump, so you hold no Diamond and may play any card. | ♦B ist Trumpf, du hast also kein Karo und darfst jede Karte spielen. |
| `tutorial.suit.hand.title` | Your cards | Deine Karten |
| `tutorial.suit.hand.body` | You hold ♣J, ♠J and five Hearts – a good Hearts game. "With 2" (♣J and ♠J), so it is worth (2 + 1) × 10 = 30: you may bid up to 30. You are middlehand, so you speak first. | Du hast ♣B, ♠B und fünf Herz – ein gutes Herzspiel. "Mit 2" (♣B und ♠B), also ist es (2 + 1) × 10 = 30 wert: Du darfst bis 30 reizen. Du bist Mittelhand und sagst zuerst. |
| `tutorial.suit.bidStart.title` | Bidding | Reizen |
| `tutorial.suit.bidStart.body` | Middlehand speaks to forehand: you name values, starting with 18. Forehand says yes (holds) or passes. Whoever passes is out; then hindhand speaks to the one who is left. Press "Bid 18". | Mittelhand sagt, Vorhand hört: Du nennst Werte, beginnend mit 18. Vorhand sagt Ja oder Weg. Wer Weg sagt, ist raus; dann sagt Hinterhand dem Übrigen. Tippe auf "Reize 18". |
| `tutorial.suit.bidTip.body` | Bid as long as the value is at most 30, then pass. | Reize, solange der Wert höchstens 30 ist, dann sag Weg. |
| `tutorial.suit.won.title` | You are the declarer | Du bist Alleinspieler |
| `tutorial.suit.won.body` | Both others passed: you play for {bid}. Now pick up the Skat (2 cards) or play Hand – Hand is worth one level more, but you play without the Skat. Pick up the Skat. | Beide anderen haben gepasst: Du spielst für {bid}. Nimm jetzt den Skat (2 Karten) auf oder spiel Hand – Hand ist eine Stufe mehr wert, aber ohne Skat. Nimm den Skat auf. |
| `tutorial.suit.discard.title` | Put 2 cards away | 2 Karten drücken |
| `tutorial.suit.discard.body` | The Skat cards are marked in your hand. Put any 2 cards away; their points count for you at the end. Tip: empty a suit – put ♦7 and ♦8 away, then you can trump every Diamond. | Die Skatkarten sind in deiner Hand markiert. Drücke 2 beliebige Karten; ihre Augen zählen am Ende für dich. Tipp: Mach eine Farbe frei – drücke ♦7 und ♦8, dann kannst du jedes Karo abstechen. |
| `tutorial.suit.declare.title` | Declare Hearts | Herz ansagen |
| `tutorial.suit.declare.body` | Choose Hearts. The picker shows "with 2" and the guaranteed minimum of 30 – more than your bid of {bid}, so you cannot overbid. Press "Declare". | Wähle Herz. Die Auswahl zeigt "mit 2" und das garantierte Minimum 30 – mehr als dein Gebot von {bid}, du kannst dich also nicht überreizen. Tippe auf "Ansagen". |
| `tutorial.suit.play.title` | The play | Das Ausspielen |
| `tutorial.suit.play.body` | Forehand plays the first card. Tip: as declarer, play your trumps early to pull the defenders' trumps. Then your Aces and Tens are safe. | Vorhand spielt die erste Karte aus. Tipp: Als Alleinspieler ziehst du früh Trumpf, damit die Gegenspieler keinen mehr haben. Dann sind deine Asse und Zehnen sicher. |
| `tutorial.suit.follow.title` | Follow suit | Bedienen |
| `tutorial.suit.follow.body` | Only some cards are active: you must follow suit. Remember: if a trump (or a Jack) is led, you must play a trump if you have one. | Nur einige Karten sind aktiv: Du musst bedienen. Denk daran: Wird Trumpf (oder ein Bube) ausgespielt, musst du Trumpf spielen, wenn du einen hast. |
| `tutorial.suit.count.title` | Count the trumps | Trümpfe zählen |
| `tutorial.suit.count.body` | There are 11 trumps. How many have been played? You hold the rest of them – once the defenders have none left, nobody can take your Aces and Tens. | Es gibt 11 Trümpfe. Wie viele sind schon gefallen? Den Rest hast du – haben die Gegenspieler keinen mehr, kann niemand deine Asse und Zehnen stechen. |
| `tutorial.suit.resultWon.title` | You won! | Gewonnen! |
| `tutorial.suit.resultWon.body` | You have {points} points: 61 or more wins. With 90 points the defenders would have been Schneider – one level more. | Du hast {points} Augen: 61 oder mehr gewinnen. Mit 90 Augen wären die Gegenspieler Schneider gewesen – eine Stufe mehr. |
| `tutorial.suit.resultLost.title` | Lost this time | Diesmal verloren |
| `tutorial.suit.resultLost.body` | You have {points} points, but you need 61. Repeat the lesson and use the hint button when you are unsure. | Du hast {points} Augen, brauchst aber 61. Wiederhole die Lektion und nutze den Tipp-Knopf, wenn du unsicher bist. |

## 7. `grand` lesson

| Key prefix | English | German |
|---|---|---|
| `tutorial.grand.trump.title` | Only Jacks are trump | Nur Buben sind Trumpf |
| `tutorial.grand.trump.body` | In a Grand only the four Jacks are trump: ♣J ♠J ♥J ♦J. All four suits are plain suits with A, 10, K, Q, 9, 8, 7. The base value is 24 – twice a Clubs game. | Im Grand sind nur die vier Buben Trumpf: ♣B ♠B ♥B ♦B. Alle vier Farben sind normale Farben mit A, 10, K, D, 9, 8, 7. Der Grundwert ist 24 – doppelt so viel wie Kreuz. |
| `tutorial.grand.count.title` | Four trumps | Vier Trümpfe |
| `tutorial.grand.count.body` | With only 4 trumps, counting is easy. When all Jacks are gone, the Aces and Tens decide. Tip: a Grand needs Jacks and strong suits – Aces, best with their Tens. | Bei nur 4 Trümpfen ist Zählen leicht. Sind alle Buben weg, entscheiden die Asse und Zehnen. Tipp: Ein Grand braucht Buben und starke Farben – Asse, am besten mit ihren Zehnen. |
| `tutorial.grand.hand.title` | Your cards | Deine Karten |
| `tutorial.grand.hand.body` | You hold ♣J, ♠J, ♥J and Aces with Tens: a Grand "with 3", worth (3 + 1) × 24 = 96. You are forehand: the others speak first. | Du hast ♣B, ♠B, ♥B und Asse mit Zehnen: ein Grand "mit 3", wert (3 + 1) × 24 = 96. Du bist Vorhand: Die anderen reizen zuerst. |
| `tutorial.grand.claim.title` | Nobody bid | Niemand hat gereizt |
| `tutorial.grand.claim.body` | Middlehand and hindhand both passed. As forehand you may now play for 18 – or pass, and then nobody plays this game. Press "Play (18)". | Mittelhand und Hinterhand haben beide gepasst. Als Vorhand darfst du jetzt für 18 spielen – oder Weg sagen, dann wird dieses Spiel nicht gespielt. Tippe auf "Spielen (18)". |
| `tutorial.grand.skat.title` | Skat or Hand? | Skat oder Hand? |
| `tutorial.grand.skat.body` | With this hand you could even play Hand. The Skat makes it safer: pick it up. | Mit diesem Blatt könntest du sogar Hand spielen. Mit dem Skat ist es sicherer: Nimm ihn auf. |
| `tutorial.grand.discard.title` | Put 2 cards away | 2 Karten drücken |
| `tutorial.grand.discard.body` | Put ♦7 and ♦8 away: lonely low cards would only give the defenders a trick. | Drücke ♦7 und ♦8: Einzelne kleine Karten würden den Gegenspielern nur einen Stich schenken. |
| `tutorial.grand.declare.title` | Declare Grand | Grand ansagen |
| `tutorial.grand.declare.body` | Choose Grand: "with 3". If you take every trick, Schneider and Schwarz add two more levels. | Wähle Grand: "mit 3". Machst du alle Stiche, kommen Schneider und Schwarz als zwei weitere Stufen dazu. |
| `tutorial.grand.lead.title` | Pull the trumps | Trumpf ziehen |
| `tutorial.grand.lead.body` | You lead. Tip: start with your Jacks – only one Jack is out there, ♦J. Once it has fallen, nobody can trump your Aces and Tens. | Du spielst aus. Tipp: Beginne mit deinen Buben – draußen ist nur noch ♦B. Ist er gefallen, kann niemand deine Asse und Zehnen stechen. |
| `tutorial.grand.resultWon.title` | You won! | Gewonnen! |
| `tutorial.grand.resultWon.body` | {points} points in {tricks} tricks. The game is worth {base} × {multiplier} = {value}. | {points} Augen in {tricks} Stichen. Das Spiel ist {base} × {multiplier} = {value} wert. |
| `tutorial.grand.resultLost.title` | Lost this time | Diesmal verloren |
| `tutorial.grand.resultLost.body` | You have {points} points, but you need 61. Tip: pull the Jacks first, then play your Aces. | Du hast {points} Augen, brauchst aber 61. Tipp: Erst die Buben ziehen, dann die Asse spielen. |

## 8. `null` lesson

| Key prefix | English | German |
|---|---|---|
| `tutorial.null.goal.title` | Take no trick | Keinen Stich machen |
| `tutorial.null.goal.body` | In Null the declarer must not take a single trick. There are no trumps, and every suit is ordered A, K, Q, J, 10, 9, 8, 7 – the Jack and the Ten are in their natural place. | Beim Null darf der Alleinspieler keinen einzigen Stich machen. Es gibt keinen Trumpf, und jede Farbe läuft A, K, D, B, 10, 9, 8, 7 – Bube und Zehn stehen an ihrem natürlichen Platz. |
| `tutorial.null.values.title` | Fixed values | Feste Werte |
| `tutorial.null.values.body` | Null 23, Null Hand 35, Null Ouvert 46 (your cards are open), Null Ouvert Hand 59. The game ends at once when the declarer takes a trick: lost. | Null 23, Null Hand 35, Null Ouvert 46 (deine Karten liegen offen), Null Ouvert Hand 59. Macht der Alleinspieler einen Stich, ist das Spiel sofort verloren. |
| `tutorial.null.hand.title` | Your cards | Deine Karten |
| `tutorial.null.hand.body` | Only 7s, 8s and 9s: nobody can force you to take a trick. A Null is worth 23, so you may hold up to 23. You are forehand: you listen. | Nur 7er, 8er und 9er: Niemand kann dich zu einem Stich zwingen. Ein Null ist 23 wert, du darfst also bis 23 Ja sagen. Du bist Vorhand: Du hörst. |
| `tutorial.null.hold.title` | Listening (Hören) | Hören |
| `tutorial.null.hold.body` | {name} bids {value} to you. Say yes ("Hold {value}") as long as the value is at most 23 – that is what your Null is worth. | {name} reizt dir {value}. Sag Ja, solange der Wert höchstens 23 ist – so viel ist dein Null wert. |
| `tutorial.null.holdTip.body` | Hold up to 23, then pass. | Sag Ja bis 23, dann Weg. |
| `tutorial.null.skat.title` | You are the declarer | Du bist Alleinspieler |
| `tutorial.null.skat.body` | {name} passed: you play for {bid}. Pick up the Skat and look what is in it. | {name} hat gepasst: Du spielst für {bid}. Nimm den Skat auf und schau, was drin ist. |
| `tutorial.null.discard.title` | Dangerous cards | Gefährliche Karten |
| `tutorial.null.discard.body` | Two Aces! In Null they would win a trick. Put ♥A and ♦A away. | Zwei Asse! Beim Null würden sie einen Stich machen. Drücke ♥A und ♦A. |
| `tutorial.null.declare.title` | Declare Null | Null ansagen |
| `tutorial.null.declare.body` | Choose Null. Null Ouvert would be worth 46, but then everybody sees your cards. Your Null is worth 23 – not less than your bid of {bid}. | Wähle Null. Null Ouvert wäre 46 wert, aber dann sehen alle deine Karten. Dein Null ist 23 wert – nicht weniger als dein Gebot von {bid}. |
| `tutorial.null.play.title` | Stay low | Bleib unten |
| `tutorial.null.play.body` | Play a card lower than the highest card of the trick. If you cannot follow suit, throw away your highest card. | Spiel eine Karte unter der höchsten Karte im Stich. Kannst du nicht bedienen, wirf deine höchste Karte ab. |
| `tutorial.null.resultWon.title` | Null won! | Null gewonnen! |
| `tutorial.null.resultWon.body` | You took no trick. A Null is worth 23. | Du hast keinen Stich gemacht. Ein Null ist 23 wert. |
| `tutorial.null.resultLost.title` | You took a trick | Du hast einen Stich gemacht |
| `tutorial.null.resultLost.body` | In Null the first trick loses the game. Tip: always play under the highest card on the table. | Beim Null verliert der erste Stich das Spiel. Tipp: Bleib immer unter der höchsten Karte im Stich. |

## 9. `defense` lesson

| Key prefix | English | German |
|---|---|---|
| `tutorial.defense.team.title` | Two against one | Zwei gegen einen |
| `tutorial.defense.team.body` | This time a bot becomes the declarer. You and the other bot are the defenders: together you win when the declarer ends with 60 points or less. Your points are added up. | Diesmal wird ein Bot Alleinspieler. Du und der andere Bot seid die Gegenspieler: Ihr gewinnt zusammen, wenn der Alleinspieler höchstens 60 Augen hat. Eure Augen werden zusammengezählt. |
| `tutorial.defense.kontra.title` | Kontra and Re | Kontra und Re |
| `tutorial.defense.kontra.body` | A table rule, switched on for this lesson. After the declaration each defender may say Kontra: the game counts double. The declarer may answer Re: four times. Bots never say Kontra or Re. | Eine Tischregel, für diese Lektion eingeschaltet. Nach der Ansage darf jeder Gegenspieler Kontra sagen: Das Spiel zählt doppelt. Der Alleinspieler kann mit Re antworten: vierfach. Bots sagen nie Kontra oder Re. |
| `tutorial.defense.hand.title` | Your cards | Deine Karten |
| `tutorial.defense.hand.body` | Aces and Tens in several suits but only one Jack: good for defending, too weak for your own game. Pass when it is your turn to bid. | Asse und Zehnen in mehreren Farben, aber nur ein Bube: gut zum Verteidigen, zu schwach für ein eigenes Spiel. Sag Weg, wenn du reizen sollst. |
| `tutorial.defense.pass.title` | Pass | Weg sagen |
| `tutorial.defense.pass.body` | You are middlehand and would speak first. Your hand is not strong enough for a game: press "Pass". | Du bist Mittelhand und würdest zuerst sagen. Dein Blatt reicht nicht für ein Spiel: Tippe auf "Weg". |
| `tutorial.defense.declared.title` | {name} plays {game} | {name} spielt {game} |
| `tutorial.defense.declared.body` | You are asked first. Kontra doubles the game – say it only when you are sure the declarer loses. Here: press "No Kontra". | Du wirst zuerst gefragt. Kontra verdoppelt das Spiel – sag es nur, wenn du sicher bist, dass der Alleinspieler verliert. Hier: Tippe auf "Kein Kontra". |
| `tutorial.defense.partner.title` | Your partner | Dein Partner |
| `tutorial.defense.partner.body` | {name} is your partner in this game. Play together: every Ace and Ten you two win brings the declarer further from 61. | {name} ist in diesem Spiel dein Partner. Spielt zusammen: Jedes Ass und jede Zehn, die ihr gewinnt, bringt den Alleinspieler weiter weg von 61. |
| `tutorial.defense.lead.title` | Your lead | Du spielst aus |
| `tutorial.defense.lead.body` | Tip: lead a suit in which the declarer is weak. If the declarer plays right after you, lead a long suit; if your partner plays right after you, lead a short one. Aces are good leads: they win before the declarer can trump. | Tipp: Spiel eine Farbe aus, in der der Alleinspieler schwach ist. Sitzt der Alleinspieler direkt hinter dir, spiel eine lange Farbe; sitzt dein Partner hinter dir, eine kurze. Asse sind gute Ausspiele: Sie stechen, bevor der Alleinspieler abstechen kann. |
| `tutorial.defense.last.title` | You play last | Du spielst als Letzter |
| `tutorial.defense.last.body` | If your partner's card wins this trick, give points – an Ace or a Ten. That is called schmieren. If the declarer wins it, give as few points as possible. | Gewinnt die Karte deines Partners diesen Stich, gib Augen dazu – ein Ass oder eine Zehn. Das heißt Schmieren. Gewinnt der Alleinspieler, gib so wenige Augen wie möglich. |
| `tutorial.defense.half.title` | Half time | Halbzeit |
| `tutorial.defense.half.body` | Five tricks are played. Count: how many points do you and your partner have? The declarer needs 61. | Fünf Stiche sind gespielt. Zähl mit: Wie viele Augen habt ihr beide? Der Alleinspieler braucht 61. |
| `tutorial.defense.resultWon.title` | You won together! | Gemeinsam gewonnen! |
| `tutorial.defense.resultWon.body` | The declarer has only {points} points. In the standard counting the declarer loses twice the game value; the defenders get no points – they simply prevented the win. | Der Alleinspieler hat nur {points} Augen. In der normalen Abrechnung verliert er den doppelten Spielwert; die Gegenspieler bekommen keine Punkte – sie haben den Sieg verhindert. |
| `tutorial.defense.resultLost.title` | The declarer won | Der Alleinspieler hat gewonnen |
| `tutorial.defense.resultLost.body` | The declarer reached {points} points. Tip: give your partner points when the partner wins a trick, and keep your Tens away from the declarer's Aces. | Der Alleinspieler hat {points} Augen erreicht. Tipp: Schmier deinem Partner, wenn er sticht, und halte deine Zehnen von den Assen des Alleinspielers fern. |

## 10. Tests

`npm run check` covers the typecheck (German typed against English) and the i18n "one key per part"
test. No other test in this step; step 06's `lessons.test.ts` checks that the lessons use the keys.

## 11. Docs

- `docs/ui.md` §9: the three new part pairs (`enTutorial`, `enTutorialBasics`, `enTutorialLessons`).
- `src/ui/AGENTS.md` file map, `i18n/parts/` line: add the new parts.
