// BioForge × HeroCraft · 4-Act Grana 2.5D Depth-Camera & Halftone Dissolve Stage
// Layer 1: WebGL 2.5D Depth-Map Parallax + 18° Risograph Halftone Dissolve + Fine-Art Grain (with Canvas 2D fallback)
// Layer 2 (Act 1 Only): Floating Weapon + 3 Converging Hands + Delicate Golden Astrolabe
// Layer 3: Architectural Perimeter Hairlines (✦), 54px Ruler Rail, Editorial Copy & Act 4 6-Weapon Strip
(() => {
  'use strict';

  document.documentElement.classList.add('js');

  const PW = 1600;
  const PH = 900;
  const COMPACT_MAX_W = 760;

  // Verified v2.4.2 6-weapon 3×2 lineup physics summaries
  const WEAPON_SPECS = [
    {
      id: 'bare_fist',
      name: '맨손',
      summary: '맨손 (순수 체술) — 슬렌더: 올려차기→[V] 공중 추격 · 보통: 내려찍기 1.05m 바운드 · 헤비: 땅찍기·땅긁기 OTG',
    },
    {
      id: 'two_handed',
      name: '양손무기',
      summary: '양손무기 (1.60m · 1.12×) — 슬렌더: 올려베기→[V] 공중 추격 · 보통: 투구깨기 바운드 · 헤비: 대지 양단 내려찍기 OTG',
    },
    {
      id: 'greatsword',
      name: '대검',
      summary: '대검 (1.58m · 1.16×) — 슬렌더: 대검 올려베기→[V] · 보통: 대검 양단 바운드 · 헤비: 대검 대지 분쇄 OTG',
    },
    {
      id: 'katana',
      name: '카타나',
      summary: '카타나 (1.08m · 1.06×) — 슬렌더: 발도 올려베기→[V] · 보통: 일섬 바운드 · 헤비: 거합 대지 절단 OTG',
    },
    {
      id: 'spear',
      name: '창',
      summary: '창 (1.88m · 최장 리치) — 슬렌더: 올려치기→[V] 공중 추격 · 보통: 내려찍기 바운드 · 헤비: 대지 관통 OTG',
    },
    {
      id: 'dual_dagger',
      name: '쌍단검',
      summary: '쌍단검 (0.42m×2 · 최고속 1.10×) — 슬렌더: 쌍검 올려베기→[V] · 보통: 쌍검 십자 바운드 · 헤비: 쌍검 대지 찢기 OTG',
    },
  ];

  // 4 Unified Sifu Sumi-Ink & Gold-Leaf Oil Paintings (1600×900)
  const PLATE_SRCS = [
    './assets/story/sifu_act1_sky.webp',
    './assets/story/sifu_act2_slender.webp',
    './assets/story/sifu_act3_average.webp',
    './assets/story/sifu_act4_heavy.webp',
  ];

  // 4 Matched 2.5D Grayscale Depth Maps (400×225)
  const DEPTH_SRCS = [
    './assets/story/depth_act1_sky.webp',
    './assets/story/depth_act2_slender.webp',
    './assets/story/depth_act3_average.webp',
    './assets/story/depth_act4_heavy.webp',
  ];

  // Scroll timeline boundaries (440vh desktop / 400vh mobile)
  // Act 1: 0.00..0.16 | 1→2 Halftone: 0.16..0.26 | Act 2: 0.26..0.45
  // 2→3 Halftone: 0.45..0.55 | Act 3: 0.55..0.74 | 3→4 Halftone: 0.74..0.84 | Act 4: 0.84..1.00
  const CHAPTER_STOPS = [0.0, 0.35, 0.64, 0.94];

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

  function easeInOutCubic(t) {
    const x = clamp(t, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  }

  // ── WebGL 2.5D Depth-Map Parallax + 18° Halftone Dissolve + Fine-Art Grain ─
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
    uniform vec2 u_plate;
    uniform vec2 u_focal;
    uniform vec3 u_camA;
    uniform vec3 u_camB;
    uniform vec2 u_parallax;
    uniform float u_mix;
    uniform float u_pitch;
    uniform float u_time;

    float hash12(vec2 p) {
      vec3 p3 = fract(vec3(p.xyx) * 0.1031);
      p3 += dot(p3, p3.yzx + 33.33);
      return fract((p3.x + p3.y) * p3.z);
    }

    vec2 coverUV(vec2 uv, vec3 cam) {
      vec2 fragPx = vec2(uv.x * u_res.x, (1.0 - uv.y) * u_res.y);
      float baseScale = max(u_res.x / u_plate.x, u_res.y / u_plate.y);
      vec2 drawSize = u_plate * (baseScale * cam.z);
      vec2 origin = (u_res - drawSize) * u_focal + cam.xy * u_res;
      return (fragPx - origin) / drawSize;
    }

    vec3 sampleDepthScene(sampler2D colTex, sampler2D depthTex, vec2 uv, vec2 para) {
      vec2 safeUV = clamp(uv, vec2(0.004), vec2(0.996));
      float d = texture2D(depthTex, safeUV).r;
      vec2 shift = clamp((d - 0.45) * para, vec2(-0.016), vec2(0.016));
      vec2 dispUV = clamp(uv + shift, vec2(0.002), vec2(0.998));
      return texture2D(colTex, dispUV).rgb;
    }

    void main() {
      vec2 uvA = coverUV(v_uv, u_camA);
      vec3 colA = sampleDepthScene(u_texA, u_depthA, uvA, u_parallax);
      vec3 col = colA;

      if (u_mix > 0.0005) {
        vec2 uvB = coverUV(v_uv, u_camB);
        vec3 colB = sampleDepthScene(u_texB, u_depthB, uvB, u_parallax);

        if (u_mix >= 0.9995) {
          col = colB;
        } else {
          // 18° rotated risograph halftone dot grid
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
        }
      }

      // Ultra-subtle fine-art archival paper/film grain (±0.008 at gentle 12Hz step)
      float tick = floor(u_time * 12.0);
      float grain = (hash12(gl_FragCoord.xy + vec2(tick * 17.3, tick * 31.7)) - 0.5) * 0.016;
      col = clamp(col + vec3(grain), 0.0, 1.0);

      gl_FragColor = vec4(col, 1.0);
    }
  `;

  class GranaRenderer {
    constructor(canvas, plates, depths) {
      this.canvas = canvas;
      this.plates = plates;
      this.depths = depths;
      this.mode = 'none';
      this.gl = null;
      this.ctx = null;
      this.plateTex = [null, null, null, null];
      this.depthTex = [null, null, null, null];
      this.plateUploaded = [false, false, false, false];
      this.depthUploaded = [false, false, false, false];
      this.neutralDepthTex = null;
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

      if (gl && this.setupWebGL(gl)) {
        this.gl = gl;
        this.mode = 'webgl';
        return;
      }

      const ctx = this.canvas.getContext('2d', { alpha: false });
      if (ctx) {
        this.ctx = ctx;
        this.mode = '2d';
      }
    }

    setupWebGL(gl) {
      const vs = this.compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
      const fs = this.compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
      if (!vs || !fs) return false;

      const prog = gl.createProgram();
      gl.attachShader(prog, vs);
      gl.attachShader(prog, fs);
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return false;

      gl.useProgram(prog);

      const buf = gl.createBuffer();
      gl.bindBuffer(gl.ARRAY_BUFFER, buf);
      gl.bufferData(
        gl.ARRAY_BUFFER,
        new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
        gl.STATIC_DRAW
      );
      const locPos = gl.getAttribLocation(prog, 'a_pos');
      gl.enableVertexAttribArray(locPos);
      gl.vertexAttribPointer(locPos, 2, gl.FLOAT, false, 0, 0);

      this.u = {
        texA: gl.getUniformLocation(prog, 'u_texA'),
        texB: gl.getUniformLocation(prog, 'u_texB'),
        depthA: gl.getUniformLocation(prog, 'u_depthA'),
        depthB: gl.getUniformLocation(prog, 'u_depthB'),
        res: gl.getUniformLocation(prog, 'u_res'),
        plate: gl.getUniformLocation(prog, 'u_plate'),
        focal: gl.getUniformLocation(prog, 'u_focal'),
        camA: gl.getUniformLocation(prog, 'u_camA'),
        camB: gl.getUniformLocation(prog, 'u_camB'),
        parallax: gl.getUniformLocation(prog, 'u_parallax'),
        mix: gl.getUniformLocation(prog, 'u_mix'),
        pitch: gl.getUniformLocation(prog, 'u_pitch'),
        time: gl.getUniformLocation(prog, 'u_time'),
      };

      // Neutral 0.45 gray 1×1 depth fallback texture (zero shift until real depth map uploads)
      this.neutralDepthTex = this.createFlatTex(gl, 115, 115, 115, 255);
      for (let i = 0; i < 4; i++) {
        this.plateTex[i] = this.createFlatTex(gl, 41, 97, 137, 255);
        this.depthTex[i] = this.neutralDepthTex;
      }

      gl.uniform1i(this.u.texA, 0);
      gl.uniform1i(this.u.texB, 1);
      gl.uniform1i(this.u.depthA, 2);
      gl.uniform1i(this.u.depthB, 3);
      gl.uniform2f(this.u.plate, PW, PH);
      return true;
    }

    compileShader(gl, type, src) {
      const sh = gl.createShader(type);
      gl.shaderSource(sh, src);
      gl.compileShader(sh);
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
        gl.deleteShader(sh);
        return null;
      }
      return sh;
    }

    createFlatTex(gl, r, g, b, a) {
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

    uploadImage(tex, img) {
      const gl = this.gl;
      if (!gl || !img || !img.complete || !img.naturalWidth) return false;
      try {
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
        return true;
      } catch (_) {
        // Fallback gracefully to Canvas 2D if cross-origin/file:// security blocks WebGL upload
        this.gl = null;
        const ctx = this.canvas.getContext('2d', { alpha: false });
        if (ctx) {
          this.ctx = ctx;
          this.mode = '2d';
        }
        return false;
      }
    }

    syncTextures() {
      if (this.mode !== 'webgl' || !this.gl) return;
      for (let i = 0; i < 4; i++) {
        if (!this.plateUploaded[i] && this.plates[i] && this.plates[i].complete && this.plates[i].naturalWidth) {
          if (this.uploadImage(this.plateTex[i], this.plates[i])) {
            this.plateUploaded[i] = true;
          }
          if (this.mode !== 'webgl') return;
        }
        if (!this.depthUploaded[i] && this.depths[i] && this.depths[i].complete && this.depths[i].naturalWidth) {
          const tex = this.createFlatTex(this.gl, 115, 115, 115, 255);
          if (this.uploadImage(tex, this.depths[i])) {
            this.depthTex[i] = tex;
            this.depthUploaded[i] = true;
          }
          if (this.mode !== 'webgl') return;
        }
      }
    }

    resize(cssW, cssH, dpr) {
      const bw = Math.max(1, Math.round(cssW * dpr));
      const bh = Math.max(1, Math.round(cssH * dpr));
      if (this.canvas.width !== bw || this.canvas.height !== bh) {
        this.canvas.width = bw;
        this.canvas.height = bh;
      }
      if (this.mode === 'webgl' && this.gl) {
        this.gl.viewport(0, 0, bw, bh);
      }
    }

    render(state) {
      this.syncTextures();
      if (this.mode === 'webgl' && this.gl) {
        this.renderWebGL(state);
      } else if (this.mode === '2d' && this.ctx) {
        this.render2D(state);
      }
    }

    renderWebGL(s) {
      const gl = this.gl;
      const bw = this.canvas.width;
      const bh = this.canvas.height;

      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.plateTex[s.idxA]);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, this.plateTex[s.idxB]);
      gl.activeTexture(gl.TEXTURE2);
      gl.bindTexture(gl.TEXTURE_2D, this.depthTex[s.idxA]);
      gl.activeTexture(gl.TEXTURE3);
      gl.bindTexture(gl.TEXTURE_2D, this.depthTex[s.idxB]);

      gl.uniform2f(this.u.res, bw, bh);
      gl.uniform2f(this.u.focal, s.focalX, s.focalY);
      gl.uniform3f(this.u.camA, s.camA[0], s.camA[1], s.camA[2]);
      gl.uniform3f(this.u.camB, s.camB[0], s.camB[1], s.camB[2]);
      gl.uniform2f(this.u.parallax, s.parallaxX, s.parallaxY);
      gl.uniform1f(this.u.mix, s.mix);
      gl.uniform1f(this.u.pitch, s.pitch * s.dpr);
      gl.uniform1f(this.u.time, s.time);

      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }

    drawCover2D(ctx, img, bw, bh, focalX, focalY, cam) {
      if (!img || !img.complete || !img.naturalWidth) return;
      const scale = Math.max(bw / PW, bh / PH) * cam[2];
      const dw = PW * scale;
      const dh = PH * scale;
      const dx = (bw - dw) * focalX + cam[0] * bw;
      const dy = (bh - dh) * focalY + cam[1] * bh;
      ctx.drawImage(img, dx, dy, dw, dh);
    }

    render2D(s) {
      const ctx = this.ctx;
      const bw = this.canvas.width;
      const bh = this.canvas.height;
      const imgA = this.plates[s.idxA];
      const imgB = this.plates[s.idxB];

      ctx.clearRect(0, 0, bw, bh);
      this.drawCover2D(ctx, imgA, bw, bh, s.focalX, s.focalY, s.camA);

      if (s.mix <= 0.001 || !imgB || !imgB.complete || !imgB.naturalWidth) return;
      if (s.mix >= 0.999) {
        this.drawCover2D(ctx, imgB, bw, bh, s.focalX, s.focalY, s.camB);
        return;
      }

      // Authentic 18° Risograph halftone dot-grid fallback in Canvas 2D
      const pitch = Math.max(10, s.pitch * s.dpr * 1.15);
      const angle = (18 * Math.PI) / 180;
      const c = Math.cos(angle);
      const sn = Math.sin(angle);
      const span = 0.46;

      ctx.save();
      ctx.beginPath();
      const diag = Math.hypot(bw, bh);
      const cols = Math.ceil(diag / pitch) + 2;
      const rows = Math.ceil(diag / pitch) + 2;
      const ox = bw * 0.5;
      const oy = bh * 0.5;

      for (let r = -Math.ceil(rows * 0.5); r <= Math.ceil(rows * 0.5); r++) {
        for (let k = -Math.ceil(cols * 0.5); k <= Math.ceil(cols * 0.5); k++) {
          const rx = k * pitch;
          const ry = r * pitch;
          const sx = ox + rx * c - ry * sn;
          const sy = oy + rx * sn + ry * c;
          if (sx < -pitch || sx > bw + pitch || sy < -pitch || sy > bh + pitch) continue;
          const wave = (sx / bw) * 0.72 + (sy / bh) * 0.28;
          const localT = clamp((s.mix * (1 + span) - wave) / span, 0, 1);
          if (localT <= 0.005) continue;
          const rad = Math.sqrt(localT) * pitch * 0.74;
          ctx.moveTo(sx + rad, sy);
          ctx.arc(sx, sy, rad, 0, Math.PI * 2);
        }
      }
      ctx.clip();
      this.drawCover2D(ctx, imgB, bw, bh, s.focalX, s.focalY, s.camB);
      ctx.restore();
    }
  }

  // ── Boot Stage Controller ─────────────────────────────────────────────────
  const journey = document.querySelector('[data-grana-journey]');
  const stage = document.querySelector('[data-grana-stage]');
  const canvas = document.querySelector('[data-grana-canvas]');
  const nav = document.querySelector('[data-grana-nav]');
  if (!journey || !stage || !canvas) return;

  const fallbackBg = stage.querySelector('[data-grana-fallback-bg]');
  const svgBack = stage.querySelector('[data-grana-svg-back]');
  const orbitOuter = stage.querySelector('[data-orbit="outer"]');
  const orbitInner = stage.querySelector('[data-orbit="inner"]');
  const handTethers = stage.querySelector('[data-hand-tethers]');

  const act1Layer = stage.querySelector('[data-grana-act1-layer]');
  const bladeEl = stage.querySelector('[data-grana-blade]');
  const handSlenderEl = stage.querySelector('[data-hand="slender"]');
  const handAverageEl = stage.querySelector('[data-hand="average"]');
  const handHeavyEl = stage.querySelector('[data-hand="heavy"]');
  const hiltPulseEl = stage.querySelector('[data-grana-hilt-pulse]');

  const scrimEl = stage.querySelector('[data-grana-scrim]');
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

  // ── Nav Tone Sync (sky / light / dark) ────────────────────────────────────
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

  // ── Preload All 4 Paintings + 4 Depth Maps ────────────────────────────────
  const plates = PLATE_SRCS.map((src, idx) => {
    const img = new Image();
    img.decoding = 'async';
    if (idx === 0) img.fetchPriority = 'high';
    img.src = src;
    return img;
  });

  const depths = DEPTH_SRCS.map((src) => {
    const img = new Image();
    img.decoding = 'async';
    img.src = src;
    return img;
  });

  const renderer = new GranaRenderer(canvas, plates, depths);

  // ── Geometry & Scroll Math ────────────────────────────────────────────────
  let vw = window.innerWidth;
  let vh = window.innerHeight;
  let dpr = Math.min(window.devicePixelRatio || 1, 2);
  let activeAct = 0;

  let targetProgress = 0;
  let smoothProgress = 0;
  let mouseTargetX = 0;
  let mouseTargetY = 0;
  let mouseX = 0;
  let mouseY = 0;
  let lastFrameMs = performance.now();
  let hasDrawnFrame = false;

  function isCompact() {
    return vw <= COMPACT_MAX_W;
  }

  function isPortraitMobile() {
    return vw <= COMPACT_MAX_W && vh > vw;
  }

  // Per-act curated focal points for portrait mobile (keeps face + weapon cleanly framed below header!)
  const MOBILE_FOCALS = [
    [0.50, 0.45], // Act 1: Sky
    [0.59, 0.14], // Act 2: Slender (keeps overhead sword & face uncropped below 104px header)
    [0.68, 0.40], // Act 3: Average (centers dashing fighter's face & blade)
    [0.60, 0.34], // Act 4: Heavy (heroic upper portrait above bottom weapon bar)
  ];

  function getFocal(idxA, idxB, mix) {
    if (isPortraitMobile()) {
      const a = MOBILE_FOCALS[idxA] || MOBILE_FOCALS[0];
      const b = MOBILE_FOCALS[idxB] || a;
      return { x: lerp(a[0], b[0], mix), y: lerp(a[1], b[1], mix) };
    }
    if (vh > vw) {
      return { x: 0.54, y: 0.48 };
    }
    return { x: 0.50, y: 0.50 };
  }

  function getCoverBox(cam) {
    const focal = getFocal(0, 0, 0);
    const baseScale = Math.max(vw / PW, vh / PH);
    const scale = baseScale * cam[2];
    const drawW = PW * scale;
    const drawH = PH * scale;
    const drawX = (vw - drawW) * focal.x + cam[0] * vw;
    const drawY = (vh - drawH) * focal.y + cam[1] * vh;
    return { drawX, drawY, drawW, drawH, scale };
  }

  function computeScrollProgress() {
    const rect = journey.getBoundingClientRect();
    const scrollable = Math.max(1, journey.offsetHeight - stage.offsetHeight);
    return clamp(-rect.top / scrollable, 0, 1);
  }

  function scrollToProgress(p) {
    const scrollable = Math.max(1, journey.offsetHeight - stage.offsetHeight);
    const journeyTop = window.scrollY + journey.getBoundingClientRect().top;
    const targetY = journeyTop + clamp(p, 0, 1) * scrollable;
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

  function handleResize() {
    vw = stage.clientWidth || window.innerWidth;
    vh = stage.clientHeight || window.innerHeight;
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    renderer.resize(vw, vh, dpr);
    targetProgress = computeScrollProgress();
  }

  window.addEventListener('resize', handleResize, { passive: true });
  window.addEventListener(
    'scroll',
    () => {
      targetProgress = computeScrollProgress();
    },
    { passive: true }
  );

  if (window.matchMedia('(hover: hover)').matches) {
    window.addEventListener(
      'pointermove',
      (e) => {
        mouseTargetX = clamp((e.clientX / Math.max(1, vw) - 0.5) * 2, -1, 1);
        mouseTargetY = clamp((e.clientY / Math.max(1, vh) - 0.5) * 2, -1, 1);
      },
      { passive: true }
    );
  }

  // ── Per-Act Camera Journey Drift (gentle Ken Burns push; >= 1.036 overscan)
  function computeActCamera(actIdx, u) {
    const t = clamp(u, 0, 1);
    const mx = mouseX * 0.005;
    const my = mouseY * 0.004;

    if (actIdx === 0) {
      // Act 1: subtle floating push-in across cerulean dawn
      return [mx, lerp(0.004, -0.006, t) + my, lerp(1.036, 1.056, t)];
    }
    if (actIdx === 1) {
      // Act 2 (SLENDER): smooth UPWARD drift echoing aerial Jump Cancel (gentle Y offset on portrait mobile)
      const yFrom = isPortraitMobile() ? 0.085 : 0.015;
      const yTo = isPortraitMobile() ? 0.055 : -0.022;
      return [mx, lerp(yFrom, yTo, t) + my, lerp(1.036, 1.072, t)];
    }
    if (actIdx === 2) {
      // Act 3 (AVERAGE): smooth FORWARD-RIGHT drift echoing Dash Cancel
      return [lerp(0.012, -0.018, t) + mx, my, lerp(1.036, 1.068, t)];
    }
    // Act 4 (HEAVY): heavy DOWNWARD gravity push into shattering Ground Slam
    return [mx, lerp(-0.018, 0.014, t) + my, lerp(1.036, 1.076, t)];
  }

  function resolveScenePair(P) {
    if (P < 0.16) {
      const u0 = P / 0.16;
      const cam0 = computeActCamera(0, u0);
      return { idxA: 0, idxB: 0, mix: 0, camA: cam0, camB: cam0, scrollParaY: (u0 - 0.5) * 0.006 };
    }
    if (P < 0.26) {
      const m = smoothstep(0.16, 0.26, P);
      return {
        idxA: 0,
        idxB: 1,
        mix: m,
        camA: computeActCamera(0, 1),
        camB: computeActCamera(1, 0),
        scrollParaY: lerp(0.003, -0.008, m),
      };
    }
    if (P < 0.45) {
      const u1 = (P - 0.26) / 0.19;
      const cam1 = computeActCamera(1, u1);
      return { idxA: 1, idxB: 1, mix: 0, camA: cam1, camB: cam1, scrollParaY: lerp(-0.008, 0.010, u1) };
    }
    if (P < 0.55) {
      const m = smoothstep(0.45, 0.55, P);
      return {
        idxA: 1,
        idxB: 2,
        mix: m,
        camA: computeActCamera(1, 1),
        camB: computeActCamera(2, 0),
        scrollParaY: lerp(0.010, -0.006, m),
      };
    }
    if (P < 0.74) {
      const u2 = (P - 0.55) / 0.19;
      const cam2 = computeActCamera(2, u2);
      return { idxA: 2, idxB: 2, mix: 0, camA: cam2, camB: cam2, scrollParaY: lerp(-0.006, 0.008, u2) };
    }
    if (P < 0.84) {
      const m = smoothstep(0.74, 0.84, P);
      return {
        idxA: 2,
        idxB: 3,
        mix: m,
        camA: computeActCamera(2, 1),
        camB: computeActCamera(3, 0),
        scrollParaY: lerp(0.008, -0.010, m),
      };
    }
    const u3 = (P - 0.84) / 0.16;
    const cam3 = computeActCamera(3, u3);
    return { idxA: 3, idxB: 3, mix: 0, camA: cam3, camB: cam3, scrollParaY: lerp(-0.010, 0.012, u3) };
  }

  // ── Act 1 Only: Floating Weapon + 3 Converging Hands + Astrolabe ──────────
  function placeSprite(el, natW, natH, cx, cy, targetW, rotDeg, opacity) {
    if (!el) return;
    if (opacity <= 0.002) {
      el.style.opacity = '0';
      return;
    }
    const s = targetW / natW;
    const tx = cx - natW * 0.5;
    const ty = cy - natH * 0.5;
    el.style.opacity = opacity.toFixed(3);
    el.style.transform = `translate3d(${tx.toFixed(2)}px, ${ty.toFixed(2)}px, 0) rotate(${rotDeg.toFixed(2)}deg) scale(${s.toFixed(4)})`;
  }

  function updateAct1Choreography(P, timeSec, cam0) {
    const act1Alpha = 1 - smoothstep(0.16, 0.235, P);

    if (act1Alpha <= 0.002) {
      if (act1Layer) {
        act1Layer.style.opacity = '0';
        act1Layer.style.visibility = 'hidden';
      }
      if (svgBack) {
        svgBack.style.opacity = '0';
        svgBack.style.visibility = 'hidden';
      }
      return;
    }

    if (act1Layer) {
      act1Layer.style.visibility = 'visible';
      act1Layer.style.opacity = act1Alpha.toFixed(3);
    }
    if (svgBack) {
      svgBack.style.visibility = 'visible';
      svgBack.style.opacity = (act1Alpha * 0.92).toFixed(3);
    }

    const box = getCoverBox(cam0);
    const mobile = isPortraitMobile();

    // Sync Act 1 astrolabe SVG strictly to cover-fit plate coordinates
    if (svgBack) {
      svgBack.style.transform = `translate3d(${box.drawX.toFixed(2)}px, ${box.drawY.toFixed(2)}px, 0) scale(${box.scale.toFixed(5)})`;
    }
    if (orbitOuter) {
      orbitOuter.style.transform = `rotate(${(timeSec * 3.6 + P * 42).toFixed(2)}deg)`;
    }
    if (orbitInner) {
      orbitInner.style.transform = `rotate(${(-timeSec * 5.4 - P * 64).toFixed(2)}deg)`;
    }
    if (handTethers) {
      const tetherFade = 1 - smoothstep(0.08, 0.16, P);
      handTethers.style.opacity = tetherFade.toFixed(3);
    }

    const breatheY = Math.sin(timeSec * 1.45) * 6;
    const tiltMouse = mouseX * 1.4;
    const converge = easeInOutCubic(clamp((P - 0.01) / 0.13, 0, 1));
    const gripPhase = smoothstep(0.10, 0.17, P);
    const retreatPhase = smoothstep(0.11, 0.18, P);

    // Weapon center & scale
    const bladeCx = mobile
      ? vw * 0.52 + mouseX * 6
      : box.drawX + box.drawW * 0.56 + mouseX * 10;
    const bladeCy = mobile
      ? vh * 0.31 + breatheY * 0.75 + mouseY * 5
      : box.drawY + box.drawH * 0.44 + breatheY + mouseY * 7;
    const bladeW = mobile ? vw * 0.84 : box.drawW * 0.50;
    const bladeRot = lerp(-2.0, -5.5, gripPhase) + tiltMouse;

    placeSprite(bladeEl, 1065, 138, bladeCx, bladeCy, bladeW, bladeRot, 1.0);

    // Hilt reference position (left-third of blade)
    const hiltX = bladeCx - bladeW * 0.28;
    const hiltY = bladeCy + bladeW * 0.012;

    if (mobile) {
      // Portrait mobile framing in upper half above copy scrim
      const sCx = lerp(vw * 0.18, hiltX - vw * 0.03, converge);
      const sCy = lerp(vh * 0.20, hiltY - vh * 0.03, converge) + Math.sin(timeSec * 1.7) * 3;
      placeSprite(handSlenderEl, 760, 490, sCx, sCy, vw * 0.42, lerp(-5, 3, gripPhase), 1);

      const aCx = lerp(vw * 0.25, hiltX - vw * 0.04, converge) - retreatPhase * 28;
      const aCy = lerp(vh * 0.45, hiltY + vh * 0.06, converge) + retreatPhase * 26;
      placeSprite(handAverageEl, 760, 480, aCx, aCy, vw * 0.40, 3, 1 - retreatPhase);

      const hCx = lerp(vw * 0.84, bladeCx + vw * 0.14, converge) + retreatPhase * 34;
      const hCy = lerp(vh * 0.45, hiltY + vh * 0.06, converge) + retreatPhase * 22;
      placeSprite(handHeavyEl, 820, 524, hCx, hCy, vw * 0.48, 2, 1 - retreatPhase);
    } else {
      // Desktop: exact safe coordinates (hand_average at 0.43 stays clear of left headline!)
      const sX0 = box.drawX + box.drawW * 0.29;
      const sY0 = box.drawY + box.drawH * 0.24;
      const sCx = lerp(sX0, hiltX - box.drawW * 0.035, converge) + mouseX * 14;
      const sCy = lerp(sY0, hiltY - box.drawH * 0.055, converge) + Math.sin(timeSec * 1.65) * 4 + mouseY * 10;
      placeSprite(handSlenderEl, 760, 490, sCx, sCy, box.drawW * 0.245, lerp(-4, 4, gripPhase), 1);

      const aX0 = box.drawX + box.drawW * 0.43;
      const aY0 = box.drawY + box.drawH * 0.67;
      const aCx = lerp(aX0, hiltX - box.drawW * 0.02, converge) - retreatPhase * 42 + mouseX * 11;
      const aCy = lerp(aY0, hiltY + box.drawH * 0.09, converge) + retreatPhase * 36 + Math.cos(timeSec * 1.4) * 3.5 + mouseY * 8;
      placeSprite(handAverageEl, 760, 480, aCx, aCy, box.drawW * 0.245, lerp(3, -2, retreatPhase), 1 - retreatPhase);

      const hX0 = box.drawX + box.drawW * 0.79;
      const hY0 = box.drawY + box.drawH * 0.67;
      const hCx = lerp(hX0, bladeCx + box.drawW * 0.10, converge) + retreatPhase * 48 + mouseX * 16;
      const hCy = lerp(hY0, hiltY + box.drawH * 0.10, converge) + retreatPhase * 30 + Math.sin(timeSec * 1.3 + 1.1) * 4 + mouseY * 12;
      placeSprite(handHeavyEl, 820, 524, hCx, hCy, box.drawW * 0.305, lerp(2, 6, retreatPhase), 1 - retreatPhase);
    }

    // Golden hilt-grip glint pulse (✦) right when Slender grips the hilt
    if (hiltPulseEl) {
      const pulseIn = smoothstep(0.105, 0.145, P);
      const pulseOut = 1 - smoothstep(0.145, 0.195, P);
      const pulse = pulseIn * pulseOut;
      hiltPulseEl.style.opacity = pulse.toFixed(3);
      if (pulse > 0.005) {
        const sc = lerp(0.45, 1.35, pulseIn);
        hiltPulseEl.style.transform = `translate3d(${hiltX.toFixed(2)}px, ${hiltY.toFixed(2)}px, 0) scale(${sc.toFixed(3)}) rotate(${(pulseIn * 45).toFixed(1)}deg)`;
      }
    }
  }

  // ── Editorial Panel, Rail & 6-Weapon Bar Updates ──────────────────────────
  function updateEditorialPanels(P) {
    const opacities = [
      1 - smoothstep(0.14, 0.22, P),
      smoothstep(0.21, 0.28, P) * (1 - smoothstep(0.43, 0.50, P)),
      smoothstep(0.50, 0.57, P) * (1 - smoothstep(0.72, 0.79, P)),
      smoothstep(0.79, 0.86, P),
    ];

    let dominant = 0;
    for (let i = 1; i < 4; i++) {
      if (opacities[i] > opacities[dominant]) dominant = i;
    }
    activeAct = dominant;

    actPanels.forEach((panel, i) => {
      const op = opacities[i];
      const active = i === dominant && op > 0.25;
      const slideY = active ? 0 : op < 0.01 ? 16 : (1 - op) * 14;
      panel.style.opacity = op.toFixed(3);
      panel.style.transform = `translate3d(0, ${slideY.toFixed(2)}px, 0)`;
      panel.classList.toggle('is-active', active);
      panel.setAttribute('aria-hidden', active ? 'false' : 'true');
      panel.inert = !active;
    });

    // Bottom 6-Weapon Arsenal Strip glides up smoothly inside Act 4
    if (weaponsBar) {
      const wOp = smoothstep(0.82, 0.89, P);
      const wActive = wOp > 0.4;
      weaponsBar.style.opacity = wOp.toFixed(3);
      weaponsBar.style.transform = `translate3d(0, ${((1 - wOp) * 20).toFixed(2)}px, 0)`;
      weaponsBar.classList.toggle('is-active', wActive);
      weaponsBar.setAttribute('aria-hidden', wActive ? 'false' : 'true');
      weaponsBar.inert = !wActive;
    }

    // Left ruler rail progress & active chapter marker
    chapterBtns.forEach((btn, i) => {
      btn.setAttribute('aria-current', i === dominant ? 'step' : 'false');
    });

    if (fillEl) {
      if (isCompact()) {
        fillEl.style.transform = `scaleX(${Math.max(0.02, P).toFixed(4)})`;
      } else {
        fillEl.style.transform = `scaleY(${Math.max(0.02, P).toFixed(4)})`;
      }
    }
    if (needleEl && trackEl && !isCompact()) {
      const trackH = Math.max(1, trackEl.clientHeight - 18);
      needleEl.style.transform = `translate3d(0, ${(P * trackH).toFixed(2)}px, 0)`;
    }

    // Tone polarity across the 4 Acts and seamless flow into Dark Obsidian #play
    const rect = journey.getBoundingClientRect();
    const pastStory = rect.bottom <= 80;
    if (pastStory || P >= 0.79) {
      setTone('dark', 'dark', 'dark');
    } else if (P >= 0.50) {
      setTone('light', 'light', 'parchment');
    } else if (P >= 0.21) {
      setTone('light', 'light', 'light');
    } else {
      setTone('sky', 'sky', 'sky');
    }
  }

  // ── Main 60fps Frame Loop (Frame-Time-Independent Damping) ────────────────
  function tick(nowMs) {
    const dt = clamp((nowMs - lastFrameMs) / 1000, 0.001, 0.08);
    lastFrameMs = nowMs;

    const damp = 1 - Math.exp(-18 * dt);
    const pDiff = targetProgress - smoothProgress;
    smoothProgress = Math.abs(pDiff) < 0.00025 ? targetProgress : smoothProgress + pDiff * damp;

    const mDamp = 1 - Math.exp(-10 * dt);
    mouseX += (mouseTargetX - mouseX) * mDamp;
    mouseY += (mouseTargetY - mouseY) * mDamp;

    const P = clamp(smoothProgress, 0, 1);
    const timeSec = nowMs * 0.001;
    const pair = resolveScenePair(P);
    const focal = getFocal(pair.idxA, pair.idxB, pair.mix);

    // Subtle 2.5D depth parallax combining smooth mouse + scroll vertical shift
    const parallaxX = -mouseX * 0.020;
    const parallaxY = -mouseY * 0.015 + pair.scrollParaY;

    renderer.render({
      idxA: pair.idxA,
      idxB: pair.idxB,
      mix: pair.mix,
      camA: pair.camA,
      camB: pair.camB,
      focalX: focal.x,
      focalY: focal.y,
      parallaxX,
      parallaxY,
      pitch: isCompact() ? 10.5 : 12.5,
      dpr,
      time: timeSec,
    });

    if (!hasDrawnFrame && plates[0] && plates[0].complete && plates[0].naturalWidth) {
      hasDrawnFrame = true;
      if (fallbackBg) fallbackBg.classList.add('is-ready');
    }

    updateAct1Choreography(P, timeSec, pair.camA);
    updateEditorialPanels(P);

    requestAnimationFrame(tick);
  }

  handleResize();
  smoothProgress = targetProgress;
  requestAnimationFrame(tick);
})();
