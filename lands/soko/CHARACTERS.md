# Characters: borrow a body or keep ours?

**Recommendation: borrow the body, keep our people.** Use MakeHuman's free human body, with its skeleton and real hands, under our own heads, faces, headwraps and clothes. PoWBoT stays ours.

![Today's Ziada beside the trial](tools/trial/pictures/compare.jpg)

*Left: today. Right: the trial, drawn by the game's own renderer with the head she has now.*

Status: research and a small trial. The game is unchanged. The conversion has not started and needs a yes first.

## Why

- **It fixes the join, not just the pose.** Today's arms are separate tubes pushed into a body. The borrowed body is one skin that bends, so shoulders, elbows and wrists hold together.
- **They are different people.** One set of shape controls covers age, sex, weight, muscle and height. Four of our cast, no two bodies the same:

![Ziada, Vusi, Kito and Chisomo on borrowed bodies](tools/trial/pictures/four-people.jpg)

- **The licence is as free as it gets.** No credit needed, and it may sit in a public repository.
- **No ready-made cast exists that fits.** Nothing I found had dignified, individual African adults in this style. Whatever we borrow, the faces and clothes have to be ours.

**A borrowed body does not stop fingers going through arms by itself.** Any model can be posed badly. What stops it is the solver and the check described below, and we need those either way.

## What is wrong today

I built a check that measures how far one part goes into another, and ran it on all 11 people in all 20 poses. **80 of 220 are out by more than 4 mm.** Ziada's folded arms are out by 41 mm.

![Today's cast, worst poses, marked in millimetres](tools/trial/pictures/today-contact-sheet.jpg)

- The arms are kept clear of the body, but **nothing keeps one arm clear of the other**. Of the 80, 55 are an arm or hand inside the other arm.
- Five poses fail for all eleven: arms crossed, hand on chin, hands clasped, counting on fingers, drooping. "Hands on hips" fails for eight.
- Poses with the hands apart are nearly all clean. The exceptions are mostly Chisomo's hand resting on the shoulder bag, which the check can't tell from a fault.

Every pose is in [the full sheet](tools/trial/pictures/today-every-pose.jpg).

In the trial, a solver worked out folded arms separately for four bodies, in about a second each. The worst was 0.6 mm.

## The shortlist

| | MakeHuman | Quaternius Universal Base Characters | KayKit Adventurers | Microsoft Rocketbox | VRoid sample models |
|---|---|---|---|---|---|
| What it is | An adjustable human body | Two free bodies, a young man and a young woman. Four more are paid | Small toy-like heroes | 115 realistic people | Anime characters |
| Link | [GitHub](https://github.com/makehumancommunity/makehuman) | [quaternius.com](https://quaternius.com/packs/universalbasecharacters.html) | [itch.io](https://kaylousberg.itch.io/kaykit-adventurers) | [GitHub](https://github.com/microsoft/Microsoft-Rocketbox) | [OpenGameArt](https://opengameart.org/content/vroid-studio-cc0-models) |
| Licence | CC0. **Read in full** | CC0 on its own page and picture. **Take care: other packs on that site carry a newer licence that forbids passing the files on** | CC0. Read as quoted in a repackaged copy | MIT. **Read in full** | CC0 on the page for these older samples. The newer samples are under stricter terms. The files did not download whole, so not checked inside |
| Credit needed | None | None, if CC0 | None | Microsoft's copyright and licence text must travel with it | None, if CC0 |
| Fingers | Yes, all jointed | Yes in the pictures. Joints not checked | **No**: mitten hands | Not checked | Not checked |
| Face | Yes. We would use ours | Yes. Whether it moves is not stated | Painted on, does not move | Yes, blinks and talks | Not checked |
| Skeleton | Yes | Yes | Yes | Yes | Yes |
| Animations | None to speak of | A separate library, not checked | Yes | 417 | Not checked |
| Size | 128 KB shared, then 61 KB a person | 122 MB to download, before picking | About 0.3 MB each | Large, with photo textures. Not measured | Not measured |
| Fits our look | Well, once dressed and with our heads | Poorly: gym bodies | No | No | No |
| What is wrong | No clothes we would want, no animations, too many points in the hands | Both bodies are young and muscular. No old, heavy or teenage body in the free pack | Blocky and cute, no fingers | Realistic photo skin, exactly what we don't want | Anime faces, one body type |

**Animations: not Mixamo.** The animations may be used in a game, but Adobe's forum answers say the raw files may not be handed on, and a public repository hands them on. I could not open Adobe's own page to confirm. Ours are mostly standing, holding and passing, which the solver can do.

### African character sets

One search for these found only paid models, from about $29 to $110 each, sold as "royalty-free". That usually means they can't go in a public repository. OpenGameArt's search for "african" found one unrelated 3D pack.

### A free library checked later

[free-low-poly-models](https://github.com/mintdotgg/free-low-poly-models) is CC0, so it needs no credit. It has no people for us:

- Most are toy figures with a cube for a head and blocks for hands.
- The taller men and women are faceted, have blank faces and are frozen in one pose.
- The few people with natural proportions and a face have no skeleton in their files, so they can't move.
- No figure in it has finger bones or a face that can change.

If only models that need no credit at all will do, Rocketbox drops out (its licence notice must travel with it). MakeHuman stays.

### What I could not see

- **itch.io, poly.pizza and kenney.nl** turn away automatic visitors, even with the sites allowed here. So the licence file inside Quaternius' download is unread, and Poly Pizza and Kenney's people were not searched.
- **sketchfab.com, mixamo.com, hub.vroid.com and studio.blender.org** are blocked from this machine and were not searched.

None of this is needed for the recommendation. If you want Sketchfab looked at, search it in your own browser with the licence filter on CC0 or CC Attribution, and send me anything you like the look of.

## What it costs

- **Work:** about two to four hours of my working time, in the five steps below, with pictures for you to judge at each. That is an estimate from how long this trial took.
- **Download:** the trial's data would come to about 800 KB for eleven people. Dropping parts nobody sees should bring it under 500 KB. All the game's code today is about 315 KB, and its films are 8.5 MB.
- **Renderer:** it has to learn to bend a skin over bones, about 150 lines. No model-file loader is needed, because our own small tool prepares the data. It ships as a script, because the page's security policy blocks loading data files.
- **Graphics card:** a trial person has twice as many triangles as today's (about 27,000 against 13,000). That must come down to today's number before it goes in, mainly by thinning the hands. People far away stay as they are.

## What we would lose

- Every outfit has to be cut again: Ziada's watch and pocket tools, Graça's skirt, the suit, the barber's cape. The trial's clothes are plain.
- Some cartoon chunkiness. The new bodies are more natural, and arms and hands may want thickening.
- For a while there would be two systems, until the last person is moved over.

Heads, faces, blinking, talking, moods, prints, shoes, story and voices all stay.

### Not proven yet

Skirts, sitting, and speed on a phone.

## Step 1 is done: Ziada is in the game

**Replaced on 30 Dec 2026:** Ziada is now made whole in Blender, like Vusi (`js/figure-ziada.js`; see DESIGN.md). What follows is how she was before.

Ziada alone now has a borrowed body, on this branch only. Everybody else is as before.

- **What she can do:** eleven poses, her work at the bench with a screwdriver and a small radio, and a stroll in front of the stall while PoWBoT is away. She walks home as PoWBoT comes near.
- **The check:** `node tools/poses/check.mjs` measures every pose, every change from one pose to another and a walk. It takes about ten seconds. Nothing goes in further than 4 mm, and no wrist bends further than wrists go.
- **Download:** the packed game grows from 693 KB to 821 KB zipped. About 114 KB of that is her body.
- **Graphics card:** about 18,000 triangles, against 13,000 before. That is over the target above. Her head, unchanged, is 6,000 of them. From about 13 metres away she is the same simple figure as before, at 500.
- **Not tested:** a real phone. The pictures and checks were made on a computer without a graphics card, so they say nothing about frame rate.
- **How it is made:** `tools/body.mjs` cuts the body and clothes from MakeHuman's files into `js/body-model.js`; `js/people-body.js` moves it; `js/ink.js` bends it on the graphics card.

## The plan

1. **Ziada alone, in the game.** Teach the renderer to bend skin, thin the body, finish her clothes, and give her six poses. *You play and say yes or no. If no, we stop here and little is lost.*
2. **The check and the contact sheet for everybody**, run before every push, so a bad pose never reaches you.
3. **Shared poses, solved for each body.** Then Vusi, Kito and Chisomo: apron, sitting, small.
4. **The other seven**, skirts and the suit last. The old bodies are then deleted.
5. **The real actions**, starting with Ziada's screw, mirror and lifting PoWBoT's arm.

### Fewer poses

Twenty poses become ten:

| Keep | Drop or fold in |
|---|---|
| hands down, one hand on hip, arms folded, hand on chin | both hands on hips, hands clasped, drooping |
| open hand (one or both), point, count, hand on heart | explain, "over there", shrug, fist |
| wave, hands on knees (sitting) | cane and bag become a held thing, not a pose |

Actions then come from five verbs, each needing only a thing and a place: **hold up, pass over, put down, reach up** (a lantern, a board) and **lean in**. Riding the bicycle is a sixth, on its own.

### Arms that can't go through

- The arm and hand become a string of balls, and the body a skin of points. That is quick to test and is what the trial does.
- A pose says roughly where the hands go. The solver then nudges it, for each body, until nothing overlaps, and **the answer is saved**. The game plays saved answers and never solves folded arms live.
- Moving between two poses goes by way of "hands down" when the straight way would cut through.
- Held things and bags are part of the test, with a list of touches that are allowed.

### The check

- Every person, every pose, and several points between each pair of poses that can follow one another.
- The real skin is measured, not the balls. **More than 4 mm fails**, and the message names the person, the pose and the part.
- It prints the contact sheet in red and green. Today's version takes about 40 seconds for all 220.

## If you would rather keep our bodies

The same check, contact sheet, shorter pose list and solver would go on to today's people, in that order. It is less work, probably about an hour, and should fix the poking. It would not fix the joins at the shoulders and wrists, and the coming actions would show them more.

## Where the trial is

[`tools/trial/`](tools/trial/README.md). It is throwaway: nothing in the game loads it.
