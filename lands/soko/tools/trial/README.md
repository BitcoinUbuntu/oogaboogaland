# Body trial (throwaway)

Not part of the game: nothing in `index.html` loads it. The findings are in `../../CHARACTERS.md`.

`node tools/serve.mjs`, then open `http://127.0.0.1:8090/tools/trial/index.html`: today's Ziada on the left, the trial on the right.

- `build.mjs` boils MakeHuman's body down to `shared.bin` (faces, weights), `people.json` (bones) and one `.bin` of points per person. It reads a clone of `github.com/makehumancommunity/makehuman`.
- `body.js` bends a body, folds its arms and cuts its clothes. `trial.js` has the clothes, the poses and the solver (`trial.loosen`).
- `check.js` measures flesh going into flesh. `sheet.mjs` runs it on today's cast and prints the contact sheet.

The `.bin` files and the points in `people.json` come from MakeHuman's body, shapes, bones and weights, released under CC0 1.0. No credit is required. No MakeHuman program code (AGPL) is used here.

The page needs the game as it was at commit 3afc196: Ziada has since been given her new body in the game itself, and the old one it compared her with is gone. `check.js` is still in use, by `tools/poses/`.
