# People in Blender: handover

The owner's decision: **all of SOKO's 3D work is made in Blender from now on**, on their own computer, and it has to be beautiful. PoWBoT's Blender original is the standard. Props have their own brief (`PROPS.md`, on the game branch `claude/lucid-lamport-wf9mpb`); this one is about people.

## Start here

1. **Vusi alone.** Model, clothe, rig and pose him in Blender. Look at every pose yourself, close up and from several sides, before showing anything.
2. Show the owner Vusi beside PoWBoT. **Stop for a yes** before anybody else.
3. Then Kito and Chisomo, then Ziada again in Blender. Ask before the other seven: njeri, adjoa, sunday, graca, mulenga, speciose, professor.

Leave PoWBoT and the Other One alone. The owner judges by looking and playing: plain words, large pictures, few of them. Show the new one only; a small "before" picture was once taken for the new work.

## The look

- Clean cel shading: flat colours, one material a colour, no textures, no baked light. The game adds the shadow tone and an even ink line.
- PoWBoT's level of care in the small parts: seams, hems, pockets, buttons, real folds in cloth.
- Dignified, individual African adults with their own faces and builds. Never recoloured copies of one another, never caricatures. Not realistic, not generic low-poly.
- Anything not made by us must be CC0, with no credit owed. MakeHuman's body is (its source: `makehumancommunity/makehuman` on GitHub). Write down where each borrowed thing came from.

## The three

Their full looks are the `vusi`, `kito` and `chiso` entries in `js/people-cast.js`. Keep who they are.

- **Vusi**, barbecue man, South Africa. 1.80 m, broad, a bit of belly, skin `#6b412a`, short beard. Orange bucket hat with a brown band, teal short-sleeved shirt with a darker open collar and cuffs, red apron with a dark edge, a pocket and two flame strokes, a cream cloth at the left hip, dark blue-grey trousers, cream shoes with red laces, a watch, steel tongs in the right hand. At work he turns meat with the tongs, his left hand flat over the grill.
- **Mzee Kito**, elder and retired teacher. 1.70 m, thin, stooped, seated on a three-legged stool, skin `#5a3724`. White hair and beard, embroidered red cap, glasses. Cream long-sleeved shirt, open brown waistcoat, gold buttons and watch chain, grey trousers, brown shoes. Hands on his knees; at work he moves bao seeds with finger and thumb.
- **Chisomo**, 12, always "they". 1.42 m, a child's proportions, skin `#8a5534`. Green striped football shirt with yellow trim and a 10 front and back, navy shorts, cream socks, red shoes, bangles, a messenger bag on the left hip with one hand on its strap. Runs errands at 1.9 m/s, so the stride must match.

## What the game needs from Blender

- Metres, feet on the ground at the origin, facing +Z once exported (Y up). Transforms applied, normals out.
- One skinned figure a person, at most four bones to a point, flat base colours. Hard things (buttons, watch, shoes) may be tied to one bone.
- **The 54 bones in `tools/body.mjs` (`KEEP`), by the same names.** `js/people-body.js` poses them live, so arms reach, feet stay planted and hands follow what they hold. A different skeleton means changing that file too.
- Aim for 18,000 triangles or fewer up close, head included. Far away the game already draws a simple stand-in.
- No loading of data files: the page's security policy blocks it. A small tool must turn the export into a script, as `tools/body.mjs` writes `js/body-model.js` and `tools/mascot.mjs` writes PoWBoT's. That tool for Blender exports is **still to be written**. Ziada's body is 114 KB zipped; stay near that.
- Heads today are drawn by code, with painted eyes and mouths that blink, talk and change mood. If a head is made in Blender it must still do all three.
- Every separate piece of cloth needs its own ink number, so that a line is drawn where two meet.
- Keep the `.blend` files. Agree with the owner where they live, and don't put them where the game's page would load them.

## What went wrong before

- Folded arms had left and right swapped, and the measuring check passed them. **Numbers don't replace looking.**
- Fingers fanned out instead of tucked in. On a thinking pose the elbow missed the palm by a little and read as nonsense: when flesh is meant to touch, it must plainly touch.
- A hand still held its tool during folded arms.
- Skin ended at the sleeve and left a gap to see through. Run the arm well up inside.
- Hands can be right in a pose and cut through an arm on the way there. Check the change between poses too.

`node tools/poses/check.mjs` (with `node tools/serve.mjs` running) measures every pose, every change between poses and a walk. It covers anybody on a borrowed body, but has no sitting case yet.

## Where things stand

Ziada is in the game on this branch with a MakeHuman body and clothes cut by code. She is the working example of the whole path from body to game, not the standard for beauty. Nothing has been made in Blender yet, and nothing has been started for the other three. Speed on a real phone has never been tested.

Commit only to the new session's own branch, never to the game branch. No pull request, no spending and no sign-ups without asking.
