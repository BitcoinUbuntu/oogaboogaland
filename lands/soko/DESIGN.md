# SOKO — a proof of work story

Working title. A living comic-book African market, and a narrative game about earning trust.
An independent land for Ooga Booga Land: its own page, its own small renderer, no dependencies, no sign-in, no tracking.

## The pitch

You are PoWBoT. You wake on a repair bench at the edge of a crossroads market with a cracked memory and a bitcoin coin
for a face. A year ago a man called **the Professor** stood on the market stage beside a robot *with your face*, promised
to double everyone's money with "bitcoin", and vanished with it. Everybody here remembers. You don't.

Seven traders from seven countries. None of them owes you a hearing. You onboard them by listening, by knowing what you
are talking about, and above all by saying so when you were wrong.

**Theme:** trust is work. Don't trust, verify. An honest correction is worth more than a perfect score.

**The question the player carries:** was it me? **The answer:** no, and a face proves nothing, but a signature does.

## Rules of tone (everyone who writes a word follows these)

- Model: Disco Elysium's shape (inner voices that interrupt, dense choice, comedy next to grief), not its text or setting. Everything original.
- **The traders are the smartest people in the room.** They run margins in their heads. They have good reasons for every
  objection. Nobody is quaint, poor-but-happy, rescued or explained to. They teach the player at least as much as they learn.
- People are drawn and written as people: adults with pasts, vanity, jokes, debts, opinions about each other. Never cavemen, never "ooga" talk, no
  accents spelled phonetically. Local words sparingly and correctly, with meaning clear from context. If unsure of a word, leave it out.
- No real living people, shops, brands, companies or politicians. Say "mobile money", "the card machine", "a wallet app".
- No exchange rates, no price predictions, no "you will be rich". Never tell a trader to put in money they need. Say a few hundred sats, not dollars.
- Bitcoin's weaknesses are stated plainly when a trader finds one: price swings, needing a phone and signal, irreversible mistakes, custodial wallets, fees on chain,
  tax and law differing by country. A trader may stay partly unconvinced and still say yes to a small start.
- Short lines. One to three sentences per line, usually under 220 characters. Spoken aloud, it must sound like a person. British spelling. Avoid em dashes; avoid
  "not X but Y" patterns, tidy triplets, and aphorism endings on every line.
- PG-13, no slurs, no stereotypes about scams and Nigeria: the Nigerian trader is the one who *saw through* half of it, and is angriest at being the punchline.

## Inner voices (PoWBoT's modules)

| id | Name | Colour | What it is |
|---|---|---|---|
| LEDGER | Ledger | #7fd4ff | Facts and arithmetic. Dry, exact, a little smug, always right about bitcoin. |
| HAGGLE | Haggle | #ffb52e | Prices, margins, who needs what. Street economics. |
| FUD | FUD | #c3d04a | Fear, uncertainty and doubt. Hype's opposite and just as wrong: everything is doomed. LOCK is careful and says what to check; FUD is only frightened. |
| UBUNTU | Ubuntu | #ff7d6b | Reads people. Warm, patient, notices hands and silences. |
| LOCK | Lock | #b58cff | Keys, scams, backups. Paranoid. Usually has a point. |
| HYPE | Hype | #ff4fa3 | A salesman trapped in your chest. Loud, funny, seductive, WRONG. Its lines are where the wrong claims come from. |
| STATIC | Static | #9fe6b8 | Your cracked memory. Odd, quiet, poetic; notices the thing nobody mentioned. |

Voices arrive one at a time, each with a card saying what it is. Ubuntu, Hype and Ledger come in the prologue. After that the engine (`TURN` in `js/story.js`)
brings in at most one per conversation: Haggle at the first stall, FUD once one trader has heard why bitcoin is different, Lock after one stall takes bitcoin, Static after two.
Until then their lines are left out; a line the player needs is marked `"keep"`, and Ledger says it instead.

No dice anywhere. "Proof, not luck." An option that needs knowledge shows what it needs.

## The loop

1. Explore, talk. Each trader has a **trust** score, 0 to 5, starting at the value in the table.
2. Conversations offer choices. Wrong or oily claims cost trust **and** open a **bad block** in the journal: a claim that did not verify, with a lead on who can put it right.
3. Go and learn it (from another trader, Mzee Kito, Ziada, the notice board). That gives a **note** (a thing you now know).
4. Go back and own it: "I told you wrong." That clears the bad block and pays +2 trust, more than the mistake cost.
5. At trust 4 or more, with the trader's own question answered, they take a **first payment** (a phone moment: read the invoice, then pay or refuse). They put bitcoin stickers and a "Bitcoin accepted here" sign on the stall: onboarded.
6. Their stall screen now opens the country's **whole video library**. Before that, everyone can see the latest three.
7. Traders begin buying from each other. The sun moves with every trader: the game starts at first light and ends in a lamplit night market.
8. With all seven, the Professor comes back. The market takes him apart with what it has learned.

Any order. Nothing can be failed permanently. About 90 minutes, saves itself.

## Cast and map

Metres. x east, z south, y up. The baobab is the origin. Ground height is `world.groundAt(x, z)`.

| id | Who | Country | Stall at (x, z) | Trust at start | Theme they carry |
|---|---|---|---|---|---|
| ziada | Ziada, the Mender, 58. Fixes anything with a screw. Found you. | Tanzania | bench (-13, 33) | - | Prologue, hints, signatures (note `signature`) |
| chiso | Chisomo, 12, runs messages and airtime, sees everything. Any gender-neutral writing: "Chisomo", they. | Malawi | wanders near (6, 26) | - | Errands, comedy, who said what; notices the player's bad blocks |
| kito | Mzee Kito, 81, plays bao under the baobab, never loses, was a schoolteacher. | Uganda | (3, 5) | - | History of money: cowries ruined by oversupply, salt, beads, notes (note `scarcity`, `money`) |
| njeri | Njeri, 41, vegetables. Fast, funny, busy; talks while serving. | Kenya | (-20, 17) | 2 | What a sat is; Lightning; "why not mobile money?" Medium of exchange |
| vusi | Vusi, 36, spaza shop and grill, ex card-machine salesman. | South Africa | (20, 17) | 2 | Fees, settlement, no chargebacks, pricing when the rate moves, records |
| adjoa | Adjoa, 63, chop bar, three generations fed. Counts everything twice. | Ghana | (-29, -2) | 1 | Inflation, saving, volatility: store of value |
| sunday | Sunday, 47, barber, the market's best talker; lost his shop fund to the Professor. | Nigeria | (29, -2) | 0 | Scams, promises, checking who you pay |
| graca | Graça, 52, capulana cloth and tailoring; son works across the border. | Mozambique | (-20, -22) | 2 | Remittance, borders, permission |
| mulenga | Mulenga, 44, phone and radio repair, once worked at a small hydro plant. | Zambia | (20, -22) | 1 | Mining, nodes, energy, 21 million: who is in charge |
| speciose | Spéciose, 60, coffee co-op treasurer; keeps the savings box with three padlocks. | Burundi | terrace (-37, -20), 2.4 m up | 1 | Keys, custody, backups, two-of-three |
| professor | The Professor, 50ish, white suit, wonderful voice. | nowhere he will name | stage (0, -36) | - | Finale only; his faded posters are everywhere from the start |

Arrival gate at (0, 44). Night cinema wall beside the stage at (12, -37).

What each one lost, and what each one knows about that day, is a mystery the player assembles:
- **Njeri**: lost nothing; she was too busy to go to the stage. Ashamed that she never warned anyone.
- **Vusi**: rented the Professor the speaker system. Never paid. Feels complicit.
- **Adjoa**: lost the school-fees money, told nobody. (Reveal at trust 4.)
- **Sunday**: lost the shop fund, and brought eleven friends in with him. Introduced them himself.
- **Graça**: made the Professor's white suit. Paid with a cheque that bounced. Has his measurements, and a swatch: he comes back as someone else, same measurements.
- **Mulenga**: noticed at the time that the robot was a speaker and a tape deck with a painted lid. Said it aloud. Nobody listened. Has the tape.
- **Spéciose**: he asked to borrow the co-op box "for one night"; two of three keyholders said no. It is why the co-op survived.
Flags for these: `clue.njeri`, `clue.vusi`, `clue.adjoa`, `clue.sunday`, `clue.graca`, `clue.mulenga`, `clue.speciose` (set during each trader's story, always obtainable before or at onboarding).

### Supply web (the circular economy; mention these links)
Njeri's vegetables go to Adjoa and Vusi. Adjoa feeds Sunday daily. Sunday cuts Mulenga's hair. Mulenga fixes Graça's sewing-machine motor.
Graça sews Spéciose's coffee sacks. Spéciose's coffee goes to Vusi and Njeri. So sats can go all the way round. Unit of account arrives last: someone chalks a price in sats without being asked.

## Notes (things the player can know)

`note` ids, each learnable in at least the place given. The card text lives in `js/story/notes.js`.

| id | Title | Learned from |
|---|---|---|
| sat | A sat is a piece of a bitcoin | ziada (prologue) |
| lightning | How a Lightning payment travels | njeri |
| final | Paid means paid | vusi |
| fees | Who takes a slice | vusi |
| volatility | The price moves, a lot | adjoa |
| inflation | Why the same notes buy less | adjoa |
| scarcity | Twenty-one million | kito |
| money | What money has to do | kito |
| promise | Nobody can promise you a return | sunday |
| invoice | Read before you pay | sunday |
| border | Money without a border post | graca |
| permission | Nobody to ask | graca |
| mining | What proof of work is | mulenga |
| node | Who is in charge | mulenga |
| keys | Whose keys, whose coins | speciose |
| backup | Twelve words on paper | speciose |
| multisig | Three padlocks | speciose |
| signature | A face proves nothing | ziada, after 3 traders |

## Bad blocks (wrong claims; id, what was claimed, where it is put right)

| id | Claim | Told to | Put right by |
|---|---|---|---|
| bb.free | "Payments are always free." | njeri | vusi (`fees`) |
| bb.anon | "Nobody can ever trace it." | njeri | mulenga (`node`) |
| bb.refund | "If it goes wrong, just reverse it." | vusi | sunday (`invoice`) |
| bb.offline | "Works with no power, no signal, nothing." | vusi | mulenga (`mining` talk covers the network) |
| bb.up | "It only goes up." | adjoa | kito (`scarcity` talk: scarce is not the same as rising) |
| bb.allin | "Put all your savings in." | adjoa | speciose |
| bb.trustme | "I'm the real one. Trust me." | sunday | ziada (`signature`) |
| bb.double | "It's basically guaranteed." | sunday | kito (`money` talk) |
| bb.bank | "We're just a better bank." | graca | speciose (`keys`) |
| bb.legal | "It's legal everywhere, no questions." | graca | vusi (records and tax talk) |
| bb.company | "Bitcoin HQ handles it." | mulenga | speciose (nobody holds all three keys) |
| bb.waste | "Mining uses hardly any energy." | mulenga | ziada (she is honest about what things cost) |
| bb.screenshot | "Take a photo of the twelve words." | speciose | mulenga (repairs phones, sees every photo) |
| bb.lost | "If you lose the words, support will help." | speciose | graca (no office at the border or anywhere) |

The corrector's story file gives the option when `bad.<id>` is open: choosing it sets `fixed.<id>`. The trader's file then offers the owning-up line.

## Story file format

Plain data, one file per character, no functions. `js/story/<id>.js`:

```js
SK.story.add("njeri", {
  start: [                          // first match wins, checked top to bottom
    { if: "onboard.njeri", go: "after" },
    { if: "met.njeri", go: "again" },
    { go: "first" }
  ],
  nodes: {
    first: {
      set: ["met.njeri"],           // flags set on entry
      say: [
        ["*", "She weighs tomatoes with one hand and gives change with the other."],   // narration
        ["njeri", "If you're selling, I'm not buying. If you're buying, you're in the way.", "busy"],  // speaker, text, mood
        ["UBUNTU", "She has not looked at your face yet. Enjoy it."],                   // inner voice
        ["you", "I'd like some tomatoes."]
      ],
      ask: [
        { t: "How much for the tomatoes?", go: "price" },
        { t: "Have you heard of bitcoin?", go: "shutters", trust: -1 },
        { t: "Payments are always free.", as: "HYPE", go: "free", trust: -1, bad: "bb.free" },
        { t: "I told you wrong about the fees.", if: "fixed.bb.free", go: "own_free", trust: 2, clear: "bb.free" },
        { t: "A sat is a hundred-millionth of a bitcoin.", need: "sat", go: "sat" },
        { t: "[Leave]", go: "end" }
      ]
    },
    price: { say: [ ... ], learn: ["lightning"], go: "again" }
  }
});
```

- **Moods**: `neutral happy busy wary angry sad thinking laugh proud`. Third element, optional, the speaker keeps it.
- A node ends with `ask` (choices), or `go` (another node), or `end: true`. `go: "end"` ends the talk.
- Node fields: `say`, `ask`, `go`, `end`, `set: []`, `unset: []`, `learn: []` (note ids), `trust: n` (this trader), `sats: n`, `onboard: true`, `fix: "bb.x"` (sets `fixed.bb.x`),
  `phone: {...}` (below), `cam: "close" | "wide" | "two"`.
- Choice fields: `t`, `go`, `if`, `need` (note id: shown locked with the note's title and a hint when unknown), `minTrust: n` (shown locked), `trust: n`, `bad: "bb.x"`, `clear: "bb.x"`, `as: "HYPE"` (tints the option with that voice), `once: true`, `set: []`.
- Conditions: `&&`, `||`, `!`, parentheses, comparisons on `trust.<id>`, `count.onboard`, `sats`. Names: any flag; `met.x` you set yourself; `onboard.x`; `knows.<note>`;
  `bad.bb.x` (open), `fixed.bb.x` (corrected, not yet owned up), `cleared.bb.x`; `seen.<char>.<node>`.
- Trust clamps to 0..5. The engine hides a `clear` choice unless the block is fixed and open.
- `phone` moment: `{ kind: "invoice", to: "Njeri Greens", for: "Tomatoes, 1 heap", sats: 420, ok: true, paid: "node", refused: "node", odd: "what is wrong, if ok is false" }`.
  When `ok` is false the player should refuse; both outcomes continue. `kind: "words"` (Spéciose): `{ kind: "words", good: "node", poor: "node" }`, choose where twelve words are kept.
  `kind: "locks"`: `{ kind: "locks", done: "node" }`, a two-of-three demonstration. `kind: "sign"` (finale): `{ kind: "sign", done: "node" }`.
- Every merchant has: `first`, a hub node `again` that offers topics, at least one route in from every trust value back up to 4 **without** needing other traders, plus richer routes that do need them, the payment, `onboard: true`, and `after` (what they say once onboarded, changing with `count.onboard`).
- Never a dead end: any hub node always has a `[Leave]`.

## Code contracts

Classic scripts, each an IIFE with "use strict" on `window.SK`, matching Ooga Booga Land's house style (vanilla JS, no dependencies, no eval, no inline script,
allocation-free frame loop, pooled effects, nothing truncated, keyboard, touch and pad). Two-space indent, double quotes, semicolons, header comment per file.

| File | Owns | Exposes |
|---|---|---|
| js/math.js | vectors, mat4, easing, seeded random | `SK.math` |
| js/ink.js | the WebGL2 ink renderer | `SK.ink.create(canvas)` |
| js/ink-sky.js | the sky: air, clouds, sun, moon and stars, through the day; load it before js/ink.js | `SK.sky` |
| js/kit.js | geometry builders | `SK.kit` |
| js/world.js | the market: ground, stalls, props, lamps, collision, time of day changes | `SK.world` |
| js/people.js | PoWBoT, the cast, crowd, animals, expressions, animation | `SK.people` |
| js/story.js | the story engine, pure (runs in Node) | `SK.story` |
| js/story/*.js | the words | data |
| js/ui.js + style.css | dialogue panel, inventory, journal, phone, videos, title, settings | `SK.ui` |
| js/videos.js | PoWBoT's public clips by country | `SK.videos` |
| js/audio.js | synthesised music and sound | `SK.audio` |
| js/main.js | loop, input, camera, glue, save | `SK.game` |

## Finale gating

`professor` is reachable when `count.onboard == 7`. Its last node sets `story.done`. Ziada sets `story.awake` when the prologue ends; nobody else needs it.
Check any story file with `node tools/check-story.mjs <id>`.

## Canon of "that Saturday" (do not contradict)

- It was a market Saturday just over a year ago. The scheme was **Golden Block**, the Professor's own crypto coin: "the next bitcoin, only faster", doubling every thirty days.
- **Crypto got here before the Bitcoiners.** To the market it is all one word now, so every trader first asks, in their own way, what makes bitcoin different from his coin (`crypto` nodes, flag `<id>.crypto`). Nothing else moves until that is answered.
- The Professor stayed three weeks. He paid the first few people out of the later people's money, so it looked real. On the third Saturday he took the stage with the
  robot, took in the most he ever had, and by Sunday morning the stage was empty.
- No bitcoin was ever involved. He took cash and mobile money. The "balances" were numbers on a web page he typed himself.
- The robot waved, said "Trust the block!" in a jolly voice, and glowed. People call it **the Other One**. It looked like PoWBoT: white shell, gold coin face. It had no wheels, it was
  carried on. Its voice was a tape. (Only Mulenga is sure of this; others half remember the details, and disagree about them.)
- PoWBoT was found by Ziada four months ago, in a crate of scrap by the gate, switched off, no papers. She repaired it and woke it this morning. She suspects the truth and says plainly that she cannot prove it yet.
- Ziada's proof: PoWBoT holds a private key made on first boot. The builders published the matching public key, with a date, long before Golden Block. A signature from PoWBoT checks against it. The Other One can never make one.
- The Professor returns at the end as **Dr. Goodwill**, new suit, new scheme "Harvest Coin", and brings the Other One, repainted.
- PoWBoT speaks in plain, warm, slightly odd sentences. It is curious and sincere, has no idea how to be cool, and is funny by accident. Not caveman talk.
- Common words: "the market", "the baobab", "the stage", "the board" (notice board by the gate with the day's rate chalked up), "the stickers" (a stall that takes bitcoin has them).

## World and people contracts

Nodes come from `SK.math.node({ geometry, position, rotation, scale, tint, glow, uvShift, fixed })`; `fixed: true` skips rebuilding a matrix that never changes. Geometry comes from `SK.kit`.
Facing: a yaw of 0 looks towards +z (south); `rotation.y = yaw`.

```js
const world = SK.world.create();
world.root; world.groundAt(x, z); world.spawn = { x, z, yaw };
world.resolve(x, z, r, out);        // out.x, out.z: the nearest standing place for a body of radius r (walls, stalls, edges)
world.stalls[id] = { x, z, yaw,     // where the trader stands and faces
  front: { x, z },                  // where the player stands to talk
  screen: { x, z } };               // the video screen beside the stall
world.places = [{ name, x, z, r }]; // caption boxes
world.update(dt, env);              // wind, smoke, flags; writes env.lights and env.lightCount, nearest the player first (env.shadowX, env.shadowZ)
world.setTaking(id, on, instant); // a stall takes bitcoin: stickers slapped on, "Bitcoin accepted here" sign out
world.setNight(k);                  // 0..1, the strings of bulbs come on in turn
world.walkways = [[x, z], ...][];   // loops the crowd may walk
world.seats = [{ x, z, yaw, h }];   // for sitting people

const people = SK.people.create({ world });
people.root; people.bot;            // bot: { node, setMove(speed 0..1), wave(), nod(), look(x, y, z) }
people.cast[id];                    // { node, x, z, headY, setMood(mood), setTalking(on), lookAt(x, y, z) | null, gesture(name) }
people.update(dt, elapsed, eye);    // crowd, animals, idles; fewer updates far away
people.setBusy(k);                  // 0..1 share of the crowd that is out
```

## The writing: clear, never explained

Two faults to hunt for, and curing one must not cause the other.

- **Obtuse.** A line that needs an image from several lines back, an "it" with nothing to point at, a neat saying where a person would just say the thing. Write it plainly.
- **Over-explained.** A voice saying what the player has just seen; a character reciting the rules of the game (stickers, corrections, who to ask); a moral at the end of a scene. Cut it. The player finds out by doing.

An inner voice adds something the player missed, or it stays quiet. Keep the jokes, each trader's own way of talking, and every bitcoin fact exactly right.

## The look: a cel-shaded playable cartoon

Not a Borderlands lookalike. That look is hatched shadows, black scratchy outlines, airbrushed wrinkled skin and goggles on foreheads, so none of those are used here.

- **Shading** is two flat tones and a few flat steps of lamplight. No hatching, no dots, no paper grain in the 3D picture. (Screens and pop-ups may still use dots: they are printed pages.)
- **Lines** are even, and a deep shade of the colour they go round, never black.
- **Faces** are big eyes, bold brows and a clear mouth in flat colour. Age is one line each side of the mouth and one under the eye.
- **Ziada's spectacles** are her own work: two odd lenses, one round brass and one eight-sided blue, the bridge bound in red wire. A pencil through the wrap.

- **PoWBoT** is always his real Blender model, never redrawn: `js/bot-model.js` in the market, `art/bot/head.webp` on the pages, both taken from the original (`tools/mascot.mjs`). Nothing is added to him. The Other One comes from the same mould.

How PoWBoT moves (`js/people-bot.js`, and `js/people-arms.js` for the arms):

- **His hands are empty as he goes about** (Glenn, 31 Dec 2026). The phone comes up only for the inventory, the journal and paying (`reading` in `js/ui.js`), and now and then when he stands idle, and he looks at it while it is up.
- **He leans before he rolls, and leans back to stop.** One small lean each way, once past upright, then still. Nothing wobbles on.
- **Arms are weights on springs**, moved by what he really does: they stay behind at a start, run on at a stop, fly out in a bend. Left and right never keep time. Every number is in `MOVES`.
- **The phone never appears or goes in view.** It lives inside him and comes out on the side turned away from us: past his belly when we are behind him, past his hip when we see his face. It can turn back at any moment.
- **His wheels' own shadow is worked out, not looked up** (`stands` in `js/ink.js`, fed by `env.wheels`): the sun's map starts up to 20 cm away from whatever casts it, as tall as his wheels, so he seemed to float. A dark patch under each wheel grounds him in shade and at night, and fades as he hops.
- **Space makes him hop** (Glenn, 31 Dec 2026), standing or rolling, 18 cm; in a talk Space goes on with it instead, and for half a second after one it does nothing. On a pad, A hops when nobody is near to talk to. `HOP` in `js/people-bot.js`.
- **Everything on the ground meets its shadow**: the ground casts none, so there a shadow needs no slack (`vBare` in `js/ink.js`; a fixed node with `castShadow: false` counts as ground). The nearest feet, and his wheels, get a soft dark patch only where something else keeps the sun off them (`feet` in `js/people.js`, `inShade` in `js/ink.js`). Never in the sun as well: Glenn saw that as two shadows (31 Dec 2026).
- **Left standing, he amuses himself** (Glenn, 31 Dec 2026): his web page's own movements, `ACTS` in `js/people-bot.js`. An antenna twitches, he dances, hops, twirls, dozes after 40 seconds, giggles at his phone, photographs the view with a flash (his web page's own star, drawn last in `js/ink.js` from `env.flash`; it also lights the ground before him). Never one that plays to the visitor (no wink, no greeting). A step, a talk or a menu ends it at once and smoothly. `bot.play("dance")` shows one.
- After any change here, measure: hands must stay out of his body, his wheels and whatever stands beside him at a stall.


How bodies behave (`people-tailor.js`, `people-cast.js`):

- Arms are solved from the hand, then kept out of the body: `solve` pushes wrist, palm, elbow and forearm clear of the torso's own rings. A new pose only says where the hands go.
- Shoulders are a ball about the joint, so a sleeve meets the body the same way at any angle.
- Aprons and skirts hang from the hips, not the chest (`T.below`), so they stay put when somebody leans.
- After any change, look at every trader in every pose, from the front, side and **back**: the back is where shirts tear.

## The dream, and things

- **The dream is drawn like everything else** (Glenn, 31 Dec 2026). `js/dream.js` draws four scenes live with the market's own pen, one for each line of `dark`: rain on the lid; the days, the water and the night on the road; the lid dragged off and then nothing; Ziada over the bench, in her real shop. Its mood comes from dark corners (`env.corners`), beams through the cracks and worn wood, never from another style. The lid scene has a morning sky, whatever the hour in the market. `js/mind.js` says when each scene begins; `js/audio.js` has rain, water, road, scraping and humming (`setDream`, `dreamt`). It never explains itself: a few words, and what can be seen and heard. Reduced motion holds each scene still. The older films stay in `art/dream/` and play with `?dream=film`.
- **Standard controls, always**: W A S D or arrows, Shift to hurry, E to talk and continue, Space to hop and continue, I inventory, J journal, Esc leaves a talk (it then starts again from the beginning next time), goes back, or opens settings. On a pad: A, B, Y inventory, View journal, Menu settings. Never invent a key where players already have one.
- **Waking**: light and focus share one measure (`seen` in `js/main.js`), so the picture comes up from black as it sharpens.
- **Go easy on the graphics card**: one 3D picture on the page, never two; nothing drawn where it can't be seen; at most sixty pictures a second; no CSS blur over the whole page.
- **Show, never tell.** A narration line gives what a sensor would pick up, never what it means.
- **Things change hands on a line**: `["+", "screw"]` gives, `["-", "screw"]` takes back. Each item is a row in `js/story/items.js`, a drawing in `js/items.js`, and is given in exactly one place (the story check enforces it). Every one gets the same full-screen reveal and then a place in the inventory (`bag` in `js/ui.js`, I), with the sats. The journal (`notebook` in the code, J) holds only what is written or known. The reveal is one comic panel: the giver in the corner, the thing breaking out of its burst, its name and words in one block at the foot. Its beats in `style.css` and the `item` and `handover` cues in `js/audio.js` share the same times, so change them together. Taking a thing closes the panel round it and drops it into the notebook button. Giving one back is quieter: a plain round sun, no blow. The hit whitens the burst and nothing else. The screw is carried all game and handed back in the last scene.
- **Nobody threatens the robot.** Ziada is tired and funny, never violent.
- **The song rests**: about 37 seconds of music, then 100 without, and it starts again when a stall takes bitcoin. The music button is on screen beside the inventory and the journal (M).
- **A new voice gets a screen of its own** (`meet` in `js/ui.js`, faces in `js/voices.js`): the inside of PoWBoT's own head. An item arrives from outside, bright and loud; a voice was in here all along, so it wakes. Each voice has one seat round the head for the whole game, asleep until its turn. The new one comes to the middle, opens its eyes, takes its colour and moves in character, once; "Listen" sends it back to its seat. Anybody already met can be called to the middle again. Hype and FUD, the two that mislead, are printed out of line. The beats in `style.css` and the `voice` cue in `js/audio.js` share the same times. Never place this and an item within a few lines of each other.
- **Nothing full-screen and white, and no layer larger than the screen**: a reveal once left the page blank on a real graphics card.
