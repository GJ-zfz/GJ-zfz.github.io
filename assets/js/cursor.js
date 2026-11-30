/* ============================================================
   自定义光标（水玻璃箭头 + 机器手指针）
   源素材是 Windows 光标包里的 .ani / .cur：浏览器不支持在 CSS 里
   播放 .ani，所以把 12 帧导出成精灵图，用一层跟随鼠标的元素播放。
   没有 JS、触屏、或系统开启「减弱动态效果」时，退回 CSS 静态光标。
   ============================================================ */
(function () {
  var root = document.documentElement;

  var coarseOnly = window.matchMedia &&
    window.matchMedia("(pointer: coarse)").matches &&
    !window.matchMedia("(any-pointer: fine)").matches;
  if (coarseOnly) return;
  if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  /* 悬停时换成机器手指针的可点元素 */
  var HAND = 'a,button,summary,[role="button"],img,video,.card--work,.shot,.m-hero,' +
    '.hero__portrait,.pp__tile,.m-carousel__nav,.m-carousel__dots button,.to-top,.nav__burger';
  var ASSETS = ["assets/cursors/aqua-arrow-strip.png", "assets/cursors/aqua-hand.png"];

  var layer = document.createElement("div");
  layer.className = "cursor";
  layer.setAttribute("aria-hidden", "true");
  var sprite = document.createElement("span");
  sprite.className = "cursor__sprite";
  layer.appendChild(sprite);

  var shown = false, loaded = 0, broken = false;

  function onMove(event) {
    layer.style.setProperty("--x", event.clientX + "px");
    layer.style.setProperty("--y", event.clientY + "px");
    var target = event.target;
    var isHand = !!(target && target.closest && target.closest(HAND));
    if (isHand !== layer.classList.contains("is-hand")) {
      layer.classList.toggle("is-hand", isHand);
    }
    if (!shown) {
      shown = true;
      layer.classList.add("is-on");
      root.classList.add("cursor-custom");
    }
  }

  function hide() {
    if (!shown) return;
    shown = false;
    layer.classList.remove("is-on");
    root.classList.remove("cursor-custom");
  }

  function mount() {
    if (broken) return;
    document.body.appendChild(layer);
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerdown", onMove, { passive: true });
    root.addEventListener("pointerleave", hide);
    window.addEventListener("blur", hide);
  }

  ASSETS.forEach(function (src) {
    var img = new Image();
    img.onload = function () {
      if (++loaded === ASSETS.length) mount();
    };
    img.onerror = function () {
      broken = true;
    };
    img.src = src;
  });
})();
