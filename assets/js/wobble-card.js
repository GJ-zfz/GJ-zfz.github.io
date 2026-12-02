/* ============================================================
   Wobble 卡片（原生 JS 版）
   参考 Aceternity UI 的 WobbleCard：鼠标在卡内移动时，整卡跟着
   做轻微位移 + 立体倾斜，内部图片反向位移形成视差，一小片高光
   跟着指针走。全部由弹簧驱动，所以松手后会自己晃两下停住。
   ============================================================ */
(function () {
  var grid = document.querySelector('.grid--asset');
  if (!grid) return;

  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var fine = window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;
  if (reduce || !fine) return;

  var cards = [].slice.call(grid.querySelectorAll('.card--work'));
  if (!cards.length) return;

  var K = 170;      // 弹簧刚度：越大跟手越硬
  var C = 17;       // 阻尼：越小晃得越久
  var LIFT = -6;    // 悬停时整体抬起的像素（和原 .card:hover 一致）
  var AMP_X = 13;   // 位移幅度 px
  var AMP_R = 5.2;  // 倾斜幅度 deg
  var PARALLAX = 1.35;

  var items = cards.map(function (card) {
    card.classList.add('card--wobble');
    var glow = document.createElement('span');
    glow.className = 'wobble__glow';
    glow.setAttribute('aria-hidden', 'true');
    card.appendChild(glow);

    return {
      el: card,
      img: card.querySelector('.card__thumb img'),
      t: { x: 0, y: 0, rx: 0, ry: 0, s: 1 },
      c: { x: 0, y: 0, rx: 0, ry: 0, s: 1 },
      v: { x: 0, y: 0, rx: 0, ry: 0, s: 0 }
    };
  });

  var raf = 0;
  var last = 0;

  function step(now) {
    var dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
    last = now;
    var alive = false;

    for (var i = 0; i < items.length; i++) {
      var it = items[i];
      var t = it.t, c = it.c, v = it.v;

      // 五个通道各自跑一根弹簧
      var keys = ['x', 'y', 'rx', 'ry', 's'];
      for (var k = 0; k < keys.length; k++) {
        var key = keys[k];
        var acc = (t[key] - c[key]) * K - v[key] * C;
        v[key] += acc * dt;
        c[key] += v[key] * dt;
        if (Math.abs(t[key] - c[key]) > 0.0008 || Math.abs(v[key]) > 0.004) alive = true;
      }

      it.el.style.transform =
        'translate3d(' + c.x.toFixed(2) + 'px,' + (c.y + LIFT).toFixed(2) + 'px,0) ' +
        'rotateX(' + c.rx.toFixed(2) + 'deg) rotateY(' + c.ry.toFixed(2) + 'deg) ' +
        'scale(' + c.s.toFixed(3) + ')';

      if (it.img) {
        it.img.style.transform =
          'translate3d(' + (-c.x * PARALLAX).toFixed(2) + 'px,' +
          (-c.y * PARALLAX).toFixed(2) + 'px,0) scale(1.09)';
      }
    }

    if (alive) {
      raf = requestAnimationFrame(step);
    } else {
      // 收敛就停帧，别空转
      for (var j = 0; j < items.length; j++) {
        var o = items[j], oc = o.c, ov = o.v;
        oc.x = oc.y = oc.rx = oc.ry = 0;
        ov.x = ov.y = ov.rx = ov.ry = 0;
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

  items.forEach(function (it) {
    var card = it.el;

    card.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = card.getBoundingClientRect();
      if (!r.width || !r.height) return;

      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      px = Math.max(-0.5, Math.min(0.5, px));
      py = Math.max(-0.5, Math.min(0.5, py));

      it.t.x = px * AMP_X * 2;
      it.t.y = py * AMP_X * 2;
      it.t.rx = -py * AMP_R * 2;
      it.t.ry = -px * AMP_R * 2;   // 负号：卡片朝指针一侧倾过去
      it.t.s = 1.028;

      card.style.setProperty('--mx', ((px + 0.5) * 100).toFixed(1) + '%');
      card.style.setProperty('--my', ((py + 0.5) * 100).toFixed(1) + '%');
      card.classList.add('is-wobbling');
      kick();
    });

    card.addEventListener('pointerleave', function () {
      it.t.x = 0; it.t.y = 0; it.t.rx = 0; it.t.ry = 0; it.t.s = 1;
      card.classList.remove('is-wobbling');
      kick();
    });

    // 触屏点了之后也别留着歪的样子
    card.addEventListener('pointercancel', function () {
      it.t.x = 0; it.t.y = 0; it.t.rx = 0; it.t.ry = 0; it.t.s = 1;
      card.classList.remove('is-wobbling');
      kick();
    });
  });
})();
