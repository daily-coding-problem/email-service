Draws brand/banner.png and brand/banner.gif from the two emails this service returns for
POST /api/v1/email/generate: the problem in two-sum.json without its solution, then with it.
The statement and solution in that file are our own wording.

build.js starts this service on 127.0.0.1, asks it for both emails and stops it. It sends no mail.

Needs Node 18 or later, pnpm, ffmpeg and a Chrome or headless shell. From the repository root:

  pnpm install --frozen-lockfile
  cd brand/source
  npm ci
  node build.js

CHROME=/path/to/chrome names the browser; otherwise the headless shell Playwright installed is used.

Banner: 1600 x 800, shown at 800 wide.
Colors: paper FFCDB8, ink 17121F, violet 5145DD.
Badges in the README: flat-square, label 17121F, value and logo FFCDB8.
avatar.png is the Daily Coding Problem organisation's avatar.
The Libre Franklin font is under the SIL Open Font License, in LibreFranklin-OFL.txt.
