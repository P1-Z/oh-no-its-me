# Oh no, it's me

Grab stars. Every star makes a copy of you that keeps walking the path you just took. Touch a copy and the run ends.

Double-click `index.html` to play. To put it online, upload `index.html` and `core.js` together to any web host.

- Mouse or WASD to walk, click or Space to dash. Esc pauses. On a phone: slide a thumb, tap Dash.
- A dash smashes copies (+1 each) and refills after two stars. Your copies dash in the exact spot you did; the thick white streaks show where.
- Every 10 points the paper changes colour.
- Today's level is the same for everyone. "Challenge a friend" makes a link to the exact level you just played.
- There is no sound on purpose. `happen()` in `index.html` is the one place where every event passes (star, dash, pop, close, late, dead), so sounds go there.

`core.js` holds the rules and all the numbers that set the difficulty. `index.html` draws it and reads the controls.

Checks: `node tools/balance.js` lets bots of four skill levels play. `tools/drive.mjs` opens the game in a hidden Chrome for `checks.mjs` (controls, menus, links, speed), `look.mjs` (pictures of every screen) and `frame.mjs`.
