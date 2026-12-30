# Conversation screen: build plan for "Out loud"

Status: adapted to today's game and waiting for approval. Nothing here is built.

The Design Lab's design, checked against the game with the light box stickers in it. The direction is unchanged: people speak in
balloons in the scene, PoWBoT's thoughts are a dark green panel, and the phone comes out only to pay, sign, write down the
twelve words and open the locks.

## What was changed to fit today's game

| In the design | In the game now | So |
|---|---|---|
| One Notebook button, key `N`, with a Things tab | Inventory (`I`) and Journal (`J`), each with its own button | Four buttons in a talk: read back, music, inventory, journal. The journal has Notes, Bad blocks, Voices and Traders |
| Every new thing goes to the notebook | Items go in the inventory | Items fly to the inventory button. Notes and corrections fold into the journal button and are counted there |
| PoWBoT is a flat picture laid over a still | He is the real model in the live market | The camera, tails and faces follow the model. The mock-up's hand-measured positions are not used |
| The payment shot has no recipe | From the talking mark he turns his back on us | While the phone is out, wide: he stands at (-0.72, 0.5), turned -1.75. Upright: turned -2.2 |
| A coin icon when a stall takes bitcoin | Two stickers and a sign go up | The slip shows the sticker, and the row of seven stickers takes the new look. The big sticker stays a light box |
| Replies up to 140 characters, short lines | The new story has replies up to 180, 141 lines over 170, and one line of 299 | See "Long lines" |
| `sunday.trap2` | The new story no longer has it | Check `sunday.trap` and `graca.bill` |
| "In your notebook" in messages | | "In your journal" |

The voice screen (`meet`) needs nothing: the version in the game is the finished one.

### Long lines

As designed, the longest line covers the trader's whole face on an upright phone. A balloon there holds five lines of text at
most. A longer line is shown in parts, split only at the end of a sentence, one press each. The last part stays up while the
player chooses, and reading back shows the line whole. The story files are not touched, and a screen reader hears the line once.
On a wide window every line fits as it is.

### Also found while drawing it over the game

- The dark veil behind the phone also greyed the trader's balloon. The balloon goes above the veil.
- The walking buttons and the sticker row must hide during a talk: the old panel used to cover them.
- With no voices beside them, replies use the whole width of the panel.
- Sunday's face goes very red at dusk under the new key light. Check every trader at every time of day.

## Must not change

- Story text, choices, their order, and the story format. No file in `js/story/` changes.
- Plain JavaScript and CSS. No libraries, no inline styles (`style-src 'self'`): set variables with `style.setProperty`, or use classes.
- Nothing full-screen and white, no layer larger than the window, no large blurs, no endless animation on a big layer.
- No real brands or wallet apps.
- The seven voices keep their drawn faces from `voices.js`. the owner asked for this by name: each has its own character.
- The rules in the repository's `AGENTS.md`, including: never run git commands, the maintainer commits.

## The fonts

The owner approved shipping these fonts inside SOKO. Four files, 62 KB together. They never load from another site.

**Embed the fonts the way Valhodl does.** Put the four files as base64 in a script of our own, for example `js/font-data.js` (about 81 KB), and hand the bytes to `new FontFace(name, bytes, { weight })`, then `document.fonts.add`. Tested on 30 December in Chromium under SOKO's own content policy, unchanged: all four load with no console message. So `index.html`'s policy, `tools/pack.mjs` and `tools/serve.mjs` need no font changes, only the new script tag in `index.html`.

- Source files, from the Design Lab handoff: (VT323, Share Tech Mono, Atkinson Hyperlegible 400 and 700). Use them as they are. Put each font's copyright line and licence in the script's opening comment, and ship the three `OFL-*.txt` texts too.
- `PROPOSAL.md` line 35 says "No fonts" under Rights. Name the three fonts and their licence there: the original project asks for that in a proposal.
- `ui.js` says at the top that headings are drawn letters so that no font has to ship. Update that comment. The drawn letters stay for the SOKO logo; headings in the new look use VT323.
- Fallbacks while they load, or if they fail: `ui-monospace, Consolas, monospace` for VT323 and Share Tech Mono, today's `--font` for sentences. Redraw every balloon once the fonts have loaded, because balloons measure their own words.

## The look

PoWBoT's own identity, taken from the live powbot.africa. The market keeps its full comic colour.

| Token | Value | Used for |
|---|---|---|
| `--glass` / `--glass-hi` | `#CFE5BE` / `#D9EDC9` | narration, nameplate, buttons, phone screen |
| `--panel` | `#C0D9B0` | quiet buttons, tabs |
| `--olive` | `#37442F` | the dark panel, headings, main buttons |
| `--night` | `#2F3B29` | fill of a reply |
| `--text` / `--muted` | `#283222` / `#43553B` | words on light |
| `--pale` / `--dim` | `#E4F1D8` / `#B3CCA3` | words on dark |
| `--ink` | `#1F2719` | 3 px outlines and hard shadows |
| `--coin` | `#F8B23C` | only what PoWBoT says or picks, and the focus ring |
| trader's balloon | `#F8FCF2` | with `--text` |
| bad news | `#FFB3A1` | wrong note, trust lost (words `#5D170C`) |

- Square corners, or corners cut in 5 px steps. Hard shadows, 4 to 5 px, no blur.
- VT323 for names, headings, numbers and buttons. Share Tech Mono in capitals for small labels. Atkinson Hyperlegible for every sentence.
- The faint 3 px pixel grid on glass is two repeating CSS gradients (`--px`, `--px-dark`), not an image.
- Icons are pixel icons drawn in code (`lcd.js` in the handoff).

`style.css` already uses `.plate`, `.strip` and `.chosen`. Pick other names.

## Who is speaking

| Text | Treatment | Announced as |
|---|---|---|
| Trader | `#F8FCF2` balloon, stepped corners, tail to their mouth, name on top | "Njeri: …" |
| Narration `*` | Pale green box, square corners, no tail, no name | the words alone |
| Inner voice | In the dark panel, headed "In your head": the voice's drawn face, its name, its words. No balloon | "Ubuntu: …" |
| PoWBoT aloud | Coin orange balloon, tail to his mouth | "PoWBoT: …" |
| What PoWBoT did (a chosen `[action]`) | Coin orange box, no tail | |

- One line at a time, on one key, as today. Typing stays at `TYPE_CPS` (62 a second, narration 1.6 times faster). A press finishes the line, the next press moves on.
- **The trader's last line stays on screen while the voices speak and while you choose.** Today it often scrolls away.
- Narration leaves when the next thing is said.
- When PoWBoT's reply is also the first line of the next node, show it once.
- `mood` still goes to the trader's face through `hooks.onLine`.

### Drawing a balloon

One SVG path round the words, drawn by `outline(w, h, kind, seed, tail)`: `round` (two steps) for people and voices, `chamfer` (one step) for PoWBoT and plain replies, `box` for narration and actions. The tail is a stepped wedge, at most 130 px long, that stops 16 px short of the mouth. If there is no room for two steps, leave the tail out. A second copy of the path, moved 5 px, is the shadow.

Measure with animation off, then start the entrance. Lay the whole line out at once with the untyped part hidden, so a balloon never grows while it types.

### Aiming the tail

`ink.project(x, y, z, out)` already turns a point of the market into window pixels. After `view(dt)`, while someone is talking, `main.js` gives the interface three points: the speaker's mouth (`headY - 0.07`), PoWBoT's mouth, and the top of his helmet. The interface redraws a tail only when its point has moved 4 px or more, so nothing is drawn once the camera has settled.

## Replies

In the dark panel, headed "What do you say?".

| Kind | Look |
|---|---|
| To say | Solid 2 px glass outline, night fill, number in a glass square |
| To do, `[…]` | Dashed outline and dashed number square, label "Do", brackets dropped from the visible text |
| A voice wants to say it (`as`) | **See below** |
| Locked | Dotted outline, padlock in place of the number, the reason in coin orange: "Needs a note: …" with its hint, or "Needs more trust: 3 of 5." It can be focused and says why when pressed (`aria-disabled`, not `disabled`) |
| You know this (`need` met) | Small book icon and "You know this: …" |
| Asked before | Dimmer outline and words, a tick in place of the number, label "Asked before". It can still be chosen |
| Hover or focus | Fills with glass, dark words. Focus also gets a 3 px coin orange ring |

Number keys still work on rows whose number is replaced by an icon.

### Replies from a voice

Changed on 30 December at the owner's request: **the heavy toothed border is gone.** Don't bring it back.

- The words sit in a pale green balloon with two-step corners and a plain 3 px outline. It is the only filled reply.
- **The voice's drawn face stands outside the balloon, on the right, 68 px,** and a short stepped tail points to it. So the character is saying it, and you decide whether to let it out.
- The number square is in that voice's own colour from `VOICE[…].ink`: pink for Hype, yellow-green for FUD.
- Label "Hype wants to say". Normal weight, like every other reply.
- The whole row, face included, is one button.

Hype (33 replies) and FUD (7) speak most of these. Ubuntu has 4 and Ledger 1 in the new story. The treatment works for any of the seven.

### How many

Usually 2 to 4. `mulenga.hub` lists 19 and `speciose.hub` 18, of which conditions hide some. Longest reply: 180 characters (`sunday.js`). More than five go in two columns on a wide window. If they don't fit, the panel scrolls inside itself and a "More below" button shows at its top edge. A cut-off row must never look like the end of the list.

## Layout

Three shapes, chosen by the window: **upright** (up to 700 px wide, portrait), **sideways** (up to 500 px high, landscape), and **wide** (everything else).

| | Wide, 1280 x 720 | Upright, 390 x 844 | Sideways, 844 x 390 |
|---|---|---|---|
| Name and trust | top left, 18 px in | top left, stacked, 10 px in | top left, 10 px in |
| Read back, music, inventory, journal | top right | top right, 44 px each, 8 px apart | top right, 44 px each |
| Trader's balloon | right of her face, from 61.5%, at most 34% or 440 px wide | on top of the panel, under the faces, at most 94% | lower left, under the faces |
| Narration | top left under the name, at most 35% | same column as the balloon | same column |
| Dark panel | across the bottom, at most 58% high; voices left, replies right | across the bottom, at most 61% high; one column | right side, from 43% |
| Continue | bottom right, 50 px high, on the scene | bottom right | bottom right |

Four buttons in a row leave room for every name at 390 px. At 360 px, or with Large text, "The Professor" runs under them: when name and buttons would touch, put the buttons in two rows of two.

Respect the safe-area insets (`--t`, `--r`, `--b`, `--l`) as today. A tap or click on the scene also continues.

`ui.inset` (line 937) measures today's `talkBox`. The new camera doesn't slide by inset during a talk, so return zeros while a talk is on, and give the camera one flag: is the dark panel open?

## Camera

Every shot in the handoff's camera check was taken in the game at `942d402`, drawn in software: ten people, three sizes, plus the wide shot with the dark panel open. Distances in metres, angles in radians. The field of view stays 0.82. The maths is in the handoff's `talk-shots.cjs`; it replaces the body of `frameTalk` (`main.js` 271).

| | Wide | Upright | Sideways |
|---|---|---|---|
| Distance from the trader's face | 1.85 | 3.1 | 1.95 |
| Angle, added to the stall's own `yaw` | 0.26 | 0.22 | 0.24 |
| Their face lands at (across, down) | 53%, 29% | 74%, 19% | 38%, 30% |
| PoWBoT stands at (to their side, out from the stall) | -0.62, 0.62 | -0.64, 0.2 | -0.52, 0.35 |
| PoWBoT's body, turned from facing them | -1.0 | -1.6 | -1.0 |

**Four changes make these shots work. Without them they fail:**

1. **Put his phone away.** `SK.bot.create()` always uses the `phone` pose, and from this camera the phone covers his face. The `standing` pose is already in `bot-model.js`, with its own wave. Use it while talking, and the `phone` pose for walking and paying. Swap on a cut, or while the phone screen is rising.
2. **Let him look halfway.** `main.js` 355 turns his head fully to the trader, so he looks away from the player. Aim at the point halfway between the trader's face and the camera.
3. **Keep his coin orange.** The coin has a glow of 0.35 so that it shows in shade. In the sun the same glow turns it lemon yellow: about `#FADC3C`, where his own colour is `#F7B545`. One line after `float g = …` in `ink.js` 110 cures it: `if (vGlow < 0.5) g *= 1.0 - lit;`. About 25 other things use a glow under 0.5, the stickers and the sats boards among them: look at those too.
4. **Move the key light** so that it serves both faces: start from a point past the trader on the side away from PoWBoT (0.35 of the distance between them), then 1.25 m out at the camera's angle plus 0.35, 0.45 m above the face, with a reach of 2.2.

- **Dark panel open, wide only:** the trader's face moves up from 29% to 16%, or to 21% for Adjoa, whose headwrap is tall. A long list of replies can still cover PoWBoT's mouth, but never the trader's face. The other two shapes don't move.
- **PoWBoT is moved to his mark** when a talk starts. If he is already near it, let him roll there during the 420 ms move; otherwise cut. When the talk ends, put him back at the stall's `front` so he isn't left against the counter.
- `onCam("two")` and `onCam("wide")` keep their meaning: multiply the distance by 1.45 and 1.85, today's own ratios.
- `cover.js` still has the last word on where the camera may go.

**Where the plain recipe isn't enough:**

| Who | What to do |
|---|---|
| Mzee Kito | His bench fills the normal shot. Use angle 0.55. Wide: distance 2.0, PoWBoT at (-0.85, 0.2), turned -0.7, face at 55%, 29%. Upright: 3.0, (-0.66, 0.1), -1.2, face at 72%, 22%. Sideways: 2.1, (-0.9, 0.1), -0.7, face at 40%, 30% |
| Chisomo | They have no stall and wander. Stop them walking when the talk starts, turn them to face PoWBoT, and use that direction as `yaw` |
| Everyone | Keep the crowd out of the space between the camera, the speaker and PoWBoT. In the upright test a passer-by stands half in front of Chisomo |
| The Professor's finale | Not tested. The cast stands in rows and the picture cuts to each speaker. Keep today's `gather` and cuts, frame the speaker alone, and leave PoWBoT out of these shots. His own lines get the orange balloon, with a tail to him if he is in view and to the lower left edge if not |
| The Professor's poster | No mouth to point at. Keep the balloon and leave out the tail |
| Ziada's dream | Keep today's dream screen exactly (`.talk.dreaming`). "Out loud" starts when PoWBoT wakes |

`ACTIONS.md` proposes acting out some narrated moments. This camera suits that: both people are in view and little of the scene is covered. When an action replaces a line, it needs no caption.

## The blur when PoWBoT wakes

Waking now comes up from the dark, with light and focus arriving together (`main.js` 305 to 328). Keep that. One fault remains: it adds up `dt`, and `dt` is capped at 0.05 s (line 377). Below 20 frames a second the 2.8 seconds stretch, and the blur sits behind an open panel.

- Time it by the clock: `(performance.now() - wokeAt) / 1000`.
- Hold Ziada's first balloon until the blur is gone, or until the player presses. A press ends the blur at once.
- With reduced motion, no blur.
- The brief bans large blurs, and this one starts at 34 px over the whole canvas. Try 8 px: the fade from dark already does most of the work.

## The phone

It appears only for `node.phone`. The trader and her last words stay in view beside it: in `graca.bill` and `sunday.trap` those words are the only clue that the bill is wrong.

- Wide: phone on the right, balloon on the left. Upright: phone in the lower 60%, her balloon above it. Sideways: phone in the right 57%.
- The dark veil covers only the phone's side of the window and fades out before her face. It never covers her.
- The phone is grey-blue like the mascot's own, 24 px corners, with a green screen. Contents, wording and order are today's (`screen.invoice`, `words`, `locks`, `sign`; lines 561 to 678).
- The two payment buttons stay in view at the bottom of the screen while the rest scrolls.
- PoWBoT is in his `phone` pose while it is out, looking at the screen.

## Trust, notes, reading back, inventory, journal, music

- **Trust:** five bars that rise like a signal meter, next to the trader's name. When it changes, the bars change and "Trust +1" is stamped by the trader's face for 1.9 s. Announce "Trust up: 3 of 5."
- **Notes, corrections, a stall that takes bitcoin:** a paper slip at the top right for 3.6 s, then it folds into the journal button, which shows a count. Several stack. Announce the text.
- **Reading back:** a button and the key `R` open everything said so far, styled like the talk. It replaces the scrolling transcript, so nothing is lost. `PageUp` opens it too.
- **Journal** (`J`), **inventory** (`I`) and **music** (`M`) work as today, restyled. The inventory's bubblegum stripes (yellow, with red and blue) are the owner's pick: keep them.
- **A new voice** (`meet`, line 302) and **an item changing hands** (`hand`, line 352) keep their own screens. Recolour them with the tokens and leave the artwork alone. The item still flies to the bag, now at the top right.

## First time playing

Two tips, once each, kept in the save:

1. On the first line: "Tap anywhere, or press Space, to hear what comes next." (`E` works too)
2. On the first choice: "Pick one. A wrong answer costs trust, and you can always come back and put it right."

Before a talk there is one prompt, "Talk to Njeri", with the key `E`.

## Motion

| Moment | Time | What moves |
|---|---|---|
| Start | 420 ms | The camera closes in, PoWBoT turns his face to us |
| A line | 180 ms, then typing | The balloon opens from the speaker's mouth |
| A voice cuts in | 240 ms | The dark panel rises (slides in from the right when sideways), the shot moves up |
| Choosing | 340 ms | The row fills orange, the others go at 120 ms, it travels towards his mouth and becomes his balloon |
| Paying | 360 ms | The phone comes up from below |
| Leaving | 300 ms | Balloons go, the camera returns behind him |

- Camera moves go by the clock with an ease-out. `damp` alone never quite arrives, and its length depends on the frame rate.
- Only `transform` and `opacity` move. Nothing repeats for ever except PoWBoT's own breathing and blinking.
- **Reduced motion:** every row above is a plain cut, lines appear whole, and the shot does not move when the panel opens.

## PoWBoT himself

He is the real mascot since `7e6acf7`. Don't redraw him and don't add anything to him. For this design he only needs the `standing` pose in talks, the halfway look and the coin fix (see Camera).

- `rig("standing")` already works: The Other One uses it. `create()` needs both poses on one body: the meshes are the same, only `joints`, `arms` and the wave rows differ.
- His head's limits differ by pose: 30° one way and 42° the other when standing, 24° and 34° with the phone. `create()` has the phone's limits written in.
- Faces in a talk: smile as standard, laugh when the trader laughs, surprised when they are angry, and the talking mouth on his own lines. All four shapes are in the model.
- `scan` and the "reads his phone" fidget belong to the `phone` pose. Skip them while he is standing.
- **The Other One** must still read as a cheap copy when the two stand side by side in the finale.

## Keyboard, controller, touch, screen reader

- Keys as today: `Space`, `Enter` or `E` to go on, arrows or `W` and `S` between replies, `1` to `9`, `Esc`, `I`, `J`, `M`. New: `R`.
- Controller as today: A, B, Y inventory, View journal, up and down. New: X (button 2) reads back. It does nothing today.
- When replies appear, focus goes to the group, not to a reply, so a held key can't choose. The first arrow selects the first reply.
- After a choice, focus goes to Continue. After a phone, inventory or journal screen, back to where it was.
- Balloons are `aria-hidden` while they type. The whole line goes to the live region once.
- Every button is at least 44 x 44 px. Everything works at Large text on a 360 px window.

## Speed

- A talk must not cost more than it does today. Compare `ink.stats` before and after, same person, same window.
- PoWBoT is 38,230 triangles. Only one pose may be drawn at a time.
- At most three balloons on screen, one path each. No `filter`, no `backdrop-filter`, no `mask` on anything larger than an icon.
- Every new layer fits inside the window.

## Order of work

Each step can be shown to the owner by itself.

1. The waking blur, and the coin's colour. Small, separate, useful today.
2. Colours, fonts and pixel icons as tokens.
3. The camera, PoWBoT's marks and his standing pose. Compare with `camera-check.webp`.
4. Balloons, narration, the dark panel, Continue. Take out the old header and transcript.
5. Replies, all kinds.
6. Trust, slips, reading back, tips.
7. The phone beside the trader. Recolour the journal, inventory, voice and item screens.
8. The walking view: prompt, buttons and stickers in the same look, so the game reads as one thing.

## Done when

- [ ] `node tools/check-story.mjs` passes, and `js/story/` is unchanged.
- [ ] `node tools/pack.mjs` still makes a page that works by itself, fonts included.
- [ ] The Njeri talk matches the mock-up at 1280 x 720, 390 x 844 and 844 x 390.
- [ ] All ten people have been talked to at all three sizes: no face covered by a balloon, no phone over PoWBoT's face, no counter in front of the camera, no passer-by in between.
- [ ] The finale plays through, including the poster and the signing.
- [ ] The 180-character reply and the 299-character line fit at all three sizes, and so does the longest list the story can show.
- [ ] On an upright phone no line ever covers a face.
- [ ] `graca.bill` and `sunday.trap` show the trader's words beside the bill.
- [ ] A whole talk with the keyboard alone, the controller alone, and touch alone.
- [ ] A whole talk with a real screen reader (NVDA or VoiceOver).
- [ ] Large text at 360 px: nothing clipped, nothing sideways.
- [ ] Reduced motion: cuts only.
- [ ] The coin looks orange at every stall and every time of day. Only mid-morning was tested.
- [ ] A clean console.

Test with software drawing first, as the handoff's `talk-shots.cjs` does. Run it on the owner's graphics card only after they say so.
