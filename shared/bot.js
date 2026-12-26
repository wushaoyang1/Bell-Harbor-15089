// 角色由同一局部坐标系里的面甲、液压杆、装甲和拳套绘制。关节由 pose.js 提供，左右角色共享碰撞尺度。
(function (A) {
  'use strict';
  const { ink, white, gold, floor, gradient, box, oval, line, poly, path, text, at, pose, bend, cap } = A;
  const teams = [
    {
      red: true,
      name: '红栓',
      shell: '#ef5037',
      hi: '#ff9960',
      rim: '#9b292b',
      panel: '#fff2c9',
      dark: '#792332',
      lens: '#62f6ed',
      light: '#ffeea1',
      boot: '#433044',
      flare: '#ffbe54',
    },
    {
      red: false,
      name: '靛锚',
      shell: '#227eaa',
      hi: '#65d8e2',
      rim: '#22507b',
      panel: '#eed48c',
      dark: '#1f3c61',
      lens: '#ffe280',
      light: '#b3f7fb',
      boot: '#233653',
      flare: '#5adfed',
    },
  ];
  function rivet(c, x, y, r = 5) {
    oval(c, x, y, r, r, '#748597', ink, 2);
    line(c, x - r * 0.42, y - r * 0.24, x + r * 0.33, y - r * 0.24, '#f1e8cf', 1.6);
  }
  function joint(c, p, r) {
    oval(c, ...p, r, r, '#58677a', ink, 4);
    oval(c, ...p, r * 0.56, r * 0.56, '#29354b', ink, 1.7);
    rivet(c, ...p, r * 0.29);
  }
  // 在两关节间画活塞。先画后段再画前段，避免机械臂在出拳时割断身体外轮廓。
  function piston(c, a, b, w, p, painted) {
    const len = Math.hypot(b[0] - a[0], b[1] - a[1]);
    at(c, ...a, Math.atan2(b[1] - a[1], b[0] - a[0]), () => {
      box(c, 0, -w * 0.32, len, w * 0.64, w * 0.16, '#99adba', ink, 4);
      line(c, 4, -w * 0.1, len - 3, -w * 0.1, '#fbf3dc', 3);
      const shell = painted ? p.shell : '#45546b';
      box(c, 3, -w * 0.46, len * 0.63, w * 0.92, 6, shell, ink, 3.4);
      box(c, 6, -w * 0.39, Math.max(2, len * 0.63 - 8), w * 0.18, 2, painted ? p.hi : '#728299');
      line(c, len * 0.49, -w * 0.38, len * 0.49, w * 0.38, ink, 2.7);
    });
  }
  function leg(c, hip, foot, p, front, drop) {
    const ankle = [foot[0], foot[1] - 17];
    // 从髋到踝的垂线指向负 X，要取反，才会向面对的方向屈膝。
    const knee = bend(hip, ankle, 54, front ? 27 : 24, -1);
    if (!front) knee[0] -= 5;
    // 卸力时后膝接地，前脚保持平稳。
    if (!front && drop > 0) {
      knee[0] += drop * 8;
      knee[1] = Math.min(-11, knee[1] + drop * 20);
    }
    piston(c, hip, knee, 31, p, false);
    joint(c, knee, 15);
    piston(c, ankle, knee, 32, p, true);
    at(c, foot[0], foot[1] - 12, foot[2], () => {
      path(c, 'M-26 8V-5Q-25-15-15-16H4Q11-16 17-10L29-6Q36-4 35 7Z', front ? p.shell : p.rim, ink, 4);
      box(c, -27, 4, 63, 9, 4, p.boot, ink, 3);
      line(c, -16, -12, 1, -12, front ? p.hi : p.shell, 3.4);
      line(c, 15, -6, 27, -2, p.panel, 4);
      rivet(c, -13, -3, 4);
      for (let j = 0; j < 3; j++) line(c, 2 + j * 7, 7, 2 + j * 7, 10, '#89919c', 2);
    });
  }
  function glove(c, hand, p, lit, near) {
    const [x, y, rot] = hand;
    at(c, x, y, rot, () => {
      if (lit > 0.2) {
        oval(c, 4, 0, 41 + lit * 5, 39 + lit * 5, p.flare + '54');
        for (let i = 0; i < 3; i++) line(c, -23 + i * 4, -41, -34 + i * 6, -47 - lit * 7, p.light, 2.6);
      }
      // 拳套前缘约在腕部坐标右侧 34 px，与战斗框的伸展量一致。
      box(c, -39, -20, 34, 41, 9, p.panel, ink, 4);
      box(c, -36, -18, 8, 37, 3, p.boot);
      path(
        c,
        'M-24-14Q-24-29-9-32Q6-37 21-30Q34-24 34-8V11Q33 26 20 30Q2 35-13 30L-22 21Z',
        gradient(c, -32, 28, p.hi, p.shell, p.shell, p.rim),
        ink,
        4.3,
      );
      path(c, 'M-19-18Q-9-31 8-28L15-26', null, lit > 0.35 ? white : '#fff0bf', 4.6);
      path(c, 'M8 21Q23 17 29 12M26-16L27-4', null, p.dark, 2.4);
      path(c, 'M-22 4Q-16-5-4 1L11 10Q14 16 8 24L-8 27Q-23 25-22 15Z', near ? p.shell : p.rim, ink, 3.2);
      line(c, -14, 7, 0, 11, p.hi, 2.5);
      if (near) poly(c, [-8, -17, 6, -17, 1, -10, 10, -10, -4, 0, 0, -7, -13, -7], p.panel);
      if (lit > 0.65) oval(c, 9, -22, 5, 3, white);
    });
  }
  function arm(c, shoulder, hand, p, lit, near) {
    const wrist = [hand[0] - 14, hand[1] + 7];
    // 手靠近肩时弯肘朝下。用绝对横向跨度计算，避免腕部越过肩后肘关节突然反跳。
    const elbow = [];
    const length = Math.hypot(wrist[0] - shoulder[0], wrist[1] - shoulder[1]);
    const slack = Math.sqrt(Math.max(0, 64 * 64 - length * length * 0.25));
    elbow[0] = (shoulder[0] + wrist[0]) * 0.5 - (near ? 20 : 30) * cap(slack / 44);
    elbow[1] = (shoulder[1] + wrist[1]) * 0.5 + Math.min(slack, 52);
    piston(c, shoulder, elbow, 30, p, true);
    joint(c, elbow, 14);
    piston(c, elbow, wrist, 28, p, false);
    glove(c, hand, p, lit, near);
  }
  function torso(c, p, q) {
    at(c, q.chest, -139 + q.lift, q.lean, () => {
      box(c, -32, -49, 66, 38, 8, '#4c5b6f', ink, 4);
      path(
        c,
        'M-45-24Q-44-37-27-37H27Q46-35 46-19L35 26L17 37H-25L-40 23Z',
        gradient(c, -37, 36, p.hi, p.shell, p.rim),
        ink,
        4.8,
      );
      path(c, 'M-28-25L35-25L26 7L6 22L-18 10Z', p.panel, ink, 3);
      if (p.red) poly(c, [-4, -19, 16, -19, 7, -8, 20, -8, -2, 12, 1, 0, -12, 0], p.rim);
      else {
        oval(c, 4, -14, 4, 4, null, p.dark, 3);
        line(c, 4, -8, 4, 8, p.dark, 4);
        line(c, -5, -4, 13, -4, p.dark, 3);
        path(c, 'M-8 1Q3 17 16 1', null, p.dark, 3);
      }
      for (let i = 0; i < 3; i++) line(c, -23 + i * 10, 22, -17 + i * 10, 22, ink, 3.5);
      rivet(c, -30, -12, 4.1);
      rivet(c, 32, -14, 4.1);
    });
  }
  function helmet(c, p, q, f, t) {
    const x = q.chest + q.lean * 22 + 6,
      y = -211 + q.lift;
    at(c, x, y, q.look, () => {
      if (p.red) {
        line(c, -29, -25, -38, -52, ink, 4.6);
        oval(c, -38, -53, 7, 7, gold, ink, 3);
      } else {
        poly(c, [-35, -17, -53, -48, -22, -37, 12, -43, 3, -22], p.panel, ink, 4);
        line(c, -39, -39, -31, -27, p.hi, 3.2);
      }
      box(c, -47, -38, 94, 78, 23, p.dark, ink, 5);
      box(c, -43, -39, 92, 69, 22, gradient(c, -40, 29, p.hi, p.shell, p.rim), ink, 3.5);
      box(c, -29, -32, 59, 8, 4, p.hi);
      line(c, -26, -33, -6, -33, p.light, 4);
      if (p.red) box(c, 5, -39, 13, 19, 3, p.panel, ink, 2.7);
      else line(c, -6, -29, 30, -29, p.panel, 4);
      box(c, -27, -20, 78, 45, 13, p.panel, ink, 3.7);
      box(c, -22, -15, 69, 34, 10, '#122339', ink, 1.6);
      path(c, 'M-18-7Q-18-12-12-12H17L5 8H-18Z', '#254257');
      const blink = t % 175 > 169;
      for (const i of [-5, 28]) {
        if (q.stress > 0.33) {
          line(c, i - 5, -4, i + 5, 8, p.lens, 3.5);
          line(c, i + 5, -4, i - 5, 8, p.lens, 3.5);
        } else if (blink) line(c, i - 6, 3, i + 6, 3, p.lens, 3.3);
        else {
          box(c, i - 5, -7, 11, 19, 4, p.lens);
          box(c, i - 3, -5, 5, 8, 2, white);
          poly(c, [i - 9, -10, i + 10, -10, i + 10, -2], ink);
        }
      }
      box(c, -53, -15, 22, 35, 8, p.boot, ink, 3);
      box(c, -49, -11, 10, 27, 5, p.panel, ink, 2);
      for (let j = 0; j < 3; j++) line(c, 1 + j * 9, 30, 6 + j * 9, 30, ink, 3.2);
    });
  }
  function robot(c, f, t, move, fall = 0) {
    const p = teams[f.id],
      q = pose(f, t, move, fall);
    const hip = [q.hip, -95 + q.lift];
    const far = [q.chest + 18, -154 + q.lift],
      near = [q.chest - 33 + q.turn * 26, -151 + q.lift];
    c.save();
    c.translate(f.x, floor);
    c.scale(f.face, 1);
    oval(c, 0, 1, 108, 14, '#39233860');
    oval(c, 0, 1, 80, 9, '#291d2f62');
    leg(c, [hip[0] - 21, hip[1]], q.rear, p, false, fall);
    leg(c, [hip[0] + 20, hip[1]], q.front, p, true, fall);
    box(c, hip[0] - 32, hip[1] - 15, 64, 27, 10, p.boot, ink, 4);
    for (let i = 0; i < 3; i++) box(c, hip[0] - 25, hip[1] - 22 + i * 9, 51, 5, 2, '#778398', ink, 1.5);
    // 重击由后侧拳挥出，临近身体的一侧负责护头。前后层次不因动画阶段突然交换。
    if (q.strike > 0.2) {
      // 拳风跟随腕部的实际位置，起手时没有提前命中提示。
      for (let i = 0; i < 3; i++) {
        const y = q.lead[1] - 24 + i * 17;
        line(c, q.lead[0] - 79 - i * 7, y + 4, q.lead[0] - 30, y, p.light + 'cc', 2.8);
      }
    }
    arm(c, far, q.lead, p, q.heavy ? q.spring : 0, false);
    torso(c, p, q);
    helmet(c, p, q, f, t);
    oval(c, ...near, 22, 22, p.rim, ink, 4);
    oval(c, near[0] - 2, near[1] - 3, 17, 16, p.shell, ink, 2);
    oval(c, near[0] - 2, near[1] - 4, 10, 10, p.panel, ink, 2);
    rivet(c, near[0] - 2, near[1] - 4, 5);
    // 拳套处于观众和肩部之间，回防时应遮住肩甲，不能被肩轴压在后面。
    arm(c, near, q.back, p, 0, true);
    rivet(c, near[0] - 2, near[1] - 4, 5);
    if (q.guard) {
      path(c, 'M89 -231Q124 -183 92 -118', null, '#e3ffffc9', 3.6);
      path(c, 'M99 -225Q126 -181 103 -130', null, p.lens, 2.6);
    }
    if (f.state === 'break' || f.state === 'parried') {
      for (let j = 0; j < 3; j++) {
        const z = t * 0.1 + j * 2.1;
        text(c, Math.cos(z) * 47, -264 + Math.sin(z) * 9 + q.lift, '✦', 19, gold, 800, 'center', 24, 3);
      }
    }
    c.restore();
  }
  Object.assign(A, { teams, robot });
})(globalThis.BellArt);
