// 起点只有角色架势、擂台背景和控制按钮。没有碰撞、生命值、对手、比赛或解法。
(function (A) {
  'use strict';
  const { text, button, ready, robot, white, gold, box } = A;
  const poses = [
    ['待机', 'idle'],
    ['起手', 'jab', 3],
    ['伸展', 'drive', 16],
    ['举盾', 'guard'],
    ['受击', 'hurt', 1],
  ];
  A.mount((c) => {
    const stage = A.quay();
    let index = 0,
      time = 0,
      moving = true;
    function select(key) {
      if (key === 'play') moving = !moving;
      if (key === 'prev' || key === 'next')
        index = (index + (key === 'prev' ? -1 : 1) + poses.length) % poses.length;
    }
    document.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      select({ ArrowLeft: 'prev', ArrowRight: 'next', Space: 'play' }[e.code]);
    });
    for (const el of document.querySelectorAll('[data-key]')) el.onclick = () => select(el.dataset.key);
    const u = {
      buttons: [],
      down(_, x, y) {
        select(A.hit(u.buttons, x, y)?.id);
      },
      up() {},
      paint(ms) {
        if (moving) time += ms * 0.06;
        c.drawImage(stage, 0, 0);
        box(c, 0, 0, 1280, 107, 0, '#101b32e8');
        text(c, 55, 55, '铃港拳台　/　起始工程', 36, white, 900, 'left');
        text(c, 1220, 55, '素材预览　·　按 ← → 切换架势', 22, gold, 800, 'right');
        const [title, key, age] = poses[index];
        for (const id of [0, 1]) {
          const staticPose = { start: 16, active: 5, recover: 24 };
          robot(c, ready(id, id ? 933 : 347, key, age || 0), time, staticPose);
        }
        text(c, 640, 339, title, 42, white, 900, 'center', 250, 6);
        u.buttons.length = 0;
        button(c, u.buttons, 'prev', 239, 612, 202, 62, '←　上一动作', 'blue', 22);
        button(
          c,
          u.buttons,
          'play',
          478,
          612,
          324,
          62,
          moving ? '暂停预览　空格' : '继续预览　空格',
          'gold',
          22,
        );
        button(c, u.buttons, 'next', 839, 612, 202, 62, '下一动作　→', 'blue', 22);
        document.getElementById('readout').textContent = title;
      },
    };
    return u;
  });
})(globalThis.BellArt);
