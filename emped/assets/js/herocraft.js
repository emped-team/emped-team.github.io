// HeroCraft portal · live build info + clip player (classic script, works from file:// too).
// The HTML already carries today's snapshot (v2.0.0, 2026-12-10 13:15 delivery). When ../data/deliveries.json is reachable
// (i.e. once this page lives inside the site), the download button and timeline follow it.
{
  // Plain-language notes per version. Delivery titles are written for engineers, so they are never shown raw.
  const NOTES = {
    '2.1.4': '서울 전용 서버 멀티에서 빠졌던 타격음·가드음·바운드 크레이터·콤보 카운터를 싱글과 1:1로 복원했어요. 45ms 빠른 연타 시 1타가 누락되던 버그와 보통 체형 멀티 대시 캔슬 차단 버그까지 함께 고쳐 서울 서버에 반영했어요.',
    '2.1.3': '의미 없는 2차 바운드·착지 일어남 모션을 완전히 제거(1회 바운드 고정)하고, 온라인 로비를 서울 전용 서버(SEUL) 원클릭 입장으로 단일화했어요. 게스트 공격 런지 예측·위치 보정을 고쳐 2클라 실전 테스트에서 유령 오차를 70% 이상 줄였어요.',
    '2.1.2': 'CCC·CXCC·XCC 등 C계열 막타와 슬렌더 공중 X 막타까지 모든 막타가 깔끔하게 넘어지도록(멀리 날리지 않는 약넉백 다운) 바로잡고 서울 전용 서버도 동기화했어요.',
    '2.1.1': '정원님 신규 6바디 모델링(목·허벅지 틈 수정, 얼굴 2-레이어, 경량화)과 남녀 피팅 헤어 2종, 네이티브 윤곽선만 깔끔하게 반영했어요. 기존 실행기를 켜면 자동으로 업데이트돼요.',
    '2.1.0': '게임과 HeroCraft Studio를 압축 없는 단일 EXE 자동 업데이트 실행기로 분리했어요. 41종 피격 인과 모션을 본게임에 적용하고, Studio에서 출처 팩 배지와 1:1 공격·피격 짝맞춤을 바로 테스트할 수 있어요.',
    '2.0.1': '서울 전용 서버 대전과 게스트 끊김·미끄러짐 보정을 적용했어요. 온라인 로비에서 Dedicated 1v1(코드 SEUL) 방으로 바로 1:1 대전을 시작할 수 있어요.',
    '2.0.0': '안 쓰던 옛 시험용 기능을 전부 걷어낸 대청소 버전이에요. 6바디 전투만 남겨 가벼워졌고, 기술 99개 판정 검사도 다시 전부 통과했어요.',
    '1.6.2': '허공을 쳤는데 맞던 판정을 없앴어요. 이제 주먹과 발이 실제로 닿아야 맞고, 바운드된 상대는 가슴 높이에서 받아칠 수 있어요.',
    '1.6.1': '게임 이름을 HeroCraft 하나로 통일하고, 내려받는 용량을 1GB대에서 약 251MB로 줄였어요.',
    '1.6.0': '내려찍으면 상대가 튀어 오르는 4단계 바운드와 바닥 크레이터, 그리고 모션과 이펙트를 직접 고르는 HeroCraft Studio가 들어왔어요.',
    '1.5.0': '전투 손맛 패치 13가지. 멀티플레이에서 캐릭터가 굳던 문제를 고치고, 혼자서 멀티 환경을 연습하는 스파링 모드를 넣었어요.',
    '1.4.2': '공동창업자 피드백 9가지 반영: 차지 공격 삭제, 전투 속도 1.25배, 슬렌더 10연타, 카메라 줌인.',
    '1.4.1': '기본 해상도 1920×1080과 해상도 프리셋 5종(F11 전체 화면). 화면 전체에서 형광색을 걷어냈어요.',
    '1.4.0': '체형 3가지 × 남·여, 6바디와 모션 92종이 정식으로 합쳐졌어요.',
  };
  const GENERIC = '새 빌드가 올라왔어요. 자세한 변경 내용은 보고서에서 확인하세요.';
  const DOWNLOAD_HOST = 'https://github.com/'; // only release links from here are ever put on the button
  const REPORT_PATH = /^\.\/reports\/[\w-]+\/$/;

  // Verified standalone hotfix releases published directly to GitHub Releases ahead of the next scheduled delivery slot.
  const PINNED_RELEASES = [
    {
      version: '2.1.4',
      date: '2026-12-10',
      url: 'https://github.com/emped-team/emped-team.github.io/releases/download/v2.1.4/HeroCraft.exe',
      studioUrl: 'https://github.com/emped-team/emped-team.github.io/releases/download/v2.1.4/HeroCraft_Studio.exe',
      report: '',
    },
    {
      version: '2.1.3',
      date: '2026-12-10',
      url: 'https://github.com/emped-team/emped-team.github.io/releases/download/v2.1.3/HeroCraft.exe',
      studioUrl: 'https://github.com/emped-team/emped-team.github.io/releases/download/v2.1.3/HeroCraft_Studio.exe',
      report: '',
    },
    {
      version: '2.1.2',
      date: '2026-12-10',
      url: 'https://github.com/emped-team/emped-team.github.io/releases/download/v2.1.2/HeroCraft.exe',
      studioUrl: 'https://github.com/emped-team/emped-team.github.io/releases/download/v2.1.2/HeroCraft_Studio.exe',
      report: '',
    },
    {
      version: '2.1.1',
      date: '2026-12-10',
      url: 'https://github.com/emped-team/emped-team.github.io/releases/download/v2.1.1/HeroCraft.exe',
      studioUrl: 'https://github.com/emped-team/emped-team.github.io/releases/download/v2.1.1/HeroCraft_Studio.exe',
      report: '',
    },
    {
      version: '2.1.0',
      date: '2026-12-10',
      url: 'https://github.com/emped-team/emped-team.github.io/releases/download/v2.1.0/HeroCraft.exe',
      studioUrl: 'https://github.com/emped-team/emped-team.github.io/releases/download/v2.1.0/HeroCraft_Studio.exe',
      report: '',
    },
    {
      version: '2.0.1',
      date: '2026-12-10',
      url: 'https://github.com/emped-team/emped-team.github.io/releases/download/v2.0.1/HeroCraft-win64.zip',
      report: '',
    },
  ];

  function compareVer(a, b) {
    const pa = a.split('.').map(Number);
    const pb = b.split('.').map(Number);
    for (let i = 0; i < 3; i++) {
      if ((pa[i] || 0) !== (pb[i] || 0)) return (pb[i] || 0) - (pa[i] || 0);
    }
    return 0;
  }

  // deliveries.json -> newest-first list of { version, date, url, report }, one row per version.
  function parseBuilds(json) {
    const seen = new Set();
    const builds = [];
    for (const d of Array.isArray(json && json.deliveries) ? json.deliveries : []) {
      const m = /v(\d+\.\d+\.\d+)/.exec(String(d.title || ''));
      const url = String(d.windows_download_url || '');
      if (!m || seen.has(m[1]) || !url.startsWith(DOWNLOAD_HOST) || !/^\d{4}-\d{2}-\d{2}$/.test(d.date)) continue;
      seen.add(m[1]);
      builds.push({ version: m[1], date: d.date, url, report: REPORT_PATH.test(d.report) ? '.' + d.report : '' });
    }
    if (builds.length) {
      for (const p of PINNED_RELEASES) {
        if (!seen.has(p.version)) {
          seen.add(p.version);
          builds.push(p);
        }
      }
      builds.sort((a, b) => compareVer(a.version, b.version));
    }
    return builds;
  }

  function render(builds) {
    const latest = builds[0];
    const button = document.querySelector('[data-build-download]');
    button.href = latest.url;
    button.textContent = latest.url.endsWith('.exe')
      ? `HeroCraft.exe 내려받기 (v${latest.version} 게임)`
      : `Windows용 v${latest.version} 내려받기`;
    const studioBtn = document.querySelector('[data-studio-download]');
    if (studioBtn && latest.studioUrl) {
      studioBtn.href = latest.studioUrl;
    }
    document.querySelector('[data-build-version]').textContent = 'v' + latest.version;
    document.querySelector('[data-build-date]').textContent = latest.date + ' 납품';

    const list = document.querySelector('[data-timeline]');
    const template = document.getElementById('tl-row');
    list.replaceChildren();
    builds.slice(0, 8).forEach((b, i) => {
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
    document.querySelector('[data-sync]').textContent = '납품 기록과 연결됨 · 새 빌드가 올라오면 자동으로 바뀝니다';
  }

  if (document.querySelector('[data-timeline]')) {
    fetch('../data/deliveries.json', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : Promise.reject(new Error(String(res.status)))))
      .then((json) => {
        const builds = parseBuilds(json);
        if (builds.length) render(builds);
      })
      .catch(() => {}); // standalone preview: the built-in snapshot in the HTML stays as is
  }

  // Clip player: three 1.00x captures, switched by the buttons under the screen.
  const player = document.querySelector('[data-player]');
  if (player) {
    const clips = [...document.querySelectorAll('.clip')];
    for (const clip of clips) {
      clip.addEventListener('click', () => {
        for (const c of clips) c.setAttribute('aria-pressed', String(c === clip));
        player.poster = clip.dataset.poster;
        player.src = clip.dataset.src;
        document.querySelector('[data-player-title]').textContent = clip.dataset.title;
        player.play().catch(() => {});
      });
    }
  }

  // Self-check for the parser:  open the page with #selftest and read the console.
  if (location.hash === '#selftest') {
    const ok = 'https://github.com/x/y/releases/download/v9.9.9/HeroCraft-win64.zip';
    const out = parseBuilds({ deliveries: [
      { title: 'HeroCraft v9.9.9 · a', date: '2026-12-11', windows_download_url: ok, report: './reports/2026-12-11-0730/' },
      { title: 'HeroCraft v9.9.9 · dup', date: '2026-12-11', windows_download_url: ok },
      { title: 'HeroCraft v9.9.8', date: '2026-12-10', windows_download_url: 'javascript:alert(1)' },
      { title: 'no version', date: '2026-12-10', windows_download_url: ok },
      { title: 'HeroCraft v9.9.7', date: '2026-12-09', windows_download_url: ok, report: 'https://evil.example/' },
    ] });
    console.assert(out.length === 2 && out[0].version === '9.9.9' && out[0].report === '../reports/2026-12-11-0730/'
      && out[1].version === '9.9.7' && out[1].report === '' && parseBuilds(null).length === 0, 'parseBuilds self-test FAILED');
    console.log('parseBuilds self-test done', out);
  }
}
