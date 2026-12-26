// 核对画面里最容易与玩法脱节的部分。姿态计算不访问 DOM，可在 Node 下直接读取端点。
'use strict';
const test = require('node:test'),
  assert = require('node:assert/strict');
for (const f of ['draw', 'pose']) require('../shared/' + f);
for (const f of ['combat', 'opponent', 'match']) require('../reference/src/' + f);
const { Bells: B, BellArt: A } = globalThis;
test('有效攻击时拳套外沿与真实判定前缘误差不超过两像素', () => {
  for (const [id, f] of B.startPair(true).entries())
    for (const [name, move] of Object.entries(B.MOVES)) {
      for (let j = 0; j < B.total(move); j++) {
        f.state = name;
        f.age = j;
        const p = A.pose(f, j, move);
        const hit = B.strike(f);
        if (j < move.start || j >= move.start + move.active) {
          assert.equal(hit, null);
          continue;
        }
        const front = id ? hit.left : hit.right;
        assert.ok(Math.abs(front - (f.x + f.face * (p.lead[0] + 34))) <= 2);
        assert.ok(-p.lead[1] >= hit.bottom && -p.lead[1] <= hit.top);
      }
    }
});
test('落地脚不会随角色一起向前滑，向前后退都核验', () => {
  for (const f of B.startPair())
    for (const dir of [-1, 1]) {
      let checked = 0;
      for (let n = 0; n < 216; n++) {
        f.state = 'walk';
        f.walked = n * dir;
        const p = A.pose(f, n);
        f.walked += dir;
        const q = A.pose(f, n + 1);
        for (const name of ['front', 'rear']) {
          if (Math.abs(p[name][1]) > 0.0001 || Math.abs(q[name][1]) > 0.0001) continue;
          const delta = q[name][0] - p[name][0] + dir;
          assert.ok(Math.abs(delta) < 1e-6);
          checked++;
        }
      }
      assert.ok(checked >= 212);
    }
});
test('近身边界、两种攻击、跪倒与格挡均有有限坐标', () => {
  const f = B.startPair()[0];
  for (const state of ['guard', 'counter', 'block', 'break', 'jab', 'drive', 'hurt', 'idle', 'parried']) {
    f.state = state;
    for (let i = 0; i < 50; i++) {
      f.age = i;
      const p = A.pose(f, i, B.MOVES[state], i / 49);
      assert.ok(
        Object.values(p)
          .flat()
          .every((x) => typeof x === 'boolean' || Number.isFinite(x)),
      );
    }
  }
});
