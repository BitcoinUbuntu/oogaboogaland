# Draft proposal issue: SOKO, a proof of work story

*A draft for the maintainers of Ooga Booga Land. Not posted anywhere yet. It follows their proposal form.*

## The idea

We're asking for concept approval for an independent land called SOKO, on the "exceptional concept" route. It's an African market you walk around in, drawn like a comic, with a detective story to solve. There is an unofficial demo to play.

A year ago a robot with PoWBoT's face stood on the market stage and helped a man take everyone's savings. Today you wake up on a repair bench with that face and no memory. The market needs a reason to trust bitcoin, and a reason to trust you, and it won't give you either one for free.

## What a visitor learns or gets to do

- **Talk to seven traders**, one from each country that films proof of work videos for PoWBoT: Kenya, South Africa, Ghana, Nigeria, Mozambique, Zambia and Burundi. Each has a different, reasonable objection. What does it cost me? What if it falls by half? Who do I phone when it goes wrong?
- **Argue with your own head.** Six voices live in PoWBoT. One of them, HYPE, always has a thrilling answer, and it's always wrong.
- **Get things wrong, then put them right.** A false claim goes into your journal as a bad block. Another trader can show you why it's false, and going back to own up earns more trust than never having slipped.
- **Do the real thing.** Read an invoice before paying it, store twelve words, open a two-of-three wallet, check a signature.
- **Finish it.** The man comes back under a new name with a new coin. Everything he says is answered by the trader who learned better, and a signature settles which robot was which.
- **Watch the real people.** Every country's stall has a screen with its public PoWBoT videos. The latest three are always open; bringing a trader on board opens the rest.

There is no score, no price chart, no wallet to connect and nothing to buy. The sats in the game are pretend.

## Where it lives

As an independent land on its own address, first as a Map listing under Independent sites. A physical portal would be a separate, later question.

It needs its own world for three reasons: it's drawn by its own small ink renderer, not OBL's voxels; it plays videos from outside hosts, which OBL's content policy rightly refuses; and it is a story with a beginning and an end. Nothing passes between the two. A plain "Return to Ooga Booga Land" link is on the title screen and at the market gate.

## What it needs

- **From OBL:** a Map entry. No code, services, feeds or state.
- **Steward:** Bitcoin Ubuntu, who runs PoWBoT. `[contact handle to add]`
- **Hosting:** static files. `[address to decide]`
- **Outside connections:** the public clip list from powbot.africa, and videos from blossom.primal.net and video.nostr.build only when a visitor presses play. Each clip links to its original post.
- **Data:** the save and settings stay in the browser. No analytics, accounts or cookies.
- **Rights:** the code is free for anybody to use (`LICENSE`). The rights belong to JigLab, the studio that made it. PoWBoT, the other characters, the story, the buildings, the props, the rest of the artwork and the songs are not free to use: their rights are reserved. What is borrowed is listed in `LICENSE`: bodies, heads and small sounds under CC0, and real recordings, nearly all from African markets, public domain or CC BY, credited under "About". The videos belong to the projects that posted them publicly.
- **Built like OBL:** plain JavaScript, no dependencies, strict content policy.

## How it lands

- **First complete version:** the whole story, all seven traders, the video screens and the finale, on desktop and phone.
- **Before release:** readers from each of the seven countries check their trader's words. The bitcoin explanations get a second reader too.
- **Later, agreed separately:** more traders as more countries join, and translations.
- **To check it:** `node tools/check-story.mjs` checks every line and choice and plays the story to its end 24 times.
