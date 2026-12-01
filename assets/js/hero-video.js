/* 首屏背景视频的加载策略
   - 只在桌面（≥761px）且未开启「减少动态效果」时下载并播放，避免手机流量与无谓解码
   - 页面切到后台时暂停，回来再播
   - 播放成功才把 opacity 打开，失败就保持纯渐变背景（优雅降级） */
(() => {
  const wrap = document.getElementById("heroVideo");
  const video = document.getElementById("heroVideoEl");
  if (!wrap || !video) return;

  const SRC = "assets/video/hero-bg.mp4";
  const POSTER = "assets/video/hero-bg.jpg";
  const wide = window.matchMedia("(min-width:761px)");
  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

  function stop() {
    wrap.classList.remove("is-on");
    video.pause();
  }

  function sync() {
    if (!wide.matches || calm.matches) {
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

  wide.addEventListener("change", sync);
  calm.addEventListener("change", sync);

  // 首屏滚出视口就暂停解码，别让背景视频在下面几屏偷偷耗电
  const hero = wrap.closest(".hero") || wrap;
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries[0].isIntersecting;
        if (!visible) {
          video.pause();
        } else if (wide.matches && !calm.matches && video.getAttribute("src")) {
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
