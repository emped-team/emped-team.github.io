// BioForge × HeroCraft · KOMA 6-Body Turntable Stage + Scroll-Craft Portal Interactions
// Pure vanilla JS (no CDN deps, works over http:// and file://).
(() => {
  document.documentElement.classList.add('js');

  const BODIES = [
    {
      id: 'slender_f',
      idx: '01 / 06',
      arch: 'slender',
      name: 'SLENDER',
      roleEn: 'AERIAL PURSUIT',
      roleKr: '공중전',
      gender: '여성 · F',
      specialty: '공격 도중 V 점프 캔슬 · 공중 추격',
      combo: 'C › X › V › C › C › C › X',
      limit: '불가: 대시캔슬 · 바운드 · OTG',
    },
    {
      id: 'slender_m',
      idx: '02 / 06',
      arch: 'slender',
      name: 'SLENDER',
      roleEn: 'AERIAL PURSUIT',
      roleKr: '공중전',
      gender: '남성 · M',
      specialty: '공격 도중 V 점프 캔슬 · 공중 추격',
      combo: 'C › X › V › C › C › C › X',
      limit: '불가: 대시캔슬 · 바운드 · OTG',
    },
    {
      id: 'average_f',
      idx: '03 / 06',
      arch: 'average',
      name: 'AVERAGE',
      roleEn: 'GROUND COMBO',
      roleKr: '지상 콤보',
      gender: '여성 · F',
      specialty: '대시 캔슬 · 가슴 높이 바운드',
      combo: 'C › C › X(바운드) › 대시',
      limit: '불가: 점프캔슬 · OTG',
    },
    {
      id: 'average_m',
      idx: '04 / 06',
      arch: 'average',
      name: 'AVERAGE',
      roleEn: 'GROUND COMBO',
      roleKr: '지상 콤보',
      gender: '남성 · M',
      specialty: '대시 캔슬 · 가슴 높이 바운드',
      combo: 'C › C › X(바운드) › 대시',
      limit: '불가: 점프캔슬 · OTG',
    },
    {
      id: 'heavy_f',
      idx: '05 / 06',
      arch: 'heavy',
      name: 'HEAVY',
      roleEn: 'OTG PURSUIT',
      roleKr: '다운 추격',
      gender: '여성 · F',
      specialty: '땅찍기 · 땅긁기 다운 추격(OTG)',
      combo: 'X › C › X(다운) › 땅찍',
      limit: '불가: 점프캔슬 · 대시캔슬 · 바운드',
    },
    {
      id: 'heavy_m',
      idx: '06 / 06',
      arch: 'heavy',
      name: 'HEAVY',
      roleEn: 'OTG PURSUIT',
      roleKr: '다운 추격',
      gender: '남성 · M',
      specialty: '땅찍기 · 땅긁기 다운 추격(OTG)',
      combo: 'X › C › X(다운) › 땅찍',
      limit: '불가: 점프캔슬 · 대시캔슬 · 바운드',
    },
  ];

  // ── 1. KOMA 6-Body Circular Turntable ───────────────────────────────────
  const stage = document.querySelector('[data-turntable]');
  if (stage) {
    const N = BODIES.length;
    const STEP = (Math.PI * 2) / N;
    const reducedMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const figures = [...stage.querySelectorAll('[data-cast-index]')];
    const avatars = [...document.querySelectorAll('[data-avatar-index]')];
    const lineupItems = [...document.querySelectorAll('[data-lineup-index]')];

    const elMeta = document.querySelector('[data-hud-meta]');
    const elSwatch = document.querySelector('[data-hud-swatch]');
    const elName = document.querySelector('[data-hud-name]');
    const elGender = document.querySelector('[data-hud-gender]');
    const elSpec = document.querySelector('[data-hud-specialty]');
    const elCombo = document.querySelector('[data-hud-combo]');
    const elLimit = document.querySelector('[data-hud-limit]');

    let activeIndex = 2; // Default hero: 03/06 AVERAGE F
    let currentAngle = -activeIndex * STEP;
    let targetAngle = currentAngle;
    let rafId = 0;

    let dragging = false;
    let pointerId = null;
    let dragStartX = 0;
    let dragStartAngle = 0;
    let lastX = 0;
    let lastVelocity = 0;
    let movedPx = 0;

    function mod(n, m) {
      return ((n % m) + m) % m;
    }

    function wrapPi(a) {
      let x = a;
      while (x > Math.PI) x -= Math.PI * 2;
      while (x < -Math.PI) x += Math.PI * 2;
      return x;
    }

    function updateHud(idx) {
      const b = BODIES[idx];
      if (!b) return;
      if (elMeta) elMeta.textContent = `${b.idx} · ${b.roleEn}`;
      if (elSwatch) elSwatch.dataset.arch = b.arch;
      if (elName) elName.textContent = b.name;
      if (elGender) elGender.textContent = b.gender;
      if (elSpec) elSpec.textContent = b.specialty;
      if (elCombo) elCombo.textContent = b.combo;
      if (elLimit) elLimit.textContent = b.limit;

      avatars.forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === idx)));
      lineupItems.forEach((btn, i) => btn.setAttribute('aria-current', i === idx ? 'true' : 'false'));
      figures.forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === idx)));
    }

    const discEl = stage.querySelector('.turntable__disc');

    function layoutAt(angle) {
      const stageRect = stage.getBoundingClientRect();
      const w = stageRect.width || stage.clientWidth || 900;
      const h = stageRect.height || stage.clientHeight || 480;
      const isNarrow = w < 640;

      // Ground every character's feet (y=92% of box) strictly inside .turntable__disc ellipse
      const discRect = discEl ? discEl.getBoundingClientRect() : null;
      const discW = discRect && discRect.width > 40 ? discRect.width : Math.min(w * 0.92, 820);
      const discH = discRect && discRect.height > 20 ? discRect.height : discW * (176 / 820);
      // SVG ellipse plate center is cy=94/176 of disc box, ry=68/176 (~0.386 * discH)
      const discCenterFromTop = discRect && discRect.height > 20
        ? (discRect.top - stageRect.top) + discH * (94 / 176)
        : h * 0.84;

      const radiusX = discW * (isNarrow ? 0.35 : 0.36);
      const radiusY = discH * (isNarrow ? 0.25 : 0.27);

      const sampleFigH = (figures[0] && figures[0].offsetHeight) || (isNarrow ? 252 : 450);
      const defaultFeetFromTop = h - sampleFigH * 0.08;

      figures.forEach((el, i) => {
        const theta = wrapPi(i * STEP + angle);
        const sinT = Math.sin(theta);
        const cosT = Math.cos(theta);
        const depth = (cosT + 1) * 0.5; // 1.0 front center, 0.0 dead rear

        // Pull rear-side figures gently inward so ±120° stay strictly inside rear rim while peeking cleanly
        const radialSpread = 0.72 + 0.28 * depth;
        const x = sinT * radiusX * radialSpread;
        const targetFeetFromTop = discCenterFromTop + cosT * radiusY;
        const y = targetFeetFromTop - defaultFeetFromTop;

        const isFront = depth > 0.965;
        const scale = isFront ? 1.0 : 0.62 + 0.28 * Math.pow(depth, 0.85);
        const blur = isFront ? 0 : Math.min(3.4, (1 - depth) * 3.6);
        // Strongly soften dead-rear (180°) figure so zero disembodied feet peek behind front legs
        const opacity = isFront ? 1.0 : (depth < 0.08 ? 0.16 + depth * 1.5 : 0.48 + 0.40 * depth);
        const sat = 0.78 + 0.22 * depth;
        const z = Math.round(10 + depth * 20);

        el.style.transform = `translate3d(calc(-50% + ${x.toFixed(1)}px), ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        el.style.opacity = opacity.toFixed(3);
        el.style.zIndex = String(z);
        el.style.filter = blur < 0.08 ? 'none' : `blur(${blur.toFixed(2)}px) saturate(${sat.toFixed(2)})`;
      });
    }

    function tick() {
      rafId = 0;
      if (dragging) {
        layoutAt(currentAngle);
        return;
      }
      const diff = targetAngle - currentAngle;
      if (reducedMotion || Math.abs(diff) < 0.0015) {
        currentAngle = targetAngle;
        layoutAt(currentAngle);
        return;
      }
      currentAngle += diff * 0.16;
      layoutAt(currentAngle);
      rafId = requestAnimationFrame(tick);
    }

    function scheduleTick() {
      if (!rafId) rafId = requestAnimationFrame(tick);
    }

    function rotateToIndex(idx) {
      const nextIdx = mod(idx, N);
      const desired = -nextIdx * STEP;
      // Shortest angular path from currentAngle to desired (modulo 2π)
      const delta = wrapPi(desired - targetAngle);
      targetAngle += delta;
      activeIndex = nextIdx;
      updateHud(activeIndex);
      if (reducedMotion) {
        currentAngle = targetAngle;
        layoutAt(currentAngle);
      } else {
        scheduleTick();
      }
    }

    function stepBy(dir) {
      rotateToIndex(activeIndex + dir);
    }

    // Pointer drag with pointer capture
    stage.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (e.target.closest('button.stage-arrow')) return;
      dragging = true;
      pointerId = e.pointerId;
      dragStartX = e.clientX;
      lastX = e.clientX;
      dragStartAngle = currentAngle;
      lastVelocity = 0;
      movedPx = 0;
      stage.classList.add('is-dragging');
      try { stage.setPointerCapture(pointerId); } catch (_) {}
    });

    stage.addEventListener('pointermove', (e) => {
      if (!dragging || e.pointerId !== pointerId) return;
      const dx = e.clientX - dragStartX;
      movedPx = Math.max(movedPx, Math.abs(dx));
      lastVelocity = e.clientX - lastX;
      lastX = e.clientX;
      const sens = stage.clientWidth < 640 ? 0.009 : 0.0055;
      currentAngle = dragStartAngle + dx * sens;
      targetAngle = currentAngle;
      layoutAt(currentAngle);
      // Live preview nearest body while dragging
      const liveIdx = mod(Math.round(-currentAngle / STEP), N);
      if (liveIdx !== activeIndex) {
        activeIndex = liveIdx;
        updateHud(activeIndex);
      }
    });

    function endDrag(e) {
      if (!dragging || (e && e.pointerId !== pointerId)) return;
      dragging = false;
      stage.classList.remove('is-dragging');
      try { if (pointerId !== null) stage.releasePointerCapture(pointerId); } catch (_) {}
      pointerId = null;

      if (movedPx >= 10) {
        const flickAngle = currentAngle + Math.max(-0.55, Math.min(0.55, lastVelocity * 0.014));
        const snappedSlot = Math.round(-flickAngle / STEP);
        targetAngle = -snappedSlot * STEP;
        activeIndex = mod(snappedSlot, N);
        updateHud(activeIndex);
        scheduleTick();
      }
      setTimeout(() => { movedPx = 0; }, 0);
    }

    stage.addEventListener('pointerup', endDrag);
    stage.addEventListener('pointercancel', endDrag);

    // Clicking a figure rotates them to front-center (unless it was a drag gesture)
    figures.forEach((btn, i) => {
      btn.addEventListener('click', () => {
        if (movedPx >= 10) { movedPx = 0; return; }
        rotateToIndex(i);
      });
    });

    avatars.forEach((btn, i) => {
      btn.addEventListener('click', () => rotateToIndex(i));
    });

    lineupItems.forEach((btn, i) => {
      btn.addEventListener('click', () => {
        rotateToIndex(i);
        const castEl = document.getElementById('cast');
        if (castEl) castEl.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth', block: 'start' });
      });
    });

    const prevBtn = document.querySelector('[data-stage-prev]');
    const nextBtn = document.querySelector('[data-stage-next]');
    if (prevBtn) prevBtn.addEventListener('click', () => stepBy(-1));
    if (nextBtn) nextBtn.addEventListener('click', () => stepBy(1));

    stage.addEventListener('keydown', (e) => {
      if (e.key === 'ArrowLeft') { e.preventDefault(); stepBy(-1); }
      else if (e.key === 'ArrowRight') { e.preventDefault(); stepBy(1); }
    });

    // Graceful image fallback listeners
    document.querySelectorAll('.cast-figure img, .avatar-btn img').forEach((img) => {
      const host = img.closest('.cast-figure, .avatar-btn');
      if (!host) return;
      img.addEventListener('error', () => host.classList.add('is-img-missing'));
      img.addEventListener('load', () => host.classList.remove('is-img-missing'));
      if (img.complete && img.naturalWidth === 0) host.classList.add('is-img-missing');
    });

    window.addEventListener('resize', () => layoutAt(currentAngle));
    updateHud(activeIndex);
    layoutAt(currentAngle);
  }

  // ── 2. Nav Light ↔ Dark Polarity Flip at Act 3 Hard-Cut ─────────────────
  const nav = document.querySelector('.portal-nav[data-polarity-auto]');
  const darkSentinel = document.getElementById('play');
  if (nav && darkSentinel && 'IntersectionObserver' in window) {
    const syncNavPolarity = () => {
      const rect = darkSentinel.getBoundingClientRect();
      nav.classList.toggle('is-dark', rect.top <= 68);
    };
    window.addEventListener('scroll', syncNavPolarity, { passive: true });
    window.addEventListener('resize', syncNavPolarity);
    syncNavPolarity();
  }

  // ── 3. Act 3 1.00× Clip Player Switcher ─────────────────────────────────
  const player = document.querySelector('[data-player]');
  if (player) {
    const clips = [...document.querySelectorAll('.clip')];
    const titleEl = document.querySelector('[data-player-title]');
    const metaEl = document.querySelector('[data-player-meta]');
    clips.forEach((clip) => {
      clip.addEventListener('click', () => {
        clips.forEach((c) => c.setAttribute('aria-pressed', String(c === clip)));
        player.poster = clip.dataset.poster;
        player.src = clip.dataset.src;
        if (titleEl) titleEl.textContent = clip.dataset.title || '';
        if (metaEl && clip.dataset.meta) metaEl.textContent = clip.dataset.meta;
        player.play().catch(() => {});
      });
    });
  }

  // ── 4. Act 4 Intelligence 5-Skill Spotlight Switcher ────────────────────
  const SKILLS = [
    {
      id: 'xray',
      no: 'Skill 01',
      name: 'Combat X-Ray',
      tag: '전투 판정 투시경 · 99기술 0원 자동 스윕',
      mediaType: 'video',
      video: './assets/media/pilot_01_combat_xray_30s.mp4',
      poster: './assets/media/pilot_01_combat_xray_30s.jpg',
      controls: true,
      metaTitle: '9:16 쇼츠 · 25.9초 · 소리 있음',
      metaSub: '1080×1920 · 30FPS',
      plates: {
        before: ['2.24 m', '허공에서 난 판정'],
        how: ['99 기술', '화면 없이 자동 스윕'],
        after: ['99/99', '허공 판정 0.30m 이하'],
      },
      copy: {
        before: '발이 닿지도 않았는데 상대가 맞는 “유령 타격”. 60프레임으로 지나가면 눈으로는 안 보이지만, 실측해 보니 판정이 실제 타격점에서 2.24m 떨어진 허공에 있었습니다.',
        how: '게임을 화면 없이 돌려 99개 기술을 전부 자동으로 휘둘러 봅니다. 실제 관절 위치와 판정 위치의 거리를 재고, 0.30m를 넘는 기술만 직각 X-Ray 이미지로 투시합니다. 1단계는 AI 비용 0원으로 돕니다.',
        after: '99/99 전 기술이 허공 판정 0.30m 이하로 정렬됐고, v2.0.0 납품에서도 캡처 198장에 오류 0건. 3D XYZ 치트 차단기 자체 검증 34/34 PASS를 통과했습니다.',
      },
      evidence: '측정 근거 · v2.0.0 납품 기록, 차단기 self-test 34/34',
    },
    {
      id: 'vram',
      no: 'Skill 02',
      name: 'VRAM Diet',
      tag: '3D 에셋·GPU 메모리 다이어트',
      mediaType: 'vram_svg',
      metaTitle: '실측 도식 · BC7/BC5 + Vulkan',
      metaSub: 'VRAM 1,184 → 493 MB (−58.5%)',
      plates: {
        before: ['1,184 MB', '그림 79장이 차지한 그래픽 메모리'],
        how: ['BC7 · BC5', 'GPU 전용 압축 + Vulkan'],
        after: ['493 MB', '그래픽 메모리 −58.5%'],
      },
      copy: {
        before: '내장 그래픽 노트북(Intel Arc 140V)에서 게임이 켜지자마자 0x887a0005 오류로 꺼졌습니다. 압축 안 된 4K 그림 79장이 그래픽 메모리 1,184MB를 차지해 첫 캐릭터 등장마다 2.18초씩 멈췄습니다.',
        how: '디스크 파일 크기가 아니라 그래픽 메모리에 올라가는 실제 크기를 잽니다. 큰 텍스처만 골라 GPU 전용 압축(BC7/BC5)으로 바꾸고, 드라이버가 2초 안에 응답하도록 Vulkan으로 전환했습니다.',
        after: '그래픽 메모리 1,184 → 493MB(−58.5%), 크래시 제거. 같은 원칙을 빌드에 적용해 게임 팩은 1,020.63 → 229.01MB(−77.56%)로 줄였습니다.',
      },
      evidence: '측정 근거 · BioForge Wiki Case #03, v1.6.1 납품 기록',
    },
    {
      id: 'kinematics',
      no: 'Skill 03',
      name: 'Combat Kinematics',
      tag: '3D 뼈대 역학 · 허공 주먹질 차단기',
      mediaType: 'video',
      video: './assets/media/v150_kinematics_3s.mp4',
      poster: './assets/media/v150_kinematics_3s.jpg',
      controls: false,
      metaTitle: '실플레이 9:16 크롭 · 3.0초',
      metaSub: 'Law 5 3D Y축 실교차 판정',
      plates: {
        before: ['2.75 m', '원기둥으로 계산하던 판정 높이'],
        how: ['Law 5', '높이 구간이 겹쳐야 명중'],
        after: ['0 HIT', '상공 1.65 · 2.20m 헛스윙'],
      },
      copy: {
        before: '판정을 높이 2.75m짜리 원기둥으로 계산하던 때에는, 땅에서 뻗은 주먹이 머리 위 허공에 떠 있는 상대를 때렸습니다.',
        how: '애니메이션 뼈대를 프레임마다 계산해 관절 각도와 속도로 “어느 손발이, 몇 번째 프레임에, 어느 높이에서” 닿는지 구합니다. 상대 몸통 구간과 0.16m 이상 실제로 겹칠 때만 맞습니다.',
        after: 'v1.6.2·v2.0.1 실측에서 상공 1.65m와 2.20m에 띄운 상대에게 지상 펀치는 0 HIT. 바운드 정점도 가슴 높이(약 1.05~1.11m)로 맞췄습니다.',
      },
      evidence: '측정 근거 · v1.6.2·v2.0.1 실측, 뼈대 검사 66/66',
    },
    {
      id: 'netcode',
      no: 'Skill 04',
      name: 'Netcode X-Ray',
      tag: '멀티플레이 넷코드 투시경 · 서울 전용 서버 검증기',
      mediaType: 'netcode_svg',
      metaTitle: '실측 도식 · 3-프로세스 지연 흔들림',
      metaSub: 'AWS 서울 RTT 8.85ms · 서버 팩 −90.6%',
      plates: {
        before: ['20건', '코드 감사로 찾은 동기화 원인'],
        how: ['0·80·140 ms', '3-프로세스 지연 흔들림'],
        after: ['0.00%', '상태 불일치 · 리깅 재조립 0'],
      },
      copy: {
        before: '“내 화면에선 맞았는데 상대 화면에선 빗나갔다.” 동기화 코드를 끝까지 읽어 원인 20건(긴급 2 · 중요 6 · 보통 12)을 찾았습니다. 게스트는 매치 시작 신호를 두 번 받아 캐릭터를 다시 조립하고 있었습니다.',
        how: '서울 전용 서버(Dedicated Worker)와 2인 클라이언트를 0 · 80 · 140ms 지연 흔들림에 통과시켜 같은 시각의 위치 오차, 상태 불일치, 타격 불일치, 헤드리스 뼈대 동일성을 자동 측정합니다.',
        after: '0 · 80 · 140ms 3단계 전부 PASS(상태 불일치 0.000%, 140ms p95 0.252m, 타격 100% 일치). 서버 팩 217 → 20.5MB(−90.6%)로 AWS 서울 실측 RTT 8.85ms 운영 중입니다.',
      },
      evidence: '측정 근거 · Dedicated 3-프로세스 X-Ray, AWS 서울 실측 8.85ms',
    },
    {
      id: 'choreo',
      no: 'Skill 05',
      name: 'Motion Choreography',
      tag: '3D Motion Matching 콤보 큐레이터 · 피격 인과 매핑',
      mediaType: 'video',
      video: './assets/media/v140_jungwon_92motions_3s.mp4',
      poster: './assets/media/v140_jungwon_92motions_3s.jpg',
      controls: false,
      metaTitle: '실플레이 9:16 크롭 · 3.0초',
      metaSub: '189클립 뼈대 실측 · 41종 피격 인과',
      plates: {
        before: ['17 → 5', '피격 17종이 클립 5개로'],
        how: ['189 클립', '뼈대를 직접 잰 시그니처'],
        after: ['41종 적용', '자체 검증 47/47 · 인과 11/11'],
      },
      copy: {
        before: '모션을 파일 이름으로 고르면 발차기 클립이 손 판정에 묶이고(19건), 배를 맞았는데 상체가 뒤로 0.54m 젖혀집니다. 피격 종류 17가지가 클립 5개로 뭉개져 있었습니다.',
        how: '189개 클립의 뼈대를 직접 재서 타격 부위, 3D 속도, 높이 변화를 시그니처로 만듭니다. 공격마다 실제 타격 높이와 좌우 방향, 수직 충격을 계산해 41종 피격 클립과 1:1로 연결합니다.',
        after: '큐레이터 자체 검증 47/47, 6바디 뼈대 인과 테스트 11/11 PASS. v2.1.0 본게임과 서울 전용 서버에 반영했고, HeroCraft Studio에서 3D 샌드백으로 바로 편집할 수 있습니다.',
      },
      evidence: '측정 근거 · v2.1.0 본게임·서버 적용, 인과 11/11 · 큐레이터 47/47',
    },
  ];

  const spot = document.querySelector('[data-spotlight]');
  if (spot) {
    const skillBtns = [...spot.querySelectorAll('[data-skill-idx]')];
    const tabBtns = [...spot.querySelectorAll('[role="tab"]')];
    const shortBox = spot.querySelector('.short');
    const videoEl = spot.querySelector('.short__video');
    const playBtn = spot.querySelector('.short__play');
    const svgVram = spot.querySelector('[data-svg="vram"]');
    const svgNet = spot.querySelector('[data-svg="netcode"]');
    const metaTitle = spot.querySelector('[data-spot-meta-title]');
    const metaSub = spot.querySelector('[data-spot-meta-sub]');
    const elNo = spot.querySelector('[data-spot-no]');
    const elName = spot.querySelector('[data-spot-name]');
    const elTag = spot.querySelector('[data-spot-tag]');
    const elEv = spot.querySelector('[data-spot-evidence]');
    const panelBefore = spot.querySelector('#spot-before p');
    const panelHow = spot.querySelector('#spot-how p');
    const panelAfter = spot.querySelector('#spot-after p');
    const plateBefore = spot.querySelector('.plate[data-for="before"]');
    const plateHow = spot.querySelector('.plate[data-for="how"]');
    const plateAfter = spot.querySelector('.plate[data-for="after"]');

    let curSkill = 0;

    function setTab(tabKey, focus) {
      spot.dataset.tab = tabKey;
      tabBtns.forEach((t) => {
        const on = t.dataset.tab === tabKey;
        t.setAttribute('aria-selected', String(on));
        t.tabIndex = on ? 0 : -1;
        const p = document.getElementById(t.getAttribute('aria-controls'));
        if (p) p.hidden = !on;
        if (on && focus) t.focus();
      });
    }

    function setSkill(idx) {
      curSkill = idx;
      const sk = SKILLS[idx];
      if (!sk) return;

      skillBtns.forEach((b, i) => b.setAttribute('aria-selected', String(i === idx)));
      if (elNo) elNo.textContent = sk.no;
      if (elName) elName.textContent = sk.name;
      if (elTag) elTag.textContent = sk.tag;
      if (elEv) elEv.textContent = sk.evidence;
      if (metaTitle) metaTitle.textContent = sk.metaTitle;
      if (metaSub) metaSub.textContent = sk.metaSub;

      if (panelBefore) panelBefore.textContent = sk.copy.before;
      if (panelHow) panelHow.textContent = sk.copy.how;
      if (panelAfter) panelAfter.textContent = sk.copy.after;

      const setPlate = (el, pair) => {
        if (!el) return;
        el.querySelector('b').textContent = pair[0];
        el.querySelector('span').textContent = pair[1];
      };
      setPlate(plateBefore, sk.plates.before);
      setPlate(plateHow, sk.plates.how);
      setPlate(plateAfter, sk.plates.after);

      // Media switch: video vs SVG schematic
      if (videoEl) {
        try { videoEl.pause(); } catch (_) {}
      }
      shortBox.classList.remove('is-playing', 'is-error');

      if (sk.mediaType === 'video') {
        if (svgVram) svgVram.setAttribute('hidden', '');
        if (svgNet) svgNet.setAttribute('hidden', '');
        if (videoEl) {
          videoEl.hidden = false;
          videoEl.controls = false;
          videoEl.muted = !sk.controls;
          videoEl.loop = !sk.controls;
          videoEl.poster = sk.poster;
          videoEl.src = sk.video;
        }
        if (playBtn) {
          playBtn.hidden = false;
          playBtn.setAttribute('aria-label', `${sk.name} 시연 영상 재생`);
        }
        if (sk.controls) shortBox.setAttribute('data-controls', '');
        else shortBox.removeAttribute('data-controls');
      } else {
        if (videoEl) { videoEl.hidden = true; videoEl.removeAttribute('src'); }
        if (playBtn) playBtn.hidden = true;
        shortBox.removeAttribute('data-controls');
        if (svgVram) svgVram.toggleAttribute('hidden', sk.mediaType !== 'vram_svg');
        if (svgNet) svgNet.toggleAttribute('hidden', sk.mediaType !== 'netcode_svg');
      }

      setTab('before', false);
    }

    skillBtns.forEach((btn, i) => btn.addEventListener('click', () => setSkill(i)));
    tabBtns.forEach((tab, i) => {
      tab.addEventListener('click', () => setTab(tab.dataset.tab, false));
      tab.addEventListener('keydown', (e) => {
        const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
        if (!step) return;
        e.preventDefault();
        const next = tabBtns[(i + step + tabBtns.length) % tabBtns.length];
        setTab(next.dataset.tab, true);
      });
    });

    if (playBtn && videoEl) {
      playBtn.addEventListener('click', () => {
        if (videoEl.paused) videoEl.play().catch(() => shortBox.classList.add('is-error'));
        else videoEl.pause();
      });
      videoEl.addEventListener('play', () => {
        document.querySelectorAll('video').forEach((other) => { if (other !== videoEl) other.pause(); });
        shortBox.classList.add('is-playing');
        if (shortBox.hasAttribute('data-controls')) videoEl.controls = true;
      });
      videoEl.addEventListener('pause', () => shortBox.classList.remove('is-playing'));
      videoEl.addEventListener('error', () => { if (videoEl.getAttribute('src')) shortBox.classList.add('is-error'); });
    }

    setSkill(0);
  }
})();
