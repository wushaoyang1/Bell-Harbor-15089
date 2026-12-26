// 战斗画面只读状态。受击框和命中帧来自同一份逻辑，调试层不会改变判定。
(function (B, A) {
  'use strict';
  const {
    ink,
    white,
    gold,
    box,
    oval,
    line,
    poly,
    text,
    at,
    gradient,
    button,
    robot,
    teams,
    emblem,
    cap,
    floor,
  } = A;
  const { K, MOVES } = B;
  function meter(c, f, score) {
    const p = teams[f.id];
    // 红方从中央方向掉血，蓝方镜像。文字在变换还原后绘制，数值永远正常朝向。
    c.save();
    if (f.id) {
      c.translate(1280, 0);
      c.scale(-1, 1);
    }
    poly(c, [20, 26, 472, 26, 554, 58, 532, 124, 18, 124], ink, ink, 4);
    box(c, 23, 30, 491, 35, 7, '#253850');
    poly(c, [21, 29, 130, 29, 145, 64, 20, 64], p.shell);
    box(c, 26, 69, 508, 30, 6, '#0b1d2e');
    if (f.hp > 0)
      box(
        c,
        30,
        73,
        (500 * f.hp) / 100,
        22,
        4,
        gradient(c, 70, 95, f.hp < 27 ? '#ffb671' : '#e2ffb7', f.hp < 27 ? '#e73d35' : '#8ae279'),
      );
    for (let j = 1; j < 10; j++) line(c, 30 + j * 50, 73, 30 + j * 50, 94, '#142538ad', 1.5);
    box(c, 83, 104, 314, 12, 4, '#07182b');
    if (f.shield > 0) box(c, 83, 105, (314 * f.shield) / 60, 10, 4, f.shield < 18 ? '#ffa553' : '#74e4e1');
    for (let j = 0; j < 2; j++) {
      const x = 497 - 34 * j;
      poly(
        c,
        [x - 11, 48, x, 37, x + 11, 48, x, 59],
        score > j ? gold : '#131f32',
        score > j ? '#ffebc3' : '#63748a',
        2,
      );
    }
    c.restore();
    text(c, f.id ? 1204 : 77, 47, f.id ? 'CPU' : '1P', 19, white, 900);
    text(c, f.id ? 1082 : 196, 46, p.name, 23, white, 900);
    text(c, f.id ? 937 : 343, 48, f.hp + ' / 100', 20, white, 900);
    text(c, f.id ? 1227 : 52, 111, '护盾', 14, '#c4deeb', 750);
    text(c, f.id ? 834 : 447, 110, Math.ceil(f.shield) + '', 15, '#b9edf0', 850);
  }
  function header(c, u) {
    const s = u.game;
    box(c, 0, 0, 1280, 162, 0, gradient(c, 0, 160, '#172436e0', '#1e243a99', '#28233200'));
    s.pair.forEach((f, i) => meter(c, f, s.score[i]));
    poly(c, [548, 11, 732, 11, 747, 36, 721, 111, 701, 123, 579, 123, 558, 111, 533, 36], '#18283e', gold, 3);
    text(c, 640, 33, u.replaying ? '按键回看' : s.practice ? '练习台' : '回合  ' + s.round, 18, gold, 900);
    text(
      c,
      640,
      71,
      s.practice ? '∞' : String(Math.ceil(s.time / 60)).padStart(2, '0'),
      49,
      s.time < 600 ? '#ff875e' : white,
      900,
    );
    const names = { dummy: '静止靶', drill: '定时重拳', standard: '标准', expert: '高手' };
    text(c, 640, 105, names[s.mode], 14, '#a1eae7', 800);
  }
  function mark(c, r, color, fill) {
    if (!r) return;
    box(c, r.left, floor - r.top, r.right - r.left, r.top - r.bottom, 0, fill, color, 2.4);
  }
  function inspect(c, s) {
    const label = {
      idle: '待机',
      walk: '移动',
      guard: '举盾',
      block: '格挡',
      break: '破盾',
      counter: '反击窗口',
      parried: '失衡',
      hurt: '受击',
      wind: '起手',
      live: '有效',
      return: '收招',
    };
    for (const f of s.pair) {
      mark(c, B.body(f), '#98ffee', '#64e8de21');
      const active = B.strike(f) || (s.freeze && s.last.find((e) => e.source === f.id)?.box);
      mark(c, active, '#ffcb42', '#ff981748');
      const move = MOVES[f.state];
      const detail = (move ? move.title + ' · ' : '') + label[B.phase(f)] + (move ? ' ' + (f.age + 1) : '');
      box(c, f.x - 79, 196, 158, 33, 8, '#122137ee', teams[f.id].hi, 1.7);
      text(c, f.x, 213, detail, 16, white, 850, 'center', 145);
    }
  }
  function impact(c, e, t) {
    const isDefense = e.type === 'parry' || e.type === 'block';
    const tone = isDefense ? '#80ffff' : e.type === 'break' ? '#f58eff' : gold;
    const x = e.x,
      y = floor - e.y,
      fade = cap(t / 21),
      r = 1 - fade;
    c.save();
    c.globalAlpha = Math.sqrt(fade);
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 + 0.5 * e.source;
      const k = (i % 2 === 0 ? 74 : 46) * (1 + r * 0.56);
      const dx = Math.cos(a),
        dy = Math.sin(a);
      line(c, x + dx * (k - 22), y + dy * (k - 22), x + dx * k, y + dy * k, tone, i % 3 === 0 ? 5 : 2.5);
    }
    if (t > 13) {
      at(c, x, y, Math.sin(e.x) * 0.4, () => {
        const star = [];
        for (let j = 0; j < 16; j++) {
          const a = (j * Math.PI) / 8,
            d = (j % 2 ? 11 : 30) * fade;
          star.push(Math.cos(a) * d, Math.sin(a) * d);
        }
        poly(c, star, white, tone, 3);
      });
    }
    const label = {
      parry: '精准格挡',
      block: '格挡',
      break: '破盾',
      hit: e.key === 'drive' ? '重击' : '击中',
    }[e.type];
    text(
      c,
      x + (e.target ? 63 : -63),
      y - 126 - r * 32,
      label + (e.damage ? '  −' + e.damage : ''),
      24,
      tone,
      900,
      'center',
      176,
      5.5,
    );
    c.restore();
  }
  function pad(c, u) {
    const active = u.mask();
    const s = u.game;
    const control = (id, x, w, title, key, style) => {
      const held = (active & K[id]) !== 0;
      button(c, u.buttons, id, x, 603 + (held ? 4 : 0), w, 78, '', held ? 'gold' : style);
      text(
        c,
        x + w / 2,
        627 + (held ? 4 : 0),
        title,
        23,
        held || ['gold', 'mint'].includes(style) ? ink : white,
        900,
      );
      text(
        c,
        x + w / 2,
        659 + (held ? 4 : 0),
        key,
        15,
        held || ['gold', 'mint'].includes(style) ? '#57432a' : '#efefdb',
        780,
      );
    };
    if (!u.replaying) {
      control('left', 30, 104, '◀', 'A  后退', 'blue');
      control('right', 145, 104, '▶', 'D  前进', 'blue');
      control('jab', 788, 136, '轻拳', 'J　快速', 'blue');
      control('drive', 940, 147, '重拳', 'K　强力', 'red');
      control('guard', 1103, 147, '举盾', 'L　防守', 'mint');
    }
    if (u.replaying) {
      text(c, 135, 633, '按键回看', 24, gold, 900);
      text(c, 135, 664, '第 ' + s.frame + ' / ' + u.tape.frames + ' 帧', 15, white);
      button(c, u.buttons, 'menu', 1016, 618, 207, 55, '回到入口　M', 'blue', 18);
    }
    const event = s.events.at(-1);
    const detail = event
      ? '第 ' +
        event.frame +
        ' 帧　' +
        ['红栓', '靛锚'][event.attacker] +
        { hit: '命中', block: '被挡', parry: '被精准格挡', break: '击破护盾' }[event.type] +
        '　−' +
        event.damage
      : '';
    const tip = s.practice
      ? s.mode === 'drill'
        ? '第 47 帧重击到达，试试在 43 帧举盾'
        : '静止靶，按 J 观察轻拳第 7 帧命中'
      : '轻拳抢先，重拳远打。看准时机按 L 格挡。';
    text(
      c,
      513,
      617,
      '第 ' + s.frame + ' 帧　·　距离 ' + Math.round(s.pair[1].x - s.pair[0].x),
      19,
      white,
      850,
    );
    text(c, 513, 652, detail || tip, 17, detail ? gold : '#c5d7e1', 700, 'center', 476);
    text(
      c,
      513,
      686,
      u.step ? 'F 单步　R 归零　P 继续　M 返回' : 'P 暂停　 B 判定框　 R 重开　 M 入口',
      15,
      '#afbed1',
      600,
    );
  }
  function actions(c, u) {
    const s = u.game;
    button(c, u.buttons, 'pause', 1157, 138, 103, 40, (u.step ? '继续' : '暂停') + ' P', 'blue', 17);
    button(c, u.buttons, 'boxes', 23, 138, 121, 40, u.boxes ? '隐藏框  B' : '判定框  B', 'blue', 17);
    if (s.practice) {
      button(c, u.buttons, 'swap', 157, 138, 162, 40, '切换陪练  Q', 'blue', 17);
      button(c, u.buttons, 'reset', 900, 138, 109, 40, '重置  R', 'blue', 17);
      button(c, u.buttons, 'frame', 1020, 138, 125, 40, '逐帧  F', 'gold', 17);
    } else if (u.step) button(c, u.buttons, 'frame', 1020, 138, 125, 40, '逐帧  F', 'gold', 17);
  }
  function arena(c, u) {
    const s = u.game;
    // 击停时仅震动背景几像素。人物和判定框保持共同的地面基准，避免整幅画面晃动。
    const n = s.freeze && !u.reduced && !u.step && !u.paused ? (s.freeze % 2 ? 2 : -2) : 0;
    c.drawImage(u.base, n - 2, 0, 1284, 720);
    // 命中停顿时，攻击方的拳套需要盖在对手护甲前。按绘制层排序，不能修改人物的逻辑顺序。
    const visible = s.pair.slice().sort((a, b) => Number(!!MOVES[a.state]) - Number(!!MOVES[b.state]));
    for (const f of visible) {
      const move = MOVES[f.state];
      const down = f.hp <= 0 ? cap((108 - s.intermission) / 21) : 0;
      robot(c, f, s.frame, move, down);
    }
    if (u.boxes) inspect(c, s);
    if (s.flash > 0) for (const event of s.last) impact(c, event, s.flash);
    header(c, u);
    pad(c, u);
    actions(c, u);
    if (s.phase === 'rest') {
      const last = s.history.at(-1);
      const who = last.winner < 0 ? '和局 · 再来一局' : teams[last.winner].name + ' 拿下一局';
      box(c, 420, 235, 440, 100, 15, '#101d33f5', gold, 3);
      text(c, 640, 273, who, 30, white, 900);
      text(c, 640, 309, '局分  ' + s.score[0] + '　∶　' + s.score[1], 19, gold, 800);
    }
  }
  Object.assign(B, { arena });
})(globalThis.Bells, globalThis.BellArt);
