// 固定训练脚本与比赛对手。只读取上一个已完成时间步公开的站姿和距离，未传入玩家本帧指令。
(function (B) {
  'use strict';
  const { K } = B;
  function pilot(mode, seed) {
    return {
      mode,
      tick: 0,
      think: 0,
      seed: seed >>> 0,
      mask: 0,
      repeat: 0,
      last: '',
      lastFrame: -100,
      anticipate: 0,
    };
  }
  function random(brain) {
    brain.seed = (Math.imul(1664525, brain.seed) + 1013904223) >>> 0;
    return brain.seed / 4294967296;
  }
  function choose(brain, pair) {
    const [you, me] = pair;
    const dist = me.x - you.x;
    const t = brain.tick++;
    if (brain.mode === 'dummy') return 0;
    if (brain.mode === 'drill') {
      // 第 31 个可操作帧起手，第 47 帧进入有效段，下一轮先贴近到同样的距离。
      if (t % 112 === 30) return K.drive;
      return dist > 202 ? K.left : 0;
    }
    const fast = brain.mode === 'expert';
    // 只记已经露出的动作。连续使用同一招时，对手有机会在下一次起手后举盾；
    // 观察依赖上一拍的角色状态，绝不读取玩家本拍尚未执行的指令。
    if (B.MOVES[you.state] && you.age === 0) {
      brain.repeat = brain.last === you.state && t - brain.lastFrame < 100 ? brain.repeat + 1 : 1;
      brain.last = you.state;
      brain.lastFrame = t;
      const limit = fast ? 2 : 3;
      if (brain.repeat >= limit && random(brain) < (fast ? 0.84 : 0.62))
        brain.anticipate = t + (you.state === 'jab' ? 3 : 13);
    }
    if (me.stun > 0 || B.MOVES[me.state]) {
      brain.think = 0;
      return 0;
    }
    if (brain.anticipate && t === brain.anticipate && dist <= 258) {
      brain.anticipate = 0;
      brain.mask = K.guard;
      brain.think = 6;
      return K.guard;
    }
    if (brain.think-- > 0) return brain.mask;
    const roll = random(brain);
    const hold = (mask, n) => {
      brain.think = n - 1;
      brain.mask = mask;
      return mask;
    };
    if (t < 24) return hold(0, 5);
    if (you.state === 'parried' && dist <= 263) return hold(K.drive, 1);
    if (dist > 251) return hold(K.left, fast ? 10 : 14);
    if (B.phase(you) === 'wind' && roll < (fast ? 0.64 : 0.28)) return hold(K.guard, fast ? 18 : 15);
    if (dist > 202) {
      if (roll < 0.38) return hold(K.drive, 1);
      if (roll < 0.55) return hold(K.guard, 17);
      return hold(K.left, fast ? 10 : 12);
    }
    // 慢节奏更常留出可读空当；高阶对手命中后也必须按照同样的动作收招。
    if (roll < 0.19) return hold(K.right, fast ? 8 : 14);
    if (roll < 0.35) return hold(K.guard, fast ? 24 : 19);
    if (roll < (fast ? 0.39 : 0.56)) return hold(0, fast ? 6 : 19);
    return hold(roll > 0.79 ? K.drive : K.jab, 1);
  }
  Object.assign(B, { pilot, choose });
})(globalThis.Bells);
