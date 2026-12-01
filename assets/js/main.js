/* ============================================================
   张福镇 · 个人作品集  —  交互逻辑
   单页滚动 + 作品弹窗
   ============================================================ */

/* 视频均放在 assets/video/ 下（已压缩为网页版本），
   与站点同目录分发即可，无需依赖外部路径。 */

const WORKS = {
  /* ---------- 01 视频作品 ---------- */
  ruchang: {
    kicker: "微电影 · 公益主题",
    title: "《入场》",
    meta: ["真人实拍", "片长 5′57″", "戒烟主题", "1080P 网页版"],
    hero: { type: "video", src: "assets/video/ruchang.mp4", poster: "assets/img/poster-ruchang.jpg" },
    desc: [
      "一部戒烟主题的公益微电影。故事从校园与医院之间的往返展开，用一名青年与烟之间的关系，讲述「入场」——重新走回自己身体里的那个决定。",
      "全片 5 分 57 秒，真人实拍。",
    ],
    quote: "吸烟有害健康，不要让烟定义了你。 —— 影片标语",
  },

  yushu: {
    kicker: "AIGC 短片 · 获奖作品",
    title: "《玉树赛马》",
    meta: ["AIGC 生成", "片长 1′12″", "1920×1080", "2026「国青杯」艺术设计 一等奖"],
    hot: 3,
    hero: { type: "video", src: "assets/video/yushu.mp4", poster: "assets/img/poster-yushu.jpg" },
    desc: [
      "以玉树康巴人的赛马传统为题材的 AIGC 短片。镜头从草原赛马的群像切入，用一场奔跑串起这项被视作信仰的民俗。",
      "2026 年「国青杯」艺术设计一等奖获奖作品。",
    ],
    quote: "“从此赛马成为刻进康巴人血脉的信仰。” —— 片中字幕",
  },

  bug: {
    kicker: "AIGC 短片",
    title: "《我在故宫修BUG》",
    meta: ["AIGC 生成", "片长 2′58″", "1920×1080"],
    hero: { type: "video", src: "assets/video/bug.mp4", poster: "assets/img/poster-bug.jpg" },
    desc: [
      "以故宫文物修复为背景的 AIGC 短片。老师傅与年轻学徒隔着一张工作台相对而坐，「修文物」与「修 BUG」在同一个动作里重合。",
      "全片 2 分 58 秒，AI 生成画面 + 字幕叙事。",
    ],
    quote: "“没事，师傅让我来。” —— 片中台词",
  },

  persona: {
    kicker: "AIGC 角色资产",
    title: "角色形象设定",
    meta: ["角色一致性", "全站视觉锚点"],
    hero: { type: "image", src: "assets/img/persona.webp" },
    desc: [
      "整套 AIGC 创作的固定角色：深蓝色短发、藏青毛衣配条纹领带、棕色长裤。同一形象贯穿角色设定、场景镜头与海报，用来检验生成过程中的角色一致性。",
      "本站的人物形象也沿用这一角色，而不是使用本人照片。",
    ],
  },

  inspira: {
    kicker: "AIGC 视觉 · 短片封面海报",
    title: "短片封面海报",
    meta: ["AI 生成", "角色 + 相机 + 画笔"],
    hero: { type: "image", src: "assets/img/poster-inspira.png" },
    desc: [
      "以同一 AIGC 角色为主体的短片封面海报：云鲸、飞岛、调色盘与手持画笔的角色构成画面，把「摄影」与「绘画」两种表达并置。",
      "画面中的角色与站内人物形象同源。",
    ],
  },

  scenes: {
    kicker: "AIGC 角色资产",
    title: "角色场景镜头",
    meta: ["5 条短视频", "人物一致性测试"],
    gallery: [
      "assets/img/scene-1.jpg",
      "assets/img/scene-2.jpg",
      "assets/img/scene-3.jpg",
      "assets/img/scene-4.jpg",
      "assets/img/scene-5.jpg",
    ],
    hero: { type: "image", src: "assets/img/scene-1.jpg" },
    desc: [
      "5 条 5–6 秒的场景镜头，用于测试同一角色在不同场景、不同镜头语言下的一致性表现。",
    ],
  },

  /* ---------- 03 新闻作品 ---------- */
  datang: {
    kicker: "新闻摄影专题",
    title: "《大塘村里的制衣》",
    meta: ["新闻摄影", "8 张成组", "图说见下文"],
    hero: { type: "image", src: "assets/img/photo-1.jpg" },
    gallery: [
      "assets/img/photo-1.jpg",
      "assets/img/photo-2.jpg",
      "assets/img/photo-3.jpg",
      "assets/img/photo-4.jpg",
      "assets/img/photo-5.jpg",
      "assets/img/photo-6.jpg",
      "assets/img/photo-7.jpg",
      "assets/img/photo-8.jpg",
    ],
    desc: [
      "拍摄于广州市海珠区大塘村——一个距离广州塔直线距离仅约 3 公里的城中村。自 20 世纪 90 年代广州中大布匹市场成型以来，这里因租金便宜、就业机会多，吸引了大量外来务工者，逐渐形成了著名的「制衣村」。",
      "镜头里，制衣工人们的身影出现在村里的各个角落。招工桥街道上，女工们三两成群，男工蹲坐抽着闷烟，等待着老板带着招工牌和样衣出现。一旦谈妥工价，他们便钻进村中某栋居民楼里的作坊，开始一天的劳作。",
      "大塘村呈现出一种独特的反差：低矮杂乱的城中村与远处高耸的珠江新城、广州塔同框。然而，对许多工人来说，那座地标「招工桥从来不是观景台」，他们更关心的是今天的工价和明天的订单。",
      "这些照片记录的不仅是制衣工人们的劳动瞬间，更是成千上万异乡客在这座城市一角为生活奔波的真实缩影。",
    ],
  },

  nanyuan: {
    kicker: "深度报道 · 版面编辑",
    title: "《南苑周刊》校园创业专版",
    meta: ["2026.06.30 出刊", "采写 + 编辑", "与吴芷盈、陈杰豪合作"],
    hero: { type: "image", src: "assets/img/work-nanyuan.jpg" },
    desc: [
      "2026 年 6 月 30 日《南苑周刊》校园创业专题版面，负责采写与整版编辑。",
      "版面收录三篇稿件：《手作理想照进现实，校园创业者的突围》《低价起步，大学生的“轻创业”样本》《爱好至上，校园调酒摊主的自述》。",
    ],
  },

  data: {
    kicker: "数据新闻 · 交互网页",
    title: "毕业生租房压力",
    meta: ["数据清洗", "网页制作", "可在线浏览"],
    hero: { type: "image", src: "assets/img/poster-data.jpg" },
    desc: [
      "围绕「毕业生租房压力」做的数据新闻。先算账：北京、上海、深圳、广州、成都、长沙等城市的租金水平折算成收入占比，说明应届生的租房成本；再看痛点：把 13 类租房问题整理成排行条形图，房东问题、合同问题与押金问题排在最前。",
      "用可交互的网页承载图表，让数字能被一条条看完。本人负责数据清洗与网页制作。",
    ],
    link: { href: "https://www.coze.cn/s/0ke-IOiHhoQ/", label: "打开线上作品" },
  },

  /* ---------- 04 广告作品 ---------- */
  bushe: {
    kicker: "广播广告 · 获奖作品",
    title: "《补色》",
    meta: ["广播广告", "大广赛 广告广播赛道 广东省 三等奖", "2026"],
    hot: 1,
    hero: { type: "image", src: "assets/img/poster-bushe.jpg" },
    audio: "assets/audio/bushe.mp3",
    desc: [
      "大广赛广告广播赛道广东省三等奖作品，2026 年参赛。为 HBN 原白乳创作，用纯声音完成叙事与产品记忆点的搭建。",
    ],
  },

  shouchengji: {
    kicker: "广播广告",
    title: "《守城计》",
    meta: ["广播广告", "2026 大广赛参赛作品"],
    hero: { type: "image", src: "assets/img/poster-shouchengji.jpg" },
    audio: "assets/audio/shouchengji.mp3",
    desc: [
      "为 HBN 眼霜创作的广播广告。以「守城」为意象讲眼周护理，用声音叙事与节奏设计完成创意表达。",
    ],
  },

  yanbu: {
    kicker: "广播广告",
    title: "《眼部醒神曲》",
    meta: ["广播广告", "2026 大广赛参赛作品"],
    hero: { type: "image", src: "assets/img/poster-yanbu.jpg" },
    audio: "assets/audio/yanbu.mp3",
    desc: [
      "广播广告作品，以旋律感承载产品记忆点。",
    ],
  },

  shuanglu: {
    kicker: "平面广告 · 系列作品",
    title: "《藏光于器，持久于心》",
    meta: ["双鹿电池", "系列 3 张", "水墨国潮"],
    carousel: [
      "assets/img/shuanglu-xie.jpg",
      "assets/img/shuanglu-geng.jpg",
      "assets/img/shuanglu-zhu.jpg",
    ],
    desc: [
      "双鹿电池系列平面广告，以「写」「耕」「铸」三张一组，分别对应笔、锄、锤三种工具——同一颗电池被交到不同匠人的手里。",
      "现代电池的「持久」卖点，转化为古代劳动者「工具内藏光源／能量」的浪漫想象：电池不再是冰冷的工业品，而是藏在匠人工具里的一束光，是他们能够超越常人、持续劳作的秘密。",
      "文案采用「口语化主张 + 诗意化注解」的结构：第一句用「我有一颗…所以我能…」的句式，直接建立产品与能力的因果关系，朗朗上口。",
    ],
    quote: "“我有一颗双鹿电池，所以我能一笔到天亮不手抖。” —— 《写》",
  },

  yaogao: {
    kicker: "平面广告",
    title: "《一抹惊万红》",
    meta: ["平面广告", "京万红软膏", "新中式国潮"],
    hero: { type: "image", src: "assets/img/work-yaogao.jpg" },
    desc: [
      "京万红软膏平面广告。以「一抹惊万红，愈合更从容」为主标语，把中医人物、水墨山峦与产品包装组合在一起，走新中式国潮路线。",
    ],
  },

  guofeng: {
    kicker: "AI 生成 · 视觉素材",
    title: "新中式国风背景",
    meta: ["AI 生成", "水墨国潮风"],
    hero: { type: "image", src: "assets/img/work-guofeng.png" },
    desc: [
      "用 AI 生成的新中式水墨国潮风背景底图，兼具雅致的文化底蕴与现代视觉，作为平面设计的视觉底层使用。",
    ],
  },

  /* ---------- 02 新媒体运营：公众号推文 ---------- */
  m_award: {
    kicker: "新媒体运营 · 公众号推文",
    title: "平面广告获奖作品公示",
    meta: ["学院公众号", "赛事公示", "编排 / 排版"],
    hero: { type: "image", src: "assets/img/media-1.jpg", tall: true },
    desc: [
      "学院公众号发布的赛事公示推文。以一张夏日主题的蓝色海报作为开篇主视觉，公布第五届「传播天下，媒梦有你」平面广告赛道的获奖作品。",
    ],
    note: "在学院公众号内检索「张福镇」，可查看署名推文。",
  },

  m_copy: {
    kicker: "新媒体运营 · 公众号推文",
    title: "广告文案赛道征稿说明",
    meta: ["学院公众号", "征稿说明", "编排 / 排版"],
    hero: { type: "image", src: "assets/img/media-2.jpg", tall: true },
    desc: [
      "为「广告文案」赛道撰写的征稿说明。正文先交代这道题要参赛者做什么——选出想表达的选题，用短文或长文吸引目标受众的注意、传达产品或服务信息，并写明指导老师与承办、协办单位。",
      "「参赛要求」部分拆成条目：作品须围绕所选主题创作；作品格式按广告语、短文、长文三档分别限定字数，并注明统一使用 Word 文档提交。",
    ],
    note: "在学院公众号内检索「张福镇」，可查看署名推文。",
  },

  m_camp: {
    kicker: "新媒体运营 · 公众号推文",
    title: "校地研学合作会谈",
    meta: ["学院公众号", "会议报道", "编排 / 排版"],
    hero: { type: "image", src: "assets/img/media-3.jpg", tall: true },
    desc: [
      "一场校地研学合作会谈的现场报道。配图取参观营地现场，正文把会谈内容归成三个主题：校地合作共建研学教育、研学课程的创新性开发，以及实践课程与人文底蕴的深度融合。",
    ],
    note: "在学院公众号内检索「张福镇」，可查看署名推文。",
  },

  m_tea: {
    kicker: "新媒体运营 · 公众号推文",
    title: "「迎春手作，茶暖时光」",
    meta: ["学院公众号", "活动报道", "编排 / 排版"],
    hero: { type: "image", src: "assets/img/media-4.jpg", tall: true },
    desc: [
      "「迎春手作，茶暖时光」非遗民俗体验活动的报道。开篇以春日校园作引，随后交代活动的时间、地点与目的：4 月 1 日下午在教室开展非遗民俗体验，让同学在亲手体验中感受民俗乐趣。",
    ],
    note: "在学院公众号内检索「张福镇」，可查看署名推文。",
  },
};

/* ------------------------------------------------------------ */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

/* 导航滚动态 + 锚点高亮 */
const nav = $("#nav");
const navLinks = $$(".nav__links a");
const sections = navLinks
  .map((a) => document.querySelector(a.getAttribute("href")))
  .filter(Boolean);

function onScroll() {
  const y = window.scrollY;
  nav.classList.toggle("is-stuck", y > 24);

  let current = null;
  const offset = y + window.innerHeight * 0.32;
  sections.forEach((sec) => {
    if (sec.offsetTop <= offset) current = sec.id;
  });
  navLinks.forEach((a) => {
    a.classList.toggle("is-active", a.getAttribute("href") === "#" + current);
  });
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* 移动端菜单 */
const burger = $("#burger");
burger.addEventListener("click", () => nav.classList.toggle("is-open"));
navLinks.forEach((a) => a.addEventListener("click", () => nav.classList.remove("is-open")));

/* 滚动入场 */
const io = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) {
        e.target.classList.add("in");
        io.unobserve(e.target);
      }
    });
  },
  { threshold: 0.12, rootMargin: "0px 0px -40px 0px" }
);
$$(".section__head, .card, .flow, .feature, .about__side, .about__body .block, .stats, .subsection__head, .contact h2, .contact__links").forEach(
  (el, i) => {
    el.classList.add("reveal");
    el.style.transitionDelay = Math.min(i % 6, 5) * 60 + "ms";
    io.observe(el);
  }
);

/* 数字滚动 */
const counted = new WeakSet();
const statObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (!e.isIntersecting || counted.has(e.target)) return;
      counted.add(e.target);
      const el = e.target;
      const target = parseInt(el.dataset.count || "0", 10);
      const suffix = el.dataset.suffix || "";
      const dur = 1100;
      const t0 = performance.now();
      function tick(t) {
        const p = Math.min((t - t0) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = String(Math.round(target * eased)) + suffix;
        if (p < 1) requestAnimationFrame(tick);
      }
      requestAnimationFrame(tick);
    });
  },
  { threshold: 0.5 }
);
$$("[data-count]").forEach((el) => statObserver.observe(el));

/* ---------------- 弹窗 ---------------- */
const modal = $("#modal");
const modalContent = $("#modalContent");
let lastFocus = null;

function buildMediaHero(item) {
  if (item.hero) {
    if (item.hero.type === "video") {
      return `<div class="m-hero">
        <video controls playsinline preload="metadata" poster="${item.hero.poster || ""}">
          <source src="${item.hero.src}" type="video/mp4" />
        </video>
      </div>`;
    }
    return `<div class="m-hero m-hero--img${item.hero.tall ? " m-hero--tall" : ""}">
      <img src="${item.hero.src}" alt="${item.title}" />
      ${item.hero.tall ? `<span class="m-hero__hint">点击图片放大</span>` : ""}
    </div>`;
  }
  return "";
}

function buildGallery(list) {
  if (!list || !list.length) return "";
  return `<div class="m-gallery">${list
    .map((src, i) => `<img src="${src}" alt="${i + 1}" loading="lazy" />`)
    .join("")}</div>`;
}

function buildCarousel(list) {
  if (!list || !list.length) return "";
  const dots = list
    .map((_, i) => `<button type="button" class="${i === 0 ? "is-on" : ""}" aria-label="第 ${i + 1} 张"></button>`)
    .join("");
  return `<div class="m-carousel">
    <div class="m-carousel__stage">
      <img class="m-carousel__img" src="${list[0]}" alt="系列作品 1" />
      <button type="button" class="m-carousel__nav m-carousel__nav--prev" data-nav="-1" aria-label="上一张">
        <svg viewBox="0 0 24 24"><path d="M15 5l-7 7 7 7"/></svg>
      </button>
      <button type="button" class="m-carousel__nav m-carousel__nav--next" data-nav="1" aria-label="下一张">
        <svg viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>
      </button>
    </div>
    <div class="m-carousel__bar">
      <div class="m-carousel__dots">${dots}</div>
      <span class="m-carousel__count">1 / ${list.length}</span>
    </div>
  </div>`;
}

let carouselKeyHandler = null;

function initCarousel(list) {
  if (!list || !list.length) return;
  const box = modalContent.querySelector(".m-carousel");
  if (!box) return;
  const img = box.querySelector(".m-carousel__img");
  const count = box.querySelector(".m-carousel__count");
  const dots = Array.from(box.querySelectorAll(".m-carousel__dots button"));
  let i = 0;

  // 预载，避免翻页时闪白
  list.forEach((src) => {
    const im = new Image();
    im.src = src;
  });

  function go(n) {
    i = (n + list.length) % list.length;
    img.style.opacity = "0";
    window.setTimeout(() => {
      img.src = list[i];
      img.alt = `系列作品 ${i + 1}`;
      img.style.opacity = "1";
    }, 130);
    count.textContent = `${i + 1} / ${list.length}`;
    dots.forEach((d, k) => d.classList.toggle("is-on", k === i));
  }

  box.querySelectorAll("[data-nav]").forEach((btn) => {
    btn.addEventListener("click", (e) => {
      e.stopPropagation();
      go(i + Number(btn.dataset.nav));
    });
  });
  dots.forEach((d, k) =>
    d.addEventListener("click", (e) => {
      e.stopPropagation();
      go(k);
    })
  );

  carouselKeyHandler = (e) => {
    if (!modal.classList.contains("is-open")) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      go(i - 1);
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      go(i + 1);
    }
  };
  document.addEventListener("keydown", carouselKeyHandler);
}

function openWork(key) {
  const item = WORKS[key];
  if (!item) return;
  lastFocus = document.activeElement;

  const meta = (item.meta || [])
    .map((m, i) => `<span class="${item.hot === i ? "hot" : ""}">${m}</span>`)
    .join("");

  modalContent.innerHTML = `
    ${item.carousel ? buildCarousel(item.carousel) : buildMediaHero(item)}
    ${item.audio ? `<div class="m-audio"><audio controls preload="metadata" src="${item.audio}"></audio></div>` : ""}
    <div class="m-body">
      <p class="m-kicker">${item.kicker || ""}</p>
      <h3 class="m-title">${item.title}</h3>
      ${meta ? `<div class="m-meta">${meta}</div>` : ""}
      <div class="m-desc">${(item.desc || []).map((p) => `<p>${p}</p>`).join("")}</div>
      ${item.quote ? `<div class="m-quote">${item.quote}</div>` : ""}
      ${item.note ? `<div class="m-note">${item.note}</div>` : ""}
      ${
        item.link
          ? `<a class="m-link" href="${item.link.href}" target="_blank" rel="noopener">${item.link.label}
              <svg viewBox="0 0 24 24"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><path d="M15 3h6v6"/><path d="M10 14L21 3"/></svg>
             </a>`
          : ""
      }
    </div>
    ${buildGallery(
      (item.gallery || []).filter(
        (g) => !(item.hero && item.hero.type === "image" && g === item.hero.src)
      )
    )}
  `;

  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  document.body.classList.add("no-scroll");
  modalContent.scrollTop = 0;
  $(".modal__close").focus();

  if (item.carousel) initCarousel(item.carousel);

  // 长图（公众号推文）：点击在「适应窗口」与「原宽阅读」之间切换
  const tallHero = modalContent.querySelector(".m-hero--tall");
  if (tallHero) {
    const hint = tallHero.querySelector(".m-hero__hint");
    tallHero.addEventListener("click", () => {
      const zoomed = tallHero.classList.toggle("is-zoom");
      if (hint) hint.textContent = zoomed ? "点击图片还原" : "点击图片放大";
      modalContent.scrollTop = 0;
    });
  }

  // 视频源不可用时给出提示
  const v = modalContent.querySelector("video");
  if (v) {
    const fail = () => {
      v.parentElement.innerHTML = `<div class="ph" style="position:relative;aspect-ratio:16/9;background:#F3F1FA;color:#4A4566">
          <span>视频加载失败</span>
          <em>请检查 assets/video 下的文件是否完整</em>
        </div>`;
    };
    v.addEventListener("error", fail, true);
    const src = v.querySelector("source");
    if (src) src.addEventListener("error", fail);
  }
}

function closeModal() {
  if (carouselKeyHandler) {
    document.removeEventListener("keydown", carouselKeyHandler);
    carouselKeyHandler = null;
  }
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  document.body.classList.remove("no-scroll");
  modalContent.innerHTML = "";
  if (lastFocus) lastFocus.focus();
}

$$(".card--work").forEach((card) => {
  card.addEventListener("click", () => openWork(card.dataset.work));
  card.setAttribute("tabindex", "0");
  card.setAttribute("role", "button");
  card.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      openWork(card.dataset.work);
    }
  });
});

$$("[data-close]").forEach((el) => el.addEventListener("click", closeModal));
document.addEventListener("keydown", (e) => {
  if (e.key === "Escape" && modal.classList.contains("is-open")) closeModal();
});

/* 公众号推文卡片：站内弹窗打开，不跳转外部页面 */
$$(".shot").forEach((fig) => {
  const open = () => openWork(fig.dataset.work);
  fig.addEventListener("click", open);
  fig.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      open();
    }
  });
});

/* 图片放大（弹窗内画廊点击 → 新标签打开原图） */
modalContent.addEventListener("click", (e) => {
  const img = e.target.closest(".m-gallery img");
  if (img) window.open(img.src, "_blank");
});

/* ============================================================
   首屏人像卡：3D 倾斜 + 跟随光标的全息泛光
   （React Bits <ProfileCard /> 的原生 JS 移植：弹簧阻尼、
    进场扫光、视差、软高光、镭射光谱、明暗塑形）
   ============================================================ */
(function initPortraitCard() {
  const stage = document.querySelector(".hero__visual");
  const card = document.getElementById("portraitCard");
  if (!stage || !card) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const TILT = 12;      // 最大倾斜角（度），对应 tiltStrength
  const PARALLAX = 8;   // 人像视差（px）
  const clamp = (v, min, max) => Math.min(max, Math.max(min, v));

  const ax = { p: 0, v: 0, t: 0 };
  const ay = { p: 0, v: 0, t: 0 };
  const light = { p: 0, t: 0 };

  let raf = 0, lastT = 0, slowUntil = 0, touchId = null;
  let w = card.offsetWidth, h = card.offsetHeight;

  const write = () => {
    const tilt = Math.min(1, Math.hypot(ax.p, ay.p));
    const on = Math.min(1, Math.max(0, light.p));
    const s = stage.style;
    s.setProperty("--rx", (ay.p * TILT).toFixed(3) + "deg");
    s.setProperty("--ry", (-ax.p * TILT).toFixed(3) + "deg");
    s.setProperty("--lx", ((ax.p + 1) * 50).toFixed(2) + "%");
    s.setProperty("--ly", ((ay.p + 1) * 50).toFixed(2) + "%");
    s.setProperty("--sx", (ax.p * PARALLAX).toFixed(2) + "px");
    s.setProperty("--sy", (ay.p * PARALLAX).toFixed(2) + "px");
    s.setProperty("--px", (ax.p * on).toFixed(4));
    s.setProperty("--py", (ay.p * on).toFixed(4));
    s.setProperty("--active", on.toFixed(4));
    s.setProperty("--tilt", (tilt * on).toFixed(4));
  };

  const frame = (now) => {
    const dt = Math.min(0.05, (now - lastT) / 1000 || 0);
    lastT = now;
    const slow = now < slowUntil;
    const stiffness = slow ? 24 : 120;
    const damping = slow ? 9 : 16;
    const steps = Math.max(1, Math.ceil(dt / (1 / 120)));
    const step = dt / steps;
    for (let i = 0; i < steps; i++) {
      for (const axis of [ax, ay]) {
        axis.v += (stiffness * (axis.t - axis.p) - damping * axis.v) * step;
        axis.p += axis.v * step;
      }
    }
    const tau = light.t > light.p ? 0.18 : slow ? 0.9 : 0.45;
    light.p += (light.t - light.p) * (1 - Math.exp(-dt / tau));
    write();

    const moving =
      Math.abs(ax.t - ax.p) > 0.0005 || Math.abs(ay.t - ay.p) > 0.0005 ||
      Math.abs(ax.v) > 0.0005 || Math.abs(ay.v) > 0.0005 ||
      Math.abs(light.t - light.p) > 0.002;
    if (moving) {
      raf = requestAnimationFrame(frame);
    } else {
      ax.p = ax.t; ay.p = ay.t; light.p = light.t;
      write();
      raf = 0;
    }
  };

  const wake = () => {
    if (raf) return;
    lastT = performance.now();
    raf = requestAnimationFrame(frame);
  };

  const aim = (nx, ny, on = true) => {
    ax.t = clamp(nx, -1, 1);
    ay.t = clamp(ny, -1, 1);
    light.t = on ? 1 : 0;
    slowUntil = 0;
    wake();
  };

  /* 以未被 transform 的舞台区域为参照，避免卡片倾斜后包围盒膨胀导致坐标错位 */
  const aimAt = (e) => {
    const r = stage.getBoundingClientRect();
    if (!r.width || !r.height) return;
    const sx = Math.min(1, card.offsetWidth / r.width) || 1;
    const sy = Math.min(1, card.offsetHeight / r.height) || 1;
    const cx = (e.clientX - r.left) / r.width;
    const cy = (e.clientY - r.top) / r.height;
    aim(((cx - 0.5) * 2) / sx, ((cy - 0.5) * 2) / sy);
  };

  const release = () => aim(0, 0, false);

  stage.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse") aimAt(e); });
  stage.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse") aimAt(e);
    else if (e.pointerId === touchId) aimAt(e);
  });
  stage.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") release(); });
  stage.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "mouse") return;
    touchId = e.pointerId;
    aimAt(e);
  });
  stage.addEventListener("pointerup", (e) => {
    if (e.pointerId !== touchId) return;
    touchId = null;
    release();
  });
  stage.addEventListener("pointercancel", (e) => {
    if (e.pointerId !== touchId) return;
    touchId = null;
    release();
  });

  new ResizeObserver(() => { w = card.offsetWidth; h = card.offsetHeight; write(); }).observe(card);

  /* 进场：左上角扫一道光，1.4s 后收敛 */
  ax.p = 0.62; ay.p = -0.55; light.p = 1;
  slowUntil = performance.now() + 1400;
  write();
  wake();
})();

/* ============================================================
   首屏大标题：粒子文本
   （React Bits <ParticleText /> 的原生 JS 移植：
     按字形采样生成粒子、汇聚入场、指针推开、点击爆散、
     推开越远的粒子越白 —— 颜色取自原 DOM 的实际渲染色）
   ============================================================ */
(function initParticleTitle() {
  const wrap = document.querySelector(".hero__title-wrap");
  const title = document.getElementById("heroTitle");
  const canvas = document.getElementById("heroTitleCanvas");
  const hero = document.querySelector(".hero");
  if (!wrap || !title || !canvas || !hero) return;

  const reduceQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  if (reduceQuery.matches) return;

  const c2d = canvas.getContext("2d");
  if (!c2d) return;

  const STEP = 1.2;          // 采样步长（px），越小粒子越密
  const SIZE = 2.5;          // 粒子直径
  const SCATTER = 190;       // 入场散开距离
  const DURATION = 1500;     // 汇聚时长
  const STAGGER = 420;       // 单个粒子最大延迟
  const REPEL = 26;          // 指针推开力度
  const RADIUS = 92;         // 指针影响半径
  const DRIFT = 0.55;        // 静置微动
  const HEAT_RANGE = 20;     // 偏离多远完全变白
  const DEADZONE = 3;
  const TONES = 14;
  const MAX_PARTS = 18000;
  const TAU = Math.PI * 2;

  let parts = [];
  let W = 0, H = 0, PAD = 0, dpr = 1;
  /* 滚动形变进度：morphTarget 由滚动位置算出，morphK 平滑跟随 */
  let morphK = 0, morphTarget = 0, lastFade = 1, morphScroll = 0;
  const ballCenter = { x: 0, y: 0, r: 200 };
  let raf = 0, lastT = 0, startAt = 0;
  let gathering = false, bursting = false, visible = true, alive = true;
  let built = false, rebuildTimer = 0;
  const ptr = { active: false, x: 0, y: 0, sx: 0, sy: 0, primed: false };

  const easeOutCubic = (t) => 1 - Math.pow(1 - t, 3);
  const frac = (v) => v - Math.floor(v);

  const readGradient = (el) => {
    let bg = "";
    try { bg = window.getComputedStyle(el).backgroundImage || ""; } catch (e) { return null; }
    if (!bg || bg === "none") return null;
    const out = [];
    const re = /rgba?\(([^)]+)\)\s*([\d.]+%)?/g;
    let m;
    while ((m = re.exec(bg))) {
      const n = m[1].split(",").map(Number);
      if (n.length < 3) continue;
      out.push({ c: [n[0], n[1], n[2]], p: m[2] ? parseFloat(m[2]) / 100 : null });
    }
    return out.length ? out : null;
  };

  const wake = () => {
    if (raf || !visible || !alive) return;
    lastT = 0;
    raf = requestAnimationFrame(frame);
  };

  function build(animate) {
    const rect = title.getBoundingClientRect();
    if (rect.width < 20 || rect.height < 12) return;
    const hRect = hero.getBoundingClientRect();
    if (hRect.width < 80) return;

    const cs = window.getComputedStyle(title);
    let fs = parseFloat(cs.fontSize) || 48;
    let lh = parseFloat(cs.lineHeight) || fs * 1.2;
    const lsRaw = cs.letterSpacing;
    const ls = !lsRaw || lsRaw === "normal" ? "0px" : lsRaw;

    PAD = Math.max(6, Math.round(fs * 0.2));
    /* W/H = canvas（整块 hero）尺寸；TW/TH = 标题自身尺寸，用来采样字形 */
    W = Math.max(1, Math.round(hRect.width));
    H = Math.max(1, Math.round(hRect.height));
    const TW = Math.max(1, Math.round(rect.width));
    const TH = Math.max(1, Math.round(rect.height));
    const offX = rect.left - hRect.left;
    const offY = rect.top - hRect.top;
    dpr = Math.min(window.devicePixelRatio || 1, 2);

    canvas.width = Math.max(1, Math.round(W * dpr));
    canvas.height = Math.max(1, Math.round(H * dpr));

    const off = document.createElement("canvas");
    off.width = TW;
    off.height = TH + PAD * 2;
    const oc = off.getContext("2d", { willReadFrequently: true });
    if (!oc) return;

    let font = cs.fontWeight + " " + fs + "px " + cs.fontFamily;
    oc.font = font;
    if ("letterSpacing" in oc) oc.letterSpacing = ls;
    oc.textAlign = "left";
    oc.textBaseline = "alphabetic";

    const gradEl = title.querySelector(".grad");
    const gradText = gradEl ? gradEl.textContent.trim() : "";
    const gradStops = gradEl ? readGradient(gradEl) : null;
    const baseColor = cs.color;
    const lines = title.innerText.split("\n").map((s) => s.trim()).filter(Boolean);

    /* 极窄屏下若单行宽度超出容器，等比缩小字号避免被裁切 */
    let widest = 0;
    for (let i = 0; i < lines.length; i++) widest = Math.max(widest, oc.measureText(lines[i]).width);
    if (widest > TW) {
      const k = (TW / widest) * 0.98;
      fs = fs * k;
      lh = lh * k;
      PAD = Math.max(6, Math.round(fs * 0.2));
      font = cs.fontWeight + " " + fs + "px " + cs.fontFamily;
      oc.font = font;
      if ("letterSpacing" in oc) oc.letterSpacing = ls;
      oc.clearRect(0, 0, off.width, off.height);
    }

    for (let i = 0; i < lines.length; i++) {
      const text = lines[i];
      const m = oc.measureText(text);
      const asc = m.fontBoundingBoxAscent || fs * 0.86;
      const desc = m.fontBoundingBoxDescent || fs * 0.22;
      const baseline = PAD + i * lh + (lh - (asc + desc)) / 2 + asc;
      const w = Math.max(1, m.width);

      if (gradStops && text === gradText) {
        const g = oc.createLinearGradient(0, 0, w, 0);
        const n = gradStops.length;
        for (let k = 0; k < n; k++) {
          const p = gradStops[k].p == null ? k / Math.max(1, n - 1) : gradStops[k].p;
          const c = gradStops[k].c;
          g.addColorStop(Math.min(1, Math.max(0, p)), "rgb(" + c[0] + "," + c[1] + "," + c[2] + ")");
        }
        oc.fillStyle = g;
      } else {
        oc.fillStyle = baseColor;
      }
      oc.fillText(text, 0, baseline);
    }

    const data = oc.getImageData(0, 0, off.width, off.height).data;
    /* 采样步长是小数，坐标必须取整：浮点索引会读到 undefined，
       让整块画布都当成笔画，粒子就铺成一个方阵 */
    const samples = [];
    for (let y = 0; y < off.height; y += STEP) {
      const py = Math.floor(y);
      const row = py * off.width;
      for (let x = 0; x < TW; x += STEP) {
        const px = Math.floor(x);
        const idx = (row + px) * 4;
        if (data[idx + 3] <= 40) continue;
        samples.push(px, py, data[idx], data[idx + 1], data[idx + 2]);
      }
    }

    const total = samples.length / 5;
    if (!total) return;
    const stride = Math.max(1, Math.ceil(total / MAX_PARTS));

    /* 滚动形变目标：球面点云 */
    const ballCX = offX + TW / 2;
    const ballCY = offY + TH / 2;
    const ballR = Math.max(120, Math.min(W * 0.28, 168, TH * 1.05));

    const next = [];
    for (let i = 0; i < total; i += stride) {
      const o = i * 5;
      const tx = offX + samples[o] + 0.5;
      const ty = offY - PAD + samples[o + 1] + 0.5;
      const seed = ((i * 9301 + 49297) % 233280) / 233280;
      const depth = 0.45 + (((i * 233 + 97) % 1000) / 1000) * 0.9;
      const ang = seed * TAU;
      const dist = SCATTER * (0.35 + depth * 0.75);

      /* 球面均匀随机分布：不用黄金角螺旋 —— 粒子索引与文字扫描顺序连续，
         螺旋排布投影后会显出一圈圈“指纹纹”，旋转时还会闪 */
      const h1 = frac(Math.sin(i * 12.9898) * 43758.5453);
      const h2 = frac(Math.sin(i * 78.233) * 12345.6789);
      const yy = 2 * h1 - 1;
      const ring = Math.sqrt(Math.max(0, 1 - yy * yy));
      const th = h2 * TAU;
      const jitter = 0.9 + seed * 0.2;

      next.push({
        tx: tx, ty: ty,
        sx: animate ? tx + Math.cos(ang) * dist + (seed - 0.5) * SCATTER * 0.45 : tx,
        sy: animate ? ty + Math.sin(ang) * dist + (depth - 0.9) * SCATTER * 0.45 : ty,
        r: samples[o + 2], g: samples[o + 3], b: samples[o + 4],
        seed: seed, depth: depth,
        delay: animate ? seed * STAGGER : 0,
        /* 球面目标（相对球心）与形变延迟 */
        mx: Math.cos(th) * ring * ballR * jitter,
        my: yy * ballR * jitter,
        mz: Math.sin(th) * ring * ballR * jitter,
        mDelay: seed * 0.34,
        ox: 0, oy: 0, vx: 0, vy: 0
      });
    }
    ballCenter.x = ballCX;
    ballCenter.y = ballCY;
    ballCenter.r = ballR;

    parts = next;
    bursting = false;
    built = true;
    lastFade = -1; /* 强制下一帧重写 opacity（可能刚从形变态重建） */
    wrap.classList.add("is-particle");
    canvas.classList.add("is-live");

    if (animate) {
      gathering = true;
      startAt = performance.now();
      lastT = 0;
    } else {
      gathering = false;
    }
    wake();
  }

  function burstAt(x, y) {
    if (!parts.length) return;
    const reach = 90 + 70 + RADIUS * 0.25;
    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      const dx = p.tx + p.ox - x;
      const dy = p.ty + p.oy - y;
      const d = Math.hypot(dx, dy);
      if (d > reach) continue;
      const falloff = 1 - d / reach;
      const power = 950 * (0.2 + 0.8 * falloff * falloff) * (0.65 + p.depth * 0.45);
      const ang = Math.atan2(dy, dx) + (p.seed - 0.5) * 0.9;
      p.vx += Math.cos(ang) * power;
      p.vy += Math.sin(ang) * power;
    }
    bursting = true;
    wake();
  }

  function frame(now) {
    raf = 0;
    if (!alive || !visible || !parts.length) return;

    const dt = lastT ? Math.min(0.05, Math.max(0, (now - lastT) / 1000)) : 1 / 60;
    lastT = now;
    const frames = Math.max(dt * 60, 0.001);
    const chase = 1 - Math.pow(0.8, frames);
    const tSec = now * 0.001;

    /* 形变进度跟随滚动（带一点弹性，避免滚轮一格一格跳）。
       追得比原来快一档：滚轮停下时粒子要尽快落位，不能在半路慢慢飘。 */
    if (Math.abs(morphK - morphTarget) > 0.0008) {
      morphK += (morphTarget - morphK) * Math.min(1, chase * 1.55);
      if (Math.abs(morphK - morphTarget) < 0.002) morphK = morphTarget;
    } else {
      morphK = morphTarget;
    }
    const morphing = morphK > 0.002;
    const spin = tSec * 0.42 + morphK * 1.2;
    const cosS = Math.cos(spin), sinS = Math.sin(spin);
    const bcx = ballCenter.x;
    /* 球心按 0.88 的比例补偿滚动：球几乎钉在视口里慢慢自转，
       而不是跟着页面上移被导航栏切掉半颗 */
    const bcy = Math.min(ballCenter.y + morphScroll * 0.88, H - ballCenter.r * 1.04);
    const perspDen = ballCenter.r * 2.45;   /* 透视更足：前后尺度差拉开，球才不塌成圆盘 */

    if (ptr.active) {
      if (!ptr.primed) { ptr.sx = ptr.x; ptr.sy = ptr.y; ptr.primed = true; }
      ptr.sx += (ptr.x - ptr.sx) * chase;
      ptr.sy += (ptr.y - ptr.sy) * chase;
    }

    const buckets = new Map();
    let settle = true;

    for (let i = 0; i < parts.length; i++) {
      const p = parts[i];
      let bx, by;

      if (gathering) {
        const local = (now - startAt - p.delay) / DURATION;
        if (local < 0) {
          bx = p.sx; by = p.sy;
        } else if (local >= 1) {
          bx = p.tx; by = p.ty;
        } else {
          const t = easeOutCubic(local);
          bx = p.sx + (p.tx - p.sx) * t;
          by = p.sy + (p.ty - p.sy) * t;
        }
      } else {
        bx = p.tx + Math.sin(tSec * 0.9 + p.seed * 10) * DRIFT * p.depth;
        by = p.ty + Math.cos(tSec * 0.75 + p.depth * 10) * DRIFT * p.depth;
      }

      if (bursting) {
        p.vx += (-18 * p.ox - 7.5 * p.vx) * dt;
        p.vy += (-18 * p.oy - 7.5 * p.vy) * dt;
        p.ox += p.vx * dt;
        p.oy += p.vy * dt;
        if (Math.abs(p.ox) + Math.abs(p.oy) > 0.05 || Math.abs(p.vx) + Math.abs(p.vy) > 1) {
          settle = false;
        } else {
          p.ox = 0; p.oy = 0; p.vx = 0; p.vy = 0;
        }
        bx += p.ox;
        by += p.oy;
      }

      if (ptr.active) {
        const dx = bx - ptr.sx;
        const dy = by - ptr.sy;
        const d = Math.hypot(dx, dy);
        const rad2 = RADIUS * (1 - morphK * 0.55);
        if (d > 0 && d < rad2) {
          const f = Math.pow(1 - d / rad2, 2) * REPEL * (1 - morphK * 0.5);
          bx += (dx / d) * f;
          by += (dy / d) * f;
        }
      }

      /* 滚动的后半段：粒子飞向球面目标点，各自带一点延迟。
         延迟窗口压到 0.72 收满 —— 球要尽早成形，不能让一半粒子还在半路上飘 */
      let pers = 1;
      let depthK = 0.5;
      if (morphing) {
        const kk = Math.min(1, Math.max(0, (morphK - p.mDelay * 0.5) / 0.55));
        if (kk > 0) {
          const e = 1 - Math.pow(1 - kk, 3);
          const rx = p.mx * cosS - p.mz * sinS;
          const rz = p.mx * sinS + p.mz * cosS;
          pers = 1 / (1 - rz / perspDen);
          /* 0 = 球面正对镜头，1 = 球背面 */
          depthK = 0.5 + rz / (2 * ballCenter.r);
          bx += (bcx + rx * pers - bx) * e;
          by += (bcy + p.my * pers - by) * e;
        }
      }

      const _dx = bx - p.tx, _dy = by - p.ty;
      const off2 = Math.sqrt(_dx * _dx + _dy * _dy);
      let tone = 0;
      if (morphing) {
        /* 球的体积感：正面的点亮、背面的点沉下去（浅色底上白点会消失，
           所以这里往深色走，而不是像指针推开那样往白走） */
        tone = Math.round(Math.min(1, Math.max(0, depthK)) * (TONES - 1) * 0.9);
      } else if (off2 > DEADZONE) {
        tone = Math.min(TONES - 1, Math.round(((off2 - DEADZONE) / HEAT_RANGE) * (TONES - 1)));
      }

      /* 球体用站点主色统一着色，否则原文字的黑+渐变混在一起会花 */
      const pr = morphing ? 108 : p.r;
      const pg = morphing ? 78 : p.g;
      const pb = morphing ? 242 : p.b;
      const key = (tone << 18) | ((pr >> 2) << 12) | ((pg >> 2) << 6) | (pb >> 2);
      let arr = buckets.get(key);
      if (!arr) { arr = []; buckets.set(key, arr); }
      arr.push(bx, by);
    }

    if (gathering && now - startAt > DURATION + STAGGER + 80) gathering = false;
    if (bursting && settle) bursting = false;

    /* 淡出与形变解耦：先让球完整成形并停一会儿，滚到 hero 下半段再整体收掉，
       避免球还没成形就已经半透明、看起来像一团散沙 */
    const fade = 1 - Math.min(1, Math.max(0, (morphScroll - H * 0.44) / (H * 0.18)));
    const fadeDelta = Math.abs(fade - lastFade);
    if (fadeDelta > 0.004) {
      canvas.style.opacity = String(fade);
      lastFade = fade;
    }

    c2d.setTransform(dpr, 0, 0, dpr, 0, 0);
    c2d.clearRect(0, 0, W, H);

    buckets.forEach((arr, key) => {
      const tone = (key >> 18) & 63;
      const qr = (key >> 12) & 63;
      const qg = (key >> 6) & 63;
      const qb = key & 63;
      const k = tone / (TONES - 1);
      let r, g, b;
      if (morphing) {
        /* 球形态：近亮远深，做出厚度，浅色底上不会糊成一片白雾 */
        const s = 1 - 0.66 * k;
        r = Math.round(qr * 4 * s);
        g = Math.round(qg * 4 * s);
        b = Math.round(qb * 4 * s);
      } else {
        r = Math.round((qr << 2) + (255 - (qr << 2)) * k);
        g = Math.round((qg << 2) + (255 - (qg << 2)) * k);
        b = Math.round((qb << 2) + (255 - (qb << 2)) * k);
      }
      c2d.fillStyle = "rgb(" + r + "," + g + "," + b + ")";
      /* 球形态下近处的点给大一档，体积感更明确 */
      const rad = morphing ? (SIZE / 2) * (1.75 - 0.62 * k) : SIZE / 2;
      if (tone > TONES * 0.78 && !morphing) {
        c2d.shadowColor = "rgba(255,255,255,.8)";
        c2d.shadowBlur = 4;
      } else {
        c2d.shadowBlur = 0;
        c2d.shadowColor = "transparent";
      }
      c2d.beginPath();
      for (let i = 0; i < arr.length; i += 2) {
        c2d.moveTo(arr[i] + rad, arr[i + 1]);
        c2d.arc(arr[i], arr[i + 1], rad, 0, TAU);
      }
      c2d.fill();
    });
    c2d.shadowBlur = 0;
    c2d.shadowColor = "transparent";

    /* 只在“真的在动”时续帧：粒子落位、指针离开、球定格之后立刻停，
       否则一万多个点每帧空转，滚动时帧率全被吃掉。
       正在淡入淡出的那一段也要继续跑，不然球会一格一格地跳暗。 */
    if (gathering || bursting || ptr.active || fadeDelta > 0.004 || morphK !== morphTarget) raf = requestAnimationFrame(frame);
  }

  /* 滚动进度 → 形变进度：滚过 0.3 屏粒子聚成球，再往下滚就让球淡出。
     窄屏（≤1024，hero 已变单列）不做形变：球会变成挂在顶边的半颗，
     那里只让粒子标题随页面自然滚出即可。 */
  let morphIdle = 0;
  const applyMorph = () => {
    /* 文字先退场，给球留出干净的区域 */
    hero.classList.toggle("is-morphing", morphTarget > 0.34);
    wake();
  };
  /* 滚轮停下后若停在半路，补到更近的一端：要么完整文字、要么完整球，
     不再留一团“散沙”定格在屏幕中间 */
  const settleMorph = () => {
    if (morphTarget > 0.06 && morphTarget < 0.94) {
      morphTarget = morphTarget >= 0.5 ? 1 : 0;
      applyMorph();
    }
  };
  const onScrollMorph = () => {
    const vh = window.innerHeight || 800;
    morphScroll = window.scrollY;
    const wide = window.innerWidth > 1024;
    const raw = wide ? (morphScroll - vh * 0.015) / (vh * 0.3) : 0;
    morphTarget = Math.min(1, Math.max(0, raw));
    applyMorph();
    clearTimeout(morphIdle);
    morphIdle = setTimeout(settleMorph, 220);
  };
  window.addEventListener("scroll", onScrollMorph, { passive: true });
  window.addEventListener("resize", onScrollMorph, { passive: true });
  onScrollMorph();

  hero.addEventListener("pointermove", (e) => {
    const r = canvas.getBoundingClientRect();
    ptr.x = e.clientX - r.left;
    ptr.y = e.clientY - r.top;
    if (!ptr.active) { ptr.sx = ptr.x; ptr.sy = ptr.y; ptr.primed = true; }
    ptr.active = true;
    wake();
  }, { passive: true });

  hero.addEventListener("pointerleave", () => {
    ptr.active = false;
    ptr.primed = false;
    wake();
  });

  wrap.addEventListener("pointerdown", (e) => {
    const r = canvas.getBoundingClientRect();
    burstAt(e.clientX - r.left, e.clientY - r.top);
  });

  if ("IntersectionObserver" in window) {
    new IntersectionObserver((entries) => {
      visible = entries[0].isIntersecting;
      if (visible) wake();
    }, { threshold: 0 }).observe(hero);
  }

  document.addEventListener("visibilitychange", () => {
    visible = !document.hidden;
    if (visible) wake();
  });

  if ("ResizeObserver" in window) {
    new ResizeObserver(() => {
      if (!built) return;
      clearTimeout(rebuildTimer);
      rebuildTimer = setTimeout(() => build(false), 180);
    }).observe(hero);
  }

  const start = () => {
    requestAnimationFrame(() => build(true));
  };
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(start).catch(start);
  } else {
    start();
  }
})();
