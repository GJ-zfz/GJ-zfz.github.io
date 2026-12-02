/* ============================================================
   扇形卡片（Aceternity 的 Cards「界面制作卡片」原生复刻）
   用在「新闻作品」的三张卡上：
   1. 静息态   → 三张卡像随手摊开的一叠牌：沿水平轴等距铺开，各自带一点
                 固有倾角和纵向错落，右边压左边。
   2. 点击一张 → 这张转到正中、放大到 1.16 倍，另外两张缩到 0.74、向中心
                 收拢并淡下去，视线完全落在这一张（对应组件里的 activeScale）。
   3. 再点这张 → 事件放行给 main.js 打开详情弹窗；点空白处或 Esc 收回。
   四组参数（x / y / rotate / scale）各跑一条弹簧，不依赖第三方动画库。
   只在 ≥1024px 且指针精细的桌面端启用，小屏与触屏保持原来的三卡网格。
   ============================================================ */
(function () {
  var grid = document.querySelector('.grid--news');
  if (!grid) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (reduce || !fine) return;

  var cards = [].slice.call(grid.querySelectorAll('.card--work'));
  if (cards.length < 2) return;

  var mq = window.matchMedia('(min-width: 1024px)');

  var SPACING = 340;    // 相邻卡中心距 px
  var ACTIVE_S = 1.16;  // 展开时放大倍数
  var DIM_S = 0.8;      // 其余卡缩小倍数
  var DIM_X = 0.62;     // 其余卡向中心收拢的比例
  var DIM_Y = 52;       // 其余卡下沉 px
  var K = 150;          // 弹簧刚度
  var C = 17;           // 弹簧阻尼

  // 每张卡的固有倾角与纵向错落，看起来像随手摊开的一叠
  var TILT = [-4.5, 1, 5];
  var DY = [-4, 6, -12];

  var mid = (cards.length - 1) / 2;
  var on = false, active = null, raf = 0, last = 0;

  var items = cards.map(function (card, i) {
    return {
      el: card,
      i: i,
      hover: false,
      t: { x: 0, y: 0, r: 0, s: 1 },   // target
      c: { x: 0, y: 0, r: 0, s: 1 },   // current
      v: { x: 0, y: 0, r: 0, s: 0 }    // velocity
    };
  });

  function tiltOf(i) { return TILT[i % TILT.length]; }
  function dyOf(i) { return DY[i % DY.length]; }

  function goal(it) {
    var off = (it.i - mid) * SPACING;
    if (!active) {
      var hov = it.hover ? 1 : 0;
      return { x: off, y: dyOf(it.i) - hov * 7, r: tiltOf(it.i), s: 1 + hov * 0.022 };
    }
    if (active === it) return { x: 0, y: 0, r: 0, s: ACTIVE_S };
    return { x: off * DIM_X, y: DIM_Y, r: tiltOf(it.i) * 0.3, s: DIM_S };
  }

  function applyTargets() {
    for (var i = 0; i < items.length; i++) {
      var it = items[i], g = goal(it);
      it.t.x = g.x; it.t.y = g.y; it.t.r = g.r; it.t.s = g.s;
    }
    kick();
  }

  function paint(it) {
    var c = it.c;
    it.el.style.transform =
      'translate(-50%,-50%) translate3d(' + c.x.toFixed(2) + 'px,' + c.y.toFixed(2) + 'px,0) ' +
      'rotate(' + c.r.toFixed(2) + 'deg) scale(' + c.s.toFixed(3) + ')';
  }

  var KEYS = ['x', 'y', 'r', 's'];

  function step(now) {
    var dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
    last = now;
    var alive = false;

    for (var i = 0; i < items.length; i++) {
      var it = items[i], t = it.t, c = it.c, v = it.v;
      for (var k = 0; k < KEYS.length; k++) {
        var key = KEYS[k];
        var acc = (t[key] - c[key]) * K - v[key] * C;
        v[key] += acc * dt;
        c[key] += v[key] * dt;
        if (Math.abs(t[key] - c[key]) > 0.0008 || Math.abs(v[key]) > 0.004) alive = true;
      }
      paint(it);
    }

    if (alive) {
      raf = requestAnimationFrame(step);
    } else {
      for (var j = 0; j < items.length; j++) {
        var o = items[j];
        o.c.x = o.t.x; o.c.y = o.t.y; o.c.r = o.t.r; o.c.s = o.t.s;
        o.v.x = o.v.y = o.v.r = o.v.s = 0;
        paint(o);
      }
      raf = 0;
      last = 0;
    }
  }

  function kick() {
    if (raf) return;
    last = 0;
    raf = requestAnimationFrame(step);
  }

  // 容器高度：卡是绝对定位，撑不开父级，得按最高一张 × 展开倍数 + 旋转/阴影余量
  function sizeGrid() {
    var maxH = 0;
    for (var i = 0; i < items.length; i++) {
      maxH = Math.max(maxH, items[i].el.offsetHeight);
    }
    if (maxH) grid.style.height = Math.round(maxH + 80) + 'px';
  }

  function place(instant) {
    for (var i = 0; i < items.length; i++) {
      var it = items[i], g = goal(it);
      it.t.x = g.x; it.t.y = g.y; it.t.r = g.r; it.t.s = g.s;
      if (instant) {
        it.c.x = g.x; it.c.y = g.y; it.c.r = g.r; it.c.s = g.s;
        it.v.x = it.v.y = it.v.r = it.v.s = 0;
      }
      it.el.style.zIndex = it.i + 1;
      paint(it);
    }
    if (!instant) kick();
  }

  function setActive(card) {
    active = null;
    if (card) {
      for (var i = 0; i < items.length; i++) {
        if (items[i].el === card) active = items[i];
      }
    }
    for (var j = 0; j < items.length; j++) {
      var it = items[j];
      it.el.classList.toggle('is-active', it === active);
      it.el.classList.toggle('is-dim', !!active && it !== active);
      it.el.style.zIndex = it === active ? 50 : it.i + 1;
    }
    applyTargets();
    // 锁框（crosshair.js）不会收到 pointermove，得踢一下让它重新量卡片位置
    if (window.__crosshairKick) window.__crosshairKick();
  }

  function enable() {
    if (on || !mq.matches) return;
    on = true;
    grid.classList.add('is-fan');
    for (var i = 0; i < items.length; i++) {
      var el = items[i].el;
      // 必须摘掉 .reveal 的 transform 过渡，否则每帧写入都会重开一次过渡
      el.style.transition = 'opacity .55s ease, box-shadow .35s, border-color .35s';
      el.style.willChange = 'transform';
    }
    sizeGrid();
    place(true);
    // 轻微"落桌"：从 93% 弹到 100%，不做位移弹出免得跟 .reveal 打架
    for (var j = 0; j < items.length; j++) {
      items[j].c.s = items[j].t.s * 0.93;
      paint(items[j]);
    }
    kick();
  }

  function disable() {
    if (!on) return;
    on = false;
    active = null;
    grid.classList.remove('is-fan');
    grid.style.height = '';
    for (var i = 0; i < items.length; i++) {
      var el = items[i].el;
      el.style.transform = '';
      el.style.zIndex = '';
      el.style.transition = '';
      el.style.willChange = '';
      el.classList.remove('is-active', 'is-dim');
    }
  }

  function sync() {
    if (mq.matches) enable();
    else disable();
  }

  /* ---------- 交互 ---------- */
  for (var h = 0; h < items.length; h++) {
    (function (it) {
      it.el.addEventListener('pointerenter', function () {
        if (!on || active) return;
        it.hover = true;
        applyTargets();
      });
      it.el.addEventListener('pointerleave', function () {
        if (!it.hover) return;
        it.hover = false;
        applyTargets();
      });
    })(items[h]);
  }

  // 捕获阶段先拿事件：第一次点卡片是"摊开这一张"，已摊开的那张则放行给
  // main.js 打开详情弹窗。挂 grid 而不是 card 上，才能拦住 main.js 的监听。
  grid.addEventListener('click', function (e) {
    if (!on) return;
    var card = e.target.closest ? e.target.closest('.card--work') : null;
    if (!card || !grid.contains(card)) return;
    if (active && active.el === card) return;   // 已展开 → 打开详情
    e.preventDefault();
    e.stopPropagation();
    setActive(card);
  }, true);

  document.addEventListener('mousedown', function (e) {
    if (!on || !active) return;
    if (grid.contains(e.target)) return;
    setActive(null);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && on && active) setActive(null);
  });

  if (mq.addEventListener) mq.addEventListener('change', sync);
  else if (mq.addListener) mq.addListener(sync);

  window.addEventListener('resize', function () {
    if (on) sizeGrid();
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () { if (on) sizeGrid(); });
  }

  sync();
})();
