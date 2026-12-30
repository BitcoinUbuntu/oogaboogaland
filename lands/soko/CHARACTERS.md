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
| What it is | An adjustable human body | Six cartoon bodies: man and woman, three builds | Small toy-like heroes | 115 realistic people | Anime characters |
| Link | [GitHub](https://github.com/makehumancommunity/makehuman) | [quaternius.com](https://quaternius.com/packs/universalbasecharacters.html) | [itch.io](https://kaylousberg.itch.io/kaykit-adventurers) | [GitHub](https://github.com/microsoft/Microsoft-Rocketbox) | [OpenGameArt](https://opengameart.org/content/vroid-studio-cc0-models) |
| Licence | CC0. **Read in full** | CC0 by its page's description. **Text not read: site blocked** | CC0. Read as quoted in a repackaged copy | MIT. **Read in full** | Tagged CC0, but a comment there says some files point to another licence. **Not read: site blocked** |
| Credit needed | None | None, if CC0 | None | Microsoft's copyright and licence text must travel with it | None, if CC0 |
| Fingers | Yes, all jointed | Not confirmed | **No**: mitten hands | Not checked | Not checked |
| Face | Yes. We would use ours | Not confirmed | Painted on, does not move | Yes, blinks and talks | Not checked |
| Skeleton | Yes | Yes | Yes | Yes | Yes |
| Animations | None to speak of | Sold as a separate free library | Yes | 417 | Not checked |
| Size | 128 KB shared, then 61 KB a person | 122 MB to download, before picking | About 0.3 MB each | Large, with photo textures. Not measured | Not measured |
| Fits our look | Well, once dressed and with our heads | Probably well | No | No | No |
| What is wrong | No clothes we would want, no animations, too many points in the hands | Six bodies for eleven people, and no old age that I could see | Blocky and cute, no fingers | Realistic photo skin, exactly what we don't want | Anime faces, one body type |

**Animations: not Mixamo.** The animations may be used in a game, but Adobe's forum answers say the raw files may not be handed on, and a public repository hands them on. I could not open Adobe's own page to confirm. Ours are mostly standing, holding and passing, which the solver can do.

### What I could not see

These sites are blocked from this machine: quaternius.com, itch.io, kenney.nl, opengameart.org, poly.pizza, sketchfab.com, mixamo.com, hub.vroid.com and studio.blender.org. So Sketchfab, Poly Pizza, Blender Studio and Kenney's people were **not** searched properly. One web search for an African character set with an open licence found none, which is not proof that none exists.

Quaternius is the only one that might change the plan, and then only as a second choice of body. To check it, allow `quaternius.com` and `quaternius.itch.io`, or download the free "Standard" zip.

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

Skirts, sitting, walking, moving between poses, the bend running on the graphics card, and speed on a phone. The trial's hands still look a little stiff, and only standing, folded arms and holding up a screw have been made.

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
