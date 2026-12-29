# Oh no, it's me

Grab stars. Every star makes a copy of you that keeps walking the path you just took. Touch a copy and the run ends.

Double-click `index.html` to play. To put it online, upload the folder to any web host. It is live at https://p1-z.github.io/oh-no-its-me/ (every push to main updates it).

- Mouse or WASD to walk, click or Space to dash. Esc pauses. On a phone: slide a thumb, tap Dash, pause at the top right; "Add to Home Screen" opens it full screen like an app.
- A dash smashes every copy it touches (+1 each) and refills in 5 seconds (`DASH_REFILL`); every kill gives half of that back (`DASH_KILL`). You keep smashing for a moment after it, and longer after every hit (`DASH_SAFE`, `DASH_CHAIN`, `DASH_REACH` in `core.js`); the yellow smear shows for how long. Your copies dash in the exact spot you did; the paths swell up where that is.
- On a phone the dash helps your thumb: when it would only just miss a copy or the star, the whole dash is aimed up to 30 degrees over to hit it, always one straight line (`ASSIST`, `assist()` in `core.js`). A dash that already hits, or has nothing near, goes where you point. Mouse and keyboard get no help. It only changes the direction that gets sent, so the record server does not change
- A smashed copy bleeds see-through gray in the direction you dashed (after Hotline Miami, `pour` and `splat` in `looks.js`), and its hat flies off. The stains stay until the next sheet of paper and always lie under the paths. What misses the paper lands on the desk, which slides under the paper as you walk.
- Every time you beat your best you win a hat or a color (`PRIZES` in `looks.js` is the order). "Dress up" on the menu puts them on you or on your copies. Open `index.html#everything` to try on all of them.
- Killing everybody first and only then taking the star used to be the safest way to play. So the higher your score and the fewer copies there are, the shorter a star waits (`rush` and `RUSH_...` in `core.js`). You always have time to walk there, and with 5 copies or more nothing changes. `tools/balance.js` has two bots that play the cheap way.
- Every 10 points the paper changes colour.
- Today's level is the same for everyone. "Challenge a friend" makes a link to the exact level you just played.
- Enemy coughs by lil bro. The star is from Soundly, the rest was collected by P1Z. What you hear: star, dash (copies too, softer the farther away they are), blood and a cough for every smashed copy. When you die: a yell, a splat played backwards while you swell up (`RISE`), and then the splat when you burst in your own color (`boom`; pictures: `tools/death.mjs`). The footsteps are taps from real steps by Fantozzi, CC0, from opengameart.org (`tools/footsteps.wav`). Every time another take, a little higher or lower (`MIX` in `index.html`: how loud, how many semitones). M or the button on the pause screen turns them off. `happen()` is the one place where every event passes (star, dash, pop, close, late, dead), so new sounds go there.
- New recordings: put them in one folder and run `node tools/sounds.mjs <folder>` (needs ffmpeg). It chops them into takes, takes the sharp edge off the voices (`KINDS` at the top has the EQ), makes them equally loud and writes `sounds.js`. Then check with `tools/hear.mjs`.

`core.js` holds the rules and all the numbers that set the difficulty. `looks.js` draws the guy (traced from P1Z's drawing), the hats and the splatter. `index.html` draws the rest and reads the controls.

Checks: `node tools/balance.js` lets bots of four skill levels play. `tools/drive.mjs` opens the game in a hidden Chrome for `checks.mjs` (controls, menus, links, prizes, speed), `splat.mjs` (pictures of the splatter and the dress-up card), `menu.mjs` (the phone menus), `phone.mjs` (every screen on a phone, and what is not in the middle), `look.mjs` (pictures of every screen) and `frame.mjs`.

Speed: `tools/zen.mjs tools/speed.mjs --real=1` plays it in a real Zen window on an invisible desktop, on the real graphics chip. Zen and Firefox stop using the chip for good once most of a frame is freshly drawn shapes, so everything that is drawn every frame goes through `stick` or `ball` in `looks.js` (drawn once, then reused), and big canvases are not touched every frame.

The three best names: `TOP_URL` in `index.html` is a small server that is not in this repo. A new record sends the seed and every move (`note` in `core.js`), the server plays it again with the same `core.js` (`replay`) and works out the score itself. So `step()` may only use + - * / and `Math.sqrt`, and after any change to the rules: raise `RULES` and deploy the server again. Without a `TOP_URL` or without internet the game works as before. Check: `tools/record.mjs`.
