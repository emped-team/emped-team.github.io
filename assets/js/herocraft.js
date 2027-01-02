// HeroCraft deep-dive portal · live deliveries.json sync + 1.00x clip switcher.
(() => {
  const NOTES = {
    '2.7.1': '서 있는 자세와 무기 쥔 손을 실제 사람 동작으로 전부 바꿨어요. 걷기는 17% 느려지고 대시 속도는 그대로라서 걷기와 대시가 한눈에 구분돼요. 컴퓨터 상대는 이제 무기 길이에 맞춰 가까이 붙어 싸우고, 보통과 고수 난이도는 더 세졌으며 입문 난이도는 조금 쉬워졌어요. 맞고 있다가 풀리기 직전에 누른 동작이나 빈틈 직전에 누른 추가타도 끊기지 않고 바로 이어져요. 맨손 공격은 실제로 닿아야 맞도록 다듬었어요. 고른 차림은 고르는 즉시 저장되고, 경기 중 다시 시작은 한 번 더 물어보도록 바꿨어요. 모든 기술 이름을 쉬운 우리말로 정리하고 도끼 이름도 통일했어요. 쓰러졌을 때 긴 머리와 무기가 바닥을 덜 뚫고, 바닥을 칠 때 일어나는 먼지도 캐릭터를 가리지 않아요. 서울 서버에서 한 판 더 할 때 고른 맵이 그대로 유지돼요. 온라인 대전은 프로토콜 236으로 올라가 예전 버전과는 함께할 수 없으니 업데이트해 주세요.',
    '2.7.0': '같은 무기를 들어도 체형마다 싸우는 법이 달라졌어요. 슬렌더·보통·헤비가 서는 자세도, 휘두르는 동작도, 막타 뒤에 하는 일도 서로 달라요. C C C와 X X 막타는 이제 무기마다 상대에게 하는 일이 달라요. 언월도는 쳐내고 멀리 날리고, 카타나는 베고 지나가 등 뒤에 서고, 대검은 땅에 박고 팽이처럼 돌리고, 도끼는 발밑으로 끌어와 등 뒤로 메치고, 쌍단검은 붙잡아 난도질하고 등 뒤를 잡고, 한손검과 방패는 비틀거리게 하고 막으면서 베요. 창은 정통 언월도로 바뀌었어요. 여섯 체형은 얼굴·눈·머리·장신구·옷·체격이 모두 달라요. 이미 꾸며 둔 캐릭터는 그대로예요. 파이터 화면과 로비, 대기방, 연습장에서는 머리·옷·무기·체형을 사진으로 보고 골라요. 싸우다 TAB을 누르면 내 체형과 무기로 쓸 수 있는 기술이 키마다 쉬운 말로 나와요. 체형을 바꿀 때, 그리고 맞을 때마다 화면이 잠깐 멈추던 것도 고쳤어요. 튜토리얼은 내 체형과 내 무기로 배우고, 단계마다 무엇을 하는지 그림으로 보여 줘요. 같은 지상 기술은 콤보 한 번에 한 번씩만 이어져서 똑같은 연타로 계속 맞는 일이 없어졌어요. 온라인 대전은 프로토콜 235로 올라가 v2.7.0끼리만 연결됩니다.',
    '2.6.1': '대검에 맞은 상대는 더 오래 휘청이고 더 멀리 밀려나고, 쌍단검은 한 번 휘두르면 두 번 베어요(총 데미지는 거의 같아요). 딱 맞춰 누르거나 캔슬로 이은 무기 공격이 맨손 속도로 나가던 버그를 고쳤어요. 이제 약공격에서 이어 쓰는 필살기도 무기 고유 속도로 나가서 확정 콤보가 늘었어요. 여섯 무기의 지상 기본기는 칼이 닿는 순간에 맞도록 타격 시점을 다시 맞췄고, 대시 공격은 대체로 더 먼 거리에서도 맞아요. 쌍단검처럼 짧은 무기가 헤비 체형에게 잘 닿지 않던 문제와, 지연이 있는 온라인 대전에서 이어 친 공격이 내 화면에 두 번 나오던 문제도 고쳤어요. 온라인 대전은 프로토콜 234로 올라가 v2.6.1끼리만 연결됩니다.',
    '2.6.0': '신규 7번째 무기 한손검·방패를 정식 탑재했어요. 6체형 전완 스트랩 장착, 상대 근접 공격을 받아쳐 밀어내는 Z+C 방패 밀어내기(기술서 장착 시 기술서 우선), 66개 기술의 모션·VFX 싱크, 그리고 마이페이지·로비·대기실·전투 HUD의 7무기 UI를 반영했어요. 온라인 대전은 프로토콜 233으로 올라가 v2.6.0끼리만 연결됩니다.',
    '2.5.0': '성수 지하철·성수 아카데미 신규 2개 스테이지와 서울 전용 서버(SEUL) 실시간 스테이지 선택, 4슬롯 온라인 대기실, 신화 5무기 스킨 + 4레이어 검기 VFX + 전용 33종 사운드, 최초 실행 닉네임 설정을 정식 탑재했어요. macOS(Apple Silicon · Intel) 자동 업데이트 설치 파일(.dmg)도 함께 제공합니다.',
    '2.4.2': '6무기 전용 4층 정밀 사운드 리마스터와 실시간 믹싱(배경음 덕킹·마스터 리미터), 전 무기 3D 셀 VFX 전면 업그레이드, 그리고 곡면 반투명 방어 결계 쉴드(게이지 감소 시 균열)·지면 밀착 전술 락온 조준 표시로 전면 개편했어요.',
    '2.4.1': '구형 맨손 중복 무기 2종을 제거해 6종 정예 무기(맨손·도끼·대검·카타나·창·쌍단검) 3×2 체계로 개편했어요. 전 체형 점프 X와 필살기의 허공 뻥범위를 완전히 근절하고, 3중 재발방지 자동 검증 락을 적용했어요.',
    '2.4.0': '5무기 풀세트(도끼·대검·카타나·창·쌍단검)를 정식 탑재해 총 8종 무기 체계를 완성했어요. 로비 4×2 퀵 스위치와 마이페이지 8무기 UI를 정리하고, 임시 스타일 실험을 걷어냈으며, 자동 모션 검수 45/45 전수 통과를 확인했어요.',
    '2.3.0': '온라인(SEUL) 부활 직후 캐릭터 투명 버그를 해결하고, 액션 확정 단일화·틱 정렬 입력 슬롯·숨은 전투 상태 18종 전체 되감기·시전 번호 기반 FX/히트스톱 및 서버 전용 이펙트 버스 통합을 적용해 싱글과 서울 전용 서버 대전 손맛을 1:1로 맞췄어요.',
    '2.2.7': '신규 1호 무기 도끼(1.6m)를 정식 탑재했어요. 43종 전용 모션, 칼날 각도 자동 교정, 강철 궤적 VFX, 3레이어 CC0 중량 타격 사운드, 그리고 4무기 로비·마이페이지 UI를 반영했어요.',
    '2.2.6': '서울 전용 서버(SEUL) 온라인 대전에서 발생하던 CCC 막타 다운·기상(일어서기/구르기) 모션 꼬임 및 기상무적 발광 고착 5대 원인을 해결하고, 싱글↔멀티 공용 프레젠테이션·머티리얼 원본 SSOT 및 3자 패리티 검증(proto 226)을 적용했어요.',
    '2.2.5': '남녀 6체형 캐릭터에 기본 의상 풀착장(후드티·반바지·스니커즈)을 기본 적용하고, AI·연습 샌드백과 서울 전용 서버 온라인 대전 의상 동기화 및 전투 HUD 안정화를 반영했어요.',
    '2.2.4': '아바타 헤어·목 정렬을 보강하고, 정직한 근접 리치·스탠딩 다운·공중 포물선과 복싱·카포에라 템포를 다듬었어요. 로비 복귀 시 세션 완전 종료, 온라인 방 퇴장 알림, 멀티플레이 핑·전송 안정화, 클래식 전투 카메라 단일화, 천공 콜로세움 낮 조명 개선도 함께 반영했어요.',
    '2.2.3': '서울 전용 서버 온라인 대전방 닫기·퇴장 처리와 천공 콜로세움 낮 무대 조명을 보강하고, 슬렌더 ZXC 4연타 타격감을 다듬었어요.',
    '2.2.2': '6바디 아바타 기본 복장과 헤어·목 정렬 품질을 개선하고 본게임과 HeroCraft Studio 안정성을 다듬었어요.',
    '2.2.1': '클라이언트 예측·적응형 지터 버퍼·150ms 랙 보상으로 서울 전용 서버 대전 손맛을 싱글 수준으로 끌어올렸어요. 택티컬 클린 로비·벡터 하트 HUD·근접 3/4 전투 카메라와 클라이언트↔서버 버전 일치 검사도 함께 반영했어요.',
    '2.1.4': '서울 전용 서버 멀티에서 빠졌던 타격음·가드음·바운드 크레이터·콤보 카운터를 싱글과 1:1로 복원했어요. 45ms 빠른 연타 시 1타 누락과 보통 체형 멀티 대시 캔슬 차단까지 수정해 서울 서버에 반영했어요.',
    '2.1.3': '2차 바운드·착지 일어남 모션을 제거(1회 바운드 고정)하고, 온라인 로비를 서울 전용 서버(SEUL) 원클릭 입장으로 단일화했어요. 게스트 위치 보정으로 유령 오차를 70% 이상 줄였어요.',
    '2.1.2': 'CCC·CXCC·XCC C계열 막타와 슬렌더 공중 X 막타까지 약넉백 다운으로 통일하고 서울 전용 서버를 동기화했어요.',
    '2.1.1': '신규 6바디 모델링(목·허벅지 틈 수정, 얼굴 2-레이어, 경량화)과 남녀 피팅 헤어 2종, 네이티브 윤곽선을 반영했어요.',
    '2.1.0': '게임과 HeroCraft Studio를 압축 없는 단일 EXE 자동 업데이트 실행기로 분리하고 41종 피격 인과 모션을 적용했어요.',
    '2.0.1': '서울 전용 서버 대전과 게스트 끊김·미끄러짐 보정을 적용했어요.',
    '2.0.0': '안 쓰던 옛 시험용 프로토타입 34종을 걷어낸 대청소 버전이에요. 6바디 순수 액션만 남겨 가벼워졌고, 99기술 판정 검사를 통과했어요.',
    '1.6.2': '허공을 쳤는데 맞던 판정을 없앴어요. 실제 손발이 닿아야 맞고, 바운드된 상대는 가슴 높이(1.05m)에서 받아칠 수 있어요.',
    '1.6.1': '게임 이름을 HeroCraft 하나로 통일하고 내려받는 용량을 약 75% 줄였어요.',
    '1.6.0': '내려찍으면 상대가 튀어 오르는 4단계 바운드와 바닥 크레이터, 그리고 HeroCraft Studio가 들어왔어요.',
  };
  const GENERIC = '새 빌드가 올라왔어요. 자세한 변경 내용은 납품 보고서에서 확인하세요.';
  const DOWNLOAD_HOST = 'https://github.com/';
  const LATEST_GAME_EXE_URL = 'https://github.com/emped-team/emped-team.github.io/releases/latest/download/HeroCraft.exe';
  const LATEST_MAC_DMG_URL = 'https://github.com/emped-team/emped-team.github.io/releases/latest/download/HeroCraft-macOS.dmg';
  const LATEST_MAC_ZIP_URL = 'https://github.com/emped-team/emped-team.github.io/releases/latest/download/HeroCraft-macos.zip';
  const LATEST_STUDIO_EXE_URL = 'https://github.com/emped-team/emped-team.github.io/releases/latest/download/HeroCraft_Studio.exe';
  const FALLBACK_BUILD = {
    version: '2.7.1',
    date: '2027-01-02',
    url: LATEST_GAME_EXE_URL,
    macUrl: LATEST_MAC_DMG_URL,
    studioUrl: LATEST_STUDIO_EXE_URL,
    report: '',
  };

  function compareVer(a, b) {
    const pa = a.split('.').map(Number);
    const pb = b.split('.').map(Number);
    for (let i = 0; i < 3; i++) {
      if ((pa[i] || 0) !== (pb[i] || 0)) return (pb[i] || 0) - (pa[i] || 0);
    }
    return 0;
  }

  function parseBuilds(json) {
    const seen = new Set();
    const builds = [];

    const lr = json && json.latest_release;
    if (lr && lr.version && String(lr.game_exe_url || '').startsWith(DOWNLOAD_HOST)) {
      const v = String(lr.version).replace(/^v/, '');
      const rawMac = String(lr.macos_dmg_url || lr.macos_zip_url || '');
      const macUrl = rawMac.endsWith('.dmg')
        ? LATEST_MAC_DMG_URL
        : (rawMac.endsWith('.zip')
          ? LATEST_MAC_ZIP_URL
          : (rawMac.startsWith(DOWNLOAD_HOST) ? rawMac : LATEST_MAC_DMG_URL));
      seen.add(v);
      builds.push({
        version: v,
        date: String(lr.date || '2026-12-31'),
        url: String(lr.game_exe_url).endsWith('.exe') ? LATEST_GAME_EXE_URL : lr.game_exe_url,
        macUrl,
        studioUrl: String(lr.studio_exe_url || '').endsWith('.exe')
          ? LATEST_STUDIO_EXE_URL
          : (String(lr.studio_exe_url || '').startsWith(DOWNLOAD_HOST) ? lr.studio_exe_url : LATEST_STUDIO_EXE_URL),
        report: '',
      });
    }

    for (const d of Array.isArray(json && json.deliveries) ? json.deliveries : []) {
      const m = /v(\d+\.\d+\.\d+)/.exec(String(d.title || ''));
      const url = String(d.windows_download_url || '');
      if (!m || seen.has(m[1]) || !url.startsWith(DOWNLOAD_HOST) || !/^\d{4}-\d{2}-\d{2}$/.test(String(d.date || ''))) continue;
      seen.add(m[1]);
      const rid = String(d.id || '');
      const reportHref = Boolean(d.has_report) && rid ? `../reports/${rid}/` : '';
      builds.push({ version: m[1], date: d.date, url, macUrl: '', studioUrl: '', report: reportHref });
    }

    if (!seen.has(FALLBACK_BUILD.version)) {
      seen.add(FALLBACK_BUILD.version);
      builds.push({ ...FALLBACK_BUILD });
    }

    builds.sort((a, b) => compareVer(a.version, b.version));
    return builds;
  }

  function render(builds) {
    const latest = builds[0];
    if (!latest) return;
    const gameHref = latest.url && latest.url.endsWith('.exe') ? LATEST_GAME_EXE_URL : (latest.url || LATEST_GAME_EXE_URL);
    const button = document.querySelector('[data-build-download]');
    if (button) {
      button.href = gameHref;
      button.textContent = gameHref.endsWith('.exe')
        ? `Windows 내려받기 · HeroCraft.exe (v${latest.version})`
        : `HeroCraft v${latest.version} 내려받기`;
    }
    const macHref = latest.macUrl && latest.macUrl.endsWith('.dmg')
      ? LATEST_MAC_DMG_URL
      : (latest.macUrl && latest.macUrl.endsWith('.zip') ? LATEST_MAC_ZIP_URL : (latest.macUrl || LATEST_MAC_DMG_URL));
    const macBtn = document.querySelector('[data-macos-download]');
    if (macBtn) {
      const isDmg = macHref.endsWith('.dmg');
      const headSpan = document.createElement('span');
      headSpan.className = 'btn__part';
      headSpan.textContent = isDmg ? 'macOS 내려받기 · HeroCraft-macOS.dmg' : 'macOS 내려받기 · HeroCraft-macos.zip';
      const metaSpan = document.createElement('span');
      metaSpan.className = 'btn__part';
      metaSpan.textContent = isDmg ? `(v${latest.version} · 자동 업데이트)` : `(v${latest.version} · Universal)`;
      macBtn.href = macHref;
      macBtn.replaceChildren(headSpan, ' ', metaSpan);
    }
    const studioBtn = document.querySelector('[data-studio-download]');
    if (studioBtn) {
      studioBtn.href = LATEST_STUDIO_EXE_URL;
    }
    const brandVerEl = document.querySelector('.brand-ver');
    if (brandVerEl) brandVerEl.textContent = 'HEROCRAFT · v' + latest.version;
    const verEl = document.querySelector('[data-build-version]');
    const dateEl = document.querySelector('[data-build-date]');
    if (verEl) verEl.textContent = 'v' + latest.version;
    if (dateEl) dateEl.textContent = latest.date + ' 납품';

    const list = document.querySelector('[data-timeline]');
    const template = document.getElementById('tl-row');
    if (list && template) {
      // Releases without a delivery report exist only in the static HTML rows: keep them in the history.
      const known = new Set(builds.map((b) => b.version));
      const older = [...list.querySelectorAll('.tl')]
        .map((li) => ({
          version: li.querySelector('.tl__ver').textContent.replace(/^v/, ''),
          date: li.querySelector('.tl__date').textContent,
          report: '',
        }))
        .filter((b) => !known.has(b.version));
      const rows = [...builds, ...older].sort((a, b) => compareVer(a.version, b.version));
      list.replaceChildren();
      rows.slice(0, 8).forEach((b, i) => {
        const row = template.content.firstElementChild.cloneNode(true);
        row.classList.toggle('tl--latest', i === 0);
        row.querySelector('.tl__date').textContent = b.date;
        row.querySelector('.tl__ver').textContent = 'v' + b.version;
        row.querySelector('.tl__note').textContent = NOTES[b.version] || GENERIC;
        const link = row.querySelector('.tl__link');
        if (b.report) link.href = b.report;
        else link.remove();
        list.append(row);
      });
    }
    const syncEl = document.querySelector('[data-sync]');
    if (syncEl) syncEl.textContent = '납품 기록과 연동됨 · 새 빌드가 올라오면 자동으로 갱신됩니다';
  }

  if (document.querySelector('[data-timeline]')) {
    fetch('../data/deliveries.json', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((json) => {
        const builds = parseBuilds(json);
        if (builds.length) render(builds);
      })
      .catch(() => {});
  }

  // Clip player: three 1.00x captures
  const player = document.querySelector('[data-player]');
  if (player) {
    const clips = [...document.querySelectorAll('.clip')];
    const titleEl = document.querySelector('[data-player-title]');
    const metaEl = document.querySelector('[data-player-meta]');
    if ('IntersectionObserver' in window) {
      const playerOffscreen = new IntersectionObserver((entries) => {
        for (const en of entries) {
          if (!en.isIntersecting && !en.target.paused) en.target.pause();
        }
      }, { threshold: 0.15 });
      playerOffscreen.observe(player);
    }
    clips.forEach((clip) => {
      clip.addEventListener('click', () => {
        clips.forEach((c) => c.setAttribute('aria-pressed', String(c === clip)));
        player.muted = false;
        player.poster = clip.dataset.poster;
        player.src = clip.dataset.src;
        if (titleEl) titleEl.textContent = clip.dataset.title || '';
        if (metaEl && clip.dataset.meta) metaEl.textContent = clip.dataset.meta;
        player.play().catch(() => {});
      });
    });
  }
})();
