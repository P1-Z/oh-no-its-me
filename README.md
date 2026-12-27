# Oh no, it's me

Grab stars. Every star makes a copy of you that keeps walking the path you just took. Touch a copy and the run ends.

Double-click `index.html` to play. To put it online, upload the folder to any web host. It is live at https://p1-z.github.io/oh-no-its-me/ (every push to main updates it).

- Mouse or WASD to walk, click or Space to dash. Esc pauses. On a phone: slide a thumb, tap Dash, pause at the top right; "Add to Home Screen" opens it full screen like an app.
- A dash smashes copies (+1 each) and refills after two stars. Your copies dash in the exact spot you did; the thick white streaks show where.
- Every 10 points the paper changes colour.
- Today's level is the same for everyone. "Challenge a friend" makes a link to the exact level you just played.
- There is no sound on purpose. `happen()` in `index.html` is the one place where every event passes (star, dash, pop, close, late, dead), so sounds go there.

`core.js` holds the rules and all the numbers that set the difficulty. `index.html` draws it and reads the controls.

Checks: `node tools/balance.js` lets bots of four skill levels play. `tools/drive.mjs` opens the game in a hidden Chrome for `checks.mjs` (controls, menus, links, speed), `menu.mjs` (the phone menus), `look.mjs` (pictures of every screen) and `frame.mjs`.
