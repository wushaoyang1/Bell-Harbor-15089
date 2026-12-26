// 比赛状态、回合与重放。frame 记录已经执行的固定帧数，而不是浏览器绘制次数。
(function (B) {
  'use strict';
  const { cap, duration } = B;
  const modes = ['dummy', 'drill', 'standard', 'expert'];
  function battle(mode = 'standard', seed = 3701) {
    if (!modes.includes(mode) || !Number.isInteger(seed)) throw Error('未知模式或种子');
    const s = {
      mode,
      seed,
      practice: ['dummy', 'drill'].includes(mode),
      frame: 0,
      round: 1,
      score: [0, 0],
      outcome: -1,
      tally: [0, 0],
      history: [],
      events: [],
      last: [],
      flash: 0,
      log: [],
      mask: 0,
    };
    newRound(s);
    return s;
  }
  function newRound(s) {
    s.pair = B.startPair(s.practice);
    s.brain = B.pilot(s.mode, s.seed + s.round * 37);
    s.time = duration;
    s.freeze = 0;
    s.phase = 'fight';
    s.intermission = 0;
    s.last = [];
    s.flash = 0;
  }
  function finish(s, reason) {
    const [a, b] = s.pair;
    const winner = a.hp === b.hp ? -1 : a.hp > b.hp ? 0 : 1;
    if (winner !== -1) s.score[winner]++;
    s.history.push({ round: s.round, winner, reason, frame: s.frame, hp: [a.hp, b.hp] });
    if (s.practice || s.score.includes(2)) {
      s.outcome = winner;
      s.phase = 'finished';
    } else {
      s.phase = 'rest';
      s.intermission = 108;
    }
  }
  // 重放记录的是用户按键的变化。节拍 ID 从 1 开始，按住不重复写入。
  function tick(s, mask = 0) {
    if (s.phase === 'finished') return [];
    if (!Number.isInteger(mask) || mask < 0 || mask > 31) throw Error('非法动作位');
    s.frame++;
    if (mask !== s.mask) {
      s.log.push([s.frame, mask]);
      s.mask = mask;
    }
    if (s.phase === 'rest') {
      if (--s.intermission === 0) {
        s.round++;
        newRound(s);
        // 裁判重新开局时只继承持续输入，旧的出拳不能凭空再打一次。
        s.pair[0].held = mask;
      }
      return [];
    }
    if (!s.practice) s.time--;
    if (s.flash > 0) s.flash--;
    let events = [];
    if (s.freeze > 0) s.freeze--;
    else {
      const cpu = B.choose(s.brain, s.pair);
      events = B.exchange(s.pair, [mask, cpu]);
      if (events.length) {
        s.freeze = Math.max(...events.map((e) => e.freeze));
        s.flash = 21;
        s.last = events;
        for (const e of events) {
          if (e.type === 'hit') s.tally[e.source]++;
          s.events.push({
            frame: s.frame,
            round: s.round,
            attacker: e.source,
            type: e.type,
            move: e.key,
            damage: e.damage,
            hp: s.pair[e.target].hp,
            guard: Math.floor(s.pair[e.target].shield),
          });
        }
      }
    }
    if (s.pair.some((f) => f.hp <= 0)) finish(s, 'ko');
    else if (s.time <= 0) finish(s, 'time');
    return events;
  }
  function tape(s) {
    return { mode: s.mode, seed: s.seed, frames: s.frame, keys: s.log.map((e) => e.slice()) };
  }
  function player(data) {
    const { mode, seed, frames, keys } = data;
    if (!Number.isSafeInteger(frames) || frames < 0 || !Array.isArray(keys)) throw Error('回放长度错误');
    let last = 0;
    for (const pair of keys) {
      if (!Array.isArray(pair) || pair.length !== 2) throw Error('输入记录异常');
      const [f, mask] = pair;
      if (
        !Number.isSafeInteger(f) ||
        f <= last ||
        f > frames ||
        !Number.isInteger(mask) ||
        mask < 0 ||
        mask > 31
      )
        throw Error('输入顺序或动作错误');
      last = f;
    }
    let ptr = 0,
      held = 0;
    const game = battle(mode, seed);
    return {
      game,
      next() {
        if (game.frame >= frames) return null;
        if (game.phase === 'finished') throw Error('比赛结束仍有多余输入');
        if (keys[ptr]?.[0] === game.frame + 1) held = keys[ptr++][1];
        return tick(game, held);
      },
    };
  }
  function summary(s) {
    return {
      mode: s.mode,
      frame: s.frame,
      round: s.round,
      outcome: s.outcome,
      phase: s.phase,
      score: [...s.score],
      tally: [...s.tally],
      hp: s.pair.map((f) => f.hp),
      x: s.pair.map((f) => +f.x.toFixed(3)),
      history: s.history.map((r) => ({ ...r })),
      events: s.events.map((e) => ({ ...e })),
    };
  }
  function replay(data) {
    const p = player(data);
    while (p.next() !== null) {}
    return summary(p.game);
  }
  Object.assign(B, { battle, tick, tape, player, summary, replay });
})(globalThis.Bells);
