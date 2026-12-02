/* 板块背景视频的加载策略（视频作品 / 新媒体运营 / 新闻作品）
   - 首屏已经有一段背景视频，这里等板块快进视口才挂 src，别跟首屏抢带宽
   - 两个板块紧挨着，同一时刻只让「露出最多」的那一个播放，另个暂停，省解码
   - 页面切后台全部暂停；省流 / 2g / 减少动态效果只留静态封面
   - 静态封面先挂上，视频没下下来也有一张完整的底图 */
(() => {
  // 版本号各自带在路径里，换片只改自己那一行，不会连累另一块重新下载
  const BANDS = [
    {
      wrap: "videoBg", el: "videoBgEl",
      src: "assets/video/section-bg.mp4?v=20261203b",
      poster: "assets/video/section-bg.jpg?v=20261203b",
    },
    {
      wrap: "mediaBg", el: "mediaBgEl",
      src: "assets/video/media-bg.mp4?v=20261203h",
      poster: "assets/video/media-bg.jpg?v=20261203h",
    },
    {
      wrap: "newsBg", el: "newsBgEl",
      src: "assets/video/news-bg.mp4?v=20261203f",
      poster: "assets/video/news-bg.jpg?v=20261203f",
    },
    {
      wrap: "adBg", el: "adBgEl",
      src: "assets/video/ad-bg.mp4?v=20261203g",
      poster: "assets/video/ad-bg.jpg?v=20261203g",
    },
  ];

  const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  const thrifty = !!(conn && (conn.saveData || /2g/i.test(conn.effectiveType || "")));
  const off = () => calm.matches || thrifty;

  const bands = [];

  BANDS.forEach((cfg) => {
    const wrap = document.getElementById(cfg.wrap);
    const video = document.getElementById(cfg.el);
    if (!wrap || !video) return;

    const band = {
      wrap,
      video,
      box: wrap.closest(".section") || wrap,
      src: cfg.src,
      near: false,
      stopped: false,
      playing: false,
    };

    video.setAttribute("poster", cfg.poster);

    video.addEventListener("playing", () => wrap.classList.add("is-on"));
    // 解码失败就退回静态封面，别留一块空白
    video.addEventListener("error", () => {
      band.stopped = true;
      wrap.classList.remove("is-on");
      video.pause();
    });

    bands.push(band);
  });

  function load(band) {
    if (!band.video.getAttribute("src")) band.video.setAttribute("src", band.src);
  }

  // 只让视口里露出最多的那一块播放
  function sync() {
    const vh = window.innerHeight || 0;
    // 只露一条边（比如上一块还剩 20px）就别播了，免得白耗解码
    const least = Math.min(vh * 0.12, 140);
    let best = null;
    let bestH = 0;

    bands.forEach((band) => {
      if (!band.near) return;
      const r = band.box.getBoundingClientRect();
      const h = Math.min(r.bottom, vh) - Math.max(r.top, 0);
      if (h >= least && h > bestH) { bestH = h; best = band; }
    });

    bands.forEach((band) => {
      const on = band === best && !band.stopped && !off() && !document.hidden;
      if (band.near) load(band); // 靠边的也先缓冲，滚到跟前才不卡
      if (on === band.playing) return;
      band.playing = on;
      if (on) {
        const p = band.video.play();
        if (p && typeof p.catch === "function") p.catch(() => {});
      } else {
        band.video.pause();
      }
    });
  }

  if (!bands.length) return;

  document.addEventListener("visibilitychange", sync);
  calm.addEventListener("change", sync);
  window.addEventListener("resize", sync, { passive: true });

  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const band = bands.find((b) => b.box === entry.target);
          if (band) band.near = entry.isIntersecting;
        });
        sync();
      },
      { rootMargin: "220px 0px", threshold: 0 }
    );
    bands.forEach((band) => io.observe(band.box));
  } else {
    bands.forEach((band) => { band.near = true; });
    sync();
  }

  // 滚动时节流校正一次，避免一瞬间两块同时播
  let raf = 0;
  window.addEventListener(
    "scroll",
    () => {
      if (raf) return;
      raf = requestAnimationFrame(() => { raf = 0; sync(); });
    },
    { passive: true }
  );
})();
