/* 板块背景视频的加载策略（视频作品板块）
   - 首屏已经有一段背景视频，这里等板块快进视口才挂 src，别跟首屏抢带宽
   - 滚出视口、页面切后台就暂停；省流 / 2g / 减少动态效果只留静态封面
   - 播放成功才把 opacity 打开，失败就停在一张静态封面（优雅降级） */
(() => {
  const wrap = document.getElementById("videoBg");
  const video = document.getElementById("videoBgEl");
  if (!wrap || !video) return;

  const V = "20261203b";
  const SRC = "assets/video/section-bg.mp4?v=" + V;
  const POSTER = "assets/video/section-bg.jpg?v=" + V;

  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const thrifty = !!(conn && (conn.saveData || /2g/i.test(conn.effectiveType || "")));

  const box = wrap.closest(".section") || wrap;
  let near = false;
  let stopped = false;

  // 静态封面先挂上：不下载视频也能看到一张完整的星空底
  video.setAttribute("poster", POSTER);

  function halt() {
    stopped = true;
    wrap.classList.remove("is-on");
    video.pause();
  }

  function play() {
    if (stopped || calm.matches || thrifty) return;
    if (!video.getAttribute("src")) video.setAttribute("src", SRC);
    const p = video.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
  }

  video.addEventListener("playing", () => wrap.classList.add("is-on"));
  // 解码失败就退回静态封面，别留一块空白
  video.addEventListener("error", halt);

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) video.pause();
    else if (near) play();
  });

  calm.addEventListener("change", () => {
    if (calm.matches) halt();
    else if (near) play();
  });

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        near = entries[0].isIntersecting;
        if (near) play();
        else video.pause();
      },
      { rootMargin: "320px 0px", threshold: 0 }
    );
    io.observe(box);
  } else {
    near = true;
    play();
  }
})();
