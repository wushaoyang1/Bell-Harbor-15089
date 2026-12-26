// 首页、手册和练习说明。每个按钮登记自己的屏幕范围，触控按下时沿用同一个动作入口。
(function (B, A) {
  'use strict';
  const {
    W,
    H,
    ink,
    white,
    gold,
    box,
    line,
    text,
    poly,
    oval,
    path,
    at,
    gradient,
    button,
    emblem,
    ready,
    robot,
  } = A;
  function poster(c) {
    // 斜切的牌面不移动碰撞坐标，仅在标题局部做排版。
    at(c, 640, 107, -0.04, () => {
      c.transform(1, 0, -0.09, 1, 0, 0);
      const mark = '铃港拳台';
      for (let i = 0; i < 5; i++)
        text(c, 0, 3 + i * 2.2, mark, 98, '#c0392d', 1000, 'center', 488, 16 - i * 1.1);
      text(c, 0, -1, mark, 98, '#e3482c', 1000, 'center', 488, 8);
      text(c, 0, -7, mark, 98, '#fff3d8', 1000, 'center', 488, 0);
      for (const s of [-1, 1]) {
        c.save();
        c.scale(s, 1);
        for (let i = 0; i < 3; i++)
          poly(
            c,
            [212, 3 + i * 12, 293 - i * 25, 3 + i * 12, 280 - i * 25, 9 + i * 12, 212, 9 + i * 12],
            gold,
            ink,
            2,
          );
        c.restore();
      }
      poly(c, [-172, 55, 172, 55, 157, 88, -156, 88], ink, ink, 2);
      text(c, 0, 72, 'B E L L    H A R B O R', 20, gold, 900);
      emblem(c, -159, 71, 0.68);
      text(c, 140, 71, '★', 16, gold);
    });
  }
  function nameTag(c, x, y, id) {
    const p = A.teams[id];
    at(c, x, y, 0, () => {
      poly(c, [-89, -17, 98, -17, 87, 17, -98, 17], ink, ink, 3);
      poly(c, [-84, -13, -27, -13, -34, 13, -91, 13], p.shell);
      text(c, -58, 0, id ? 'CPU' : '1P', 15, white, 900);
      text(c, 25, 1, p.name, 21, white, 900);
      for (let i = 0; i < 2; i++) line(c, 71 + i * 7, -8, 65 + i * 7, 8, p.hi, 3);
    });
  }
  function home(c, u) {
    const t = u.tick;
    c.drawImage(u.base, 0, 0);
    box(c, 0, 0, W, 238, 0, gradient(c, 0, 238, '#112339dd', '#2d234d55', '#34213800'));
    emblem(c, 57, 52, 0.82);
    text(c, 92, 44, '落日码头', 20, white, 900, 'left');
    text(c, 92, 67, 'DOCK  07', 13, gold, 800, 'left');
    button(c, u.buttons, 'guide', 1035, 33, 104, 42, '操作说明', 'blue', 17);
    button(c, u.buttons, 'sound', 1151, 33, 94, 42, u.muted ? '已静音' : '音效 开', 'blue', 17);
    poster(c);
    // 让双方在菜单中保持呼吸和防守架势，比赛从同一套可辨识姿势起步。
    robot(c, ready(0, 355), t);
    robot(c, ready(1, 925), t);
    nameTag(c, 355, 550, 0);
    nameTag(c, 925, 550, 1);
    at(c, 640, 396, -0.1, () => {
      poly(c, [-66, -10, 16, -12, -1, 2, 61, -6, 16, 17, -22, 16, -8, 8, -56, 5], gold, ink, 3.6);
      c.transform(1, 0, -0.16, 1, 0, 0);
      text(c, 0, 5, 'VS', 59, '#eb512e', 1000, 'center', 120, 12);
      text(c, 0, 0, 'VS', 59, white, 1000, 'center', 120, 4.5);
    });
    text(c, 51, 615, '擂台赛', 24, white, 900, 'left');
    text(c, 51, 651, '每局 45 秒 · 先赢两局', 17, '#afc3d2', 600, 'left');
    if (u.wins) text(c, 52, 680, '本机胜场  ' + u.wins, 15, gold, 700, 'left');
    button(
      c,
      u.buttons,
      'difficulty',
      298,
      612,
      191,
      58,
      u.hard ? '难度　高手 ⇄' : '难度　标准 ⇄',
      'blue',
      20,
    );
    button(c, u.buttons, 'start', 511, 603, 260, 74, '▶　开始对战', 'gold', 29);
    button(c, u.buttons, 'practice', 793, 612, 191, 58, '练习台　T', 'mint', 21);
    text(c, 1044, 619, 'A  D　移动', 16, '#afc3d2', 700, 'left');
    text(c, 1044, 650, 'J  K　轻拳 / 重拳', 16, '#afc3d2', 700, 'left');
    text(c, 1044, 681, 'L　举盾', 16, '#afc3d2', 700, 'left');
    text(c, 640, 701, '按 Enter 开始　 ·　按 H 看操作', 14, '#abbed5', 650);
  }
  function frame(c, x, y, w, h) {
    box(c, 0, 0, W, H, 0, '#071327b3');
    box(c, x, y + 8, w, h, 23, '#0f182b', ink, 3);
    box(c, x, y, w, h, 23, '#202f44', '#f6c676', 3);
    box(c, x + 8, y + 8, w - 16, h - 16, 17, null, '#516075', 1.6);
  }
  function guide(c, u) {
    frame(c, 202, 57, 876, 602);
    emblem(c, 264, 118, 0.88);
    text(c, 308, 118, '拳台手册', 34, white, 900, 'left');
    button(c, u.buttons, 'close', 960, 91, 74, 46, '关闭', 'blue', 18);
    const rows = [
      ['A  D　← →', '移动', '与对手拉开距离。重拳能打得更远，但出拳更慢。'],
      ['J　轻拳', '11 伤害', '起手 6 帧。靠近后抢先打断慢拳，松开再按才能连打。'],
      ['K　重拳', '25 伤害', '起手 16 帧。看到对手收拳或失衡，再出重拳。'],
      ['L　按住', '举盾', '挡下伤害会损耗护盾。护盾耗尽时短暂失衡。'],
      ['L　看准时机', '精准格挡', '举盾后的前 5 帧免伤并震开对手。冷却 36 帧，长按不续期。'],
      ['P　暂停', 'F 逐帧', 'F 单步后按 R 停在第 0 帧。B 看判定框，M 回入口。'],
      ['T　练习台', 'Q 换陪练', '静止靶相距 200。固定陪练第 47 帧重拳到达。'],
    ];
    for (const [i, row] of rows.entries()) {
      const y = 188 + i * 53;
      line(c, 247, y - 26, 1033, y - 26, '#465971', 1);
      text(c, 257, y, row[0], 19, gold, 900, 'left', 141);
      text(c, 418, y, row[1], 18, '#a0ebdf', 800, 'left', 105);
      text(c, 536, y, row[2], 17, white, 600, 'left', 490);
    }
    line(c, 247, 535, 1033, 535, '#526680', 1.3);
    text(
      c,
      640,
      570,
      '每秒 60 帧。每局 45 秒，时间到比较剩余耐久。和局不加分，先赢两局获胜。',
      18,
      white,
      650,
    );
    text(c, 640, 610, '手机可横屏双指操作　·　对战结束按 V 复看　·　音效开关不影响判定', 17, '#b9c9d6', 600);
  }
  function paused(c, u) {
    frame(c, 372, 116, 536, 452);
    text(c, 640, 182, u.replaying ? '回看已暂停' : '比赛暂停', 38, white, 900);
    text(c, 640, 227, '当前第 ' + u.game.frame + ' 帧　·　可单步查看动作', 18, '#c6d4dc', 600);
    button(c, u.buttons, 'resume', 410, 264, 460, 58, '继续　P', 'gold', 24);
    button(c, u.buttons, 'frame', 410, 341, 222, 56, '单步　F', 'mint', 20);
    button(c, u.buttons, 'guide', 650, 341, 220, 56, '操作说明　H', 'blue', 19);
    button(c, u.buttons, 'reset', 410, 417, 222, 56, '重新开始　R', 'blue', 19);
    button(c, u.buttons, 'menu', 650, 417, 220, 56, '返回入口　M', 'blue', 19);
    text(c, 640, 521, '逐帧观察时按 P 回到实时比赛', 17, '#bfcfdf', 650);
  }
  function result(c, u) {
    const s = u.game,
      win = s.outcome === 0;
    frame(c, 358, 101, 564, 495);
    text(c, 640, 148, u.replaying ? '回看结束' : s.practice ? '练习结束' : '擂台结算', 21, gold, 850);
    text(
      c,
      640,
      213,
      s.outcome === -1 ? '势均力敌' : win ? '红栓获胜！' : '靛锚获胜',
      47,
      win ? gold : white,
      900,
    );
    text(
      c,
      640,
      277,
      '局分　' + s.score[0] + '  ∶  ' + s.score[1] + '　　　直接命中　' + s.tally[0] + '  ∶  ' + s.tally[1],
      20,
      white,
      850,
    );
    text(
      c,
      640,
      320,
      '共 ' + s.frame + ' 帧　·　' + s.history.length + ' 局　·　' + s.log.length + ' 次输入变化',
      17,
      '#b8cbd6',
      650,
    );
    button(c, u.buttons, 'reset', 405, 359, 470, 63, '再来一场　R', 'gold', 24);
    button(c, u.buttons, 'replay', 405, 447, 227, 52, '回看　V', 'mint', 20);
    button(c, u.buttons, 'menu', 649, 447, 226, 52, '返回入口　M', 'blue', 18);
    text(
      c,
      640,
      548,
      u.replaying ? '回看仅重演原始输入，不重复记录胜场。' : '回看将按原按键和节奏再打一遍。',
      17,
      '#a8c4d8',
      600,
    );
  }
  Object.assign(B, { home, guide, paused, result });
})(globalThis.Bells, globalThis.BellArt);
