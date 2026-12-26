// 固定动作表不依赖画面，逐拍复核后再独立核对伤害、每局结算和操作时序。
'use strict';
const fs = require('node:fs'),
  path = require('node:path'),
  assert = require('node:assert/strict');
for (const f of ['combat', 'opponent', 'match']) require('../reference/src/' + f);
const B = globalThis.Bells;
const cases = require('./cases.json');
const out = path.join(__dirname, '../test-output');
const expected = path.join(__dirname, '../evidence/replay.json');
const damage = {
  jab: { hit: 11, parry: 0, block: 1, break: 8 },
  drive: { hit: 25, parry: 0, block: 4, break: 18 },
};
function check(s) {
  let health = [100, 100],
    round = 1,
    previous = 0;
  const score = [0, 0];
  for (const e of s.events) {
    while (round < e.round) {
      assert.deepEqual(s.history[round - 1].hp, health);
      round++;
      health = [100, 100];
    }
    assert.ok(e.frame >= previous && e.frame <= s.frame);
    assert.equal(e.damage, damage[e.move][e.type]);
    const defender = 1 - e.attacker;
    health[defender] = Math.max(0, health[defender] - e.damage);
    assert.equal(e.hp, health[defender]);
    previous = e.frame;
  }
  for (const [i, r] of s.history.entries()) {
    assert.equal(r.round, i + 1);
    const [a, b] = r.hp;
    const winner = a === b ? -1 : a > b ? 0 : 1;
    assert.equal(winner, r.winner);
    if (r.reason === 'ko') assert.ok(a === 0 || b === 0);
    if (winner !== -1) score[winner]++;
  }
  assert.deepEqual(s.score, score);
  assert.deepEqual(s.hp, health);
}
function replay(item) {
  const s = B.replay(item);
  assert.equal(s.frame, item.frames);
  assert.deepEqual(s.score, item.endScore);
  assert.deepEqual(s.hp, item.endHP);
  assert.equal(s.outcome, item.outcome);
  check(s);
  return { id: item.id, changes: item.keys.length, ...s };
}
function run() {
  const rows = cases.map(replay);
  const find = (key) => rows.find((r) => r.id === key);
  assert.equal(find('wait').outcome, 1);
  for (const id of ['intercept', 'rush']) assert.equal(find(id).outcome, 0);
  for (const [id, type, hp] of [
    ['direct', 'hit', 75],
    ['block', 'block', 96],
    ['parry', 'parry', 100],
  ]) {
    const s = find(id);
    assert.equal(s.events[0].frame, 47);
    assert.equal(s.events[0].type, type);
    assert.equal(s.hp[0], hp);
  }
  assert.equal(find('break').events[1].type, 'break');
  // 反例仅在内存内使用。错误输入、超长记录和篡改的结算必须各自被对应检查拒绝。
  assert.throws(() => B.replay({ ...cases[0], frames: cases[0].frames + 1 }), /多余输入/);
  assert.throws(
    () =>
      B.replay({
        ...cases[1],
        keys: [
          [3, 4],
          [1, 16],
        ],
      }),
    /输入顺序/,
  );
  const bad = structuredClone(find('intercept'));
  bad.events[0].damage++;
  assert.throws(() => check(bad), assert.AssertionError);
  if (fs.existsSync(expected)) assert.deepEqual(rows, JSON.parse(fs.readFileSync(expected, 'utf8')));
  fs.mkdirSync(out, { recursive: true });
  fs.writeFileSync(path.join(out, 'replay.json'), JSON.stringify(rows, null, 2) + '\n');
  const sum = (fn) => rows.reduce((a, r) => a + fn(r), 0);
  console.log(
    'PASS',
    rows.length,
    'cases',
    sum((r) => r.frame),
    'ticks',
    sum((r) => r.changes),
    'input changes',
    sum((r) => r.events.length),
    'contacts and 3 rejected samples',
  );
}
if (require.main === module) run();
module.exports = { check, replay };
