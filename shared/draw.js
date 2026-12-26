// 共用笔刷。素材用透明画布分层，自有颜色和相同描边让小屏也看得清关节及轮廓。
(function (A) {
  'use strict';
  const W = 1280,
    H = 720,
    floor = 524;
  const ink = '#142538',
    white = '#fffae4',
    gold = '#ffd264';
  const cap = (n, a = 0, b = 1) => Math.min(b, Math.max(a, n));
  const lerp = (a, b, k) => a + (b - a) * k;
  const smooth = (t) => cap(t) ** 2 * (3 - 2 * cap(t));
  function gradient(c, top, bottom, ...colors) {
    const g = c.createLinearGradient(0, top, 0, bottom);
    colors.forEach((color, i) => g.addColorStop(i / (colors.length - 1), color));
    return g;
  }
  function fill(c, color, border, width = 2) {
    if (color) {
      c.fillStyle = color;
      c.fill();
    }
    if (border) {
      c.lineWidth = width;
      c.strokeStyle = border;
      c.stroke();
    }
  }
  function box(c, x, y, w, h, r, color, border, width = 2) {
    c.beginPath();
    c.roundRect(x, y, w, h, r);
    fill(c, color, border, width);
  }
  function oval(c, x, y, rx, ry, color, border, width = 2) {
    c.beginPath();
    c.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
    fill(c, color, border, width);
  }
  function line(c, x, y, u, v, color, width) {
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(u, v);
    fill(c, null, color, width);
  }
  function poly(c, coords, color, border, width = 2) {
    c.beginPath();
    c.moveTo(coords[0], coords[1]);
    for (let i = 2; i < coords.length; i += 2) c.lineTo(coords[i], coords[i + 1]);
    c.closePath();
    fill(c, color, border, width);
  }
  function path(c, data, color, border, width = 2) {
    const shape = new Path2D(data);
    if (color) {
      c.fillStyle = color;
      c.fill(shape);
    }
    if (border) {
      c.strokeStyle = border;
      c.lineWidth = width;
      c.stroke(shape);
    }
  }
  const font = '"Microsoft YaHei","PingFang SC","Noto Sans SC",Arial,sans-serif';
  function text(c, x, y, label, size, color = white, weight = 800, align = 'center', max = 1200, border = 0) {
    c.font = weight + ' ' + size + 'px ' + font;
    c.textAlign = align;
    c.textBaseline = 'middle';
    if (border) {
      c.lineWidth = border;
      c.strokeStyle = ink;
      c.strokeText(label, x, y, max);
    }
    c.fillStyle = color;
    c.fillText(label, x, y, max);
  }
  function at(c, x, y, angle, fn) {
    c.save();
    c.translate(x, y);
    c.rotate(angle);
    fn();
    c.restore();
  }
  // 不影响战斗种子。两侧装饰保持可复现，避免每帧出现闪烁的颗粒。
  function seed(s) {
    return () => {
      s = (Math.imul(1664525, s) + 1013904223) >>> 0;
      return s / 4294967296;
    };
  }
  function sheet(w = W, h = H) {
    const canvas = document.createElement('canvas');
    canvas.width = w;
    canvas.height = h;
    const c = canvas.getContext('2d');
    c.lineJoin = 'round';
    c.lineCap = 'round';
    return c;
  }
  Object.assign(A, {
    W,
    H,
    floor,
    ink,
    white,
    gold,
    cap,
    lerp,
    smooth,
    gradient,
    box,
    oval,
    line,
    poly,
    path,
    text,
    at,
    seed,
    sheet,
  });
})((globalThis.BellArt = globalThis.BellArt || {}));
