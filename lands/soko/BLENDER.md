# People in Blender: handover

The owner's decision: **all of SOKO's 3D work is made in Blender from now on**, on their own computer, and it has to be beautiful. PoWBoT's Blender original is the standard. Props have their own brief (`PROPS.md`, on the game branch `claude/lucid-lamport-wf9mpb`); this one is about people.

## Start here

1. **Choose the starting point from scratch** (next section). Show the owner the best two or three side by side with a recommendation, and **stop for their pick**.
2. **Vusi alone.** Model, clothe, rig and pose him in Blender from that pick. Look at every pose yourself, close up and from several sides, before showing anything.
3. Show the owner Vusi beside PoWBoT. **Stop for a yes** before anybody else.
4. Then Kito and Chisomo, then Ziada again in Blender. Ask before the other seven: njeri, adjoa, sunday, graca, mulenga, speciose, professor.

Leave PoWBoT and the Other One alone. The owner judges by looking and playing: plain words, large pictures, few of them. Show the new one only; a small "before" picture was once taken for the new work.

## First: is there something better than what we have?

The owner finds the models and tools made so far janky. **Assume none of them is worth keeping until it has won a fair comparison.** That covers the coded people, Ziada's converted body, `tools/body.mjs`, `js/people-body.js` and the hand-placed poses. Being finished already is not a reason to keep something.

The earlier search (`CHARACTERS.md`) never looked inside Blender's own world: studio.blender.org was blocked there. So look at these first, and check each one's licence on its own page, because these notes are from memory:

- **Blender Studio's Human Base Meshes**, a free set of sculpted bodies, heads and hands.
- **Whatever ships with the installed Blender** in its asset library, and **extensions.blender.org**.
- **MPFB**, MakeHuman's own add-on for Blender: adjustable bodies with rigs, and clothes made by others. Check the licence of each piece of clothing.
- **Rigify**, Blender's own rigging add-on, for the skeleton and the hand and foot controls.
- Blender's cloth simulation and sculpting for the clothes, in place of cloth cut by code.
- Free walks, idles and gestures, in place of poses made of numbers.
- Sketchfab and similar, with the licence filter on CC0.

Judge each on: how good it looks beside PoWBoT, whether it can become an elder, a broad man and a child of 12 without looking like one person three times, hands, face, rig, licence, and size once thinned for the game. Try the best few on Vusi himself, in flat colour, not only on their own sales pictures. Nothing that needs an account, a payment or credit without asking.

## The look

- Clean cel shading: flat colours, one material a colour, no textures, no baked light. The game adds the shadow tone and an even ink line.
- PoWBoT's level of care in the small parts: seams, hems, pockets, buttons, real folds in cloth.
- Dignified, individual African adults with their own faces and builds. Never recoloured copies of one another, never caricatures. Not realistic, not generic low-poly.
- Anything not made by us must be CC0, with no credit owed. Write down where each borrowed thing came from.

## The three

Their full looks are the `vusi`, `kito` and `chiso` entries in `js/people-cast.js`. Keep who they are.

- **Vusi**, barbecue man, South Africa. 1.80 m, broad, a bit of belly, skin `#6b412a`, short beard. Orange bucket hat with a brown band, teal short-sleeved shirt with a darker open collar and cuffs, red apron with a dark edge, a pocket and two flame strokes, a cream cloth at the left hip, dark blue-grey trousers, cream shoes with red laces, a watch, steel tongs in the right hand. At work he turns meat with the tongs, his left hand flat over the grill.
- **Mzee Kito**, elder and retired teacher. 1.70 m, thin, stooped, seated on a three-legged stool, skin `#5a3724`. White hair and beard, embroidered red cap, glasses. Cream long-sleeved shirt, open brown waistcoat, gold buttons and watch chain, grey trousers, brown shoes. Hands on his knees; at work he moves bao seeds with finger and thumb.
- **Chisomo**, 12, always "they". 1.42 m, a child's proportions, skin `#8a5534`. Green striped football shirt with yellow trim and a 10 front and back, navy shorts, cream socks, red shoes, bangles, a messenger bag on the left hip with one hand on its strap. Runs errands at 1.9 m/s, so the stride must match.

## What the game needs from Blender

- Metres, feet on the ground at the origin, facing +Z once exported (Y up). Transforms applied, normals out.
- One skinned figure a person, at most four bones to a point, flat base colours. Hard things (buttons, watch, shoes) may be tied to one bone.
- A skeleton the game can move live: arms that reach, feet that stay planted, hands that hold things, a walk. `js/people-body.js` does this today for the 54 bones listed in `tools/body.mjs`. If a better skeleton or ready-made animations win, replace that file; don't bend the new people to fit it. The graphics card's limit in `js/ink.js` is 54 bones a person today, and would need testing on phones before it goes up.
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

Ziada is in the game on this branch with a MakeHuman body and clothes cut by code. She shows that a skinned person can run in the game's renderer (`js/ink.js`), and that is all she is for. She is not a standard, and may be thrown away. Nothing has been made in Blender yet, and nothing has been started for the other three. Speed on a real phone has never been tested.

Commit only to the new session's own branch, never to the game branch. No pull request, no spending and no sign-ups without asking.
