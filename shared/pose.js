// 可独立预览的关节姿态。坐标以角色脚底中央为原点，向上为负值，统一按朝右绘制再整体镜像。
// 伸拳时让脚先发力，骨盆和肩随后前移。按地面位移驱动步相，向后走时支撑脚方向也随之反转。
(function (A) {
  'use strict';
  const { lerp, smooth, cap } = A;
  function idle(t) {
    const bob = Math.sin(t * 0.087);
    return {
      lift: bob * 2.4,
      hip: 0,
      chest: 3,
      lean: 0.055 + bob * 0.012,
      look: 0.02,
      turn: 0,
      front: [56, 0, 0],
      rear: [-54, 0, 0],
      lead: [70, -151 + bob * 6, -0.1],
      back: [6, -132 - bob * 4, -0.24],
      spring: 0,
      guard: 0,
      strike: 0,
      heavy: false,
      stress: 0,
    };
  }
  function walk(p, f) {
    const phase = f.walked / 108;
    // 接地半周期每前进一步脚向后移相同步长。摆动半周期抬膝并将脚送回身前。
    function foot(x, offset) {
      const t = (((phase + offset) % 1) + 1) % 1;
      if (t < 0.5) return [x + 27 - t * 108, 0, 0];
      const k = (t - 0.5) * 2,
        h = Math.sin(k * Math.PI);
      return [x - 27 + 54 * smooth(k), -h * 20, h * 0.23];
    }
    p.front = foot(51, 0);
    p.rear = foot(-51, 0.5);
    p.lift = 4 * Math.cos(phase * 4 * Math.PI);
    p.lean += f.velocity * f.face * 0.021;
    p.chest += f.velocity * f.face * 1.1;
    p.lead[0] += 8 * Math.sin(phase * Math.PI * 2);
    p.back[1] += p.lift;
  }
  function punch(p, anim, t, start, live, all) {
    const heavy = anim === 'drive';
    // 在有效段的第一帧到达攻击框的前缘。准备时压低身体，重拳有更明显的侧转和预兆。
    const pre = smooth((t + 1) / (start * 0.7)) * (1 - smooth((t - start * 0.67) / (start * 0.33)));
    const hit =
      smooth((t - (start - (heavy ? 5 : 3))) / (heavy ? 5 : 3)) *
      (1 - smooth((t - start - live + 1) / (heavy ? 13 : 7)));
    const settle = cap((all - t) / (heavy ? 14 : 7));
    p.spring = pre;
    p.strike = hit;
    p.heavy = heavy;
    p.hip = (heavy ? -18 : -8) * pre + (heavy ? 19 : 10) * hit;
    p.chest = -(heavy ? 31 : 13) * pre + (heavy ? 53 : 26) * hit;
    p.lift = (heavy ? 18 : 8) * pre + 8 * hit;
    p.lean = -0.13 * pre + (heavy ? 0.33 : 0.2) * hit;
    p.turn = heavy ? hit * 0.9 : hit * 0.48;
    p.look = 0.13 * pre - 0.15 * hit;
    p.rear[1] = -hit * 5;
    p.rear[2] = hit * 0.16;
    p.front[0] += settle * (heavy ? 20 : 10) * (hit + pre * 0.3);
    p.lead = [
      70 - pre * (heavy ? 55 : 21) + hit * (heavy ? 113 : 60),
      -149 + pre * (heavy ? 46 : 11) - hit * (heavy ? 6 : -3),
      -0.16 + 0.16 * hit + 0.43 * pre,
    ];
    p.back = [5 + hit * 18 - pre * 12, -136 - 21 * hit + pre * 17, -0.35];
  }
  function defense(p, f) {
    const impact = f.state === 'block' ? 1 - smooth(f.age / 10) : 0;
    const counter = f.state === 'counter';
    p.lift = 10 + impact * 8;
    p.chest = -7 - impact * 12;
    p.hip = -7;
    p.lean = -0.04 - impact * 0.19;
    p.guard = 1;
    p.look = 0.12;
    p.lead = [69 - impact * 13 + (counter ? 9 : 0), -191 + impact * 8, -0.74];
    p.back = [29 - impact * 10, -151 + impact * 8, -0.7];
  }
  function damage(p, f) {
    const weak = f.state === 'break' || f.state === 'parried';
    const t = weak ? 1 - smooth(f.age / (f.state === 'break' ? 44 : 30)) : 1 - smooth(f.age / 15);
    p.lift = weak ? t * 20 : t * 9;
    p.hip = -9 * t;
    p.chest = -32 * t;
    p.lean = -t * (weak ? 0.28 : 0.45);
    p.look = -0.29 * t;
    p.stress = t;
    p.lead = [64 - t * 13, -151 + (weak ? 74 : 40) * t, 0.52 * t];
    p.back = [6 - 60 * t, -135 + (weak ? 53 : 12) * t, 0.12 * t];
    p.front[1] = -15 * t;
  }
  function pose(f, t, config, fall = 0) {
    const p = idle(t + f.id * 21);
    if (f.state === 'walk') walk(p, f);
    if (f.state === 'jab' || f.state === 'drive')
      punch(p, f.state, f.age, config.start, config.active, config.start + config.active + config.recover);
    if (['guard', 'block', 'counter'].includes(f.state)) defense(p, f);
    if (['break', 'parried', 'hurt'].includes(f.state)) damage(p, f);
    // 跪倒时支撑腿收在身前，另一侧膝盖落地，头部前倾。保持脚底锚点。
    if (fall) {
      const k = smooth(fall);
      p.lift = lerp(p.lift, 64, k);
      p.hip = lerp(p.hip, -16, k);
      p.chest = lerp(p.chest, 12, k);
      p.lean = lerp(p.lean, 0.4, k);
      p.look = 0.33 * k;
      p.front = [62, 0, 0];
      p.rear = [-62, -1, 0.18];
      p.stress = k;
      p.lead = [82, -41, 0.28];
      p.back = [-55, -43, 0.35];
    }
    return p;
  }
  // 两段机械臂以端点和弧高确定肘部。端点拉远时弧度变小，肘部始终位于肩下。
  function bend(a, b, extension, depth, side = 1) {
    const dx = b[0] - a[0],
      dy = b[1] - a[1];
    const d = Math.max(0.001, Math.hypot(dx, dy));
    const sag = Math.min(depth, Math.sqrt(Math.max(0, extension * extension - d * d * 0.25))) * side;
    return [(a[0] + b[0]) * 0.5 - (dy / d) * sag, (a[1] + b[1]) * 0.5 + (dx / d) * sag];
  }
  Object.assign(A, { pose, bend });
})(globalThis.BellArt);
