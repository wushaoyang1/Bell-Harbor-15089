// 逐拍调用纯逻辑，不加载画面，也不要求 Phaser 或浏览器。
'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
for (const file of ['combat', 'opponent', 'match']) require('../reference/src/' + file + '.js');
const B = globalThis.Bells;
const { K } = B;
function series(n, fn) {
  return Array.from({ length: n }, (_, i) => fn(i + 1));
}
function play(s, n, fn = () => 0) {
  series(n, (i) => B.tick(s, fn(i)));
  return s;
}
test('出拳后第七个固定帧才命中，整次动作只扣一次', () => {
  const s = B.battle('dummy');
  play(s, 6, () => K.jab);
  assert.equal(s.pair[1].hp, 100);
  assert.equal(B.phase(s.pair[0]), 'wind');
  B.tick(s, K.jab);
  assert.equal(s.pair[1].hp, 89);
  assert.equal(s.freeze, 4);
  assert.equal(s.events[0].frame, 7);
  play(s, 65, () => K.jab);
  assert.equal(s.events.length, 1);
  assert.equal(s.pair[1].hp, 89);
  assert.equal(s.pair[1].x, 761);
});
test('重拳的准备、有效和收招分开，超出轻拳距离仍能命中', () => {
  const pair = B.startPair(true);
  pair[1].x += 48;
  const hits = series(22, (i) => B.exchange(pair, [i === 1 ? K.jab : 0, 0])).flat();
  assert.equal(hits.length, 0);
  const heavy = series(16, (i) => B.exchange(pair, [i === 1 ? K.drive : 0, 0])).flat();
  assert.equal(heavy.length, 0);
  assert.equal(B.exchange(pair, [0, 0])[0].damage, 25);
  assert.equal(B.phase(pair[0]), 'live');
  assert.equal(B.strike(pair[0]), null);
  series(5, () => B.exchange(pair, [0, 0]));
  assert.equal(B.phase(pair[0]), 'return');
  assert.equal(B.strike(pair[0]), null);
});
test('轻拳边界 211 接触，超过 0.01 即挥空', () => {
  for (const [dist, hp] of [
    [211, 89],
    [211.01, 100],
  ]) {
    const pair = B.startPair(true);
    pair[1].x = pair[0].x + dist;
    series(10, (i) => B.exchange(pair, [i === 1 ? K.jab : 0, 0]));
    assert.equal(pair[1].hp, hp);
  }
});
test('双方同帧可相互命中，玩家位置不能决定谁先受击', () => {
  const pair = B.startPair(true);
  const hits = series(8, (i) => B.exchange(pair, [i === 1 ? K.jab : 0, i === 1 ? K.jab : 0])).flat();
  assert.equal(hits.length, 2);
  assert.deepEqual(
    pair.map((f) => f.hp),
    [89, 89],
  );
});
test('轻拳截断重拳前摇，硬直中的角色不得继续击中', () => {
  const pair = B.startPair(true);
  series(22, (i) => B.exchange(pair, [i === 1 ? K.jab : 0, i === 1 ? K.drive : 0]));
  assert.deepEqual(
    pair.map((f) => f.hp),
    [100, 89],
  );
});
test('近身不能穿越或推到场外，双方向互相抵消', () => {
  const pair = B.startPair();
  series(100, () => B.exchange(pair, [K.left, K.right]));
  assert.equal(pair[0].x, B.edge);
  assert.equal(pair[1].x, 1280 - B.edge);
  series(400, () => B.exchange(pair, [K.right | K.left, K.left]));
  assert.equal(pair[0].x, B.edge);
  assert.equal(pair[1].x, B.edge + B.gap);
  series(400, () => B.exchange(pair, [K.right, K.left]));
  assert.ok(pair[1].x - pair[0].x >= B.gap - 1e-6);
});
test('固定陪练第 47 帧重拳，精准格挡边界为 5 个动作帧', () => {
  for (const [start, type, hp] of [
    [0, 'hit', 75],
    [1, 'block', 96],
    [42, 'block', 96],
    [43, 'parry', 100],
    [47, 'parry', 100],
    [48, 'hit', 75],
  ]) {
    const s = play(B.battle('drill'), 47, (i) => (start && i >= start ? K.guard : 0));
    assert.equal(s.events[0].frame, 47);
    assert.equal(s.events[0].type, type);
    assert.equal(s.pair[0].hp, hp);
    if (type === 'parry') assert.equal(s.pair[1].state, 'parried');
  }
});
test('一直防守无法续精准窗口，第二次重拳造成破盾', () => {
  const s = play(B.battle('drill'), 164, () => K.guard);
  assert.deepEqual(
    s.events.map((e) => e.type),
    ['block', 'break'],
  );
  assert.equal(s.pair[0].shield, 0);
  assert.equal(s.pair[0].state, 'break');
  play(s, 60, () => K.guard);
  assert.equal(s.pair[0].shield, 36);
  play(s, 120);
  assert.ok(s.pair[0].shield > 36);
});
test('反复轻点盾不能凭空刷新精准格挡冷却', () => {
  const s = play(B.battle('drill'), 47, (i) => (i === 35 || i === 47 ? K.guard : 0));
  assert.equal(s.events[0].type, 'block');
});
test('命中停顿冻结坐标与动作计数，四拍之后才开始后退', () => {
  const s = play(B.battle('dummy'), 7, (i) => (i === 1 ? K.jab : 0));
  const before = JSON.stringify(s.pair);
  play(s, 4);
  assert.equal(JSON.stringify(s.pair), before);
  B.tick(s);
  assert.ok(s.pair[1].x > 740);
});
test('精准格挡后的反击能在对手恢复前命中', () => {
  const s = play(B.battle('drill'), 47, (i) => (i >= 45 ? K.guard : 0));
  play(s, 30, (i) => (i === 13 ? K.drive : 0));
  assert.deepEqual(
    s.events.map((e) => e.type),
    ['parry', 'hit'],
  );
  assert.equal(s.pair[1].hp, 75);
});
test('回合超时以血量判断，和局不增加胜场，下一局恢复满状态', () => {
  const s = B.battle();
  s.time = 1;
  B.tick(s);
  assert.deepEqual(s.score, [0, 0]);
  assert.equal(s.history[0].winner, -1);
  play(s, 108);
  assert.equal(s.round, 2);
  assert.equal(s.time, 2700);
  s.pair[0].hp = 99;
  s.time = 1;
  B.tick(s);
  assert.deepEqual(s.score, [0, 1]);
  play(s, 108);
  assert.equal(s.pair[0].hp, 100);
  s.pair[0].hp = 99;
  s.time = 1;
  B.tick(s);
  assert.equal(s.phase, 'finished');
  assert.equal(s.outcome, 1);
  const end = s.frame;
  B.tick(s, K.drive);
  assert.equal(s.frame, end);
});
test('同时击倒不判给先计算的一方', () => {
  const s = B.battle();
  s.pair = B.startPair(true);
  for (const f of s.pair) {
    f.hp = 10;
    f.state = 'jab';
    f.age = 5;
  }
  B.tick(s, 0);
  assert.deepEqual(
    s.pair.map((f) => f.hp),
    [0, 0],
  );
  assert.equal(s.history[0].reason, 'ko');
  assert.equal(s.history[0].winner, -1);
});
test('训练没有计时失败，双方不动时不会暗中掉血', () => {
  const s = play(B.battle('dummy'), 3500);
  assert.deepEqual(
    s.pair.map((f) => f.hp),
    [100, 100],
  );
  assert.equal(s.phase, 'fight');
});
test('同种子同输入逐帧重现，重复播放不污染原始按键', () => {
  const s = play(B.battle('expert', 53), 1200, (i) =>
    i % 40 === 2 ? K.jab : i % 64 === 1 ? K.drive : i % 145 < 80 ? K.right : 0,
  );
  const tape = B.tape(s);
  assert.deepEqual(B.replay(tape), B.summary(s));
  assert.deepEqual(B.replay(tape), B.summary(s));
});
test('未定义模式、跳序、多余按键和未知掩码被拒绝', () => {
  assert.throws(() => B.battle('invalid'));
  const tape = { mode: 'standard', seed: 2, frames: 20 };
  for (const keys of [
    [
      [1, 0],
      [1, 4],
    ],
    [
      [2, 16],
      [1, 0],
    ],
    [[2, 32]],
    [[21, 4]],
    [[1.2, 0]],
  ])
    assert.throws(() => B.player({ ...tape, keys }));
  assert.throws(() => B.tick(B.battle(), 64));
});
