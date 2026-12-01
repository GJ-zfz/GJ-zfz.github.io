/* 视频作品：焦点轮播（首尾相接，循环轮动）
   - 当前这张永远落在舞台正中并被放大，两侧各留一张后退的卡
   - 左右箭头 / 拖动 / 横向滚轮 / 方向键 / 圆点都能切换到下一部
   - 点到头会绕回另一端，所以任何一页两侧都不空
   - 点击非中心卡先归位，点击中心卡才交给 main.js 打开弹窗
   - ≤760px 交给 CSS 退化成竖排，本脚本不参与 */
(function () {
  "use strict";

  var stage = document.getElementById("flowStage");
  var flow = document.getElementById("videoFlow");
  if (!stage || !flow) return;

  var cards = Array.prototype.slice.call(stage.querySelectorAll(".flow__card"));
  if (cards.length < 2) return;

  var dots = Array.prototype.slice.call(document.querySelectorAll("#flowDots button"));
  var prevBtn = document.getElementById("flowPrev");
  var nextBtn = document.getElementById("flowNext");
  var n = cards.length;
  var flat = window.matchMedia("(max-width:760px)");

  var pos = Math.floor((n - 1) / 2);   // 默认停在中间那张，首屏左右对称
  var cur = pos;                        // 当前渲染位置（缓动跟随 pos）
  var raf = 0;
  var drag = false;
  var moved = 0;
  var startX = 0;
  var startPos = 0;
  var lastX = 0;
  var lastT = 0;
  var vel = 0;
  var wheelT = 0;

  function clamp(v, a, b) {
    return Math.min(b, Math.max(a, v));
  }

  /* 环形相对位置：把 i 相对 cur 的差折算到 [-n/2, n/2]，
     整排首尾相接，任何一张都能轮到正中，两侧不会空出一边 */
  function rel(i) {
    var d = i - cur;
    d = ((d % n) + n) % n;
    if (d > n * 0.5) d -= n;
    return d;
  }

  function apply() {
    if (flat.matches) {
      for (var k = 0; k < n; k++) {
        cards[k].style.transform = "";
        cards[k].style.opacity = "";
        cards[k].style.zIndex = "";
        cards[k].style.filter = "";
      }
      return;
    }

    var cw = cards[0].offsetWidth || 320;
    var step = cw * 0.94;  /* 相邻槽位间距：正好让两侧各留一张完整可见，又不互相压标题 */

    for (var i = 0; i < n; i++) {
      var el = cards[i];
      var d = rel(i);
      var ad = Math.min(1, Math.abs(d));      // 距离归一到 0..1
      var x = d * step;                       // 当前这张永远落在舞台正中
      var y = -14 * (1 - ad);                 // 中心卡抬起
      var z = -80 * ad;                       // 两侧后退
      var rot = (d > 0 ? -1 : 1) * 12 * ad;   // 朝中心微转
      var s = 1.06 - 0.22 * ad;               // 中心放大到 1.06，两侧压到 0.84
      /* |d| 过了 1 就一路淡到透明：正好盖住环形换位的那一瞬
         （换位发生在 |d|=n/2，那时卡片已经看不见了） */
      var far = clamp((Math.abs(d) - 1) / 0.5, 0, 1);

      el.style.transform =
        "translate3d(calc(-50% + " + x.toFixed(1) + "px), calc(-50% + " + y.toFixed(1) + "px), " + z.toFixed(1) + "px)" +
        " rotateY(" + rot.toFixed(2) + "deg)" +
        " scale(" + s.toFixed(3) + ")";
      el.style.opacity = ((1 - 0.25 * ad) * (1 - far)).toFixed(3);
      el.style.zIndex = String(100 - Math.round(ad * 20));
      el.style.filter = ad < 0.02 ? "none" : "saturate(" + (1 - 0.15 * ad).toFixed(2) + ")";
      el.classList.toggle("is-active", Math.abs(d) < 0.5);
    }
  }

  function syncDots() {
    var k = ((Math.round(cur) % n) + n) % n;
    for (var i = 0; i < dots.length; i++) dots[i].classList.toggle("is-on", i === k);
  }

  function tick() {
    raf = 0;
    cur += (pos - cur) * 0.22;
    if (Math.abs(pos - cur) < 0.002) cur = pos;
    apply();
    if (cur !== pos) {
      raf = requestAnimationFrame(tick);
    } else {
      /* 落位后把位置折回 [0,n)：环形布局下画面完全一致，看不出跳动 */
      var k = Math.floor(pos / n) * n;
      if (k) {
        pos -= k;
        cur -= k;
        apply();
      }
      syncDots();
    }
  }

  function wake() {
    if (!raf) raf = requestAnimationFrame(tick);
  }

  /* 往前/往后走一格（不夹紧，越界由 tick 落位后折回） */
  function go(i) {
    pos = i;
    wake();
  }

  /* 直接跳到某一张：走环形最短的一侧 */
  function goIndex(i) {
    var d = ((i - cur) % n + n) % n;
    if (d > n * 0.5) d -= n;
    pos = Math.round(cur) + d;
    wake();
  }

  /* ---------- 拖动 ----------
     不用 setPointerCapture：一旦捕获，pointerup 之后的 click 目标会变成舞台，
     卡片自身的 click（main.js 里打开弹窗）就收不到了。改成窗口级监听。 */
  stage.addEventListener("pointerdown", function (e) {
    if (flat.matches || e.button !== 0) return;
    drag = true;
    moved = 0;
    vel = 0;
    startX = lastX = e.clientX;
    startPos = pos;
    lastT = performance.now();
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onUp);
    window.addEventListener("pointercancel", onUp);
  });

  function onMove(e) {
    if (!drag) return;
    var dx = e.clientX - startX;
    if (Math.abs(dx) > moved) moved = Math.abs(dx);

    var cw = cards[0].offsetWidth || 320;
    var step = cw * 0.94;
    pos = clamp(startPos - dx / (step * 0.9), startPos - 1.4, startPos + 1.4);

    var now = performance.now();
    var dt = Math.max(1, now - lastT);
    vel = (e.clientX - lastX) / dt;   // px/ms，正数=手指向右
    lastX = e.clientX;
    lastT = now;
    wake();
  }

  function onUp() {
    window.removeEventListener("pointermove", onMove);
    window.removeEventListener("pointerup", onUp);
    window.removeEventListener("pointercancel", onUp);
    if (!drag) return;
    drag = false;
    /* 甩动给一点惯性，再吸附到最近的整数位 */
    var target = pos;
    if (Math.abs(vel) > 0.55) target = pos - Math.sign(vel) * 0.35;
    pos = Math.round(target);
    wake();
  }

  /* ---------- 点击：非中心卡先归位，中心卡放行给弹窗 ---------- */
  stage.addEventListener(
    "click",
    function (e) {
      var card = e.target.closest ? e.target.closest(".flow__card") : null;
      if (!card) return;
      if (moved > 6) {           // 刚才是拖动，不是点击
        e.preventDefault();
        e.stopPropagation();
        moved = 0;
        return;
      }
      var i = cards.indexOf(card);
      if (i === ((Math.round(cur) % n) + n) % n) return;   // 中心卡：交给 main.js
      e.preventDefault();
      e.stopPropagation();
      goIndex(i);
    },
    true
  );

  /* ---------- 横向滚轮 / 触控板 ---------- */
  flow.addEventListener(
    "wheel",
    function (e) {
      if (flat.matches) return;
      if (Math.abs(e.deltaX) <= Math.abs(e.deltaY)) return;
      e.preventDefault();
      pos = clamp(pos + e.deltaX / 220, cur - 1.4, cur + 1.4);
      wake();
      clearTimeout(wheelT);
      wheelT = setTimeout(function () {
        pos = Math.round(pos);
        wake();
      }, 150);
    },
    { passive: false }
  );

  /* ---------- 键盘 ---------- */
  stage.addEventListener("keydown", function (e) {
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(Math.round(cur) - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      go(Math.round(cur) + 1);
    }
  });

  /* ---------- 左右箭头 ---------- */
  if (prevBtn) {
    prevBtn.addEventListener("click", function () {
      go(Math.round(cur) - 1);
    });
  }
  if (nextBtn) {
    nextBtn.addEventListener("click", function () {
      go(Math.round(cur) + 1);
    });
  }

  /* ---------- 圆点 ---------- */
  dots.forEach(function (d) {
    d.addEventListener("click", function () {
      goIndex(Number(d.dataset.go));
    });
  });

  /* ---------- 尺寸变化 ---------- */
  var onResize = function () {
    apply();
    wake();
  };
  window.addEventListener("resize", onResize, { passive: true });
  if (flat.addEventListener) flat.addEventListener("change", onResize);

  apply();
  syncDots();
})();
