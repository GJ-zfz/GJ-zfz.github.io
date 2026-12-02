/* ============================================================
   新闻作品 · 粒子树
   - 从透明树图采样生成粒子（WebGL 点精灵）
   - 粒子带轻微流体漂移 + 呼吸闪烁，树干稳、树冠散
   - 树根处叠加极淡的同心圆涟漪，缓慢向外扩散
   ============================================================ */
(function () {
  var stage = document.getElementById('newsStage');
  if (!stage) return;

  var treeCanvas = document.getElementById('treeCanvas');
  var rippleCanvas = document.getElementById('rippleCanvas');
  var SRC = 'assets/img/tree-particles.webp?v=20261202g';
  var MAX_PARTS = 62000;
  var MAX_PARTS_M = 20000;

  /* ---------- 树在舞台中的位置（与预览稿一致） ---------- */
  var TREE = { left: 0.096, top: 0.1208, width: 0.83, ratio: 619 / 1100 };

  var guardTimer = 0, probe = true;

  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var isSmall = window.matchMedia && window.matchMedia('(max-width: 900px)').matches;

  /* ============================================================
     涟漪
     ============================================================ */
  var rc = rippleCanvas.getContext('2d');
  var rippleW = 0, rippleH = 0, rippleDpr = 1;

  function sizeRipple() {
    var r = stage.getBoundingClientRect();
    rippleDpr = Math.min(window.devicePixelRatio || 1, 2);
    rippleW = r.width;
    rippleH = r.height;
    rippleCanvas.width = Math.round(r.width * rippleDpr);
    rippleCanvas.height = Math.round(r.height * rippleDpr);
    rc.setTransform(rippleDpr, 0, 0, rippleDpr, 0, 0);
  }

  function drawRipple(t) {
    rc.clearRect(0, 0, rippleW, rippleH);

    var cx = rippleW * 0.5;
    var cy = rippleH * 0.895;
    var maxR = rippleW * 0.46;
    var squash = 0.255;
    var rings = 4;
    var period = 11.0;                 // 一圈走完的时间（秒）

    for (var i = 0; i < rings; i++) {
      var phase = ((t / period) + i / rings) % 1;
      var r = phase * maxR;
      var fade = Math.sin(Math.PI * phase);
      fade = fade * fade;
      var a = fade * 0.20;

      rc.save();
      rc.translate(cx, cy);
      rc.scale(1, squash);

      rc.beginPath();
      rc.arc(0, 0, r, 0, Math.PI * 2);
      rc.lineWidth = 1.15 + phase * 1.2;
      rc.strokeStyle = 'rgba(126,96,224,' + (a * 0.95).toFixed(3) + ')';
      rc.stroke();

      rc.beginPath();
      rc.arc(0, 0, r * 0.972, 0, Math.PI * 2);
      rc.lineWidth = 0.9;
      rc.strokeStyle = 'rgba(255,255,255,' + (a * 0.75).toFixed(3) + ')';
      rc.stroke();

      rc.restore();
    }

    // 树根柔光池
    var g = rc.createRadialGradient(cx, cy, 0, cx, cy, maxR * 0.72);
    g.addColorStop(0, 'rgba(255,255,255,0.34)');
    g.addColorStop(0.45, 'rgba(206,186,252,0.16)');
    g.addColorStop(1, 'rgba(206,186,252,0)');
    rc.save();
    rc.translate(cx, cy);
    rc.scale(1, 0.42);
    rc.beginPath();
    rc.arc(0, 0, maxR * 0.72, 0, Math.PI * 2);
    rc.fillStyle = g;
    rc.fill();
    rc.restore();
  }

  /* ============================================================
     粒子
     ============================================================ */
  var gl = null, prog = null, buffers = null, loc = null;
  var count = 0;
  var startTime = performance.now();
  var running = false, visible = true, rafId = 0;

  var VS = [
    'attribute vec2 aPos;',
    'attribute vec3 aColor;',
    'attribute float aSize;',
    'attribute float aPhase;',
    'attribute float aAmp;',
    'attribute float aAlpha;',
    'uniform vec2 uOffset;',
    'uniform vec2 uScale;',
    'uniform float uTime;',
    'uniform float uDpr;',
    'uniform float uGlow;',
    'uniform float uAspect;',
    'varying vec3 vColor;',
    'varying float vAlpha;',
    'void main(){',
    '  vec2 p = uOffset + aPos * uScale;',
    '  float t = uTime;',
    '  float ph = aPhase * 6.28318;',
    // 两段不同频率的流动，让粒子像被气流轻推
    '  float n1 = sin(t * 0.42 + ph + p.y * 5.2);',
    '  float n2 = cos(t * 0.33 + ph * 1.7 + p.x * 4.6);',
    '  float n3 = sin(t * 0.17 + ph * 0.6);',
    '  float amp = aAmp * 0.0026;',
    '  p += vec2(n1 * 0.7 + n3 * 0.5, n2 * 0.55 + n3 * 0.45) * amp;',
    '  vec2 clip = vec2(p.x, p.y) * 2.0 - 1.0;',
      '  gl_Position = vec4(clip.x, -clip.y, 0.0, 1.0);',
    '  float tw = 0.78 + 0.22 * sin(t * 1.15 + ph * 2.0);',
    '  vAlpha = tw * aAlpha;',
    '  vColor = aColor;',
    '  gl_PointSize = aSize * uDpr * (1.0 + 0.1 * sin(t * 0.9 + ph * 3.0)) * (uGlow > 0.5 ? 3.1 : 1.0);',
    '}'
  ].join('\n');

  var FS = [
    'precision mediump float;',
    'varying vec3 vColor;',
    'varying float vAlpha;',
    'uniform highp float uGlow;',
    'void main(){',
    '  vec2 d = gl_PointCoord - vec2(0.5);',
    '  float r = length(d);',
    '  if (r > 0.5) discard;',
    '  float a = smoothstep(0.5, 0.30, r);',
    '  float aa = a * vAlpha;',
    '  if (uGlow > 0.5) aa *= 0.085;',
    '  gl_FragColor = vec4(vColor, aa);',
    '}'
  ].join('\n');

  function compile(type, src) {
    var s = gl.createShader(type);
    gl.shaderSource(s, src);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
      console.warn('shader', gl.getShaderInfoLog(s));
      return null;
    }
    return s;
  }

  function initGL() {
    gl = treeCanvas.getContext('webgl', {
      alpha: true, antialias: false, premultipliedAlpha: false, depth: false
    });
    if (!gl) return false;

    var vs = compile(gl.VERTEX_SHADER, VS);
    var fs = compile(gl.FRAGMENT_SHADER, FS);
    if (!vs || !fs) return false;

    prog = gl.createProgram();
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
      console.warn('link', gl.getProgramInfoLog(prog));
      return false;
    }
    gl.useProgram(prog);

    buffers = {
      pos: gl.createBuffer(),
      color: gl.createBuffer(),
      size: gl.createBuffer(),
      phase: gl.createBuffer(),
      amp: gl.createBuffer(),
      alpha: gl.createBuffer()
    };

    loc = {
      aPos: gl.getAttribLocation(prog, 'aPos'),
      aColor: gl.getAttribLocation(prog, 'aColor'),
      aSize: gl.getAttribLocation(prog, 'aSize'),
      aPhase: gl.getAttribLocation(prog, 'aPhase'),
      aAmp: gl.getAttribLocation(prog, 'aAmp'),
      aAlpha: gl.getAttribLocation(prog, 'aAlpha'),
      uOffset: gl.getUniformLocation(prog, 'uOffset'),
      uScale: gl.getUniformLocation(prog, 'uScale'),
      uTime: gl.getUniformLocation(prog, 'uTime'),
      uDpr: gl.getUniformLocation(prog, 'uDpr'),
      uAspect: gl.getUniformLocation(prog, 'uAspect'),
      uGlow: gl.getUniformLocation(prog, 'uGlow')
    };

    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
    gl.clearColor(0, 0, 0, 0);
    return true;
  }

  function sizeTree() {
    var r = stage.getBoundingClientRect();
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    treeCanvas.width = Math.round(r.width * dpr);
    treeCanvas.height = Math.round(r.height * dpr);
    if (gl) gl.viewport(0, 0, treeCanvas.width, treeCanvas.height);
    return dpr;
  }

  /* ---------- 从图里采样粒子 ---------- */
  function buildParticles(dpr) {
    var img = new Image();
    var settled = false;

    // 兜底：8 秒内既没出粒子也没报错，就直接显示静态树，绝不留白
    guardTimer = setTimeout(function () {
      if (!settled && !stage.classList.contains('is-particles')) {
        stage.classList.add('has-fallback');
      }
    }, 8000);

    img.onload = function () {
      if (settled) return;
      settled = true;
      clearTimeout(guardTimer);
      try {
      var w = img.naturalWidth, h = img.naturalHeight;
      var off = document.createElement('canvas');
      off.width = w; off.height = h;
      var octx = off.getContext('2d');
      octx.drawImage(img, 0, 0);

      var data;
      try {
        data = octx.getImageData(0, 0, w, h).data;
      } catch (e) {
        return;
      }

      var target = isSmall ? MAX_PARTS_M : MAX_PARTS;
      var step = 1;
      var candidates = [];
      for (var y = 0; y < h; y += step) {
        for (var x = 0; x < w; x += step) {
          var i = (y * w + x) * 4;
          var al = data[i + 3];
          if (al > 56) candidates.push(i);
        }
      }

      // 均匀抽样到目标数量
      var picked = [];
      if (candidates.length <= target) {
        picked = candidates;
      } else {
        var stride = candidates.length / target;
        for (var k = 0; k < target; k++) picked.push(candidates[Math.floor(k * stride)]);
      }

      count = picked.length;
      var pos = new Float32Array(count * 2);
      var col = new Float32Array(count * 3);
      var siz = new Float32Array(count);
      var pha = new Float32Array(count);
      var amp = new Float32Array(count);
      var alp = new Float32Array(count);

      var scale = dpr > 1.5 ? 1.0 : 0.85;

      for (var n = 0; n < count; n++) {
        var idx = picked[n];
        var px = (idx / 4) % w;
        var py = Math.floor((idx / 4) / w);
        var o = n * 2;
        var u = px / w, v = py / h;
        pos[o] = u; pos[o + 1] = v;

        // 颜色略提亮，边缘像素提高不透明度补偿
        var r0 = data[idx] / 255, g0 = data[idx + 1] / 255, b0 = data[idx + 2] / 255;
        var a0 = data[idx + 3] / 255;
        // 抽掉白雾的水分：提饱和、压一点亮度，粒子才是彩色的
        var gry = r0 * .299 + g0 * .587 + b0 * .114;
        var SAT = 2.15, LUM = 1.06;
        var cr = Math.min(1, (gry + (r0 - gry) * SAT) * LUM);
        var cg = Math.min(1, (gry + (g0 - gry) * SAT) * LUM);
        var cb = Math.min(1, (gry + (b0 - gry) * SAT) * LUM);
        // 越淡的粒子越靠白，形成"光雾"，在紫底上才亮得起来
        var wMix = (1 - a0) * 0.42;
        col[n * 3]     = cr + (1 - cr) * wMix;
        col[n * 3 + 1] = cg + (1 - cg) * wMix;
        col[n * 3 + 2] = cb + (1 - cb) * wMix;

        // 树冠外缘（离中心远、靠上）散得更开
        var dx = (u - 0.49) * 2.1;
        var dy = (v - 0.62) * 1.5;
        var loosen = Math.min(1, Math.sqrt(dx * dx + dy * dy)) * 0.75 + 0.25;
        var rnd = Math.random();
        amp[n] = (0.35 + rnd * 0.75) * loosen;

        siz[n] = (2.30 + Math.random() * 1.40) * scale * (0.88 + loosen * 0.30);
        pha[n] = Math.random();
        alp[n] = Math.min(1, 0.72 + a0 * 0.28);
      }

      gl.bindBuffer(gl.ARRAY_BUFFER, buffers.pos);
      gl.bufferData(gl.ARRAY_BUFFER, pos, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers.color);
      gl.bufferData(gl.ARRAY_BUFFER, col, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers.size);
      gl.bufferData(gl.ARRAY_BUFFER, siz, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers.phase);
      gl.bufferData(gl.ARRAY_BUFFER, pha, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers.amp);
      gl.bufferData(gl.ARRAY_BUFFER, amp, gl.STATIC_DRAW);
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers.alpha);
      gl.bufferData(gl.ARRAY_BUFFER, alp, gl.STATIC_DRAW);

      stage.classList.add('is-particles');
      start();
      } catch (e) {
        console.warn('particles build failed', e);
        stage.classList.add('has-fallback');
      }
    };

    img.onerror = function () {
      if (settled) return;
      settled = true;
      clearTimeout(guardTimer);
      stage.classList.add('has-fallback');
    };

    img.decoding = 'async';
    img.src = SRC;
    if (img.decode) img.decode().catch(function () {});
  }

  /* ---------- 渲染循环 ---------- */
  function frame() {
    rafId = requestAnimationFrame(frame);
    if (!visible || !gl || !count) return;

    var now = (performance.now() - startTime) / 1000;
    var dpr = Math.min(window.devicePixelRatio || 1, 2);
    var r = stage.getBoundingClientRect();
    var aspect = r.width / r.height;

    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(prog);

    var attrs = [
      ['pos', loc.aPos, 2],
      ['color', loc.aColor, 3],
      ['size', loc.aSize, 1],
      ['phase', loc.aPhase, 1],
      ['amp', loc.aAmp, 1],
      ['alpha', loc.aAlpha, 1]
    ];
    for (var a = 0; a < attrs.length; a++) {
      var it = attrs[a];
      gl.bindBuffer(gl.ARRAY_BUFFER, buffers[it[0]]);
      gl.enableVertexAttribArray(it[1]);
      gl.vertexAttribPointer(it[1], it[2], gl.FLOAT, false, 0, 0);
    }

    gl.uniform2f(loc.uOffset, TREE.left, TREE.top);
    gl.uniform2f(loc.uScale, TREE.width, TREE.width * (r.width / r.height) * TREE.ratio);
    gl.uniform1f(loc.uTime, now);
    gl.uniform1f(loc.uDpr, dpr);
    gl.uniform1f(loc.uAspect, aspect);

    // 先铺一层放大的柔光，再画实心粒子：树会从背景里"浮"起来
    gl.uniform1f(loc.uGlow, 1.0);
    gl.drawArrays(gl.POINTS, 0, count);
    gl.uniform1f(loc.uGlow, 0.0);
    gl.drawArrays(gl.POINTS, 0, count);

    // 首帧自检：这一帧如果什么都没画出来，说明这台机器上 WebGL 实际不可用
    if (probe) {
      probe = false;
      try {
        var bw = gl.drawingBufferWidth, bh = gl.drawingBufferHeight;
        var px = new Uint8Array(48 * 48 * 4);
        gl.readPixels(Math.max(0, (bw >> 1) - 24), Math.max(0, Math.round(bh * 0.42) - 24),
                      48, 48, gl.RGBA, gl.UNSIGNED_BYTE, px);
        var sum = 0;
        for (var q = 3; q < px.length; q += 4) sum += px[q];
        if (sum < 30) stage.classList.add('has-fallback');
      } catch (e) { /* 读不到就当正常 */ }
    }

    drawRipple(now);
  }

  function start() {
    if (running) return;
    running = true;
    rafId = requestAnimationFrame(frame);
  }

  function stop() {
    running = false;
    if (rafId) cancelAnimationFrame(rafId);
    rafId = 0;
  }

  /* ---------- 尺寸 / 可见性 ---------- */
  function resize() {
    sizeRipple();
    sizeTree();
    if (!count) drawRipple((performance.now() - startTime) / 1000);
  }

  var rt = 0;
  window.addEventListener('resize', function () {
    clearTimeout(rt);
    rt = setTimeout(resize, 160);
  });

  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      if (visible && !reduceMotion) start();
      if (!visible) stop();
    }, { rootMargin: '120px' }).observe(stage);
  }

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) stop();
    else if (visible && !reduceMotion) start();
  });

  /* ---------- 启动 ---------- */
  sizeRipple();
  // 先画一帧涟漪，粒子加载好之前也有底
  drawRipple(0);

  if (reduceMotion) {
    stage.classList.add('reduce-motion', 'has-fallback');
    return;
  }

  if (isSmall) { stage.classList.add('has-fallback'); return; }   // 窄屏走静态图

  if (!initGL()) {
    stage.classList.add('has-fallback');
    return;
  }
  sizeTree();
  buildParticles(Math.min(window.devicePixelRatio || 1, 2));
})();
