/* 首屏背景视频的加载策略
   - 未开启「减少动态效果」、未开启省流模式时才下载并播放，其余情况保持纯渐变背景
   - 页面切到后台、首屏滚出视口时暂停，回来再播
   - 播放成功才把 opacity 打开，失败就保持静态渐变（优雅降级） */
(() => {
  const wrap = document.getElementById("heroVideo");
  const video = document.getElementById("heroVideoEl");
  if (!wrap || !video) return;

  const V = "20261203a";
  const SRC = "assets/video/hero-bg.mp4?v=" + V;
  const POSTER = "assets/video/hero-bg.jpg?v=" + V;
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const thrifty = !!(conn && (conn.saveData || /2g/i.test(conn.effectiveType || "")));

  function stop() {
    wrap.classList.remove("is-on");
    video.pause();
  }

  function sync() {
    if (calm.matches || thrifty) {
      stop();
      return;
    }
    if (!video.getAttribute("src")) {
      if (!video.getAttribute("poster")) video.setAttribute("poster", POSTER);
      video.setAttribute("src", SRC);
    }
    video.preload = "auto";
    const p = video.play();
    if (p && typeof p.catch === "function") p.catch(() => {});
  }

  video.addEventListener("playing", () => wrap.classList.add("is-on"));
  video.addEventListener("error", stop);
  video.addEventListener("stalled", () => {
    // 网络中断时不要留一个冻住的画面
    if (video.readyState < 2) stop();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) stop();
    else if (wrap.classList.contains("is-on") === false) sync();
  });

  calm.addEventListener("change", sync);

  // 首屏滚出视口就暂停解码，别让背景视频在下面几屏偷偷耗电
  const hero = wrap.closest(".hero") || wrap;
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries[0].isIntersecting;
        if (!visible) {
          video.pause();
        } else if (!calm.matches && !thrifty && video.getAttribute("src")) {
          const p = video.play();
          if (p && typeof p.catch === "function") p.catch(() => {});
        }
      },
      { threshold: 0.04 }
    );
    io.observe(hero);
  }

  // 首屏内容先渲染完，再开始拉视频，避免和 LCP 抢带宽
  if (document.readyState === "complete") {
    setTimeout(sync, 400);
  } else {
    window.addEventListener("load", () => setTimeout(sync, 400), { once: true });
  }
})();
