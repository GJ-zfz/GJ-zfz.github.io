/* ============================================================
   跟随光标的「锁定」框（移植 React Bits <Crosshair /> 的 lock 效果）
   原生改写要点：
   - 只保留四角括号，不画十字准线、不显示坐标读数
   - 只在悬停到图片 / 可点元素时才显示，从指针处张开框住整个元素
   ============================================================ */
(function () {
  var coarseOnly = window.matchMedia &&
    window.matchMedia("(pointer: coarse)").matches &&
    !window.matchMedia("(any-pointer: fine)").matches;
  if (coarseOnly) return;

  var reduce = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var COLOR = "70,216,202";      /* 与光标图案一致的青绿色 */
  var MINI = 20;                 /* 指针处小框尺寸 */
  var PAD = 6;                   /* 框住元素时四周留出的空隙 */
  var ARM = 13;                  /* 角括号的臂长上限 */
  var THICK = 1.5;               /* 线宽 */
  var TARGET = 'a,button,summary,[role="button"],img,video,.card--work,.shot,.m-hero,' +
    '.hero__portrait,.pp__tile,.m-carousel__nav,.m-carousel__dots button,.to-top,.nav__burger';

  var canvas = document.createElement("canvas");
  canvas.className = "crosshair";
  canvas.setAttribute("aria-hidden", "true");
  var ctx = canvas.getContext("2d");
  if (!ctx) return;
  document.body.appendChild(canvas);

  var W = 0, H = 0, dpr = 1;
  var st = { x: 0, y: 0, tx: 0, ty: 0, inside: false, seen: false, presence: 0 };
  var box = { x: 0, y: 0, w: MINI, h: MINI };
  var targetEl = null;
  var prevRect = null;
  var prevLocked = false;
  var raf = 0, last = 0;

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    W = window.innerWidth;
    H = window.innerHeight;
    canvas.width = Math.max(1, Math.round(W * dpr));
    canvas.height = Math.max(1, Math.round(H * dpr));
    kick();
  }

  function crisp(v) {
    return (Math.round(v * dpr) + (Math.round(THICK * dpr) % 2 ? 0.5 : 0)) / dpr;
  }

  function corners(x, y, w, h) {
    var arm = Math.min(ARM, w / 3, h / 3);
    if (arm < 2) arm = Math.max(2, Math.min(w, h) / 3);
    var x1 = crisp(x), y1 = crisp(y);
    var x2 = crisp(x + w), y2 = crisp(y + h);
    ctx.beginPath();
    ctx.moveTo(x1, y1 + arm); ctx.lineTo(x1, y1); ctx.lineTo(x1 + arm, y1);
    ctx.moveTo(x2 - arm, y1); ctx.lineTo(x2, y1); ctx.lineTo(x2, y1 + arm);
    ctx.moveTo(x2, y2 - arm); ctx.lineTo(x2, y2); ctx.lineTo(x2 - arm, y2);
    ctx.moveTo(x1 + arm, y2); ctx.lineTo(x1, y2); ctx.lineTo(x1, y2 - arm);
    ctx.stroke();
  }

  function draw() {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, W, H);
    if (st.presence <= 0.004) return;

    ctx.globalAlpha = st.presence * 0.95;
    ctx.strokeStyle = "rgb(" + COLOR + ")";
    ctx.lineWidth = THICK;
    ctx.lineCap = "square";
    ctx.lineJoin = "miter";
    ctx.shadowColor = "rgba(" + COLOR + ", .55)";
    ctx.shadowBlur = 7;
    corners(box.x, box.y, box.w, box.h);
    ctx.shadowBlur = 0;
    ctx.globalAlpha = 1;
  }

  function pick(el) {
    if (!el || !el.closest) return null;
    var found;
    try { found = el.closest(TARGET); } catch (e) { found = null; }
    /* 导航栏里的果冻药丸已经是很强的反馈，再套一层锁框会打架 */
    if (found && found.closest && found.closest(".nav")) return null;
    return found;
  }

  function tick(now) {
    raf = 0;
    var raw = Math.max(0.001, (now - last) / 1000);
    var dt = Math.min(0.05, raw);
    last = now;

    /* 掉帧严重时直接吸附，避免低帧率设备上框明显滞后于指针 */
    var jump = reduce || raw > 0.1;
    var follow = jump ? 1 : 1 - Math.exp(-dt / 0.09);
    st.x += (st.tx - st.x) * follow;
    st.y += (st.ty - st.y) * follow;

    var locked = !!(st.inside && targetEl && targetEl.isConnected);
    var goal;
    var rectMoved = false;
    if (locked) {
      var r = targetEl.getBoundingClientRect();
      /* 卡片被 JS 以 transform 缩放/移动时没有 pointermove，框得自己跟上，
         否则会停在变形前的位置，跟卡片对不上 */
      if (prevRect &&
          (Math.abs(r.left - prevRect.left) > 0.3 || Math.abs(r.top - prevRect.top) > 0.3 ||
           Math.abs(r.width - prevRect.width) > 0.3 || Math.abs(r.height - prevRect.height) > 0.3)) {
        rectMoved = true;
      }
      prevRect = { left: r.left, top: r.top, width: r.width, height: r.height };
      goal = { x: r.left - PAD, y: r.top - PAD, w: r.width + PAD * 2, h: r.height + PAD * 2 };
      if (!prevLocked) {
        /* 从指针处的小框张开，而不是从上一个目标飞过来 */
        box.x = st.x - MINI / 2;
        box.y = st.y - MINI / 2;
        box.w = MINI;
        box.h = MINI;
      }
    } else {
      prevRect = null;
      goal = { x: st.x - MINI / 2, y: st.y - MINI / 2, w: MINI, h: MINI };
    }
    prevLocked = locked;
    var snap = jump ? 1 : 1 - Math.exp(-dt / 0.085);
    box.x += (goal.x - box.x) * snap;
    box.y += (goal.y - box.y) * snap;
    box.w += (goal.w - box.w) * snap;
    box.h += (goal.h - box.h) * snap;

    var want = locked ? 1 : 0;
    st.presence += (want - st.presence) * (jump ? 1 : 1 - Math.exp(-dt / (want ? 0.12 : 0.22)));
    if (Math.abs(want - st.presence) < 0.003) st.presence = want;

    draw();

    var settling =
      Math.abs(st.tx - st.x) > 0.05 || Math.abs(st.ty - st.y) > 0.05 ||
      Math.abs(goal.x - box.x) + Math.abs(goal.y - box.y) +
      Math.abs(goal.w - box.w) + Math.abs(goal.h - box.h) > 0.1 ||
      rectMoved ||
      st.presence !== want;
    if (settling) raf = requestAnimationFrame(tick);
  }

  function kick() {
    if (raf) return;
    last = performance.now();
    raf = requestAnimationFrame(tick);
  }

  /* 给其他脚本用：卡片被 transform 改动时踢一下，让锁框重新量一次 */
  window.__crosshairKick = kick;

  function enter() {
    if (!st.seen) {
      st.seen = true;
      st.x = st.tx;
      st.y = st.ty;
      box.x = st.x - MINI / 2;
      box.y = st.y - MINI / 2;
    }
    st.inside = true;
  }

  function onMove(e) {
    st.tx = e.clientX;
    st.ty = e.clientY;
    if (e.pointerType === "touch" && e.buttons === 0) return;
    enter();
    var next = pick(e.target);
    if (next !== targetEl) targetEl = next;
    kick();
  }

  function leave() {
    st.inside = false;
    targetEl = null;
    kick();
  }

  function onScroll() {
    if (!st.inside) return;
    targetEl = pick(document.elementFromPoint(st.tx, st.ty));
    kick();
  }

  resize();
  window.addEventListener("resize", resize);
  document.addEventListener("pointermove", onMove, { passive: true });
  document.addEventListener("pointerdown", onMove, { passive: true });
  document.documentElement.addEventListener("pointerleave", leave);
  window.addEventListener("blur", leave);
  window.addEventListener("scroll", onScroll, { capture: true, passive: true });
})();
