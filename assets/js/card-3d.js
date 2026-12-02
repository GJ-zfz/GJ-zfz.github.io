/* ============================================================
   3D 卡片（Aceternity UI 的 CardContainer / CardBody / CardItem 原生复刻）
   用在「新媒体运营」的四张推文截图（.shot）和「广告作品」的三张封面卡（.card）上。
   1. CardContainer   → 每张卡自带 perspective()，指针在卡内移动时整卡
                        沿透视轴转向指针，像被手指轻轻拨动。
   2. CardItem        → 卡里的截图、标题、正文各自停在不同 translateZ，
                        旋转时按深度错开，形成"物体浮在空气里"的层次。
   全程弹簧驱动，指针离开后自己晃两下回正。
   ============================================================ */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (reduce || !fine) return;

  // 新媒体运营的推文截图（.shot）与广告作品的封面卡（.card--work）共用
  var targets = [];
  [
    { sel: '.grid--media .shot', cls: 'shot--3d' },
    { sel: '.grid--ad .card--work', cls: 'card--3d' }
  ].forEach(function (grp) {
    [].slice.call(document.querySelectorAll(grp.sel)).forEach(function (el) {
      targets.push({ el: el, cls: grp.cls });
    });
  });
  if (!targets.length) return;

  var K = 170;       // 弹簧刚度
  var C = 17;        // 阻尼
  var AMP = 10;      // 最大旋转角 deg
  var SHIFT = 7;     // 跟手平移 px
  var LIFT = -6;     // 悬停抬起（和原 :hover 一致）
  var ZOOM = 1.035;  // 悬停微放大，让卡片"离屏幕更近"
  var PERSP = 1200;  // 透视距离

  var items = targets.map(function (target) {
    var card = target.el;
    card.classList.add(target.cls);

    var glow = document.createElement('span');
    glow.className = 'tilt__glow';
    glow.setAttribute('aria-hidden', 'true');
    card.appendChild(glow);

    return {
      el: card,
      // 焦点卡只在广告板块启用：指针压住一张时，同组其余卡虚化后退
      focusRoot: card.closest('.grid--ad'),
      t: { rx: 0, ry: 0, tx: 0, ty: 0, s: 1 },
      c: { rx: 0, ry: 0, tx: 0, ty: 0, s: 1 },
      v: { rx: 0, ry: 0, tx: 0, ty: 0, s: 0 },
      base: null,
      baseScroll: 0
    };
  });

  // 卡片身上带着 .shot 的 transition: transform .35s，会把每帧写入的
  // transform 一遍遍重新起过渡、渲染值钉在原地。进卡时用内联样式摘掉。
  function prep(card) {
    if (card.dataset.tiltReady === '1') return;
    card.dataset.tiltReady = '1';
    card.style.transition = 'box-shadow .35s, border-color .35s, opacity .42s ease';
    card.style.transitionDelay = '0s';
  }

  var raf = 0;
  var last = 0;
  var KEYS = ['rx', 'ry', 'tx', 'ty', 's'];

  function step(now) {
    var dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
    last = now;
    var alive = false;

    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var t = it.t, c = it.c, v = it.v;

      for (var k = 0; k < KEYS.length; k++) {
        var key = KEYS[k];
        var acc = (t[key] - c[key]) * K - v[key] * C;
        v[key] += acc * dt;
        c[key] += v[key] * dt;
        if (Math.abs(t[key] - c[key]) > 0.0008 || Math.abs(v[key]) > 0.004) alive = true;
      }

      it.el.style.transform =
        'perspective(' + PERSP + 'px) ' +
        'translate3d(' + c.tx.toFixed(2) + 'px,' + c.ty.toFixed(2) + 'px,0) ' +
        'rotateX(' + c.rx.toFixed(2) + 'deg) rotateY(' + c.ry.toFixed(2) + 'deg) ' +
        'scale(' + c.s.toFixed(3) + ')';
    }

    if (alive) {
      raf = requestAnimationFrame(step);
    } else {
      for (var j = 0; j < items.length; j++) {
        var o = items[j], oc = o.c, ov = o.v;
        oc.rx = oc.ry = oc.tx = oc.ty = 0;
        ov.rx = ov.ry = ov.tx = ov.ty = 0;
        oc.s = 1; ov.s = 0;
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

  /* ---------- 焦点卡（Focus Cards） ----------
     指针压住同组某一张时，其余卡挂 .is-out 虚化后退，视线收拢到这一张。
     离开或换到别的卡时立刻重算，不给中间态留闪烁的机会。 */
  function focus(it) {
    if (!it.focusRoot) return;
    it.focusRoot.classList.add('is-focusing');
    for (var i = 0; i < items.length; i++) {
      var o = items[i];
      if (o.focusRoot !== it.focusRoot) continue;
      if (o === it) o.el.classList.remove('is-out');
      else o.el.classList.add('is-out');
    }
  }

  function unfocus(it) {
    if (!it.focusRoot) return;
    for (var i = 0; i < items.length; i++) {
      if (items[i].focusRoot === it.focusRoot) items[i].el.classList.remove('is-out');
    }
    it.focusRoot.classList.remove('is-focusing');
  }

  items.forEach(function (it) {
    var card = it.el;

    function syncBase() {
      var r = card.getBoundingClientRect();
      if (!r.width || !r.height) return false;
      it.base = { left: r.left, top: r.top, width: r.width, height: r.height };
      it.baseScroll = window.scrollY;
      return true;
    }

    card.addEventListener('pointerenter', function () {
      prep(card);
      syncBase();
      it.t.ty = LIFT;
      card.classList.add('is-tilting');
      focus(it);
      kick();
    });

    card.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      prep(card);
      if (!it.base || it.baseScroll !== window.scrollY) {
        if (!syncBase()) return;
      }

      var r = it.base;
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      px = Math.max(-0.5, Math.min(0.5, px));
      py = Math.max(-0.5, Math.min(0.5, py));

      // 指针靠近的那条边朝观众翘起来
      it.t.ry = -px * AMP * 2;
      it.t.rx = py * AMP * 2;
      it.t.tx = px * SHIFT * 2;
      it.t.ty = py * SHIFT * 2 + LIFT;
      it.t.s = ZOOM;

      card.style.setProperty('--mx', ((px + 0.5) * 100).toFixed(1) + '%');
      card.style.setProperty('--my', ((py + 0.5) * 100).toFixed(1) + '%');
      card.classList.add('is-tilting');
      kick();
    });

    function back() {
      it.t.rx = 0; it.t.ry = 0; it.t.tx = 0; it.t.ty = 0; it.t.s = 1;
      card.classList.remove('is-tilting');
      unfocus(it);
      kick();
    }

    card.addEventListener('pointerleave', back);
    card.addEventListener('pointercancel', back);
  });
})();
