// 所有输入在这里统一。屏幕坐标由 Phaser 缩放和映射，只传动作位给逻辑内核。
(function (B, A) {
  'use strict';
  const { K } = B;
  const keys = {
    ArrowLeft: 'left',
    KeyA: 'left',
    ArrowRight: 'right',
    KeyD: 'right',
    KeyJ: 'jab',
    KeyK: 'drive',
    KeyL: 'guard',
    KeyP: 'pause',
    Escape: 'escape',
    KeyF: 'frame',
    KeyQ: 'swap',
    KeyB: 'boxes',
    KeyR: 'reset',
    KeyM: 'menu',
    KeyH: 'guide',
    KeyV: 'replay',
    KeyT: 'practice',
    Enter: 'start',
    KeyS: 'sound',
    KeyX: 'difficulty',
  };
  const captions = {
    menu: '铃港拳台，按回车开始对战，T 练习，H 操作，X 切换难度',
    guide: '操作说明，按 H 或 Esc 关闭',
    pause: '比赛暂停，按 P 继续，F 单步',
    result: '比赛结束，按 R 重赛，V 回看，M 返回',
  };
  function save(u) {
    try {
      localStorage.setItem('bell-harbor-1', JSON.stringify({ muted: u.muted, wins: u.wins }));
    } catch {}
  }
  function load(u) {
    try {
      const data = JSON.parse(localStorage.getItem('bell-harbor-1') || '{}');
      u.muted = data.muted === true;
      if (Number.isSafeInteger(data.wins) && data.wins >= 0) u.wins = data.wins;
    } catch {} // 无存储权限时仍可以完整游玩和在当前页面回看。
  }
  // 短音效仅在用户操作以后启用。声卡不可用时不影响核心场景和记录。
  let audio;
  function effect(u, key) {
    if (!window.AudioContext || u.muted) return;
    try {
      audio ||= new AudioContext();
      if (audio.state === 'suspended') audio.resume().catch(() => {});
      const ctx = audio,
        osc = ctx.createOscillator(),
        amp = ctx.createGain(),
        t = ctx.currentTime;
      const spec = {
        parry: [950, 560, 0.16],
        block: [310, 104, 0.08],
        break: [187, 36, 0.2],
        attack: [90, 35, 0.08],
        hit: [150, 35, 0.13],
        bell: [728, 724, 0.45],
        tap: [460, 285, 0.063],
      }[key];
      if (!spec) return;
      osc.type = key === 'hit' || key === 'break' ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(spec[0], t);
      osc.frequency.exponentialRampToValueAtTime(spec[1], t + spec[2]);
      amp.gain.setValueAtTime(0.0001, t);
      amp.gain.exponentialRampToValueAtTime(0.084, t + 0.005);
      amp.gain.exponentialRampToValueAtTime(0.0001, t + spec[2]);
      osc.connect(amp).connect(ctx.destination);
      osc.start(t);
      osc.stop(t + spec[2] + 0.02);
    } catch {}
  }
  function build(c, scene) {
    const held = new Map();
    let pulse = 0,
      debt = 0;
    const u = {
      base: A.quay(),
      buttons: [],
      tick: 0,
      game: null,
      modal: '',
      muted: false,
      wins: 0,
      hard: false,
      tape: null,
      replaying: false,
      playback: null,
      boxes: false,
      step: false,
      paused: false,
      reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
      mask() {
        let bits = pulse;
        for (const id of held.values()) bits |= K[id];
        return bits;
      },
    };
    load(u);
    const output = document.getElementById('readout');
    const resetKeys = () => {
      held.clear();
      pulse = 0;
      debt = 0;
    };
    function start(mode, replay = false, fixed = false) {
      resetKeys();
      u.replaying = replay;
      u.playback = replay ? B.player(u.tape) : null;
      u.game = replay ? u.playback.game : B.battle(mode);
      u.paused = false;
      u.step = fixed;
      u.modal = '';
      if (!fixed) u.boxes = false;
      effect(u, 'bell');
    }
    function advance() {
      const s = u.game;
      const events = u.replaying ? u.playback.next() : B.tick(s, u.mask());
      // 两次刷新之间完整发生的一次轻触也能被采样。击停期间的新脉冲保留至解冻。
      if (!s.freeze || events?.length) pulse = 0;
      if (events?.length) effect(u, events[0].type);
      if (s.phase === 'finished') {
        if (!u.replaying) {
          u.tape = B.tape(s);
          if (!s.practice && s.outcome === 0) {
            u.wins++;
            save(u);
          }
        }
        resetKeys();
        u.modal = 'result';
        u.step = false;
        u.paused = false;
      }
    }
    function pause() {
      if (!u.game || u.modal === 'result' || u.modal === 'guide') return;
      resetKeys();
      u.paused = !u.paused && !u.step;
      u.step = false;
    }
    function invoke(id) {
      if (id === 'sound') {
        u.muted = !u.muted;
        save(u);
        effect(u, 'tap');
        return;
      }
      if (u.modal === 'guide') {
        if (['guide', 'close', 'escape', 'pause'].includes(id)) u.modal = '';
        return;
      }
      if (id === 'menu') {
        resetKeys();
        u.game = null;
        u.modal = '';
        u.paused = false;
        u.step = false;
        u.replaying = false;
        return;
      }
      if (id === 'guide') {
        if (u.modal === 'result') return;
        if (u.game) {
          u.paused = true;
          u.step = false;
        }
        u.modal = 'guide';
        resetKeys();
        return;
      }
      if (!u.game) {
        if (id === 'difficulty') u.hard = !u.hard;
        if (id === 'start') start(u.hard ? 'expert' : 'standard');
        if (id === 'practice') start('dummy');
        return;
      }
      // 按下逐帧键后可重新开始，保留判定框和单步模式，精确定位第 0 帧。
      if (id === 'reset') return start(u.game.mode, false, u.step);
      if (id === 'replay' && u.modal === 'result' && u.tape) return start(null, true);
      if (u.modal === 'result') return;
      if (['escape', 'pause', 'resume'].includes(id)) return pause();
      if (id === 'frame' && (u.game.practice || u.step || u.paused)) {
        u.step = true;
        u.paused = false;
        debt = 0;
        advance();
        return;
      }
      if (id === 'boxes') u.boxes = !u.boxes;
      if (id === 'swap' && u.game.practice && !u.replaying)
        start(u.game.mode === 'dummy' ? 'drill' : 'dummy', false, u.step);
    }
    function press(key, id) {
      if (!id) return;
      if (!K[id]) return invoke(id);
      if (!u.game || u.modal || u.paused || u.replaying) return;
      held.set(key, id);
      pulse |= K[id];
    }
    function keyboard(e) {
      if (e.altKey || e.metaKey || e.ctrlKey || !Object.hasOwn(keys, e.code)) return;
      e.preventDefault();
      if (e.type === 'keyup') return held.delete(e.code);
      if (!e.repeat) press(e.code, keys[e.code]);
    }
    function leave() {
      resetKeys();
      if (u.game && !u.modal && !u.step) u.paused = true;
    }
    document.addEventListener('keydown', keyboard);
    document.addEventListener('keyup', keyboard);
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) leave();
    });
    window.addEventListener('blur', leave);
    // 同一设备可能同时按移动和攻防。手指滑出按钮区域或系统取消触摸时，主动清理输入。
    scene.game.canvas.addEventListener('touchcancel', leave);
    u.down = (key, x, y) => press(key, A.hit(u.buttons, x, y)?.id);
    u.up = (key) => held.delete(key);
    u.release = () => {
      for (const k of held.keys()) if (typeof k === 'number') held.delete(k);
    };
    u.drag = (key, x, y) => {
      const id = A.hit(u.buttons, x, y)?.id;
      if (held.has(key) && held.get(key) !== id) {
        held.delete(key);
        if (K[id]) press(key, id);
      }
    };
    linkSmallScreen(u, press, held);
    u.paint = (elapsed) => {
      u.tick += Math.min(100, elapsed) * 0.06;
      if (u.game && !u.paused && !u.step && !u.modal) {
        // 到后台时丢弃累计时间。前台以实耗毫秒分配逻辑帧，避免高刷新屏让动作变快。
        debt += Math.min(150, Math.max(0, elapsed));
        while (debt >= 1000 / 60 && !u.modal) {
          debt -= 1000 / 60;
          advance();
        }
      }
      u.buttons.length = 0;
      c.save();
      if (u.game) B.arena(c, u);
      else B.home(c, u);
      if (u.modal || u.paused) {
        u.buttons.length = 0;
        if (u.modal === 'guide') B.guide(c, u);
        else if (u.modal === 'result') B.result(c, u);
        else B.paused(c, u);
      }
      c.restore();
      describe(u, output);
    };
    return u;
  }
  // DOM 文字同步画面上的关键数值，供读屏和离线验收读取，不暴露直接修改游戏的入口。
  function describe(u, out) {
    const g = u.game;
    const view =
      u.modal || (u.paused ? 'pause' : u.step ? 'step' : u.replaying ? 'replay' : g ? 'fight' : 'menu');
    if (document.body.dataset.view !== view) document.body.dataset.view = view;
    const group = g?.practice ? 'practice' : 'round';
    if (document.body.dataset.group !== group) document.body.dataset.group = group;
    const state = g
      ? [
          '模式 ' + g.mode,
          '帧 ' + g.frame,
          '局 ' + g.round,
          '耐久 ' + g.pair.map((f) => f.hp).join('/'),
          '护盾 ' + g.pair.map((f) => Math.ceil(f.shield)).join('/'),
          '局分 ' + g.score.join('/'),
          '距离 ' + Math.round(g.pair[1].x - g.pair[0].x),
          '最近 ' + (g.events.at(-1)?.type || '无'),
          '判定框 ' + (u.boxes ? '开' : '关'),
        ].join('，')
      : '';
    const current =
      (captions[view] || '') +
      ' ' +
      state +
      '，音效 ' +
      (u.muted ? '关' : '开') +
      '，胜场 ' +
      u.wins +
      '，难度 ' +
      (u.hard ? '高手' : '标准');
    if (out.textContent !== current) out.textContent = current;
    // 竖屏下画布缩小，另以常规字号显示数值和当前判定，避免用户靠放大手势读数。
    if (g) {
      const target = document.getElementById('portraitStatus');
      const e = g.events.at(-1);
      const label = e ? { block: '格挡', hit: '命中', parry: '精准格挡', break: '破盾' }[e.type] : '';
      const info =
        '耐久 ' +
        g.pair[0].hp +
        ' ∶ ' +
        g.pair[1].hp +
        '　局分 ' +
        g.score[0] +
        ' ∶ ' +
        g.score[1] +
        '　距离 ' +
        Math.round(g.pair[1].x - g.pair[0].x) +
        '　' +
        (g.practice ? '第 ' + g.frame + ' 帧' : '剩余 ' + Math.ceil(g.time / 60) + ' 秒') +
        (e ? '　' + label + ' −' + e.damage : '');
      if (target.textContent !== info) target.textContent = info;
    }
  }
  function linkSmallScreen(u, press, held) {
    for (const el of document.querySelectorAll('[data-key]')) {
      el.addEventListener('pointerdown', (e) => {
        e.preventDefault();
        el.setPointerCapture(e.pointerId);
        press('small' + e.pointerId, el.dataset.key);
      });
      for (const name of ['pointerup', 'pointercancel', 'lostpointercapture'])
        el.addEventListener(name, (e) => held.delete('small' + e.pointerId));
      el.addEventListener('click', (e) => {
        if (e.detail === 0) {
          press('virtual', el.dataset.key);
          held.delete('virtual');
        }
      });
    }
  }
  A.mount(build);
})(globalThis.Bells, globalThis.BellArt);
