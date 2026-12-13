import { chromium, webkit } from 'playwright';
import { resolve } from 'node:path';
import { mkdir } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import assert from 'node:assert/strict';

const out = 'output/playwright' + (process.env.BROWSER === 'webkit' ? '/webkit' : '');
await mkdir(out, { recursive: true });
const useWebKit = process.env.BROWSER === 'webkit';
const browser = useWebKit
  ? await webkit.launch()
  : await chromium.launch({ channel: process.env.CHROME_CHANNEL || 'chrome' });
const urls = ['index.html', 'output/Neon-Brawl.html'].map((p) => pathToFileURL(resolve(p)).href);
const errors = [];
async function launch(url, options = {}) {
  const page = await browser.newPage({ offline: true, viewport: { width: 1280, height: 720 }, ...options });
  page.on('pageerror', (err) => errors.push('Page: ' + err.message));
  page.on('console', (m) => {
    if (m.type() === 'error') errors.push('Console: ' + m.text());
  });
  page.on('request', (req) => {
    if (/^https?:/.test(req.url())) errors.push('Unexpected request: ' + req.url());
  });
  await page.goto(url);
  await page.waitForSelector('#home:visible', { timeout: 5000 });
  await page.evaluate(() => document.fonts.ready);
  return page;
}
const shot = (page, name) => page.screenshot({ path: out + '/' + name + '.png', animations: 'disabled' });
const hp = async (page, side) =>
  Number(await page.locator('.health').nth(side).getAttribute('aria-valuenow'));
const title = (page) => page.locator('#breakTitle').textContent();

// The Fight banner is brief. Read it on animation frames to avoid missing it between polls.
const waitForFight = page => page.waitForFunction(
  () => document.querySelector('#banner').textContent === 'Fight!',
  null,
  { polling: 'raf', timeout: 5000 },
);

async function navigation() {
  const p = await launch(urls[0]);
  const key = (name) => p.keyboard.press(name);
  await shot(p, 'title');
  await p.click('#sound');
  assert.equal(await p.locator('#sound').getAttribute('aria-label'), 'Unmute');
  await p.reload();
  await p.waitForSelector('#home:visible');
  assert.equal(await p.locator('#sound').getAttribute('aria-label'), 'Unmute');
  await key('m');
  await key('ArrowUp');
  await key('Enter');
  assert.ok(await p.isVisible('#helpPanel'));
  await key('Escape');
  await key('ArrowUp');
  await key('Enter');
  assert.ok(await p.isVisible('#teamPanel'));
  await p.click('#difficulty');
  assert.match(await p.locator('#difficulty').textContent(), /Hard/);
  await p.locator('#difficulty').click({ position: { x: 12, y: 18 } });
  assert.match(await p.locator('#difficulty').textContent(), /Normal/);
  await p.click('[data-slot="0"]');
  assert.ok(await p.isVisible('.selected'));
  await key('Escape');
  assert.ok(!(await p.isVisible('.selected')));
  await p.click('[data-slot="0"]');
  await p.click('[data-slot="5"]');
  assert.equal(await p.locator('[data-slot="0"] b').textContent(), 'Ren');
  await shot(p, 'lineup');
  await p.click('#teamFight');
  await waitForFight(p);
  await key('Escape');
  assert.equal(await title(p), 'Paused');
  assert.equal(await p.locator('.name b').first().textContent(), 'Ren');
  await p.click('#breakMenu [data-act="help"]');
  assert.ok(await p.isVisible('#helpPanel'));
  await p.click('#helpPanel .primary');
  assert.ok(await p.isVisible('#breakPanel'));
  await key('Escape');
  assert.ok(!(await p.isVisible('#breakPanel')));
  await p.evaluate(() => window.dispatchEvent(new Event('blur')));
  assert.ok(await p.isVisible('#breakPanel'));
  await p.click('#breakMenu [data-act="home"]');
  assert.ok(await p.isVisible('#home'));
  await p.close();
  console.log('Passed offline project, navigation, preference, lineup, help, pause and automatic pause.');
}

async function duel() {
  const p = await launch(urls[1]);
  const key = (name) => p.keyboard.press(name);
  await p.click('#mainMenu [data-act="teams"]');
  await p.click('#mode');
  assert.ok(!(await p.isVisible('#difficulty')));
  await p.click('#teamFight');
  await waitForFight(p);
  await p.waitForTimeout(500);
  assert.match(await p.locator('.name').nth(1).textContent(), /P2/);
  await shot(p, 'duel');
  await key('/');
  await p.waitForTimeout(445);
  await shot(p, 'special');
  await p.waitForTimeout(600);
  assert.ok((await hp(p, 0)) < 100, 'Second player can hit Player 1');
  await key('Escape');
  const frozen = await p.locator('#timer').textContent();
  await p.waitForTimeout(1120);
  assert.equal(await p.locator('#timer').textContent(), frozen);
  await key('Enter');
  await p.keyboard.down('d');
  // Exercise an entire match through genuine key events, with no simulation shortcuts.
  let seenMax = false,
    hit = false,
    combo = false,
    ko = false;
  const start = Date.now();
  let round = '';
  while (Date.now() - start < 75000) {
    if (await p.isVisible('#breakPanel')) break;
    const currentRound = await p.locator('#round').textContent();
    if (round !== currentRound) {
      // Walk into striking distance before attacking.
      if (round) await p.waitForTimeout(1100);
      round = currentRound;
      await p.waitForTimeout(1650);
    }
    const max = await p.isVisible('.hudSide:first-child .power.max:not(.cooling)');
    if (max) seenMax = true;
    const text = await p.locator('#banner').textContent();
    if (text === 'K.O.!' && !ko) {
      ko = true;
      await p.waitForTimeout(580);
      await shot(p, 'knockout');
    }
    if (text === 'K.O.!') {
      await p.waitForTimeout(200);
      continue;
    }
    for (const action of max ? ['l'] : ['j', 'j', 'k']) {
      if (await p.isVisible('#breakPanel')) break;
      await key(action);
      await p.waitForTimeout(175);
      if (action === 'l' && (await p.isVisible('.superCut'))) await shot(p, 'power');
      const n = await hp(p, 1);
      const current = await p.locator('.message').first().textContent();
      if (current.includes('Hits') && !combo) {
        combo = true;
        await shot(p, 'combo');
      }
      if (n < 100) hit = true;
    }
    await p.waitForTimeout(620);
  }
  await p.keyboard.up('d');
  assert.ok(hit && seenMax && combo && ko, JSON.stringify({ hit, seenMax, combo, ko }));
  assert.ok(await p.isVisible('#breakPanel'));
  assert.equal(await title(p), 'P1 Wins!');
  assert.equal(await p.locator('#round').textContent(), 'Round 3');
  await shot(p, 'winner');
  await p.click('#breakMenu [data-act="start"]');
  assert.equal(await hp(p, 0), 100);
  assert.equal(await hp(p, 1), 100);
  assert.equal(await p.locator('#round').textContent(), 'Round 1');
  await p.close();
  console.log('Passed portable offline file, both players, pause, power, combos, KOs, team win and rematch.');
}

async function mobile() {
  const p = await launch(urls[1], {
    viewport: { width: 375, height: 812 },
    isMobile: true,
    hasTouch: true,
    deviceScaleFactor: 2,
    reducedMotion: 'reduce',
  });
  await shot(p, 'phone');
  await p.tap('#mainMenu [data-act="start"]');
  await waitForFight(p);
  await p.waitForTimeout(380);
  if (useWebKit) {
    await p.tap('[data-key="special"]');
    await p.waitForSelector('.hudSide:first-child .power.cooling');
  } else {
    const cdp = await p.context().newCDPSession(p);
    const center = async (name) => {
      const rect = await p.locator('[data-key="' + name + '"]').boundingBox();
      return { x: rect.x + rect.width / 2, y: rect.y + rect.height / 2 };
    };
    const hold = async (type, touchPoints) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints });
    const right = await center('right');
    const guard = await center('block');
    await hold('touchStart', [right]);
    await hold('touchStart', [right, guard]);
    assert.equal(await p.locator('#pad .held').count(), 2);
    await hold('touchEnd', []);
    assert.equal(await p.locator('#pad .held').count(), 0);
  }
  await p.tap('#pauseBtn');
  await p.setViewportSize({ width: 844, height: 390 });
  await p.tap('#breakMenu [data-act="resume"]');
  assert.ok(await p.isVisible('#pad'));
  for (const name of ['left', 'right', 'jump', 'down', 'punch', 'kick', 'block', 'special']) {
    const rect = await p.locator('[data-key="' + name + '"]').boundingBox();
    assert.ok(
      rect.width >= 44 &&
        rect.height >= 44 &&
        rect.x >= 0 &&
        rect.x + rect.width <= 844 &&
        rect.y + rect.height <= 390,
    );
  }
  await shot(p, 'landscape');
  await p.close();
  console.log('Passed phone viewport, reduced motion, touch controls and rotated landscape.');
}

async function gamepads() {
  const p = await launch(urls[1]);
  await p.evaluate(() => {
    const pad = (index) => ({
      index,
      connected: true,
      mapping: 'standard',
      axes: [0, 0],
      buttons: Array.from({ length: 16 }, () => ({ pressed: false })),
    });
    const pads = [pad(0), pad(1)];
    Object.defineProperty(navigator, 'getGamepads', { value: () => pads });
  });
  const button = async (side, id) => {
    for (const down of [true, false]) {
      await p.evaluate(
        ([side, id, down]) => (navigator.getGamepads()[side].buttons[id].pressed = down),
        [side, id, down],
      );
      await p.waitForTimeout(70);
    }
  };
  await p.waitForSelector('#padHint:visible');
  await button(0, 13);
  await button(0, 0);
  assert.ok(await p.isVisible('#teamPanel'));
  await p.click('#mode');
  await p.click('#teamFight');
  await waitForFight(p);
  await button(1, 2);
  await p.waitForTimeout(1350);
  assert.ok((await hp(p, 0)) < 100);
  await button(0, 2);
  await p.waitForTimeout(1000);
  assert.ok((await hp(p, 1)) < 100);
  await button(0, 9);
  assert.ok(await p.isVisible('#breakPanel'));
  await button(1, 9);
  assert.ok(!(await p.isVisible('#breakPanel')));
  await p.evaluate(() => {
    navigator.getGamepads().pop();
  });
  await p.waitForSelector('#breakPanel:visible');
  await p.close();
  console.log('Passed two simulated standard controllers, attacks, menu selection, pause and disconnect.');
}

try {
  await gamepads();
  await navigation();
  await mobile();
  await duel();
  assert.deepEqual(errors, []);
  console.log('No console errors, exceptions or outbound web requests.');
} finally {
  await browser.close();
}
