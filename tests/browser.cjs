// 所有操作通过页面的按键、点击和触摸完成。只读取可见文本或同步给读屏器的状态。
// 不改变游戏对象、浏览器时间、血量或胜场，也不向页面注入直接取胜的代码。
'use strict';
const { strict: assert } = require('node:assert');
const { chromium } = require('playwright-core');
const fs = require('node:fs');
const { pathToFileURL } = require('node:url');
const { resolve } = require('node:path');
const cases = require('./cases.json');
const root = resolve(__dirname, '..'),
  portable = process.argv[2];
const url = pathToFileURL(portable ? resolve(portable) : resolve(root, 'reference/index.html')).href;
const out = resolve(root, 'test-output', portable ? 'portable' : 'browser');
const report = {
  entry: portable ? 'portable' : 'reference',
  checks: [],
  layouts: [],
  errors: [],
  remote: [],
};
const pass = (name) => {
  report.checks.push(name);
  console.log('PASS', name);
};
const state = (p) => p.textContent('#readout');
const press = (p, key) => p.keyboard.press(key);
const wait = (p, view, timeout = 8000) => p.waitForSelector('body[data-view="' + view + '"]', { timeout });
const file = (p, n) => p.screenshot({ path: resolve(out, n + '.png') });
async function sync(p, part) {
  await p.waitForFunction((s) => document.getElementById('readout').textContent.includes(s), part);
}
async function open(b, target = url, opt = {}) {
  const p = await b.newPage({ viewport: { width: 1280, height: 720 }, offline: true, ...opt });
  p.setDefaultTimeout(8000);
  p.on('request', (r) => {
    if (/^https?:/.test(r.url())) report.remote.push(r.resourceType());
  });
  p.on('pageerror', (e) => report.errors.push(e.message));
  p.on('console', (m) => {
    if (m.type() === 'error') report.errors.push(m.text().slice(0, 172));
  });
  await p.goto(target);
  await p.waitForSelector('canvas');
  await p.waitForFunction(() => document.getElementById('readout').textContent.length > 0);
  return p;
}
async function layoutChecks(p) {
  await file(p, 'cover');
  for (const [width, height] of [
    [320, 568],
    [390, 844],
    [568, 320],
    [768, 1024],
    [854, 480],
    [1280, 720],
    [1440, 900],
    [1920, 1080],
  ]) {
    await p.setViewportSize({ width, height });
    await p.waitForFunction(
      () =>
        Math.abs(
          document.querySelector('canvas').getBoundingClientRect().width -
            Math.min(innerWidth, (innerHeight * 16) / 9),
        ) < 3,
    );
    const metrics = await p.evaluate(() => {
      const r = document.querySelector('canvas').getBoundingClientRect();
      return {
        left: Math.round(r.left),
        top: Math.round(r.top),
        width: Math.round(r.width),
        height: Math.round(r.height),
        horizontal: document.documentElement.scrollWidth > innerWidth + 1,
      };
    });
    assert.ok(metrics.left >= -1 && metrics.top >= -1 && !metrics.horizontal);
    assert.ok(Math.abs(metrics.width - (16 / 9) * metrics.height) < 3);
    report.layouts.push({ viewport: [width, height], ...metrics });
  }
  await p.setViewportSize({ width: 1280, height: 720 });
  await p.waitForFunction(() => document.querySelector('canvas').getBoundingClientRect().width === 1280);
  pass('R1 exact stage ratio and eight viewports');
}
async function starter(b) {
  const p = await open(b, pathToFileURL(resolve(root, 'starter/index.html')).href);
  assert.match(await state(p), /待机/);
  await press(p, 'ArrowRight');
  await sync(p, '起手');
  await press(p, 'ArrowRight');
  await sync(p, '伸展');
  await press(p, 'Space');
  await file(p, 'starter');
  assert.equal(await p.locator('script[src*="reference"]').count(), 0);
  assert.equal(await p.locator('script[src*="combat"]').count(), 0);
  await p.close();
  pass('R1 independent starter poses and controls');
}
async function step(p, n) {
  for (let i = 0; i < n; i++) await press(p, 'f');
}
async function setup(p) {
  await p.mouse.click(1086, 53);
  await wait(p, 'guide');
  await file(p, 'guide');
  await press(p, 'Escape');
  await wait(p, 'menu');
  await press(p, 's');
  await sync(p, '音效 关');
  await p.reload();
  await sync(p, '音效 关');
  await press(p, 'x');
  await sync(p, '难度 高手');
  await press(p, 'Enter');
  await sync(p, '模式 expert');
  await press(p, 'p');
  await wait(p, 'pause');
  const frozen = await state(p);
  await p.waitForTimeout(320);
  assert.equal(await state(p), frozen);
  await press(p, 'p');
  await wait(p, 'fight');
  await p.waitForTimeout(150);
  assert.notEqual(await state(p), frozen);
  await press(p, 'm');
  await wait(p, 'menu');
  await press(p, 'x');
  await sync(p, '难度 标准');
  pass('R1/R5/R7 mouse, help, sound, difficulty, pause and resume');
}
async function practice(p) {
  await press(p, 't');
  await wait(p, 'fight');
  await press(p, 'f');
  await press(p, 'r');
  await wait(p, 'step');
  await sync(p, '帧 0，');
  await press(p, 'b');
  await sync(p, '判定框 开');
  await press(p, 'j');
  await step(p, 6);
  await sync(p, '帧 6，');
  assert.match(await state(p), /耐久 100\/100/);
  await file(p, 'wind');
  await step(p, 1);
  await sync(p, '帧 7，');
  assert.match(await state(p), /耐久 100\/89/);
  await file(p, 'impact');
  await step(p, 24);
  await sync(p, '帧 31，');
  assert.match(await state(p), /耐久 100\/89/);
  await press(p, 'r');
  await press(p, 'k');
  await step(p, 16);
  await sync(p, '帧 16，');
  assert.match(await state(p), /耐久 100\/100/);
  await step(p, 1);
  await sync(p, '帧 17，');
  assert.match(await state(p), /耐久 100\/75/);
  await file(p, 'drive');
  await press(p, 'r');
  await p.keyboard.down('a');
  await step(p, 20);
  await p.keyboard.up('a');
  await press(p, 'k');
  await step(p, 24);
  await sync(p, '帧 44，');
  assert.match(await state(p), /耐久 100\/100/);
  pass('R2/R3 startup timing, one-hit damage, heavy strike and whiff');
  await press(p, 'q');
  await sync(p, '模式 drill');
  for (const [start, type, life] of [
    [0, 'hit', 75],
    [42, 'block', 96],
    [43, 'parry', 100],
  ]) {
    await press(p, 'r');
    if (start) {
      await step(p, start - 1);
      await p.keyboard.down('l');
      await step(p, 48 - start);
      await p.keyboard.up('l');
    } else await step(p, 47);
    await sync(p, '帧 47，');
    assert.ok((await state(p)).includes('耐久 ' + life + '/100'));
    assert.ok((await state(p)).includes('最近 ' + type));
    if (start === 43) await file(p, 'parry');
  }
  await press(p, 'r');
  await p.keyboard.down('l');
  await step(p, 164);
  await p.keyboard.up('l');
  await sync(p, '帧 164，');
  assert.match(await state(p), /最近 break/);
  await press(p, 'm');
  await wait(p, 'menu');
  pass('R4/R5 scripted sparring, ordinary guard, parry and shield break');
}
// 按时间表在真实键盘上逐次改变方向或出拳，其间用练习台 F 功能精确推进，避免机器负载改写输入时机。
async function fight(p) {
  const script = cases.find((c) => c.id === 'intercept');
  await press(p, 'Enter');
  await wait(p, 'fight');
  await press(p, 'p');
  await press(p, 'f');
  await press(p, 'r');
  await wait(p, 'step');
  await sync(p, '帧 0，');
  const bindings = [
    [1, 'a'],
    [2, 'd'],
    [4, 'j'],
    [8, 'k'],
    [16, 'l'],
  ];
  let held = 0,
    cursor = 0;
  for (let frame = 1; frame <= script.frames; frame++) {
    if (script.keys[cursor]?.[0] === frame) {
      const mask = script.keys[cursor++][1];
      for (const [bit, key] of bindings) {
        if (held & bit && !(mask & bit)) await p.keyboard.up(key);
        if (!(held & bit) && mask & bit) await p.keyboard.down(key);
      }
      held = mask;
    }
    await press(p, 'f');
    if (frame === 140) {
      await sync(p, '帧 140，');
      await file(p, 'battle');
    }
  }
  for (const [bit, key] of bindings) if (held & bit) await p.keyboard.up(key);
  await wait(p, 'result');
  const end = await state(p);
  assert.ok(end.includes('帧 ' + script.frames + '，'));
  assert.ok(end.includes('耐久 ' + script.endHP.join('/')));
  assert.ok(end.includes('局分 2/1'));
  assert.ok(end.includes('胜场 1'));
  await file(p, 'winner');
  report.finish = {
    frames: script.frames,
    hp: script.endHP,
    score: script.endScore,
    changes: script.keys.length,
  };
  pass('R6/R7 complete match through actual keyboard controls');
  // 回看走实时渲染循环。不能用逐帧模式、读档或者脚本直接指定最后状态。
  await press(p, 'v');
  await wait(p, 'replay');
  await wait(p, 'result', 65000);
  assert.equal(await state(p), end);
  await p.reload();
  await sync(p, '胜场 1');
  pass('R6/R7 normal-speed playback agrees and does not double-count victories');
}
async function touch(b) {
  const p = await open(b, url, { isMobile: true, hasTouch: true, viewport: { width: 390, height: 844 } });
  await p.tap('.choose [data-key="practice"]');
  await wait(p, 'fight');
  await p.tap('.control [data-key="jab"]');
  await sync(p, '耐久 100/89');
  await p.tap('.control [data-key="pause"]');
  await wait(p, 'pause');
  await p.tap('.paused [data-key="frame"]');
  await wait(p, 'step');
  await p.tap('.control [data-key="swap"]');
  await sync(p, '模式 drill');
  await p.tap('.control [data-key="boxes"]');
  await sync(p, '判定框 开');
  await p.tap('.control [data-key="frame"]');
  await sync(p, '帧 1，');
  await file(p, 'mobile');
  await p.setViewportSize({ width: 844, height: 390 });
  // 旋转后先等待浏览器完成可视窗口更新，再检查引擎重新拟合的 Canvas。
  await p.waitForFunction(() => document.querySelector('canvas').getBoundingClientRect().height >= 388);
  const rotation = await p.evaluate(() => [
    innerWidth,
    innerHeight,
    visualViewport.scale,
    ...['#game', 'canvas'].map((q) => {
      const r = document.querySelector(q).getBoundingClientRect();
      return [r.x, r.y, r.width, r.height];
    }),
  ]);
  assert.equal(rotation[0], 844);
  assert.equal(rotation[1], 390);
  report.rotated = {
    width: rotation[0],
    height: rotation[1],
    zoom: rotation[2],
    stage: rotation[4].map(Math.round),
  };
  await file(p, 'wide');
  const r = await p.locator('canvas').boundingBox();
  await p.touchscreen.tap(r.x + (r.width * 1080) / 1280, r.y + (r.height * 158) / 720);
  await sync(p, '帧 2，');
  await p.close();
  pass('R1/R2 portrait touch controls and landscape in-canvas taps');
}
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const browser = await chromium.launch({ executablePath: process.env.CHROME_BIN });
  report.chromium = browser.version();
  try {
    const p = await open(browser);
    await layoutChecks(p);
    await setup(p);
    await practice(p);
    await fight(p);
    await touch(browser);
    await starter(browser);
    assert.deepEqual(report.errors, []);
    assert.deepEqual(report.remote, []);
    pass('R8 no external requests or script errors');
    fs.writeFileSync(resolve(out, 'browser-results.json'), JSON.stringify(report, null, 2) + '\n');
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
