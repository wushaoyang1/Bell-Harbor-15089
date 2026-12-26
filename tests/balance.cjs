// 可复验的机械操作对照。策略只读取当前画面可观察的站位和动作，结果不能代表真人胜率。
'use strict';
const fs = require('node:fs'),
  path = require('node:path');
const assert = require('node:assert/strict');
for (const f of ['combat', 'opponent', 'match']) require('../reference/src/' + f + '.js');
const B = globalThis.Bells;
const { K } = B;
function run(mode, seed, fn) {
  const s = B.battle(mode, seed);
  while (s.frame < 16000 && s.phase !== 'finished') B.tick(s, fn(s));
  return s;
}
const tactics = {
  idle: () => 0,
  heavy: (s) => (s.frame % 18 === 0 ? K.drive : K.right),
  spam: (s) => (s.frame % 10 === 0 ? K.jab : K.right),
  attack: (s) => {
    const [a, b] = s.pair,
      d = b.x - a.x;
    if (a.stun || B.MOVES[a.state]) return 0;
    if (d > 246) return K.right;
    if (b.state === 'drive' && b.age > 11) return K.guard;
    if (b.state === 'guard') return K.drive;
    if (d > 201) return K.drive;
    return K.jab;
  },
  counter: (s) => {
    const [a, b] = s.pair,
      d = b.x - a.x;
    if (a.stun || B.MOVES[a.state]) return 0;
    if (d > 246) return K.right;
    if (b.state === 'drive' && b.age > 11 && b.age < 18) return K.guard;
    if (b.state === 'jab' && b.age > 2 && b.age < 9) return K.guard;
    if (b.state === 'guard' || b.stun > 14 || d > 201) return K.drive;
    return K.jab;
  },
};
function runAll() {
  const result = [];
  for (const mode of ['standard', 'expert'])
    for (const name of ['idle', 'heavy', 'spam', 'counter']) {
      const wins = [];
      for (let seed = 3701; seed <= 3724; seed++) {
        const s = run(mode, seed, tactics[name]);
        assert.equal(s.phase, 'finished');
        if (!s.outcome) wins.push(seed);
      }
      result.push({ mode, strategy: name, seedFirst: 3701, seedLast: 3724, wins });
      console.log(mode, name, wins.length, 'of 24');
    }
  const folder = path.join(__dirname, '../test-output');
  fs.mkdirSync(folder, { recursive: true });
  fs.writeFileSync(path.join(folder, 'balance.json'), JSON.stringify(result, null, 2) + '\n');
  assert.deepEqual(result, require('../evidence/balance.json'));
  console.log('PASS 192 automated match comparisons');
}
if (require.main === module) runAll();
