// Use the installed browser with a fresh profile. No npm packages or project imports.
import { existsSync, mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { mkdir, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';
import { setTimeout as sleep } from 'node:timers/promises';
import { parseArgs } from 'node:util';

const { values, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    out: { type: 'string' }, ready: { type: 'string' }, browser: { type: 'string' },
    sizes: { type: 'string', default: '390x844,768x1024,1440x900' },
    full: { type: 'boolean' }, help: { type: 'boolean', short: 'h' }
  }
});
if (values.help || positionals.length !== 1) {
  console.log('node capture.mjs <local-file-or-loopback-url> [--out parent] [--ready "main"] [--sizes 390x844,768x1024,1440x900] [--full] [--browser path]');
  process.exit(values.help ? 0 : 1);
}
if (typeof WebSocket === 'undefined') throw Error('Use Node.js 22+ with WebSocket support.');
const target = positionals[0];
const pageURL = existsSync(target) && statSync(target).isFile() ? pathToFileURL(resolve(target)) : new URL(target);
const local = ['localhost', '127.0.0.1', '[::1]'].includes(pageURL.hostname);
if (!(pageURL.protocol === 'file:' && !pageURL.host) &&
    !(local && /^https?:$/.test(pageURL.protocol) && !pageURL.username && !pageURL.password)) {
  throw Error('Only local files or local preview servers are supported.');
}
const sizes = [...new Set(values.sizes.split(','))].map(size => {
  if (!/^\d{1,4}x\d{1,4}$/.test(size)) throw Error('Expected WIDTHxHEIGHT.');
  const [width, height] = size.split('x').map(Number);
  if (!width || !height) throw Error('Empty viewport.');
  return { width, height };
});

const candidates = [
  ...['ProgramFiles', 'ProgramFiles(x86)', 'LOCALAPPDATA'].flatMap(key =>
    process.env[key] ? ['Google/Chrome/Application/chrome.exe', 'Microsoft/Edge/Application/msedge.exe']
      .map(bin => join(process.env[key], bin)) : []),
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/microsoft-edge'
];
const browser = values.browser || candidates.find(file => existsSync(file));
if (!browser) throw Error('Specify an installed Chromium browser with --browser.');
const parent = resolve(values.out || tmpdir());
await mkdir(parent, { recursive: true });
const output = mkdtempSync(join(parent, 'design-review-'));
const profile = mkdtempSync(join(tmpdir(), 'design-browser-'));
const child = spawn(browser, [
  '--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-background-networking',
  '--disable-sync', '--disable-extensions', '--remote-debugging-address=127.0.0.1',
  '--remote-debugging-port=0', '--user-data-dir=' + profile, 'about:blank'
], {
  windowsHide: true, stdio: 'ignore', cwd: profile,
  env: { ...process.env, TEMP: profile, TMP: profile, TMPDIR: profile }
});
let startupError;
child.on('error', error => { startupError = error; });
const exited = new Promise(done => child.once('close', done));

async function connect() {
  const portFile = join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 150; i++) {
    if (startupError) throw startupError;
    if (child.exitCode !== null) throw Error('Browser exited before initialization.');
    if (existsSync(portFile)) {
      const [port, endpoint] = readFileSync(portFile, 'utf8').trim().split(/\r?\n/);
      if (port && endpoint) {
        const socket = new WebSocket('ws://127.0.0.1:' + port + endpoint);
        await new Promise((done, fail) => {
          const timer = setTimeout(() => { socket.close(); fail(Error('Browser connection timed out.')); }, 8000);
          socket.onopen = () => { clearTimeout(timer); done(); };
          socket.onerror = () => { clearTimeout(timer); fail(Error('Local browser connection failed.')); };
        });
        return socket;
      }
    }
    await sleep(100);
  }
  throw Error('Browser startup timed out.');
}

function protocol(socket) {
  let id = 0;
  const pending = new Map();
  socket.onmessage = event => {
    const msg = JSON.parse(event.data);
    const handle = pending.get(msg.id);
    if (handle) handle(msg);
  };
  socket.onclose = () => {
    for (const handle of pending.values()) handle({ error: { message: 'Browser closed.' } });
  };
  return (method, params = {}, sessionId) => new Promise((done, fail) => {
    const seq = ++id;
    const timer = setTimeout(() => {
      pending.delete(seq);
      fail(Error(method + ' timed out.'));
    }, 30000);
    pending.set(seq, msg => {
      clearTimeout(timer);
      pending.delete(seq);
      if (msg.error) fail(Error(method + ' ' + msg.error.message));
      else done(msg.result);
    });
    socket.send(JSON.stringify({ id: seq, method, params, sessionId }));
  });
}

// Executed in the new tab. Only collect dimensions, never page text or form values.
async function measure(selector) {
  const deadline = performance.now() + 15000;
  while (true) {
    const element = document.querySelector(selector || 'body');
    if (location.href !== 'about:blank' && document.readyState === 'complete' &&
        element && element.getClientRects().length && getComputedStyle(element).visibility !== 'hidden') break;
    if (performance.now() > deadline) throw Error('Target page or selector did not become ready.');
    await new Promise(done => setTimeout(done, 100));
  }
  await document.fonts.ready;
  await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
  const root = document.documentElement;
  const sample = query => {
    const entries = [];
    for (const el of document.querySelectorAll(query)) {
      const box = el.getBoundingClientRect();
      if (!box.width || !box.height) continue;
      const style = getComputedStyle(el);
      if (style.visibility !== 'visible') continue;
      entries.push({ tag: el.localName, left: Math.round(box.left), top: Math.round(box.top),
        width: Math.round(box.width), height: Math.round(box.height), fontSize: style.fontSize,
        fontWeight: style.fontWeight, lineHeight: style.lineHeight, borderRadius: style.borderRadius,
        padding: style.padding, gap: style.gap });
      if (entries.length >= 32) break;
    }
    return entries;
  };
  const rects = sample('main,header,nav,h1,h2,form,table,[role=main]');
  const controls = sample('button,input,select,textarea,[role=button]');
  return {
    layoutWidth: root.clientWidth, contentWidth: root.scrollWidth, contentHeight: root.scrollHeight,
    overflowX: Math.max(0, root.scrollWidth - root.clientWidth),
    visualScale: window.visualViewport?.scale, rects, controls
  };
}

async function capture(send, { width, height }) {
  const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
  const call = (method, params) => send(method, params, sessionId);
  await call('Page.enable');
  const mobile = width < 900 && height > width;
  await call('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: 1, mobile });
  await call('Emulation.setTouchEmulationEnabled', { enabled: mobile });
  const nav = await call('Page.navigate', { url: pageURL.href });
  if (nav.errorText) throw Error(nav.errorText);
  const checked = await call('Runtime.evaluate', {
    expression: '(' + measure.toString() + ')(' + JSON.stringify(values.ready || '') + ')',
    awaitPromise: true, returnByValue: true
  });
  if (checked.exceptionDetails) throw Error(checked.exceptionDetails.exception?.description || 'Page not ready.');
  const metrics = checked.result.value;
  const label = width + 'x' + height;
  const save = async (name, clip) => {
    const { data } = await call('Page.captureScreenshot', {
      format: 'png', fromSurface: true, captureBeyondViewport: Boolean(clip), clip
    });
    writeFileSync(join(output, name), Buffer.from(data, 'base64'));
    return name;
  };
  const files = [await save(label + '.png')];
  if (values.full && metrics.contentHeight > height) {
    files.push(await save(label + '-full.png', {
      x: 0, y: 0, width: Math.max(metrics.layoutWidth, metrics.contentWidth),
      height: metrics.contentHeight, scale: 1
    }));
  }
  await send('Target.closeTarget', { targetId });
  console.log(label + ': layout=' + metrics.layoutWidth + ', overflowX=' + metrics.overflowX);
  return { width, height, mobile, ...metrics, files };
}

let socket;
try {
  socket = await connect();
  const send = protocol(socket);
  console.log(output);
  const report = [];
  for (const size of sizes) {
    report.push(await capture(send, size));
    writeFileSync(join(output, 'metrics.json'), JSON.stringify(report, null, 2) + '\n');
  }
  console.log('Open the screenshots and review them. Dimensions alone cannot establish visual quality.');
} finally {
  if (socket?.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({ id: 999999, method: 'Browser.close' }));
    socket.close();
  }
  await Promise.race([exited, sleep(2000, null, { ref: false })]);
  if (child.exitCode === null && child.pid) {
    child.kill();
    await exited;
  }
  await rm(profile, { recursive: true, force: true, maxRetries: 6, retryDelay: 200 });
}
