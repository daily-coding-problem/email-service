// Runs this service, asks it for the Two Sum email with and without a solution and draws both into the banner.
const fs = require('fs');
const net = require('net');
const path = require('path');
const { execFileSync, spawn } = require('child_process');
const { pathToFileURL } = require('url');
const puppeteer = require('puppeteer-core');

const root = path.join(__dirname, '../..');
const out = path.join(__dirname, 'out');
const HOST = '127.0.0.1';

const freePort = () => new Promise((resolve) => {
  const server = net.createServer().listen(0, HOST, () => {
    const { port } = server.address();
    server.close(() => resolve(port));
  });
});

async function listening(port, service, log) {
  for (let tries = 0; tries < 120; tries++) {
    if (service.exitCode !== null) throw new Error(`The service stopped. See ${log}`);
    const open = await new Promise((resolve) => {
      const socket = net.connect(port, HOST, () => { socket.destroy(); resolve(true); });
      socket.on('error', () => resolve(false));
    });
    if (open) return;
    await new Promise((resolve) => setTimeout(resolve, 500));
  }
  throw new Error(`Nothing listens on port ${port}. See ${log}`);
}

async function emails() {
  const problem = require('./two-sum.json');
  const port = await freePort();
  const log = path.join(out, 'service.log');
  const fd = fs.openSync(log, 'w');
  // server.js takes no address and would listen on every one, so the app is started directly.
  const service = spawn(process.execPath, ['-e',
    `require('@babel/register')({presets:['@babel/preset-env','@babel/preset-react']});require('./src/app').listen(${port},'${HOST}')`],
  // Only PATH and HOME, so a developer's own settings never reach the service or the email it draws.
  { cwd: root, env: { PATH: process.env.PATH, HOME: process.env.HOME }, stdio: ['ignore', fd, fd] });
  fs.closeSync(fd);
  try {
    await listening(port, service, log);
    console.log(execFileSync('lsof', ['-nP', '-a', '-p', String(service.pid), '-iTCP', '-sTCP:LISTEN'], { encoding: 'utf8' }).trim());

    const generate = async (body) => {
      const response = await fetch(`http://${HOST}:${port}/api/v1/email/generate`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      });
      const html = await response.text();
      if (!response.ok || !html.startsWith('<!DOCTYPE')) throw new Error(`generate answered ${response.status}: ${html.slice(0, 200)}`);
      console.log(`POST /api/v1/email/generate ${body.solution ? 'with' : 'without'} a solution -> ${response.status}, ${html.length} bytes`);
      return html;
    };
    return [await generate({ ...problem, solution: undefined }), await generate(problem)];
  } finally {
    service.kill();
  }
}

const items = [
  { label: 'Problem email', caption: 'Lays out the statement, examples and link' },
  { label: 'With a solution', caption: 'Adds the worked solution below the problem' },
];

const font = (file) => pathToFileURL(require.resolve(file)).href;
const css = `
@font-face{font-family:Geist;src:url(${font('@fontsource-variable/geist/files/geist-latin-wght-normal.woff2')});font-weight:100 900}
@font-face{font-family:GM;src:url(${font('@fontsource-variable/geist-mono/files/geist-mono-latin-wght-normal.woff2')});font-weight:100 900}
*{box-sizing:border-box;margin:0;padding:0}
body{width:1600px;height:800px;background:#F7F5FF;color:#211B42;font-family:Geist;overflow:hidden;position:relative;-webkit-font-smoothing:antialiased}
.edge{position:absolute;left:0;top:0;bottom:0;width:16px;background:#5145DD}
.box{position:absolute;inset:0;border:2px solid #DDD7F4;border-left:0}
.left{position:absolute;left:56px;top:48px;width:392px;bottom:48px}
.org{display:flex;align-items:center;gap:14px;font-size:22px;font-weight:500;color:#615A7E}
.org img{width:44px;height:44px;display:block}
.name{font-size:56px;font-weight:600;letter-spacing:-.02em;line-height:1.08;margin-top:22px}
.sub{font-size:26px;line-height:1.25;color:#615A7E;margin-top:12px;text-wrap:balance}
.rule{height:2px;background:#DDD7F4;margin:22px 0 18px}
.item{height:62px;display:flex;align-items:center;font-size:31px;font-weight:500;color:#615A7E;padding-left:20px;border-radius:12px;margin-left:-4px}
.item.on{background:#5145DD;color:#fff;font-weight:600}
.win{position:absolute;left:484px;top:40px;width:1076px;height:644px;border-radius:16px;overflow:hidden;border:2px solid #DDD7F4;background:#fff}
.bar{height:60px;display:flex;align-items:center;padding:0 28px;font:500 23px GM;border-bottom:2px solid #DDD7F4;white-space:pre}
.bar b{color:#5145DD;font-weight:600}.bar .r{margin-left:auto;color:#615A7E}
.body{position:absolute;left:0;right:0;top:60px;bottom:0;overflow:hidden}
.body img{position:absolute;left:0;width:1072px}
.cap{position:absolute;left:484px;width:1076px;top:706px;text-align:center;font-size:31px;font-weight:500;letter-spacing:-.005em}
`;

const page = (index, scroll) => `<!doctype html><meta charset="utf-8"><style>${css}</style><div class="box"></div><div class="edge"></div>
<div class="left"><div class="org"><img src="../avatar.png">Daily Coding Problem</div><div class="name">Email Service</div>
<div class="sub">Turns a problem into a finished email</div><div class="rule"></div>
${items.map((item, i) => `<div class="item${i === index ? ' on' : ''}">${item.label}</div>`).join('')}</div>
<div class="win"><div class="bar"><b>POST</b> /api/v1/email/generate<span class="r">200</span></div><div class="body"><img src="email-${index}.png" style="top:${-scroll}px"></div></div>
<div class="cap">${items[index].caption}</div>`;

// CHROME names the browser; otherwise the headless shell Playwright installed is used.
function chrome() {
  if (process.env.CHROME) return process.env.CHROME;
  for (const cache of [`${process.env.HOME}/Library/Caches/ms-playwright`, `${process.env.HOME}/.cache/ms-playwright`]) {
    if (!fs.existsSync(cache)) continue;
    for (const build of fs.readdirSync(cache).filter((d) => d.startsWith('chromium_headless_shell-')).sort().reverse()) {
      for (const sub of fs.readdirSync(path.join(cache, build))) {
        const exe = path.join(cache, build, sub, 'chrome-headless-shell');
        if (fs.existsSync(exe)) return exe;
      }
    }
  }
  throw new Error('No headless Chrome found. Set CHROME to its path.');
}

(async () => {
  fs.mkdirSync(out, { recursive: true });
  const returned = await emails();

  const browser = await puppeteer.launch({ executablePath: chrome(), headless: 'shell', args: ['--allow-file-access-from-files', '--hide-scrollbars'] });
  try {
    const tab = await browser.newPage();
    const open = async (name, html) => {
      const file = path.join(out, name);
      fs.writeFileSync(file, html);
      await tab.goto(pathToFileURL(file).href, { waitUntil: 'load' });
      await tab.evaluate(() => document.fonts.ready);
    };

    // Drawn at a narrow width and scaled up, so the email stays readable when the banner is shown at 800 wide.
    const scale = 1072 / 600;
    await tab.setViewport({ width: 600, height: 330, deviceScaleFactor: scale });
    let solutionAt = 0;
    for (const [i, html] of returned.entries()) {
      await open(`email-${i}.html`, html);
      if (i === 1) {
        const top = await tab.evaluate(() => {
          const heading = [...document.querySelectorAll('h4')].find((h) => h.textContent === 'Solution');
          if (!heading) return null;
          // The window starts at the problem's last line, so the solution reads as added below it
          // and no line is cut in half under the window bar.
          const before = [...document.querySelectorAll('p')].filter((p) => p.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING);
          return before.pop().getBoundingClientRect().top + window.scrollY - 10;
        });
        if (top === null) throw new Error('The email with a solution does not show it');
        solutionAt = Math.round(top * scale);
      }
      await tab.screenshot({ path: path.join(out, `email-${i}.png`), fullPage: true });
    }

    await tab.setViewport({ width: 1600, height: 800 });
    const shot = async (index, scroll, file) => {
      await open('banner.html', page(index, scroll));
      const clipped = await tab.evaluate(() => [
        document.querySelector('.item:last-child').getBoundingClientRect().bottom > document.querySelector('.left').getBoundingClientRect().bottom && 'menu',
        document.querySelector('.cap').scrollHeight > 60 && 'caption',
        document.querySelector('.bar').scrollWidth > document.querySelector('.bar').clientWidth && 'window bar',
      ].filter(Boolean));
      if (clipped.length) throw new Error(`Clipped in state ${index}: ${clipped.join(', ')}`);
      await tab.screenshot({ path: file });
    };

    await shot(0, 0, path.join(root, 'brand/banner.png'));

    let list = '';
    let frames = 0;
    let last;
    const frame = async (index, scroll, seconds) => {
      last = `${String(frames++).padStart(2, '0')}.png`;
      await shot(index, scroll, path.join(out, last));
      list += `file '${last}'\nduration ${seconds}\n`;
    };
    await frame(0, 0, 2.8);
    // The second email starts at the top, then scrolls to its solution.
    await frame(1, 0, 0.8);
    for (const part of [0.15, 0.4, 0.65, 0.85]) await frame(1, Math.round(part * solutionAt), 0.1);
    await frame(1, solutionAt, 3);
    // ffmpeg's concat reader ignores the last duration unless the frame is listed again.
    fs.writeFileSync(path.join(out, 'frames.txt'), `${list}file '${last}'\n`);
  } finally {
    await browser.close();
  }
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-i', path.join(out, 'frames.txt'), '-vf',
    'fps=10,split[a][b];[a]palettegen=max_colors=96:stats_mode=diff[p];[b][p]paletteuse=dither=none:diff_mode=rectangle',
    path.join(root, 'brand/banner.gif')]);
  console.log('wrote brand/banner.png and brand/banner.gif');
})().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
