/* ============================================================
   导航栏果冻药丸（移植 React Bits <GooeyNav /> 的 JS + CSS 版）
   - WebGL2 距离场（metaball）绘制药丸与液滴，切换时药丸碎成
     液滴飞向新项并重新融合
   - 上层复制一份同尺寸文字，用 clip-path 沿药丸轮廓裁切，
     使药丸内的文字变白
   - 无 WebGL2 时退回 CSS 渐变药丸（fallback 元素）
   ============================================================ */
(function () {
  "use strict";

  var host = document.getElementById("gooeyNav");
  if (!host) return;
  var stage = host.querySelector(".gooey__stage");
  var canvas = host.querySelector(".gooey__canvas");
  var fallback = host.querySelector(".gooey__fallback");
  var list = host.querySelector(".gooey__list");
  var overlay = host.querySelector(".gooey__list--active");
  if (!stage || !canvas || !list || !overlay) return;

  var MARGIN = 72;
  var MAX_DROPS = 32;
  var MAX_PILLS = 4;

  var reduced = window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var CFG = {
    animationTime: 620,
    particleCount: 14,
    timeVariance: 280,
    spread: 54,
    gooeyness: 0.55,
    wobble: 0.5,
    hoverEffect: true,
    pillA: [0.420, 0.298, 0.941],   /* #6B4CF0 */
    pillB: [0.949, 0.408, 0.557],   /* #F2688E */
    hoverColor: [0.420, 0.298, 0.941, 0.07],
    shadow: 0.2
  };

  /* ---------- 着色器 ---------- */
  var VERTEX = "#version 300 es\nin vec2 aPosition;\nvoid main(){gl_Position=vec4(aPosition,0.0,1.0);}\n";

  var FRAGMENT = [
    "#version 300 es",
    "precision highp float;",
    "uniform vec2 uSize;",
    "uniform float uRatio;",
    "uniform vec4 uPills[" + MAX_PILLS + "];",
    "uniform vec4 uHover;",
    "uniform vec4 uDrops[" + MAX_DROPS + "];",
    "uniform vec2 uTails[" + MAX_DROPS + "];",
    "uniform vec3 uTints[" + MAX_DROPS + "];",
    "uniform int uCount;",
    "uniform float uSmooth;",
    "uniform vec3 uPillA;",
    "uniform vec3 uPillB;",
    "uniform vec4 uHoverColor;",
    "uniform float uShadow;",
    "out vec4 outColor;",
    /* 每个药丸内部各自从紫渐变到粉，不随它在导航里的位置偏移 */
    "vec3 pillAt(vec2 p, vec4 box){",
    "  float x0 = box.x - box.z;",
    "  float w = max(box.z * 2.0, 1.0);",
    "  return mix(uPillA, uPillB, clamp((p.x - x0) / w, 0.0, 1.0));",
    "}",
    "float sdPill(vec2 p, vec4 box){",
    "  vec2 e = max(box.zw, vec2(0.0));",
    "  float r = min(e.x, e.y);",
    "  vec2 q = abs(p - box.xy) - e + r;",
    "  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;",
    "}",
    "float sdCapsule(vec2 p, vec2 a, vec2 b, float r){",
    "  vec2 pa = p - a; vec2 ba = b - a;",
    "  float h = clamp(dot(pa, ba) / max(dot(ba, ba), 0.0001), 0.0, 1.0);",
    "  return length(pa - ba * h) - r;",
    "}",
    "vec4 blend(vec4 a, vec4 b, float k){",
    "  float h = clamp(0.5 + 0.5 * (b.w - a.w) / k, 0.0, 1.0);",
    "  return vec4(mix(b.rgb, a.rgb, h), mix(b.w, a.w, h) - k * h * (1.0 - h));",
    "}",
    "vec4 field(vec2 p){",
    "  vec4 shape = vec4(uPillA, 1e5);",
    "  for (int i = 0; i < " + MAX_PILLS + "; i++){",
    "    vec4 pill = uPills[i];",
    "    if (pill.z <= 0.0) continue;",
    "    shape = blend(shape, vec4(pillAt(p, pill), sdPill(p, pill)), uSmooth);",
    "  }",
    "  for (int i = 0; i < " + MAX_DROPS + "; i++){",
    "    if (i >= uCount) break;",
    "    vec4 drop = uDrops[i];",
    "    if (drop.z <= 0.0) continue;",
    "    float d = sdCapsule(p, drop.xy, drop.xy - uTails[i], drop.z);",
    "    if (d > shape.w + uSmooth) continue;",
    "    shape = blend(shape, vec4(uTints[i], d), uSmooth);",
    "  }",
    "  return shape;",
    "}",
    "void main(){",
    "  vec2 p = vec2(gl_FragCoord.x, uSize.y * uRatio - gl_FragCoord.y) / uRatio;",
    "  vec4 shape = field(p);",
    "  float d = shape.w;",
    "  float aa = max(fwidth(d), 0.35);",
    "  float body = clamp(0.5 - d / aa, 0.0, 1.0);",
    "  vec2 grad = vec2(dFdx(d), -dFdy(d));",
    "  vec2 n = length(grad) > 0.0001 ? normalize(grad) : vec2(0.0, 1.0);",
    "  float rim = (1.0 - smoothstep(0.0, 1.6, -d)) * max(0.0, -n.y) * 0.34;",
    "  vec3 fill = mix(shape.rgb, vec3(1.0), rim) * (1.0 - 0.06 * max(0.0, n.y) * (1.0 - smoothstep(0.0, 6.0, -d)));",
    "  float lifted = field(p - vec2(0.0, 3.0)).w;",
    "  float shadow = (1.0 - smoothstep(-3.0, 9.0, lifted)) * uShadow * (1.0 - body);",
    "  float hover = clamp(0.5 - sdPill(p, uHover) / aa, 0.0, 1.0) * uHoverColor.a;",
    "  vec4 color = vec4(0.0, 0.0, 0.0, shadow);",
    "  color = vec4(uHoverColor.rgb * hover, hover) + color * (1.0 - hover);",
    "  color = vec4(fill * body, body) + color * (1.0 - body);",
    "  outColor = color;",
    "}"
  ].join("\n");

  var UNIFORMS = ["uSize", "uRatio", "uPills", "uHover", "uDrops", "uTails", "uTints",
    "uCount", "uSmooth", "uPillA", "uPillB", "uHoverColor", "uShadow"];

  var gl = null;
  var pipeline = null;
  try {
    gl = canvas.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false });
  } catch (e) { gl = null; }

  function compile(type, source) {
    var sh = gl.createShader(type);
    gl.shaderSource(sh, source);
    gl.compileShader(sh);
    return sh;
  }

  function build() {
    var program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, VERTEX));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, FRAGMENT));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      return null;
    }
    var uniforms = {};
    UNIFORMS.forEach(function (name) { uniforms[name] = gl.getUniformLocation(program, name); });
    var buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    return { program: program, uniforms: uniforms, buffer: buffer, position: gl.getAttribLocation(program, "aPosition") };
  }

  if (gl) pipeline = build();
  if (pipeline) {
    canvas.style.display = "block";
    fallback.style.display = "none";
  } else {
    canvas.style.display = "none";
    fallback.style.display = "block";
  }

  /* ---------- 状态 ---------- */
  var view = { width: 0, height: 0 };
  var rects = [];
  var target = -1;
  var pills = new Map();
  var drops = [];
  var hover = { x: 0, y: 0, w: 0, h: 0, alpha: 0, index: -1 };
  var pillData = new Float32Array(MAX_PILLS * 4);
  var dropData = new Float32Array(MAX_DROPS * 4);
  var tailData = new Float32Array(MAX_DROPS * 2);
  var tintData = new Float32Array(MAX_DROPS * 3);
  var raf = 0;
  var last = 0;
  var disposed = false;

  function clamp01(v) { return Math.min(1, Math.max(0, v)); }

  function travelEase(t) {
    var x = clamp01(t);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  function bezier(a, b, c, d, t) {
    var u = 1 - t;
    return u * u * u * a + 3 * u * u * t * b + 3 * u * t * t * c + t * t * t * d;
  }

  function pillPath(x, y, w, h) {
    if (w <= 0.5 || h <= 0.5) return "";
    var r = Math.min(w, h) / 2;
    return "M" + (x + r) + "," + y + "H" + (x + w - r) + "A" + r + "," + r + " 0 0 1 " + (x + w) + "," + (y + r) +
      "V" + (y + h - r) + "A" + r + "," + r + " 0 0 1 " + (x + w - r) + "," + (y + h) +
      "H" + (x + r) + "A" + r + "," + r + " 0 0 1 " + x + "," + (y + h - r) +
      "V" + (y + r) + "A" + r + "," + r + " 0 0 1 " + (x + r) + "," + y + "Z";
  }

  function measure() {
    var box = stage.getBoundingClientRect();
    var ratio = Math.min(window.devicePixelRatio || 1, 2);
    view.width = box.width;
    view.height = box.height;
    var outerWidth = box.width + MARGIN * 2;
    var outerHeight = box.height + MARGIN * 2;
    canvas.style.left = -MARGIN + "px";
    canvas.style.top = -MARGIN + "px";
    canvas.style.width = outerWidth + "px";
    canvas.style.height = outerHeight + "px";
    var w = Math.max(1, Math.round(outerWidth * ratio));
    var h = Math.max(1, Math.round(outerHeight * ratio));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }
    rects = Array.prototype.map.call(list.children, function (item) {
      var r = item.getBoundingClientRect();
      return { x: r.left - box.left, y: r.top - box.top, w: r.width, h: r.height };
    });
  }

  /* 逐行扫描距离场生成文字裁切路径（只在动画期间使用） */
  function trace(boxes, blobs, smooth) {
    function field(x, y) {
      var d = 1e5;
      function merge(value) {
        var h = clamp01(0.5 + (0.5 * (value - d)) / smooth);
        d = value + (d - value) * h - smooth * h * (1 - h);
      }
      for (var i = 0; i < boxes.length; i++) {
        var box = boxes[i];
        var r = Math.min(box.hw, box.hh);
        var qx = Math.abs(x - box.cx) - box.hw + r;
        var qy = Math.abs(y - box.cy) - box.hh + r;
        merge(Math.hypot(Math.max(qx, 0), Math.max(qy, 0)) + Math.min(Math.max(qx, qy), 0) - r);
      }
      for (var j = 0; j < blobs.length; j++) {
        var blob = blobs[j];
        var px = x - blob.x;
        var py = y - blob.y;
        var bx = -blob.tx;
        var by = -blob.ty;
        var span = bx * bx + by * by;
        var hh = span > 0.0001 ? clamp01((px * bx + py * by) / span) : 0;
        var value = Math.hypot(px - bx * hh, py - by * hh) - blob.r;
        if (value > d + smooth) continue;
        merge(value);
      }
      return d;
    }

    var step = 2;
    var parts = [];
    for (var y = 0; y < view.height; y += 1) {
      var cy = y + 0.5;
      var previous = field(0, cy);
      var start = previous < 0 ? 0 : null;
      for (var x = step; x <= view.width + step; x += step) {
        var value = field(Math.min(x, view.width), cy);
        if ((previous < 0) !== (value < 0)) {
          var cross = x - step + (step * previous) / (previous - value);
          if (value < 0) start = cross;
          else if (start !== null) {
            parts.push("M" + start.toFixed(1) + "," + y + "H" + cross.toFixed(1) + "V" + (y + 1) + "H" + start.toFixed(1) + "Z");
            start = null;
          }
        }
        previous = value;
      }
      if (start !== null) {
        parts.push("M" + start.toFixed(1) + "," + y + "H" + view.width + "V" + (y + 1) + "H" + start.toFixed(1) + "Z");
      }
    }
    return parts.join("");
  }

  function pill(index) {
    if (!pills.has(index)) pills.set(index, { mass: 0, scale: 0, velocity: 0, outgoing: 0 });
    return pills.get(index);
  }

  function shape(index, amount) {
    var rect = rects[index];
    if (!rect || amount <= 0.002) return null;
    var h = rect.h * Math.min(1.08, 0.42 + 0.58 * Math.sqrt(Math.max(0, amount)));
    var w = Math.max(h, rect.w * Math.pow(Math.max(0, amount), 0.75));
    return { x: rect.x + rect.w / 2 - w / 2, y: rect.y + rect.h / 2 - h / 2, w: w, h: h };
  }

  function plan(drop, index, now, fresh) {
    var rect = rects[index];
    if (!rect) return;
    var reach = Math.max(0, CFG.spread);
    var ex = rect.x + rect.w / 2 + (Math.random() - 0.5) * rect.w * 0.45;
    var ey = rect.y + rect.h / 2 + (Math.random() - 0.5) * rect.h * 0.2;
    var base = Math.max(0.15, CFG.animationTime / 1000);
    var variance = (Math.random() - 0.5) * (Math.max(0, CFG.timeVariance) / 1000);
    var duration = Math.max(0.15, base * (0.62 + Math.random() * 0.32) + variance * 0.6);
    var out = Math.random() * Math.PI * 2;
    var into = Math.random() * Math.PI * 2;
    var burst = reach * (0.7 + Math.random() * 0.6);
    var swing = reach * (0.55 + Math.random() * 0.55);
    var carry = Math.min(duration / 3, 0.12);
    drop.index = index;
    drop.start = now;
    drop.duration = duration;
    drop.path = [
      drop.x, drop.y,
      fresh ? drop.x + Math.cos(out) * burst * 1.6 : drop.x + drop.vx * carry,
      fresh ? drop.y + Math.sin(out) * burst * 1.6 : drop.y + drop.vy * carry,
      ex + Math.cos(into) * swing * 1.5,
      ey + Math.sin(into) * swing * 1.5,
      ex, ey
    ];
  }

  function emit(from, to, now) {
    var source = pills.get(from);
    var rect = rects[from];
    if (!source || !rect || !rects[to]) return;
    var available = source.mass - source.outgoing;
    if (available <= 0.002) return;
    var room = MAX_DROPS - drops.length;
    var count = Math.min(room, Math.max(1, Math.round(Math.max(1, CFG.particleCount) * available)));
    if (count <= 0) return;
    var windowMs = Math.max(0.15, CFG.animationTime / 1000) * 0.16;
    for (var i = 0; i < count; i++) {
      var mass = available / count;
      source.outgoing += mass;
      drops.push({
        x: rect.x + rect.w / 2 + (Math.random() - 0.5) * rect.w * 0.6,
        y: rect.y + rect.h / 2 + (Math.random() - 0.5) * rect.h * 0.3,
        vx: 0, vy: 0,
        mass: mass,
        size: 0.8 + Math.random() * 0.4,
        given: 0,
        source: from,
        index: to,
        leave: now + Math.random() * windowMs * 1000,
        emerged: 0,
        absorbed: 0,
        state: "waiting",
        tint: Math.random() > 0.5 ? CFG.pillA : CFG.pillB
      });
    }
  }

  function render() {
    var height = (rects[target] || rects[0] || { h: 36 }).h;
    var smooth = height * (0.18 + 0.5 * clamp01(CFG.gooeyness));
    var boxes = [];
    var blobs = [];

    pills.forEach(function (state, index) {
      var box = shape(index, state.scale);
      if (box) boxes.push({ cx: box.x + box.w / 2, cy: box.y + box.h / 2, hw: box.w / 2, hh: box.h / 2 });
    });

    drops.forEach(function (drop) {
      if (drop.state === "waiting") return;
      var radius = 0.26 * height * drop.size * Math.min(drop.emerged, 1 - drop.absorbed);
      if (radius <= 0.05) return;
      var speed = Math.hypot(drop.vx, drop.vy);
      var length = Math.min(radius * 1.1, speed * 0.018);
      blobs.push({
        x: drop.x, y: drop.y, r: radius,
        tx: speed > 0.01 ? (drop.vx / speed) * length : 0,
        ty: speed > 0.01 ? (drop.vy / speed) * length : 0,
        tint: drop.tint
      });
    });

    var settled = boxes.length === 1 && blobs.length === 0;
    if (settled) {
      var only = boxes[0];
      overlay.style.clipPath = "path('" + pillPath(only.cx - only.hw, only.cy - only.hh, only.hw * 2, only.hh * 2) + "')";
    } else {
      overlay.style.clipPath = "path('" + (trace(boxes, blobs, smooth) || "M0,0Z") + "')";
    }
    overlay.style.visibility = "visible";

    if (!pipeline || !gl) {
      var fb = shape(target, 1);
      if (fb) {
        fallback.style.transform = "translate(" + fb.x.toFixed(2) + "px," + fb.y.toFixed(2) + "px)";
        fallback.style.width = fb.w + "px";
        fallback.style.height = fb.h + "px";
      }
      fallback.style.opacity = fb ? "1" : "0";
      return;
    }

    var slot = 0;
    boxes.forEach(function (box) {
      if (slot >= MAX_PILLS) return;
      pillData[slot * 4] = box.cx + MARGIN;
      pillData[slot * 4 + 1] = box.cy + MARGIN;
      pillData[slot * 4 + 2] = box.hw;
      pillData[slot * 4 + 3] = box.hh;
      slot += 1;
    });
    pillData.fill(0, slot * 4);

    var count = 0;
    blobs.forEach(function (blob) {
      if (count >= MAX_DROPS) return;
      dropData[count * 4] = blob.x + MARGIN;
      dropData[count * 4 + 1] = blob.y + MARGIN;
      dropData[count * 4 + 2] = blob.r;
      dropData[count * 4 + 3] = 0;
      tailData[count * 2] = blob.tx;
      tailData[count * 2 + 1] = blob.ty;
      var tint = blob.tint || CFG.pillA;
      tintData[count * 3] = tint[0];
      tintData[count * 3 + 1] = tint[1];
      tintData[count * 3 + 2] = tint[2];
      count += 1;
    });

    var program = pipeline.program;
    var uniforms = pipeline.uniforms;
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(program);
    gl.bindBuffer(gl.ARRAY_BUFFER, pipeline.buffer);
    gl.enableVertexAttribArray(pipeline.position);
    gl.vertexAttribPointer(pipeline.position, 2, gl.FLOAT, false, 0, 0);
    gl.uniform2f(uniforms.uSize, view.width + MARGIN * 2, view.height + MARGIN * 2);
    gl.uniform1f(uniforms.uRatio, canvas.width / Math.max(1, view.width + MARGIN * 2));
    gl.uniform4fv(uniforms.uPills, pillData);
    gl.uniform4f(uniforms.uHover, hover.x + MARGIN, hover.y + MARGIN, hover.w / 2, hover.h / 2);
    gl.uniform4fv(uniforms.uDrops, dropData);
    gl.uniform2fv(uniforms.uTails, tailData);
    gl.uniform3fv(uniforms.uTints, tintData);
    gl.uniform1i(uniforms.uCount, count);
    gl.uniform1f(uniforms.uSmooth, smooth);
    gl.uniform3f(uniforms.uPillA, CFG.pillA[0], CFG.pillA[1], CFG.pillA[2]);
    gl.uniform3f(uniforms.uPillB, CFG.pillB[0], CFG.pillB[1], CFG.pillB[2]);
    gl.uniform4f(uniforms.uHoverColor, CFG.hoverColor[0], CFG.hoverColor[1], CFG.hoverColor[2], CFG.hoverColor[3] * hover.alpha);
    gl.uniform1f(uniforms.uShadow, CFG.shadow);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  function frame(now) {
    raf = 0;
    var dt = Math.min(0.05, (now - last) / 1000 || 0);
    last = now;
    var emergeTime = 0.09;
    var absorbTime = 0.12;

    for (var i = drops.length - 1; i >= 0; i--) {
      var drop = drops[i];
      if (drop.state === "waiting") {
        if (now < drop.leave) continue;
        drop.state = "flying";
        plan(drop, drop.index, now, true);
      }
      if (drop.state === "flying") {
        drop.emerged = Math.min(1, drop.emerged + dt / emergeTime);
        var source = pills.get(drop.source);
        if (source && drop.given < drop.mass) {
          var step = Math.min(drop.mass * (dt / emergeTime), drop.mass - drop.given);
          source.mass = Math.max(0, source.mass - step);
          source.outgoing = Math.max(0, source.outgoing - step);
          drop.given += step;
        }
        var t = clamp01((now - drop.start) / 1000 / drop.duration);
        var eased = travelEase(t);
        var path = drop.path;
        var x = bezier(path[0], path[2], path[4], path[6], eased);
        var y = bezier(path[1], path[3], path[5], path[7], eased);
        if (dt > 0) {
          drop.vx = (x - drop.x) / dt;
          drop.vy = (y - drop.y) / dt;
        }
        drop.x = x;
        drop.y = y;
        if (t >= 1) drop.state = "absorbing";
      }
      if (drop.state === "absorbing") {
        var absorb = Math.min(1 - drop.absorbed, dt / absorbTime);
        drop.absorbed += absorb;
        drop.vx *= 0.8;
        drop.vy *= 0.8;
        var host = pill(drop.index);
        host.mass = Math.min(1, host.mass + drop.mass * absorb);
        if (drop.absorbed >= 1) drops.splice(i, 1);
      }
    }

    var zeta = reduced ? 1 : 1 - 0.72 * clamp01(CFG.wobble);
    var omega = 26;
    var steps = Math.max(1, Math.ceil(dt / (1 / 240)));
    var h = dt / steps;
    pills.forEach(function (state, index) {
      for (var n = 0; n < steps; n++) {
        state.velocity += (omega * omega * (state.mass - state.scale) - 2 * zeta * omega * state.velocity) * h;
        state.scale += state.velocity * h;
      }
      if (index !== target && state.mass <= 0.002 && state.outgoing <= 0.002 && Math.abs(state.scale) < 0.004) {
        pills.delete(index);
      }
    });

    if (hover.index >= 0 && rects[hover.index]) {
      var rect = rects[hover.index];
      var k = 1 - Math.exp(-dt / 0.06);
      hover.x += (rect.x + rect.w / 2 - hover.x) * k;
      hover.y += (rect.y + rect.h / 2 - hover.y) * k;
      hover.w += (rect.w - hover.w) * k;
      hover.h += (rect.h - hover.h) * k;
    }
    var hoverGoal = CFG.hoverEffect && hover.index >= 0 && hover.index !== target ? 1 : 0;
    hover.alpha += (hoverGoal - hover.alpha) * (1 - Math.exp(-dt / 0.08));

    render();

    var host_pill = pills.get(target);
    var resting = drops.length === 0 && pills.size === 1 && host_pill &&
      Math.abs(host_pill.mass - host_pill.scale) < 0.0008 &&
      Math.abs(host_pill.velocity) < 0.004;
    var hoverRect = rects[hover.index];
    var hovering = Math.abs(hoverGoal - hover.alpha) > 0.003 ||
      (hoverRect && Math.abs(hoverRect.x + hoverRect.w / 2 - hover.x) + Math.abs(hoverRect.w - hover.w) > 0.1);

    if (!resting || hovering) {
      raf = requestAnimationFrame(frame);
    } else if (host_pill) {
      host_pill.mass = 1;
      host_pill.scale = 1;
      host_pill.velocity = 0;
      hover.alpha = hoverGoal;
      render();
    }
  }

  function wake() {
    if (raf || disposed) return;
    last = performance.now();
    raf = requestAnimationFrame(frame);
  }

  function settle(index) {
    pills.clear();
    drops.length = 0;
    target = index;
    var state = pill(index);
    state.mass = 1;
    state.scale = 1;
    state.velocity = 0;
    render();
  }

  function go(index) {
    if (index === target || !rects[index]) return;
    if (reduced || target < 0) {
      settle(index);
      return;
    }
    var now = performance.now();
    target = index;
    pill(index);
    drops.forEach(function (drop) {
      drop.index = index;
      if (drop.state === "flying") plan(drop, index, now, false);
      if (drop.state === "absorbing") {
        drop.state = "flying";
        drop.mass *= 1 - drop.absorbed;
        drop.absorbed = 0;
        plan(drop, index, now, false);
      }
    });
    Array.from(pills.keys()).forEach(function (from) {
      if (from !== index) emit(from, index, now);
    });
    wake();
  }

  var links = Array.prototype.slice.call(list.querySelectorAll("a"));
  var markers = Array.prototype.slice.call(overlay.querySelectorAll(".gooey__link"));

  function activeIndex() {
    for (var i = 0; i < links.length; i++) {
      if (links[i].classList.contains("is-active")) return i;
    }
    return -1;
  }

  /* 点击后短暂锁定，避免平滑滚动途经其它区块时药丸被来回拽 */
  var lockIndex = -1;
  var lockUntil = 0;

  function sync() {
    var index = activeIndex();
    if (index < 0) return;
    if (lockIndex >= 0 && performance.now() < lockUntil && index !== lockIndex) return;
    if (index === lockIndex) lockIndex = -1;
    go(index);
  }

  var observer = new MutationObserver(sync);
  links.forEach(function (a) {
    observer.observe(a, { attributes: true, attributeFilter: ["class"] });
  });

  /* 悬停高亮 */
  function onOver(event) {
    var item = event.target.closest(".gooey__item");
    if (!item || !list.contains(item)) return;
    var index = Array.prototype.indexOf.call(list.children, item);
    var rect = rects[index];
    if (!rect) return;
    if (hover.alpha < 0.01) {
      hover.x = rect.x + rect.w / 2;
      hover.y = rect.y + rect.h / 2;
      hover.w = rect.w;
      hover.h = rect.h;
    }
    hover.index = index;
    wake();
  }

  function onLeave() {
    hover.index = -1;
    wake();
  }

  list.addEventListener("pointerover", onOver);
  list.addEventListener("pointerleave", onLeave);

  /* 点击立刻切换药丸，不等滚动完成 */
  links.forEach(function (a, index) {
    a.addEventListener("click", function () {
      lockIndex = index;
      lockUntil = performance.now() + 1600;
      go(index);
    });
  });

  var resizeObserver = new ResizeObserver(function () {
    measure();
    if (!drops.length) settle(target < 0 ? Math.max(0, activeIndex()) : target);
    else render();
  });
  resizeObserver.observe(stage);
  resizeObserver.observe(list);
  window.addEventListener("resize", function () { measure(); render(); });

  measure();
  var start = activeIndex();
  settle(start < 0 ? 0 : start);

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(function () {
      if (disposed) return;
      measure();
      if (!drops.length) settle(target);
    });
  }
})();
