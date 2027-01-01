// BioForge × HeroCraft · v10 Full-HD 1920×1080 Hybrid Release Stage
// Act 1: 60-Frame Deep-Cerulean Baroque Oil Grip Scroll Film (f001..f060) + Golden Astrolabe SVG & Bare Mono Labels
// Acts 2–4B: 4 Native 1920×1080 Actual Bandaged HeroCraft 2.5D Depth-Map Plates + 18° Risograph Halftone Dissolves
// True idle rAF stop, memoized DOM updates, webglcontextlost DOM fallback, and offscreen GPU guard.
(() => {
  'use strict';

  document.documentElement.classList.add('js');

  const ACT1_COUNT = 60;
  const ACT1_W = 1920;
  const ACT1_H = 1080;
  const PLATE_W = 1920;
  const PLATE_H = 1080;
  const SVG_W = 1600;
  const SVG_H = 900;

  // v2.7.0: what one finisher does with each body, after the game's own sentences (scripts/body_morph_data.gd "finishers")
  const WEAPON_SPECS = [
    {
      id: 'bare_fist',
      name: '맨손',
      summary: '맨손 (순수 체술) — 슬렌더: 올려차기→[V] 공중 추격 · 보통: 내려찍기 1.05m 바운드 · 헤비: 땅찍기·땅긁기 OTG',
    },
    {
      id: 'two_handed',
      name: '양손무기',
      summary: '양손무기 (1.60m · X X 등 뒤로 메치기) — 슬렌더: 걸어서 등 뒤로 높이 던지기 · 보통: 등 뒤에 메치고 한 대 더 · 헤비: 어깨 너머로 메다꽂고 또 찍기',
    },
    {
      id: 'greatsword',
      name: '대검',
      summary: '대검 (1.58m · X X 팽이처럼 돌리기) — 슬렌더: 제자리에서 돌다 쓰러지게 하기 · 보통: 돌려 미끄러뜨리고 한 대 더 · 헤비: 돌려서 벽까지 날리기',
    },
    {
      id: 'katana',
      name: '카타나',
      summary: '카타나 (1.08m · C C C 베고 지나가기) — 슬렌더: 지나가면 상대가 무릎 꿇고 쓰러지기 · 보통: 굳은 상대 등 뒤에서 한 대 더 · 헤비: 어깨로 뚫고 지나가며 눕히기',
    },
    {
      id: 'spear',
      name: '언월도',
      summary: '언월도 (1.88m · X X 멀리 날리기) — 슬렌더: 자루를 짚고 날아 차기 · 보통: 굴려 보내고 쫓아가 한 대 더 · 헤비: 홈런처럼 날려 벽에 박기',
    },
    {
      id: 'dual_dagger',
      name: '쌍단검',
      summary: '쌍단검 (0.42m×2 · C C C 난도질) — 슬렌더: 빙 돌며 난도질하고 등 뒤로 · 보통: 붙잡아 두고 여섯 번 찌르기 · 헤비: 가드를 부수며 난도질하고 꽂기',
    },
  ];

  // 4 Native 1920×1080 Actual Bandaged HeroCraft 3-Body Plates + 4 Matched Depth Maps
  const PLATES_META = [
    {
      id: 'act2',
      src: './assets/story/hc_act2_slender.webp',
      depth: './assets/story/depth_hc_act2_slender.webp',
      focalDesktop: [0.54, 0.48],
      focalMobile: [0.60, 0.40],
    },
    {
      id: 'act3',
      src: './assets/story/hc_act3_average.webp',
      depth: './assets/story/depth_hc_act3_average.webp',
      focalDesktop: [0.55, 0.50],
      focalMobile: [0.60, 0.44],
    },
    {
      id: 'act4a',
      src: './assets/story/hc_act4a_heavy_kb.webp',
      depth: './assets/story/depth_hc_act4a_heavy_kb.webp',
      focalDesktop: [0.54, 0.50],
      focalMobile: [0.54, 0.44],
    },
    {
      id: 'act4b',
      src: './assets/story/hc_act4b_heavy_otg.webp',
      depth: './assets/story/depth_hc_act4b_heavy_otg.webp',
      focalDesktop: [0.55, 0.52],
      focalMobile: [0.58, 0.36],
    },
  ];

  const ACT1_FOCAL_DESKTOP = [0.50, 0.48];
  const ACT1_FOCAL_MOBILE = [0.52, 0.44];

  // Rail 01..04 direct scroll stops
  const CHAPTER_STOPS = [0.0, 0.34, 0.57, 0.93];

  function clamp(v, lo, hi) {
    return v < lo ? lo : v > hi ? hi : v;
  }

  function lerp(a, b, t) {
    return a + (b - a) * t;
  }

  function smoothstep(e0, e1, x) {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  }

  // Scrolltide Monotone Cubic Time Remapping (Fritsch–Carlson)
  function createRemap(beats) {
    const n = beats.length;
    const xs = beats.map((b) => b[0]);
    const ys = beats.map((b) => b[1]);
    const d = [];
    for (let i = 0; i < n - 1; i++) {
      d.push((ys[i + 1] - ys[i]) / (xs[i + 1] - xs[i]));
    }
    const m = new Array(n);
    m[0] = d[0];
    m[n - 1] = d[n - 2];
    for (let i = 1; i < n - 1; i++) {
      m[i] = d[i - 1] * d[i] <= 0 ? 0 : (d[i - 1] + d[i]) / 2;
    }
    for (let i = 0; i < n - 1; i++) {
      if (d[i] === 0) {
        m[i] = 0;
        m[i + 1] = 0;
        continue;
      }
      const a = m[i] / d[i];
      const b = m[i + 1] / d[i];
      const s = a * a + b * b;
      if (s > 9) {
        const t = 3 / Math.sqrt(s);
        m[i] = t * a * d[i];
        m[i + 1] = t * b * d[i];
      }
    }
    return (u) => {
      const x = clamp(u, xs[0], xs[n - 1]);
      let i = 0;
      while (i < n - 2 && x > xs[i + 1]) i++;
      const h = xs[i + 1] - xs[i];
      const t = (x - xs[i]) / h;
      const t2 = t * t;
      const t3 = t2 * t;
      return (
        (2 * t3 - 3 * t2 + 1) * ys[i] +
        (t3 - 2 * t2 + t) * h * m[i] +
        (-2 * t3 + 3 * t2) * ys[i + 1] +
        (t3 - t2) * h * m[i + 1]
      );
    };
  }

  // Act 1 Full-HD Deep-Cerulean Baroque Oil Grip Film (60 frames: f001..f060)
  // 0.00..0.025 hold -> 0.135 clenched grip (f035) -> 0.21 hands withdraw & sword lifts upward-left (f060)
  const ACT1_REMAP = createRemap([
    [0.0, 0],
    [0.025, 0],
    [0.135, 34],
    [0.21, 59],
  ]);

  function act1FrameUrl(idx) {
    return `./assets/story/act1/f${String(idx + 1).padStart(3, '0')}.webp`;
  }

  function nearest(frames, targetIdx) {
    if (frames[targetIdx]) {
      return { img: frames[targetIdx], idx: targetIdx };
    }
    for (let d = 1; d < frames.length; d++) {
      const lo = targetIdx - d;
      if (lo >= 0 && frames[lo]) return { img: frames[lo], idx: lo };
      const hi = targetIdx + d;
      if (hi < frames.length && frames[hi]) return { img: frames[hi], idx: hi };
    }
    return null;
  }

  // ── Hybrid Coarse-to-Fine HTMLImageElement Loader (68 Assets, 6 Workers) ──
  function loadOneImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onerror = () => reject(new Error(`Asset load failed: ${src}`));
      img.src = src;
      if (typeof img.decode === 'function') {
        img.decode().then(
          () => resolve(img),
          () => {
            if (img.complete && img.naturalWidth) resolve(img);
            else img.onload = () => resolve(img);
          }
        );
      } else if (img.complete && img.naturalWidth) {
        resolve(img);
      } else {
        img.onload = () => resolve(img);
      }
    });
  }

  function createHybridLoader(onAsset) {
    const act1Frames = new Array(ACT1_COUNT).fill(null);
    const plates = new Array(PLATES_META.length).fill(null);
    const depths = new Array(PLATES_META.length).fill(null);
    const queue = [];
    let cancelled = false;

    // Priority anchors immediately after act1/f001: reach/grip/withdraw/draw frames + all 4 plates + 4 depth maps
    const priorityAct1 = [20, 34, 48, 59];
    priorityAct1.forEach((idx) => queue.push({ kind: 'act1', idx, src: act1FrameUrl(idx) }));
    PLATES_META.forEach((p, idx) => {
      queue.push({ kind: 'plate', idx, src: p.src });
      queue.push({ kind: 'depth', idx, src: p.depth });
    });

    // Coarse-to-fine remaining Act 1 frames (stride 16, 8, 4, 2, 1)
    const seen = new Set([0, ...priorityAct1]);
    for (let stride = 16; stride >= 1; stride /= 2) {
      for (let i = 0; i < ACT1_COUNT; i += stride) {
        if (!seen.has(i)) {
          seen.add(i);
          queue.push({ kind: 'act1', idx: i, src: act1FrameUrl(i) });
        }
      }
    }

    async function worker() {
      while (!cancelled && queue.length) {
        const task = queue.shift();
        try {
          const img = await loadOneImage(task.src);
          if (cancelled) return;
          if (task.kind === 'act1') act1Frames[task.idx] = img;
          else if (task.kind === 'plate') plates[task.idx] = img;
          else depths[task.idx] = img;
          onAsset(task.kind, task.idx, img);
        } catch (_) {
          // Graceful fallback to nearest decoded neighbour / neutral depth
        }
      }
    }

    // Load act1/f001.webp ALONE first for instant zero-contention First Paint
    loadOneImage(act1FrameUrl(0))
      .then((img) => {
        if (!cancelled) {
          act1Frames[0] = img;
          onAsset('act1', 0, img);
        }
      })
      .catch(() => {})
      .finally(() => {
        if (cancelled) return;
        for (let k = 0; k < 6; k++) worker();
      });

    return {
      act1Frames,
      plates,
      depths,
      cancel() {
        cancelled = true;
      },
    };
  }

  // ── Hybrid WebGL Shader: 2.5D Depth Parallax + Sub-Frame Blend + 18° Halftone
  const VERT_SRC = `
    attribute vec2 a_pos;
    varying vec2 v_uv;
    void main() {
      v_uv = a_pos * 0.5 + 0.5;
      gl_Position = vec4(a_pos, 0.0, 1.0);
    }
  `;

  const FRAG_SRC = `
    precision highp float;
    varying vec2 v_uv;

    uniform sampler2D u_texA;
    uniform sampler2D u_texB;
    uniform sampler2D u_depthA;
    uniform sampler2D u_depthB;
    uniform vec2 u_res;
    uniform vec2 u_plateA;
    uniform vec2 u_plateB;
    uniform vec2 u_focalA;
    uniform vec2 u_focalB;
    uniform vec3 u_camA;
    uniform vec3 u_camB;
    uniform vec2 u_parallax;
    uniform float u_depthAmtA;
    uniform float u_depthAmtB;
    uniform float u_mix;
    uniform float u_mode;
    uniform float u_pitch;

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    vec2 coverUV(vec2 uv, vec2 plate, vec2 focal, vec3 cam) {
      vec2 fragPx = vec2(uv.x * u_res.x, (1.0 - uv.y) * u_res.y);
      float scale = max(u_res.x / plate.x, u_res.y / plate.y) * cam.z;
      vec2 drawSize = plate * scale;
      vec2 baseOrigin = vec2(
        clamp(u_res.x * 0.5 - focal.x * drawSize.x, u_res.x - drawSize.x, 0.0),
        clamp(u_res.y * 0.5 - focal.y * drawSize.y, u_res.y - drawSize.y, 0.0)
      );
      vec2 origin = baseOrigin + cam.xy * u_res;
      return (fragPx - origin) / drawSize;
    }

    vec3 sampleScene(sampler2D colTex, sampler2D depthTex, vec2 uv, float depthAmt) {
      if (depthAmt > 0.01) {
        vec2 safeUV = clamp(uv, vec2(0.004), vec2(0.996));
        float d = texture2D(depthTex, safeUV).r;
        vec2 shift = clamp((d - 0.45) * u_parallax * depthAmt, vec2(-0.016), vec2(0.016));
        return texture2D(colTex, clamp(uv + shift, vec2(0.002), vec2(0.998))).rgb;
      }
      return texture2D(colTex, clamp(uv, vec2(0.002), vec2(0.998))).rgb;
    }

    void main() {
      vec2 uvA = coverUV(v_uv, u_plateA, u_focalA, u_camA);
      vec3 colA = sampleScene(u_texA, u_depthA, uvA, u_depthAmtA);
      vec3 col = colA;

      if (u_mix > 0.0005) {
        vec2 uvB = coverUV(v_uv, u_plateB, u_focalB, u_camB);
        vec3 colB = sampleScene(u_texB, u_depthB, uvB, u_depthAmtB);

        if (u_mix >= 0.9995) {
          col = colB;
        } else if (u_mode > 0.5) {
          // 18° Risograph halftone dot dissolve between Acts
          const float c18 = 0.9510565;
          const float s18 = 0.3090170;
          vec2 p = gl_FragCoord.xy;
          vec2 rot = vec2(p.x * c18 - p.y * s18, p.x * s18 + p.y * c18);
          float pitch = max(u_pitch, 5.0);
          vec2 cell = floor(rot / pitch);
          vec2 f = fract(rot / pitch) - 0.5;

          float wave = v_uv.x * 0.72 + (1.0 - v_uv.y) * 0.28 + (hash12(cell) - 0.5) * 0.065;
          const float span = 0.46;
          float localT = clamp((u_mix * (1.0 + span) - wave) / span, 0.0, 1.0);
          float rad = sqrt(localT) * 0.75;
          float dist = length(f);
          float aa = 1.15 / pitch;
          float mask = 1.0 - smoothstep(rad - aa, rad + aa, dist);
          col = mix(colA, colB, mask);
        } else {
          // Motion-gated sub-frame blend inside Act 1 scroll film
          col = mix(colA, colB, u_mix);
        }
      }

      // Ultra-subtle archival grain (±0.004, preserves razor-sharp 1080p cel linework)
      float grain = (hash12(gl_FragCoord.xy) - 0.5) * 0.008;
      col = clamp(col + vec3(grain), 0.0, 1.0);

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  // Pure WebGL Hybrid Renderer (safe DOM fallback lives strictly on #grana-fallback-bg)
  class GranaHybridWebGL {
    constructor(canvas) {
      this.canvas = canvas;
      this.gl = null;
      this.ok = false;
      this.firstUploaded = false;
      this.texA = null;
      this.texB = null;
      this.neutralDepth = null;
      this.depthTex = [null, null, null, null];
      this.depthUploaded = [false, false, false, false];
      this.keyA = '';
      this.keyB = '';
      this.u = {};
      this.init();
    }

    init() {
      let gl = null;
      try {
        gl = this.canvas.getContext('webgl', {
          alpha: false,
          antialias: false,
          depth: false,
          stencil: false,
          powerPreference: 'high-performance',
        });
      } catch (_) {
        gl = null;
      }
      if (!gl) return;

      const vs = this.compile(gl, gl.VERTEX_SHADER, VERT_SRC);
      const fs = this.compile(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
      if (!vs || !fs) return;

      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return;

      gl.useProgram(prog);
      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW
      );
      const loc = gl.getAttribLocation(prog, 'a_pos');
      gl.enableVertexAttribArray(loc);
      gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

      this.u = {
        texA: gl.getUniformLocation(prog, 'u_texA'),
        texB: gl.getUniformLocation(prog, 'u_texB'),
        depthA: gl.getUniformLocation(prog, 'u_depthA'),
        depthB: gl.getUniformLocation(prog, 'u_depthB'),
        res: gl.getUniformLocation(prog, 'u_res'),
        plateA: gl.getUniformLocation(prog, 'u_plateA'),
        plateB: gl.getUniformLocation(prog, 'u_plateB'),
        focalA: gl.getUniformLocation(prog, 'u_focalA'),
        focalB: gl.getUniformLocation(prog, 'u_focalB'),
        camA: gl.getUniformLocation(prog, 'u_camA'),
        camB: gl.getUniformLocation(prog, 'u_camB'),
        parallax: gl.getUniformLocation(prog, 'u_parallax'),
        depthAmtA: gl.getUniformLocation(prog, 'u_depthAmtA'),
        depthAmtB: gl.getUniformLocation(prog, 'u_depthAmtB'),
        mix: gl.getUniformLocation(prog, 'u_mix'),
        mode: gl.getUniformLocation(prog, 'u_mode'),
        pitch: gl.getUniformLocation(prog, 'u_pitch'),
      };

      this.texA = this.makeFlatTex(gl, 41, 97, 137, 255);
      this.texB = this.makeFlatTex(gl, 41, 97, 137, 255);
      this.neutralDepth = this.makeFlatTex(gl, 115, 115, 115, 255);
      for (let i = 0; i < 4; i++) {
        this.depthTex[i] = this.neutralDepth;
      }

      gl.uniform1i(this.u.texA, 0);
      gl.uniform1i(this.u.texB, 1);
      gl.uniform1i(this.u.depthA, 2);
      gl.uniform1i(this.u.depthB, 3);

      this.gl = gl;
      this.ok = true;
    }

    compile(gl, type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    }

    makeFlatTex(gl, r, g, b, a) {
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.RGBA,
        1,
        1,
        0,
        gl.RGBA,
        gl.UNSIGNED_BYTE,
        new Uint8Array([r, g, b, a])
      );
      return tex;
    }

    resize(cssW, cssH, dpr) {
      const bw = Math.max(1, Math.round(cssW * dpr));
      const bh = Math.max(1, Math.round(cssH * dpr));
      if (this.canvas.width !== bw || this.canvas.height !== bh) {
        this.canvas.width = bw;
        this.canvas.height = bh;
      }
      if (this.ok && this.gl) {
        this.gl.viewport(0, 0, bw, bh);
      }
    }

    uploadDepth(plateIdx, img) {
      if (!this.ok || !this.gl || this.depthUploaded[plateIdx] || !img || !img.complete || !img.naturalWidth) {
        return;
      }
      const gl = this.gl;
      try {
        const tex = this.makeFlatTex(gl, 115, 115, 115, 255);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        this.depthTex[plateIdx] = tex;
        this.depthUploaded[plateIdx] = true;
      } catch (_) {
        this.ok = false;
        this.gl = null;
      }
    }

    uploadSlot(slot, key, img) {
      if (!this.ok || !this.gl || !img || !img.complete || !img.naturalWidth) return false;
      const isA = slot === 0;
      if ((isA ? this.keyA : this.keyB) === key) return true;

      const gl = this.gl;
      try {
        gl.activeTexture(isA ? gl.TEXTURE0 : gl.TEXTURE1);
        gl.bindTexture(gl.TEXTURE_2D, isA ? this.texA : this.texB);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        if (isA) this.keyA = key;
        else this.keyB = key;
        this.firstUploaded = true;
        return true;
      } catch (_) {
        this.ok = false;
        this.gl = null;
        return false;
      }
    }

    render(s) {
      if (!this.ok || !this.gl || !s.imgA) return false;
      if (!this.uploadSlot(0, s.keyA, s.imgA)) return false;

      let effectiveMix = s.mix;
      if (effectiveMix > 0.0005 && s.imgB) {
        if (!this.uploadSlot(1, s.keyB, s.imgB)) {
          if (!this.ok) return false;
          effectiveMix = 0;
        }
      } else {
        effectiveMix = 0;
      }

      const gl = this.gl;
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.texA);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.texB);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, s.depthIdxA >= 0 ? this.depthTex[s.depthIdxA] : this.neutralDepth);
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, s.depthIdxB >= 0 ? this.depthTex[s.depthIdxB] : this.neutralDepth);

      gl.uniform2f(this.u.res, this.canvas.width, this.canvas.height);
      gl.uniform2f(this.u.plateA, s.dimA[0], s.dimA[1]);
      gl.uniform2f(this.u.plateB, s.dimB[0], s.dimB[1]);
      gl.uniform2f(this.u.focalA, s.focalA[0], s.focalA[1]);
      gl.uniform2f(this.u.focalB, s.focalB[0], s.focalB[1]);
      gl.uniform3f(this.u.camA, s.camA[0], s.camA[1], s.camA[2]);
      gl.uniform3f(this.u.camB, s.camB[0], s.camB[1], s.camB[2]);
      gl.uniform2f(this.u.parallax, s.parallaxX, s.parallaxY);
      gl.uniform1f(this.u.depthAmtA, s.depthIdxA >= 0 ? 1.0 : 0.0);
      gl.uniform1f(this.u.depthAmtB, s.depthIdxB >= 0 ? 1.0 : 0.0);
      gl.uniform1f(this.u.mix, effectiveMix);
      gl.uniform1f(this.u.mode, s.mode);
      gl.uniform1f(this.u.pitch, s.pitch * s.dpr);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
      return true;
    }
  }

  // ── Boot Stage Controller ─────────────────────────────────────────────────
  const journey = document.querySelector('[data-grana-journey]');
  const stage = document.querySelector('[data-grana-stage]');
  const canvas = document.querySelector('[data-grana-canvas]');
  const nav = document.querySelector('[data-grana-nav]');
  if (!journey || !stage || !canvas) return;

  const fallbackBg = stage.querySelector('[data-grana-fallback-bg]');
  const scrimEl = stage.querySelector('[data-grana-scrim]');
  const svgBackEl = stage.querySelector('[data-grana-svg-back]');
  const handTethersEl = stage.querySelector('[data-hand-tethers]');
  const fillEl = stage.querySelector('[data-grana-fill]');
  const needleEl = stage.querySelector('[data-grana-needle]');
  const trackEl = stage.querySelector('[data-grana-track]');
  const actPanels = Array.from(stage.querySelectorAll('[data-act-panel]'));
  const chapterBtns = Array.from(stage.querySelectorAll('.grana-chapter'));
  const jumpBtns = Array.from(stage.querySelectorAll('[data-grana-jump]'));
  const nextBtn = stage.querySelector('[data-grana-next]');
  const weaponsBar = stage.querySelector('[data-grana-weapons]');
  const weaponBtns = Array.from(stage.querySelectorAll('[data-weapon-id]'));
  const weaponSummary = stage.querySelector('[data-weapon-summary]');

  // Breakpoint parity: exact CSS matchMedia('(max-width: 760px)')
  const compactMQ = window.matchMedia('(max-width: 760px)');
  function isCompact() {
    return compactMQ.matches;
  }

  // ── 6-Weapon Arsenal Strip (Act 4) ────────────────────────────────────────
  function selectWeapon(weaponId) {
    const spec = WEAPON_SPECS.find((w) => w.id === weaponId) || WEAPON_SPECS[3];
    weaponBtns.forEach((btn) => {
      const active = btn.dataset.weaponId === spec.id;
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
    if (weaponSummary) {
      weaponSummary.textContent = spec.summary;
    }
  }

  weaponBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      selectWeapon(btn.dataset.weaponId);
    });
  });

  // ── Nav & Stage Tone Sync (sky / light / dark) ────────────────────────────
  let currentNavTone = '';
  let currentStageTone = '';
  let currentScrimTone = '';

  function setTone(navTone, stageTone, scrimTone) {
    if (nav && navTone !== currentNavTone) {
      currentNavTone = navTone;
      nav.dataset.tone = navTone;
      nav.classList.toggle('is-dark', navTone === 'dark');
    }
    if (stageTone !== currentStageTone) {
      currentStageTone = stageTone;
      stage.dataset.tone = stageTone;
    }
    if (scrimEl && scrimTone !== currentScrimTone) {
      currentScrimTone = scrimTone;
      scrimEl.dataset.scrimTone = scrimTone;
    }
  }

  // ── Reduced Motion Safe Stacked Mode (zero aria-hidden traps!) ────────────
  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reducedMotion) {
    actPanels.forEach((panel) => {
      panel.removeAttribute('aria-hidden');
      panel.inert = false;
    });
    if (weaponsBar) {
      weaponsBar.removeAttribute('aria-hidden');
      weaponsBar.inert = false;
    }
    jumpBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.granaJump);
        const target = actPanels[idx];
        if (target) {
          target.scrollIntoView({ behavior: 'auto', block: 'start' });
        }
      });
    });

    const syncStaticNav = () => {
      const y = window.scrollY + 80;
      const p1 = actPanels[1] ? actPanels[1].offsetTop : 600;
      const p3 = actPanels[3] ? actPanels[3].offsetTop : 1800;
      if (y < p1) setTone('sky', 'sky', 'sky');
      else if (y < p3) setTone('light', 'light', 'light');
      else setTone('dark', 'dark', 'dark');
    };
    window.addEventListener('scroll', syncStaticNav, { passive: true });
    syncStaticNav();
    return;
  }

  // ── Hybrid Stage State, Context-Loss Guard (W2) & True Idle rAF (W1) ──────
  const renderer = new GranaHybridWebGL(canvas);
  let fallbackMode = !renderer.ok;
  let lastFallbackSrc = fallbackBg ? fallbackBg.getAttribute('src') || '' : '';

  function enterFallbackMode() {
    fallbackMode = true;
    renderer.ok = false;
    canvas.style.display = 'none';
    if (fallbackBg) fallbackBg.classList.remove('is-ready');
    needsDraw = true;
    wakeLoop();
  }

  if (fallbackMode) {
    canvas.style.display = 'none';
  }

  // W2: Graceful fallback to #grana-fallback-bg if GPU evicts WebGL context
  canvas.addEventListener(
    'webglcontextlost',
    (e) => {
      e.preventDefault();
      enterFallbackMode();
    },
    false
  );

  let vw = stage.clientWidth || window.innerWidth;
  let vh = stage.clientHeight || window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let cachedTrackH = 200;
  let activeAct = 0;

  let targetProgress = 0;
  let smoothProgress = 0;
  let motionFactor = 0;
  let mouseTargetX = 0;
  let mouseTargetY = 0;
  let mouseX = 0;
  let mouseY = 0;
  let lastFrameMs = performance.now();
  let rafId = 0;
  let needsDraw = true;

  // W1 memoization state for zero redundant DOM writes/layout reads
  let lastPanelP = -1;
  let lastPastStory = null;
  let lastActiveAct = -1;

  const loader = createHybridLoader((kind, idx, img) => {
    if (kind === 'depth' && renderer.ok) {
      renderer.uploadDepth(idx, img);
    }
    needsDraw = true;
    wakeLoop();
  });

  function isPortraitMobile() {
    return isCompact() && vh > vw;
  }

  function getAct1Focal() {
    return isPortraitMobile() ? ACT1_FOCAL_MOBILE : ACT1_FOCAL_DESKTOP;
  }

  function getPlateFocal(plateIdx) {
    const meta = PLATES_META[plateIdx] || PLATES_META[0];
    return isPortraitMobile() ? meta.focalMobile : meta.focalDesktop;
  }

  function computeScrollMetrics() {
    const rect = journey.getBoundingClientRect();
    const scrollable = Math.max(1, journey.offsetHeight - stage.offsetHeight);
    const p = clamp(-rect.top / scrollable, 0, 1);
    const offscreen = rect.bottom < -40 || rect.top > vh + 40;
    return { p, rect, offscreen };
  }

  function scrollToProgress(p) {
    const clampedP = clamp(p, 0, 1);
    const scrollable = Math.max(1, journey.offsetHeight - stage.offsetHeight);
    const journeyTop = window.scrollY + journey.getBoundingClientRect().top;
    const targetY = journeyTop + clampedP * scrollable;
    window.scrollTo({ top: targetY, behavior: 'smooth' });
  }

  jumpBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.granaJump);
      if (Number.isFinite(idx) && idx >= 0 && idx < CHAPTER_STOPS.length) {
        scrollToProgress(CHAPTER_STOPS[idx]);
      }
    });
  });

  if (nextBtn) {
    nextBtn.addEventListener('click', () => {
      const nextIdx = (activeAct + 1) % CHAPTER_STOPS.length;
      scrollToProgress(CHAPTER_STOPS[nextIdx]);
    });
  }

  // Per-Plate 2.5D Camera Motion (overscan >= 1.028 prevents any depth-shift border clamp)
  function computePlateCam(plateIdx, u) {
    const t = clamp(u, 0, 1);
    const mobile = isPortraitMobile();
    const mx = mouseX * 0.004;
    const my = mouseY * 0.003;

    if (plateIdx === 0) {
      // Act 2 (SLENDER): upward-rising 2.5D depth camera push
      const yFrom = mobile ? 0.010 : 0.014;
      const yTo = mobile ? -0.008 : -0.018;
      return [mx, lerp(yFrom, yTo, t) + my, lerp(1.028, 1.070, t)];
    }
    if (plateIdx === 1) {
      // Act 3 (AVERAGE): rightward tracking 2.5D dolly following Dash Cancel
      return [lerp(0.014, -0.018, t) + mx, my, lerp(1.030, 1.070, t)];
    }
    if (plateIdx === 2) {
      // Act 4A (HEAVY Knockback): weighty horizontal knockback push
      return [lerp(0.012, -0.014, t) + mx, my, lerp(1.028, 1.064, t)];
    }
    // Act 4B (HEAVY OTG Slam): crushing downward-impact settle into molten crater
    return [mx, lerp(-0.016, 0.010, t) + my, lerp(1.070, 1.028, t)];
  }

  function resolvePlateSlot(plateIdx, cam) {
    const img = loader.plates[plateIdx] || nearest(loader.act1Frames, ACT1_COUNT - 1)?.img || loader.act1Frames[0];
    const isRealPlate = Boolean(loader.plates[plateIdx]);
    return {
      img,
      key: isRealPlate ? `p:${plateIdx}` : 'a1:fallback',
      dim: isRealPlate ? [PLATE_W, PLATE_H] : [ACT1_W, ACT1_H],
      focal: isRealPlate ? getPlateFocal(plateIdx) : getAct1Focal(),
      cam: isRealPlate ? cam : [0, 0, 1.07],
      depthIdx: isRealPlate ? plateIdx : -1,
    };
  }

  // Exact 5-Beat Hybrid Timeline Resolver
  function resolveHybridScene(P) {
    const f1 = clamp(ACT1_REMAP(P), 0, ACT1_COUNT - 1);
    const act1Cam = [-mouseX * 0.004, -mouseY * 0.003, 1.075];
    const act1Focal = getAct1Focal();

    // ── ACT 1: 60-Frame Full-HD Baroque Oil Grip Scroll Film (0.00 -> 0.20) ─
    if (P < 0.20) {
      const iA = Math.floor(f1);
      const iB = Math.min(ACT1_COUNT - 1, iA + 1);
      const rawSub = f1 - iA;
      const settledMix = lerp(rawSub >= 0.5 ? 1 : 0, rawSub, motionFactor);
      const useSingle = settledMix <= 0.004 || settledMix >= 0.996 || iB === iA;
      const singleIdx = settledMix >= 0.996 ? iB : iA;
      const frA = nearest(loader.act1Frames, useSingle ? singleIdx : iA);
      const frB = useSingle ? frA : nearest(loader.act1Frames, iB);
      const exactAdj = !useSingle && frA && frB && frA.idx === iA && frB.idx === iB;

      return {
        imgA: frA ? frA.img : null,
        imgB: exactAdj && frB ? frB.img : frA ? frA.img : null,
        keyA: frA ? `a1:${frA.idx}` : '',
        keyB: exactAdj && frB ? `a1:${frB.idx}` : '',
        dimA: [ACT1_W, ACT1_H],
        dimB: [ACT1_W, ACT1_H],
        focalA: act1Focal,
        focalB: act1Focal,
        camA: act1Cam,
        camB: act1Cam,
        depthIdxA: -1,
        depthIdxB: -1,
        mix: exactAdj ? settledMix : 0,
        mode: 0,
        scrollParaY: 0,
      };
    }

    // ── TRANSITION 1 -> 2: 18° Halftone Dissolve (0.20 -> 0.26) ─────────────
    if (P < 0.26) {
      const m = smoothstep(0.20, 0.26, P);
      const frA = nearest(loader.act1Frames, Math.round(f1));
      const slotB = resolvePlateSlot(0, computePlateCam(0, 0));
      return {
        imgA: frA ? frA.img : slotB.img,
        imgB: slotB.img,
        keyA: frA ? `a1:${frA.idx}` : slotB.key,
        keyB: slotB.key,
        dimA: frA ? [ACT1_W, ACT1_H] : slotB.dim,
        dimB: slotB.dim,
        focalA: frA ? act1Focal : slotB.focal,
        focalB: slotB.focal,
        camA: frA ? act1Cam : slotB.cam,
        camB: slotB.cam,
        depthIdxA: -1,
        depthIdxB: slotB.depthIdx,
        mix: m,
        mode: 1,
        scrollParaY: lerp(0, -0.008, m),
      };
    }

    // ── ACT 2: SLENDER Jump Cancel 2.5D Depth Plate (0.26 -> 0.43) ──────────
    if (P < 0.43) {
      const u = (P - 0.26) / 0.17;
      const slot = resolvePlateSlot(0, computePlateCam(0, u));
      return {
        imgA: slot.img,
        imgB: slot.img,
        keyA: slot.key,
        keyB: slot.key,
        dimA: slot.dim,
        dimB: slot.dim,
        focalA: slot.focal,
        focalB: slot.focal,
        camA: slot.cam,
        camB: slot.cam,
        depthIdxA: slot.depthIdx,
        depthIdxB: slot.depthIdx,
        mix: 0,
        mode: 1,
        scrollParaY: lerp(-0.008, 0.010, u),
      };
    }

    // ── TRANSITION 2 -> 3: 18° Halftone Dissolve (0.43 -> 0.49) ─────────────
    if (P < 0.49) {
      const m = smoothstep(0.43, 0.49, P);
      const slotA = resolvePlateSlot(0, computePlateCam(0, 1));
      const slotB = resolvePlateSlot(1, computePlateCam(1, 0));
      return {
        imgA: slotA.img,
        imgB: slotB.img,
        keyA: slotA.key,
        keyB: slotB.key,
        dimA: slotA.dim,
        dimB: slotB.dim,
        focalA: slotA.focal,
        focalB: slotB.focal,
        camA: slotA.cam,
        camB: slotB.cam,
        depthIdxA: slotA.depthIdx,
        depthIdxB: slotB.depthIdx,
        mix: m,
        mode: 1,
        scrollParaY: lerp(0.010, -0.006, m),
      };
    }

    // ── ACT 3: AVERAGE Diagonal Bound & Dash Cancel (0.49 -> 0.66) ──────────
    if (P < 0.66) {
      const u = (P - 0.49) / 0.17;
      const slot = resolvePlateSlot(1, computePlateCam(1, u));
      return {
        imgA: slot.img,
        imgB: slot.img,
        keyA: slot.key,
        keyB: slot.key,
        dimA: slot.dim,
        dimB: slot.dim,
        focalA: slot.focal,
        focalB: slot.focal,
        camA: slot.cam,
        camB: slot.cam,
        depthIdxA: slot.depthIdx,
        depthIdxB: slot.depthIdx,
        mix: 0,
        mode: 1,
        scrollParaY: lerp(-0.006, 0.008, u),
      };
    }

    // ── TRANSITION 3 -> 4A: 18° Halftone Dissolve (0.66 -> 0.72) ────────────
    if (P < 0.72) {
      const m = smoothstep(0.66, 0.72, P);
      const slotA = resolvePlateSlot(1, computePlateCam(1, 1));
      const slotB = resolvePlateSlot(2, computePlateCam(2, 0));
      return {
        imgA: slotA.img,
        imgB: slotB.img,
        keyA: slotA.key,
        keyB: slotB.key,
        dimA: slotA.dim,
        dimB: slotB.dim,
        focalA: slotA.focal,
        focalB: slotB.focal,
        camA: slotA.cam,
        camB: slotB.cam,
        depthIdxA: slotA.depthIdx,
        depthIdxB: slotB.depthIdx,
        mix: m,
        mode: 1,
        scrollParaY: lerp(0.008, -0.006, m),
      };
    }

    // ── ACT 4A: HEAVY Beat 1 Brute Knockback (0.72 -> 0.805) ────────────────
    if (P < 0.805) {
      const u = (P - 0.72) / 0.085;
      const slot = resolvePlateSlot(2, computePlateCam(2, u));
      return {
        imgA: slot.img,
        imgB: slot.img,
        keyA: slot.key,
        keyB: slot.key,
        dimA: slot.dim,
        dimB: slot.dim,
        focalA: slot.focal,
        focalB: slot.focal,
        camA: slot.cam,
        camB: slot.cam,
        depthIdxA: slot.depthIdx,
        depthIdxB: slot.depthIdx,
        mix: 0,
        mode: 1,
        scrollParaY: lerp(-0.006, 0.008, u),
      };
    }

    // ── TRANSITION 4A -> 4B: Snappy 18° Halftone Impact Cut (0.805 -> 0.855) ─
    if (P < 0.855) {
      const m = smoothstep(0.805, 0.855, P);
      const slotA = resolvePlateSlot(2, computePlateCam(2, 1));
      const slotB = resolvePlateSlot(3, computePlateCam(3, 0));
      return {
        imgA: slotA.img,
        imgB: slotB.img,
        keyA: slotA.key,
        keyB: slotB.key,
        dimA: slotA.dim,
        dimB: slotB.dim,
        focalA: slotA.focal,
        focalB: slotB.focal,
        camA: slotA.cam,
        camB: slotB.cam,
        depthIdxA: slotA.depthIdx,
        depthIdxB: slotB.depthIdx,
        mix: m,
        mode: 1,
        scrollParaY: lerp(0.008, -0.010, m),
      };
    }

    // ── ACT 4B: HEAVY Beat 2 Leaping OTG Crater Slam (0.855 -> 1.00) ────────
    const u = (P - 0.855) / 0.145;
    const slot = resolvePlateSlot(3, computePlateCam(3, u));
    return {
      imgA: slot.img,
      imgB: slot.img,
      keyA: slot.key,
      keyB: slot.key,
      dimA: slot.dim,
      dimB: slot.dim,
      focalA: slot.focal,
      focalB: slot.focal,
      camA: slot.cam,
      camB: slot.cam,
      depthIdxA: slot.depthIdx,
      depthIdxB: slot.depthIdx,
      mix: 0,
      mode: 1,
      scrollParaY: lerp(-0.010, 0.010, u),
    };
  }

  // Safe DOM fallback renderer when WebGL is unavailable, blocked, or context-lost
  function renderDomFallback(scene) {
    if (!fallbackBg) return;
    const useB = scene.mix >= 0.5 && scene.imgB;
    const img = useB ? scene.imgB : scene.imgA;
    const focal = useB ? scene.focalB : scene.focalA;
    if (!img) return;

    const src = img.src;
    if (src && src !== lastFallbackSrc) {
      lastFallbackSrc = src;
      fallbackBg.src = src;
    }
    fallbackBg.style.objectPosition = `${(focal[0] * 100).toFixed(1)}% ${(focal[1] * 100).toFixed(1)}%`;
    fallbackBg.classList.remove('is-ready');
  }

  // ── Memoized Editorial Copy, Scrim, Rail & 6-Weapon Bar (W1: zero idle DOM writes)
  function updateEditorialPanels(P, rect) {
    const pastStory = rect.bottom <= 80;
    if (Math.abs(P - lastPanelP) < 0.0001 && pastStory === lastPastStory) {
      return;
    }
    lastPanelP = P;
    lastPastStory = pastStory;

    // Copy windows: Act 1 (0..0.185), Act 2 (0.25..0.44), Act 3 (0.48..0.67), Act 4A+4B (0.71..1.00)
    const opacities = [
      1 - smoothstep(0.145, 0.185, P),
      smoothstep(0.245, 0.285, P) * (1 - smoothstep(0.405, 0.445, P)),
      smoothstep(0.475, 0.515, P) * (1 - smoothstep(0.635, 0.675, P)),
      smoothstep(0.705, 0.745, P),
    ];

    const chapterIdx = P < 0.23 ? 0 : P < 0.46 ? 1 : P < 0.69 ? 2 : 3;
    activeAct = chapterIdx;

    let maxCopyOp = 0;
    actPanels.forEach((panel, i) => {
      const op = opacities[i];
      if (op > maxCopyOp) maxCopyOp = op;
      const active = op > 0.25;
      const slideY = active ? 0 : op < 0.01 ? 16 : (1 - op) * 14;
      panel.style.opacity = op.toFixed(3);
      panel.style.transform = `translate3d(0, ${slideY.toFixed(2)}px, 0)`;
      panel.classList.toggle('is-active', active);
      panel.setAttribute('aria-hidden', active ? 'false' : 'true');
      panel.inert = !active;
    });

    // Localized scrim fades gently during 18° halftone dissolves
    if (scrimEl) {
      scrimEl.style.opacity = maxCopyOp.toFixed(3);
    }

    // Act 1 Golden Astrolabe SVG & bare mono hand labels (fades cleanly before 18° halftone into Act 2)
    if (handTethersEl) {
      const tetherOp = 1 - smoothstep(0.035, 0.105, P);
      handTethersEl.style.opacity = tetherOp.toFixed(3);
    }
    if (svgBackEl) {
      const svgOp = (1 - smoothstep(0.11, 0.20, P)) * 0.88;
      if (svgOp <= 0.002) {
        svgBackEl.style.opacity = '0';
        svgBackEl.style.visibility = 'hidden';
      } else {
        svgBackEl.style.visibility = 'visible';
        svgBackEl.style.opacity = svgOp.toFixed(3);
      }
    }

    // Bottom 6-Weapon Arsenal Strip glides up cleanly during Act 4B (0.87..0.94)
    if (weaponsBar) {
      const wOp = smoothstep(0.87, 0.935, P);
      const wActive = wOp > 0.4;
      weaponsBar.style.opacity = wOp.toFixed(3);
      weaponsBar.style.transform = `translate3d(0, ${((1 - wOp) * 20).toFixed(2)}px, 0)`;
      weaponsBar.classList.toggle('is-active', wActive);
      weaponsBar.setAttribute('aria-hidden', wActive ? 'false' : 'true');
      weaponsBar.inert = !wActive;
    }

    // Left ruler rail chapter marker (only update aria-current when chapter index changes)
    if (chapterIdx !== lastActiveAct) {
      lastActiveAct = chapterIdx;
      chapterBtns.forEach((btn, i) => {
        btn.setAttribute('aria-current', i === chapterIdx ? 'step' : 'false');
      });
    }

    const compact = isCompact();
    if (fillEl) {
      if (compact) {
        fillEl.style.transform = `scaleX(${Math.max(0.02, P).toFixed(4)})`;
      } else {
        fillEl.style.transform = `scaleY(${Math.max(0.02, P).toFixed(4)})`;
      }
    }
    if (needleEl && !compact) {
      needleEl.style.transform = `translate3d(0, ${(P * cachedTrackH).toFixed(2)}px, 0)`;
    }

    // Adaptive tone polarity matching Sky Colosseum daylight / golden hour / twilight obsidian
    if (pastStory || P >= 0.69) {
      setTone('dark', 'dark', 'dark');
    } else if (P >= 0.46) {
      setTone('light', 'light', 'parchment');
    } else if (P >= 0.23) {
      setTone('light', 'light', 'light');
    } else {
      setTone('sky', 'sky', 'sky');
    }
  }

  // Sync [data-grana-svg-back] viewBox strictly to WebGL Act 1 cover-fit box (camZ=1.075, focal=[0.50,0.48])
  function syncAstrolabeTransform(camX, camY) {
    if (!svgBackEl) return;
    const scale = Math.max(vw / SVG_W, vh / SVG_H) * 1.075;
    const drawW = SVG_W * scale;
    const drawH = SVG_H * scale;
    const dx = clamp(vw * 0.5 - ACT1_FOCAL_DESKTOP[0] * drawW, vw - drawW, 0) + camX * vw;
    const dy = clamp(vh * 0.5 - ACT1_FOCAL_DESKTOP[1] * drawH, vh - drawH, 0) + camY * vh;
    svgBackEl.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0) scale(${scale.toFixed(5)})`;
  }

  // ── Main Frame Loop with True Idle rAF Stop (W1) & Offscreen Guard ────────
  function wakeLoop() {
    if (rafId || document.hidden) return;
    lastFrameMs = performance.now();
    rafId = requestAnimationFrame(tick);
  }

  function tick(nowMs) {
    rafId = 0;
    if (document.hidden) return;

    const metrics = computeScrollMetrics();
    targetProgress = metrics.p;

    // Keep nav polarity dark when scrolled past #story into #play / #intelligence
    if (metrics.offscreen) {
      updateEditorialPanels(targetProgress, metrics.rect);
      return;
    }

    const dt = clamp((nowMs - lastFrameMs) / 1000, 0.001, 0.08);
    lastFrameMs = nowMs;

    const damp = 1 - Math.exp(-18 * dt);
    const pDiff = targetProgress - smoothProgress;
    const pMoving = Math.abs(pDiff) >= 0.00018;
    smoothProgress = pMoving ? smoothProgress + pDiff * damp : targetProgress;

    // Motion-gated sub-frame blend inside Act 1 (zero ghosting when settled!)
    const targetMotion = Math.abs(pDiff) > 0.0012 ? 1 : 0;
    const mGate = 1 - Math.exp((targetMotion ? -22 : -16) * dt);
    motionFactor += (targetMotion - motionFactor) * mGate;
    if (motionFactor < 0.01) motionFactor = 0;

    const mDamp = 1 - Math.exp(-10 * dt);
    const mxDiff = mouseTargetX - mouseX;
    const myDiff = mouseTargetY - mouseY;
    const mMoving = Math.abs(mxDiff) >= 0.0005 || Math.abs(myDiff) >= 0.0005;
    mouseX = mMoving ? mouseX + mxDiff * mDamp : mouseTargetX;
    mouseY = mMoving ? mouseY + myDiff * mDamp : mouseTargetY;

    const P = clamp(smoothProgress, 0, 1);
    const scene = resolveHybridScene(P);

    if (P < 0.21) {
      syncAstrolabeTransform(-mouseX * 0.004, -mouseY * 0.003);
    }

    if (!fallbackMode && renderer.ok && scene.imgA) {
      const rendered = renderer.render({
        ...scene,
        parallaxX: -mouseX * 0.020,
        parallaxY: -mouseY * 0.015 + scene.scrollParaY,
        pitch: isCompact() ? 10.5 : 12.5,
        dpr,
      });
      if (rendered && renderer.firstUploaded) {
        if (fallbackBg) fallbackBg.classList.add('is-ready');
      } else if (!renderer.ok) {
        enterFallbackMode();
        renderDomFallback(scene);
      }
    } else if (fallbackMode && scene.imgA) {
      renderDomFallback(scene);
    }

    updateEditorialPanels(P, metrics.rect);
    needsDraw = false;

    // W1 + Critic P2 #2: True idle rAF stop once scroll/pointer/motion settle (onAsset wakes loop on frame arrivals)
    if (pMoving || mMoving || motionFactor > 0 || needsDraw) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function handleResize() {
    vw = stage.clientWidth || window.innerWidth;
    vh = stage.clientHeight || window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (trackEl) {
      cachedTrackH = Math.max(1, trackEl.clientHeight - 18);
    }
    renderer.resize(vw, vh, dpr);
    syncAstrolabeTransform(-mouseX * 0.004, -mouseY * 0.003);
    lastPanelP = -1;
    needsDraw = true;
    wakeLoop();
  }

  window.addEventListener('resize', handleResize, { passive: true });
  window.addEventListener(
    'scroll',
    () => {
      needsDraw = true;
      wakeLoop();
    },
    { passive: true }
  );
  document.addEventListener('visibilitychange', () => {
    if (!document.hidden) {
      needsDraw = true;
      wakeLoop();
    }
  });
  if (typeof compactMQ.addEventListener === 'function') {
    compactMQ.addEventListener('change', handleResize);
  }

  if (window.matchMedia('(hover: hover)').matches) {
    window.addEventListener(
      'pointermove',
      (e) => {
        mouseTargetX = clamp((e.clientX / Math.max(1, vw) - 0.5) * 2, -1, 1);
        mouseTargetY = clamp((e.clientY / Math.max(1, vh) - 0.5) * 2, -1, 1);
        wakeLoop();
      },
      { passive: true }
    );
  }

  handleResize();
  smoothProgress = computeScrollMetrics().p;
  wakeLoop();
})();
