# SOKO

*A proof of work story.* An unofficial preview of an independent land for Ooga Booga Land visitors.

You are PoWBoT. Crypto scammers got to this market before the Bitcoiners did, and one of them had your face. Walk the stalls, talk to seven traders from seven countries, learn how bitcoin works by being asked hard questions about it, and find out what happened that Saturday.

## Run it

```bash
node tools/serve.mjs
```

Then open http://127.0.0.1:8090. Any static file server will do.

## Files

| Path | What it is |
|---|---|
| `DESIGN.md` | the pitch, the tone rules, the cast, the map, the story format and the contracts between modules |
| `PROPOSAL.md` | a draft concept proposal for the maintainers of Ooga Booga Land |
| `js/story.js`, `js/story/` | the story engine, and one file for each character |
| `js/ink.js`, `js/ink-sky.js`, `js/kit.js`, `js/math.js` | the ink renderer, the sky, the geometry kit and the maths |
| `js/world*.js`, `js/people*.js` | the market and everyone in it |
| `js/world-rail.js` | the railway behind the north wall: the line, the crossing and the station |
| `js/world-train.js` | the train that comes and goes, the crossing's poles and the passengers |
| `js/ui.js`, `style.css` | conversations, the inventory, the journal, the phone, the video screens |
| `js/videos.js`, `js/clips.js` | PoWBoT's public clips by country |
| `js/audio.js` | the market song and every sound, all synthesised; `js/soundscape.js` places the market round you: recordings in `recordings/` and the sounds of `js/trades.js` |
| `js/main.js` | the frame loop, walking, the camera, the save |

## Tools

| Command | What it does |
|---|---|
| `node tools/check-story.mjs` | checks every line, choice and flag, then plays the story to the end 24 times |
| `node tools/clips.mjs` | refreshes the clip snapshot from powbot.africa |
| `node tools/pack.mjs out.html` | packs everything into one page |

`?debug=1` puts the running game on `window.__soko`. `?look=1`, or typing `god` on the title, skips the story and flies about freely, T changing the time of day; nothing is saved. Zoomed all the way in is first person.

## Licence

The code is free for anybody. PoWBoT, the other characters, the story, the buildings, the props, the rest of the artwork and the songs are not: nobody may use them without our written permission. PoWBoT explains it himself in [`LICENSE`](LICENSE).
