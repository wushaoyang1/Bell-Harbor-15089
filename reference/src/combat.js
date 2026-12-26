// 60 Hz 确定性战斗内核。逻辑坐标与显示尺寸解耦，重放时只需要每帧的输入位和初始配置。
// 坐标由左至右 0..1280，角色位置表示双脚之间的地面中心，攻击框和受击框均由同一份数据生成。
(function (B) {
  'use strict';
  const K = { left: 1, right: 2, jab: 4, drive: 8, guard: 16 };
  const MOVES = {
    jab: {
      title: '轻拳',
      start: 6,
      active: 3,
      recover: 12,
      reach: 163,
      top: 173,
      bottom: 118,
      power: 11,
      chip: 1,
      wear: 17,
      stun: 14,
      shove: 21,
      stop: 4,
    },
    drive: {
      title: '重拳',
      start: 16,
      active: 5,
      recover: 24,
      reach: 218,
      top: 194,
      bottom: 112,
      power: 25,
      chip: 4,
      wear: 36,
      stun: 25,
      shove: 49,
      stop: 7,
    },
  };
  const total = (m) => m.start + m.active + m.recover;
  const cap = (n, a, b) => Math.max(a, Math.min(n, b));
  const duration = 45 * 60;
  const gap = 144,
    edge = 110;
  function fighter(id, x) {
    return {
      id,
      x,
      face: id === 0 ? 1 : -1,
      hp: 100,
      shield: 60,
      age: 0,
      state: 'idle',
      held: 0,
      spent: false,
      stun: 0,
      cool: 0,
      regen: 0,
      pace: 0,
      velocity: 0,
      recoil: 0,
      guardAge: 0,
      perfect: false,
      walked: 0,
    };
  }
  function startPair(close = false) {
    const sep = close ? 100 : 244;
    return [fighter(0, 640 - sep), fighter(1, 640 + sep)];
  }
  function phase(f) {
    const m = MOVES[f.state];
    if (!m) return f.state;
    if (f.age < m.start) return 'wind';
    if (f.age < m.start + m.active) return 'live';
    return 'return';
  }
  function body(f) {
    return { left: f.x - 48, right: f.x + 48, top: 237, bottom: 16 };
  }
  function strike(f) {
    const m = MOVES[f.state];
    if (!m || phase(f) !== 'live' || f.spent) return null;
    const x = f.x + f.face * 78,
      y = f.x + f.face * m.reach;
    return { left: Math.min(x, y), right: Math.max(x, y), top: m.top, bottom: m.bottom };
  }
  const overlaps = (a, b) =>
    !!a && a.left <= b.right && a.right >= b.left && a.top >= b.bottom && a.bottom <= b.top;
  function status(f, key) {
    f.state = key;
    f.age = 0;
    f.velocity = 0;
    f.perfect = false;
  }
  function stun(f, key, ticks, push) {
    status(f, key);
    f.stun = ticks;
    f.recoil = push;
    f.regen = Math.max(55, f.regen);
  }
  // 保持地面次序。若一方靠墙，则另一方承担剩下的位移，不能挤到墙外或穿身。
  function constrain(a, b) {
    a.x = cap(a.x, edge, 1280 - edge);
    b.x = cap(b.x, edge, 1280 - edge);
    if (b.x - a.x >= gap) return;
    const mid = cap((a.x + b.x) / 2, edge + gap / 2, 1280 - edge - gap / 2);
    a.x = mid - gap / 2;
    b.x = mid + gap / 2;
  }
  // 举盾窗口只在自由状态重新按下时打开。持续按住、格挡硬直结束和无效连按都不续期。
  function command(f, mask) {
    const pressed = mask & ~f.held;
    f.held = mask;
    f.age++;
    if (f.cool > 0) f.cool--;
    if (f.regen > 0) f.regen--;
    if (f.stun > 0) {
      f.stun--;
      // 位移分摊到硬直的前几拍。使用剩余量控制末段，避免长期漂移。
      const dx =
        Math.sign(f.recoil) * Math.min(Math.abs(f.recoil), Math.max(1, Math.ceil(Math.abs(f.recoil) * 0.34)));
      f.x += dx;
      f.recoil -= dx;
      if (f.stun) return;
      f.x += f.recoil;
      f.recoil = 0;
      if (f.state === 'break') f.shield = 36;
      status(f, 'idle');
    }
    if (MOVES[f.state]) {
      if (f.age < total(MOVES[f.state])) return;
      status(f, 'idle');
      f.spent = false;
    }
    if (mask & K.guard) {
      if (f.state !== 'guard') {
        status(f, 'guard');
        f.perfect = !!(pressed & K.guard) && !f.cool;
        if (f.perfect) f.cool = 36;
      }
      f.guardAge = f.age;
      return;
    }
    if (f.state === 'guard') status(f, 'idle');
    if (pressed & (K.jab | K.drive)) {
      status(f, pressed & K.drive ? 'drive' : 'jab');
      f.spent = false;
      return;
    }
    const dx = (mask & K.right ? 1 : 0) - (mask & K.left ? 1 : 0);
    const key = dx ? 'walk' : 'idle';
    if (f.state !== key) status(f, key);
    f.velocity = dx * (dx === f.face ? 4.6 : 3.8);
    f.x += f.velocity;
    if (!f.regen) f.shield = Math.min(60, f.shield + 0.36);
  }
  function contact(a, b) {
    const hit = strike(a);
    if (!overlaps(hit, body(b))) return null;
    const key = a.state,
      move = MOVES[key];
    const guarded = b.state === 'guard';
    const parried = guarded && b.perfect && b.age < 5;
    const broken = guarded && !parried && b.shield <= move.wear;
    const type = parried ? 'parry' : broken ? 'break' : guarded ? 'block' : 'hit';
    return {
      type,
      source: a.id,
      target: b.id,
      key,
      damage: parried ? 0 : broken ? Math.ceil(move.power * 0.7) : guarded ? move.chip : move.power,
      x: b.x - a.face * 45,
      y: (move.top + move.bottom) / 2,
      box: hit,
      freeze: parried ? 8 : guarded ? 4 : move.stop,
    };
  }
  function resolve(pair, e) {
    const a = pair[e.source],
      b = pair[e.target],
      m = MOVES[e.key];
    a.spent = true;
    b.hp = Math.max(0, b.hp - e.damage);
    if (e.type === 'parry') {
      stun(a, 'parried', 31, -a.face * 25);
      b.shield = Math.min(60, b.shield + 10);
      status(b, 'counter');
      b.stun = 4;
    } else if (e.type === 'break') {
      b.shield = 0;
      stun(b, 'break', 47, a.face * 28);
    } else if (e.type === 'block') {
      b.shield = Math.max(0, b.shield - m.wear);
      stun(b, 'block', 10, a.face * 10);
    } else stun(b, 'hurt', m.stun, a.face * m.shove);
  }
  // 同一拍先收集双方命中意图，再一起结算。避免先处理的一方永远在相互命中时占优。
  function exchange(pair, inputs) {
    const before = pair.map((f) => f.x);
    pair.forEach((f, i) => command(f, inputs[i]));
    constrain(...pair);
    for (const [i, f] of pair.entries()) {
      if (f.state === 'walk') f.walked += (f.x - before[i]) * f.face;
    }
    const events = pair.map((a, i) => contact(a, pair[1 - i])).filter(Boolean);
    for (const e of events) resolve(pair, e);
    return events;
  }
  Object.assign(B, {
    K,
    MOVES,
    total,
    cap,
    duration,
    edge,
    gap,
    startPair,
    phase,
    body,
    strike,
    overlaps,
    exchange,
  });
})((globalThis.Bells = globalThis.Bells || {}));
