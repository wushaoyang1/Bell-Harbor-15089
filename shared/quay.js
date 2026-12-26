// 远港与拳台。天空、起重机、海面和木地板一次绘制即可；局内只重绘角色、飘旗和信号。
(function (A) {
  'use strict';
  const { W, H, floor, ink, white, gold, gradient, box, oval, line, poly, path, text, at, seed, sheet } = A;
  function clouds(c, rnd) {
    for (let i = 0; i < 27; i++) {
      const x = rnd() * W,
        y = 32 + rnd() * 202,
        w = 28 + rnd() * 126;
      c.save();
      c.translate(x, y);
      c.scale(w / 92, w / 95);
      const colors = ['#ffe6b6a9', '#ffd08eae', '#fc816887'];
      path(
        c,
        'M-90 0Q-65 -3 -46 -2Q-39 -15 -21 -11Q-6 -39 23 -17Q33 -12 34 -7Q60 -7 74 0L98 2L57 5H-82Z',
        colors[i % 3],
      );
      line(c, -57, 10, 20, 10, '#fff1c7ba', 1.9);
      c.restore();
    }
  }
  function skyline(c, rnd, y, color, start, limit) {
    let x = start;
    while (x < limit) {
      const w = 12 + rnd() * 33;
      const roof = y - 15 - rnd() * 55;
      box(c, x, roof, w, y - roof + 18, 2, color);
      if (rnd() > 0.5) {
        box(c, x + 4, roof - 6, w * 0.47, 9, 1, color);
        line(c, x + 8, roof, x + 8, roof - 15 - rnd() * 15, color, 2);
      }
      for (let yy = roof + 7; yy < y; yy += 12)
        for (let xx = x + 3; xx < x + w - 4; xx += 7) if (rnd() > 0.52) box(c, xx, yy, 4, 5, 0, '#ffdd9399');
      x += w + 1.5;
    }
  }
  function crane(c, x, y, k, color) {
    c.save();
    c.translate(x, y);
    c.scale(k, Math.abs(k));
    // 立柱有两腿和斜支撑。吊臂的线缆、吊钩不随擂台抖动错位。
    for (const i of [-1, 1]) line(c, 0, -73, i * 30, 0, color, 9);
    box(c, -12, -157, 21, 112, 2, color);
    for (let j = 0; j < 5; j++) line(c, -12, -141 + j * 18, 11, -128 + j * 18, '#fda1718a', 3);
    line(c, -66, -111, 151, -169, color, 7);
    line(c, -70, -126, 151, -179, color, 4);
    for (let i = 0; i < 13; i++) {
      const q = -66 + i * 16;
      line(c, q, -112 - i * 4.24, q + 15, -130 - i * 4.08, color, 2.3);
    }
    line(c, -62, -126, 0, -196, color, 2);
    line(c, -2, -196, 133, -176, color, 2);
    line(c, 0, -195, 1, -150, color, 5);
    box(c, -61, -127, 25, 22, 1, color);
    box(c, 7, -126, 27, 22, 4, color);
    for (let i = 0; i < 3; i++) box(c, 10 + i * 7, -123, 5, 8, 1, '#ffd39a');
    for (const xx of [115, 121]) line(c, xx, -161, xx, -96, color, 1.9);
    box(c, 112, -99, 13, 11, 4, color);
    line(c, 118, -90, 118, -82, color, 2);
    c.restore();
  }
  function ship(c) {
    c.save();
    c.translate(540, 322);
    path(c, 'M-75-15L60-15L68-26H106L93-1Q89 3 75 3H-68Z', '#744e59');
    line(c, -68, -4, 92, -4, '#ed7c52', 4);
    for (let i = 0; i < 5; i++) {
      box(c, -30 + i * 17, -26, 16, 10, 1, i % 2 ? '#9b6363' : '#d67561');
      if (i % 2) box(c, -30 + i * 17, -37, 16, 10, 1, '#7f6872');
    }
    box(c, -58, -40, 24, 25, 1, '#f4ae78');
    box(c, -64, -48, 35, 10, 1, '#814e5a');
    for (let j = 0; j < 4; j++) box(c, -61 + 7 * j, -46, 4, 4, 0, '#ffde93');
    box(c, -53, -67, 9, 19, 1, '#955063');
    line(c, 74, -25, 73, -58, '#70445a', 1.6);
    line(c, 74, -52, 48, -28, '#70445a', 1.1);
    c.restore();
  }
  function background(c) {
    const rnd = seed(722);
    box(c, 0, 0, W, 420, 0, gradient(c, 0, 341, '#345770', '#99708d', '#f88468', '#ffbc70', '#ffe099'));
    const light = c.createRadialGradient(686, 246, 22, 686, 246, 347);
    light.addColorStop(0, '#fff5bf');
    light.addColorStop(0.5, '#ffcc7d88');
    light.addColorStop(1, '#ffba6900');
    box(c, 0, 0, W, 400, 0, light);
    oval(c, 686, 242, 83, 83, '#fff3b3');
    clouds(c, rnd);
    for (let i = 0; i < 9; i++) {
      const x = 407 + i * 50 + rnd() * 25,
        y = 160 + rnd() * 83;
      at(c, x, y, rnd() * 0.75 - 0.37, () => path(c, 'M-9 -4Q-3 -3 0 1Q4 -4 10-3', null, '#704864', 1.8));
    }
    path(
      c,
      'M0 191L110 165L210 202L301 193L365 241L425 225L501 263L546 247L617 281L722 288L869 227L932 237L1038 197L1181 193L1280 216V324H0Z',
      '#b86870',
    );
    path(
      c,
      'M0 206L137 219L206 201L289 247L332 242L453 287L533 266L640 300L779 290L825 278L914 241L973 245L1076 195L1150 243L1280 197V324H0Z',
      '#955772',
    );
    skyline(c, rnd, 305, '#724a62', -15, 452);
    skyline(c, rnd, 305, '#724a62', 824, 1300);
    crane(c, 350, 296, 0.59, '#804557');
    crane(c, 970, 301, -0.74, '#71455e');
    box(c, 0, 302, W, 134, 0, gradient(c, 302, 414, '#ec8c72', '#a16e80', '#515d74'));
    for (let i = 0; i < 216; i++) {
      const x = rnd() * W,
        y = 304 + rnd() * 110;
      const sun = Math.abs(x - 686) < 73 + rnd() * 69;
      line(c, x, y, x + 5 + rnd() * 45, y, sun ? '#ffeaa6ca' : '#ffb38970', sun ? 2.8 : 1.9);
    }
    ship(c);
    crane(c, 202, 349, 1.09, '#564058');
    crane(c, 1139, 355, -1.21, '#463c54');
  }
  function pier(c, rnd, x, w) {
    const hue = '#35364c';
    box(c, x, 340, w, 66, 0, hue);
    for (let i = 0; i < 3; i++) {
      const start = x + (i ? 53 : 0) + rnd() * 76;
      const length = 60 + rnd() * 64;
      box(c, start, 272 + i * 25, length, 33, 2, ['#7b4a53', '#405569', '#974e46'][i], hue, 2);
      for (let j = 6; j < length; j += 8)
        line(c, start + j, 278 + i * 25, start + j, 302 + i * 25, '#302f4159', 3);
    }
    for (let i = 0; i < 6; i++) {
      const offset = x + (i * w) / 6;
      box(c, offset, 337, 12, 74, 0, '#302c40');
      oval(c, offset + 6, 337, 7, 4, '#9a6263');
    }
  }
  function grandstand(c, rnd) {
    pier(c, rnd, 0, 350);
    pier(c, rnd, 950, 385);
    for (let i = 0; i < 49; i++) {
      const x = 6 + i * 27 + rnd() * 15,
        y = 377 + rnd() * 31;
      const color = i % 3 ? '#30384e' : '#423954';
      line(c, x, y, x, 434, color, 20);
      if (i % 3 === 0) line(c, x, y + 13, x - 18, y - 12, color, 6);
      if (i % 4 === 0) line(c, x, y + 7, x + 15, y - 17, color, 7);
      box(c, x - 13, y - 14, 26, 22, 7, color);
      line(c, x - 6, y - 5, x + 4, y - 5, i % 3 ? '#f5b66b' : '#8ad3db', 3);
    }
    box(c, 0, 409, W, 40, 0, '#282d43');
    for (const y of [342, 391, 436]) {
      line(c, 0, y + 4, W, y + 4, '#27243cb8', 9);
      line(c, 0, y, W, y, '#462c3b', 8);
      line(c, 0, y - 1, W, y - 1, y === 342 ? '#f15c3d' : '#d8ae84', 4);
      line(c, 0, y - 2, W, y - 2, '#ffd18b', 1);
    }
    for (const x of [16, 1264]) {
      box(c, x - 14, 266, 28, 207, 8, '#413245', ink, 4);
      box(c, x - 8, 269, 17, 182, 4, x === 16 ? '#ce4237' : '#286b7d');
      for (const y of [339, 389, 433]) box(c, x - 15, y - 11, 30, 19, 4, '#ffd280', ink, 3);
    }
  }
  function stage(c, rnd) {
    box(c, 0, 450, W, 142, 0, gradient(c, 449, 590, '#efa161', '#ca7648', '#984a3f'));
    for (let i = 0; i < 6; i++) {
      const y = 450 + i * 26;
      line(c, 0, y, W, y, '#743c39', 2.8);
      line(c, 0, y + 2, W, y + 2, '#ffd37f9e', 1.5);
      for (let x = -300 + (i % 2) * 148; x < W + 30; x += 302) {
        const u = x + (x - 640) * 0.035;
        line(c, x, y, u, y + 26, '#864538', 2);
        for (let j = 0; j < 2; j++)
          oval(c, x + (u - x) * 0.42 + (j * 0.2 - 0.1) * 62, y + 11, 2.5, 1.6, '#6b4344');
      }
    }
    for (let j = 0; j < 170; j++) {
      const x = rnd() * W,
        y = 453 + rnd() * 128;
      line(c, x, y, x + rnd() * 42, y, '#793b383f', rnd() * 2 + 0.6);
    }
    // 中央为透视的圆形铃钟印记，用地板透视线帮助判断双方距离。
    oval(c, 640, 506, 180, 40, null, '#ffc17591', 5);
    oval(c, 640, 506, 159, 34, null, '#ffcd8280', 1.6);
    for (const dx of [-1, 1])
      for (let k = 0; k < 3; k++) {
        const x = 640 + dx * (62 + k * 27);
        poly(
          c,
          [x, 495, x + dx * 15, 495, x + dx * 30, 506, x + dx * 15, 517, x, 517, x + dx * 15, 506],
          '#ffd88786',
        );
      }
    oval(c, 640, 506, 50, 13, '#ffce7a88');
    oval(c, 640, 506, 27, 7, '#b559417a');
    const shade = c.createLinearGradient(0, 0, W, 0);
    for (const [pos, col] of [
      [0, '#271b3e91'],
      [0.21, '#271b3e00'],
      [0.79, '#271b3e00'],
      [1, '#271b3e91'],
    ])
      shade.addColorStop(pos, col);
    box(c, 0, 0, W, 584, 0, shade);
    box(c, 0, 573, W, H - 573, 0, gradient(c, 573, H, '#202a40', '#101d32', '#111629'));
    line(c, 0, 574, W, 574, '#f9b55e', 5);
    line(c, 0, 581, W, 581, '#4d434d', 2);
    for (let i = 0; i < 23; i++)
      poly(c, [i * 60, 571, i * 60 + 16, 571, i * 60 + 24, 561, i * 60 + 8, 561], '#26293e69');
  }
  function quay() {
    const c = sheet();
    background(c);
    const rnd = seed(9901);
    grandstand(c, rnd);
    stage(c, rnd);
    return c.canvas;
  }
  Object.assign(A, { quay });
})(globalThis.BellArt);
