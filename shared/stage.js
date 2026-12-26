// Phaser 负责场景生命周期、缩放、刷新和多点触摸。起始工程与参考版只共用绘图及按键素材。
(function (A) {
  'use strict';
  const { W, H, box, poly, oval, path, text, at, line, white, gold, ink } = A;
  function button(c, list, id, x, y, w, h, title, style = 'blue', size = 21) {
    const tone =
      style === 'gold'
        ? ['#ffc75a', '#c2692d', ink]
        : style === 'red'
          ? ['#ed513a', '#a22626', white]
          : style === 'mint'
            ? ['#94ede7', '#288e99', ink]
            : ['#26374d', '#0f1c31', white];
    const outline = style === 'gold' ? '#fff0ae' : style === 'red' ? '#ffb181' : '#526983';
    box(c, x, y + 4, w, h, 12, tone[1], ink, 3);
    box(c, x, y, w, h, 12, tone[0], ink, 3);
    box(c, x + 3, y + 3, w - 6, h - 6, 10, null, outline, 1.8);
    text(c, x + w / 2, y + h / 2 + 1, title, size, tone[2], 900, 'center', w - 14);
    list.push({ id, x, y, w, h, title });
  }
  function emblem(c, x, y, k) {
    c.save();
    c.translate(x, y);
    c.scale(k, k);
    oval(c, 0, 0, 28, 28, '#ee5535', ink, 4);
    oval(c, 0, 0, 24, 24, null, '#ffd587', 2);
    oval(c, 0, -15, 5, 5, gold, ink, 2);
    oval(c, 0, 13, 5, 5, gold, ink, 2);
    path(c, 'M-17 10Q-12 5-12-4A12 12 0 0 1 12-4Q12 4 17 10V12H-17Z', gold, ink, 2.7);
    line(c, -12, 6, 13, 6, ink, 2.6);
    line(c, -6, -7, -6, 0, white, 3.2);
    c.restore();
  }
  function ready(id, x, kind = 'idle', age = 0) {
    return { x, id, state: kind, age, face: id ? -1 : 1, walked: 0, velocity: 0 };
  }
  function hit(buttons, x, y) {
    return buttons.find((b) => x >= b.x && y >= b.y && x <= b.x + b.w && y <= b.y + b.h);
  }
  // 浏览器虽可用很高的刷新率绘制，模型仍以每个固定逻辑步更新。场景不提供获胜或改血接口。
  function mount(build) {
    class Quay extends Phaser.Scene {
      constructor() {
        super('harbor');
      }
      create() {
        const tex = this.textures.createCanvas('surface', W, H);
        const c = tex.getContext();
        c.lineCap = 'round';
        c.lineJoin = 'round';
        this.add.image(0, 0, tex).setOrigin(0);
        this.main = build(c, this);
        // 手机切换方向时，媒体查询与引擎收到 resize 的顺序不固定。以布局后的容器为准，
        // 同步游戏的拟合尺寸和触点换算。单改 CSS 会留下“看得见、点不中”的按钮。
        const parent = document.getElementById('game');
        const fit = () => {
          const r = parent.getBoundingClientRect();
          if (r.width > 0 && r.height > 0) this.scale.setParentSize(r.width, r.height);
        };
        if (window.ResizeObserver) {
          const observer = new ResizeObserver(fit);
          observer.observe(parent);
          this.events.once('shutdown', () => observer.disconnect());
        } else {
          window.addEventListener('resize', fit);
          this.events.once('shutdown', () => window.removeEventListener('resize', fit));
        }
        const input = this.input;
        input.on('pointerdown', (p) => this.main.down(p.id, p.x, p.y));
        input.on('pointermove', (p) => {
          const hover = hit(this.main.buttons, p.x, p.y);
          input.setDefaultCursor(hover ? 'pointer' : 'default');
          if (p.isDown) this.main.drag?.(p.id, p.x, p.y);
        });
        const release = (p) => this.main.up(p.id);
        input.on('pointerup', release);
        input.on('pointerupoutside', release);
        input.on('gameout', () => this.main.release?.());
        // Canvas 纹理由引擎直接渲染，无需在每帧复制成图片。
        this.main.paint(0);
        this.game.canvas.setAttribute('aria-label', document.title + '，使用键盘或点击画面按钮操作');
        this.game.canvas.tabIndex = 0;
      }
      update(_now, elapsed) {
        this.main.paint(elapsed);
      }
    }
    return new Phaser.Game({
      type: Phaser.CANVAS,
      parent: 'game',
      width: W,
      height: H,
      backgroundColor: '#101a2a',
      banner: false,
      audio: { noAudio: true },
      scene: [Quay],
      scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
      input: { activePointers: 5, windowEvents: true, touch: { capture: true } },
      render: { antialias: true, roundPixels: false },
    });
  }
  Object.assign(A, { mount, button, emblem, ready, hit });
})(globalThis.BellArt);
