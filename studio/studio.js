// BioForge Studio Ops · Slim Single Console Controller (< 18 KB, zero deps)
(() => {
  const MODEL_COLORS = ['var(--m-0)', 'var(--m-1)', 'var(--m-2)', 'var(--m-3)', 'var(--m-4)', 'var(--m-5)'];
  const LATEST_GAME_EXE_URL = 'https://github.com/emped-team/emped-team.github.io/releases/latest/download/HeroCraft.exe';
  const LATEST_MAC_DMG_URL = 'https://github.com/emped-team/emped-team.github.io/releases/latest/download/HeroCraft-macOS.dmg';
  const LATEST_MAC_ZIP_URL = 'https://github.com/emped-team/emped-team.github.io/releases/latest/download/HeroCraft-macos.zip';
  const LATEST_STUDIO_EXE_URL = 'https://github.com/emped-team/emped-team.github.io/releases/latest/download/HeroCraft_Studio.exe';
  const MIN_RELEASE = { version: '2.5.0', tag: 'v2.5.0', date: '2026-12-17' };

  function compareVer(a, b) {
    const pa = String(a || '').replace(/^v/, '').split('.').map(Number);
    const pb = String(b || '').replace(/^v/, '').split('.').map(Number);
    for (let i = 0; i < 3; i++) {
      if ((pa[i] || 0) !== (pb[i] || 0)) return (pa[i] || 0) - (pb[i] || 0);
    }
    return 0;
  }

  let liveData = null;
  let period = 'all';

  const $ = (sel) => document.querySelector(sel);
  const esc = (s) =>
    String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const fmtTok = (n) => {
    const num = Number(n || 0);
    if (num >= 1e6) return (num / 1e6).toFixed(2) + 'M';
    if (num >= 1e3) return (num / 1e3).toFixed(1) + 'K';
    return String(num);
  };

  const fmtMin = (m) => {
    const val = Number(m || 0);
    return val >= 60 ? (val / 60).toFixed(1) + 'h' : val.toFixed(1) + 'm';
  };

  // ── Tabs + Hash Routing ─────────────────────────────────────────────────
  const tabBtns = [...document.querySelectorAll('.ops-tab')];
  const panels = {
    ops: $('#panel-ops'),
    deliveries: $('#panel-deliveries'),
    reels: $('#panel-reels'),
  };

  function selectTab(key, pushHash) {
    const valid = panels[key] ? key : 'ops';
    tabBtns.forEach((b) => {
      const on = b.dataset.tab === valid;
      b.setAttribute('aria-selected', String(on));
      b.tabIndex = on ? 0 : -1;
    });
    Object.entries(panels).forEach(([k, el]) => {
      if (el) el.hidden = k !== valid;
    });
    if (pushHash && history.replaceState) {
      history.replaceState(null, '', '#' + valid);
    }
  }

  tabBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => selectTab(btn.dataset.tab, true));
    btn.addEventListener('keydown', (e) => {
      const step = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const next = tabBtns[(idx + step + tabBtns.length) % tabBtns.length];
      selectTab(next.dataset.tab, true);
      next.focus();
    });
  });

  const initHash = (location.hash || '').replace('#', '');
  selectTab(panels[initHash] ? initHash : 'ops', false);

  // ── Period Toggle (전체 기간 / 오늘) ────────────────────────────────────
  const periodBtns = [...document.querySelectorAll('[data-period]')];
  periodBtns.forEach((btn) => {
    btn.addEventListener('click', () => {
      period = btn.dataset.period;
      periodBtns.forEach((b) => b.setAttribute('aria-pressed', String(b === btn)));
      if (liveData) {
        renderTelemetry(liveData);
        renderOrg(liveData.org_divisions, period);
      }
    });
  });

  // ── Render Tab 1: Cockpit + Telemetry + 3 Divisions · 8 Agents ──────────
  function renderCockpit(c) {
    const box = $('#cockpit-bar');
    if (!box) return;
    if (!c || !c.available) {
      box.innerHTML = '<div class="cockpit__cell"><span class="cockpit__k">COCKPIT</span><span class="cockpit__v">스냅샷 없음</span></div>';
      return;
    }
    const reposHtml = (c.repos || [])
      .map((r) => `<div><b>${esc(r.name)}</b> ${esc(r.branch)} · dirty=${esc(r.dirty)}</div>`)
      .join('');
    const gt = (c.guards && c.guards.godot_test) || '-';
    const wr = (c.guards && c.guards.wiki_raw) || '-';
    const led = c.ledger || {};
    const hf = c.handoff || {};

    box.innerHTML = `
      <div class="cockpit__cell">
        <span class="cockpit__k">3-REPO STATUS</span>
        <div class="cockpit__v mono">${reposHtml || '-'}</div>
      </div>
      <div class="cockpit__cell">
        <span class="cockpit__k">IMMUTABLE GUARDS</span>
        <div class="cockpit__v" style="display:flex;flex-wrap:wrap;gap:6px;">
          <span class="pill ${gt.includes('OK') ? 'pill--ok' : 'pill--amber'}">godot_test: ${esc(gt)}</span>
          <span class="pill ${wr.includes('OK') ? 'pill--ok' : 'pill--amber'}">wiki/raw: ${esc(wr)}</span>
        </div>
      </div>
      <div class="cockpit__cell">
        <span class="cockpit__k">ACTIVE HANDOFF</span>
        <div class="cockpit__v mono">${esc(hf.lines || '-')} · ${esc(hf.freshness || '-')}</div>
      </div>
      <div class="cockpit__cell">
        <span class="cockpit__k">MISALIGNMENT LEDGER</span>
        <div class="cockpit__v mono">RED ${esc(led.open_red || 0)} · YEL ${esc(led.pending_yellow || 0)} · GRN ${esc(led.resolved_green || 0)}</div>
      </div>
    `;
  }

  function renderTelemetry(data) {
    const allLed = data.token_ledger_all || {};
    const todLed = data.token_ledger_today || {};
    const activeLed = period === 'today' ? todLed : allLed;
    const activeProf = period === 'today' ? (data.time_profiler_today || data.time_profiler || {}) : (data.time_profiler || {});

    const unkPct = Number(activeLed.uncategorized_pct || 0);
    $('#kpi-row').innerHTML = `
      <div class="kpi">
        <span class="kpi__k">누적 총 토큰 (ALL)</span>
        <span class="kpi__v kpi__v--amber">${esc(allLed.total_display || '0')}</span>
        <span class="kpi__s mono">${esc(allLed.subagents_detected || 0)} subagents tracked</span>
      </div>
      <div class="kpi">
        <span class="kpi__k">오늘 토큰 (${esc(todLed.date || 'TODAY')})</span>
        <span class="kpi__v">${esc(todLed.total_display || '0')}</span>
        <span class="kpi__s mono">soft cap ${esc(todLed.budget_cap_display || '15.0M')} · ${esc(todLed.budget_status || 'OK')}</span>
      </div>
      <div class="kpi">
        <span class="kpi__k">활성 작업 시간 (${period === 'today' ? 'TODAY' : 'ALL'})</span>
        <span class="kpi__v">${esc(fmtMin(activeProf.total_active_min || 0))}</span>
        <span class="kpi__s mono">${esc(activeProf.active_conversations || 0)}개 대화 · idle 제외</span>
      </div>
      <div class="kpi">
        <span class="kpi__k">미분류 비중 (TARGET &lt; 10%)</span>
        <span class="kpi__v ${unkPct < 5 ? 'kpi__v--ok' : 'kpi__v--amber'}">${unkPct.toFixed(2)}%</span>
        <span class="kpi__s mono">3본부·8에이전트 정밀 분류</span>
      </div>
    `;

    $('#dept-period-tag').textContent = period === 'today' ? (todLed.date || 'TODAY') : 'ALL TIME';
    const depts = activeLed.departments || [];
    const maxDept = Math.max(1, ...depts.map((d) => Number(d.total_tokens || 0)));
    $('#dept-bars').innerHTML = depts.length
      ? depts
          .map((d) => {
            const pct = Math.max(1.5, (Number(d.total_tokens || 0) * 100) / maxDept);
            return `
              <div class="bar-row">
                <div class="bar-row__top">
                  <span class="bar-row__name">${esc(d.name)}</span>
                  <span class="bar-row__val mono">${esc(d.total)} (${esc(d.share)})</span>
                </div>
                <div class="bar-track"><div class="bar-fill" style="width:${pct.toFixed(1)}%"></div></div>
                <div class="bar-meta mono">${esc(d.calls || 0)} calls${d.primary_model ? ' · top ' + esc(d.primary_model) : ''}</div>
              </div>
            `;
          })
          .join('')
      : '<p class="panel-sub">집계된 토큰 기록이 없습니다.</p>';

    // Dynamic Models Chart (NO hardcoded neon/carbon filter!)
    const models = activeLed.models || [];
    $('#model-count-tag').textContent = `${models.length} models`;
    $('#model-stack').innerHTML = models
      .map((m, idx) => {
        const w = Math.max(0.5, Number(m.share_pct || 0));
        const col = MODEL_COLORS[idx % MODEL_COLORS.length];
        return `<div class="stack-seg" style="width:${w}%;background:${col}" title="${esc(m.label || m.model)} ${esc(m.share)}"></div>`;
      })
      .join('');

    const maxModel = Math.max(1, ...models.map((m) => Number(m.total_tokens || 0)));
    $('#model-bars').innerHTML = models.length
      ? models
          .map((m, idx) => {
            const col = MODEL_COLORS[idx % MODEL_COLORS.length];
            const pct = Math.max(1.5, (Number(m.total_tokens || 0) * 100) / maxModel);
            return `
              <div class="bar-row">
                <div class="bar-row__top">
                  <span class="bar-row__name"><i class="swatch-dot" style="background:${col}"></i>${esc(m.label || m.model)}</span>
                  <span class="bar-row__val mono">${esc(m.total)} (${esc(m.share)})</span>
                </div>
                <div class="bar-track"><div class="bar-fill" style="width:${pct.toFixed(1)}%;background:${col}"></div></div>
                <div class="bar-meta mono">${esc(m.model)} · in ${fmtTok(m.input_tokens)} · cache ${fmtTok(m.cache_read_tokens)} · out ${fmtTok(m.output_tokens)}</div>
              </div>
            `;
          })
          .join('')
      : '<p class="panel-sub">모델 데이터가 없습니다.</p>';

    // Step Time Profiler
    const cats = activeProf.categories || [];
    const pb = activeProf.primary_bottleneck || {};
    $('#prof-summary').textContent = `활성 ${fmtMin(activeProf.total_active_min || 0)} · 비-LLM 1위 ${pb.tool_category || '-'} (${pb.tool_share_pct || 0}%)`;
    const maxSec = Math.max(1, ...cats.map((c) => Number(c.seconds || 0)));
    $('#prof-bars').innerHTML = cats
      .map((c, idx) => {
        const pct = Math.max(1.5, (Number(c.seconds || 0) * 100) / maxSec);
        const col = MODEL_COLORS[idx % MODEL_COLORS.length];
        return `
          <div class="bar-row">
            <div class="bar-row__top">
              <span class="bar-row__name">${esc(c.name)}</span>
              <span class="bar-row__val mono">${esc(fmtMin(c.minutes))} (${esc(c.share_pct)}%) · ${esc(c.calls)}회 · 평균 ${esc(c.avg_sec)}s</span>
            </div>
            <div class="bar-track"><div class="bar-fill" style="width:${pct.toFixed(1)}%;background:${col}"></div></div>
          </div>
        `;
      })
      .join('');
  }

  function renderOrg(divs, activePeriod) {
    const grid = $('#org-grid');
    if (!grid) return;
    const isToday = activePeriod === 'today';
    const tokField = isToday ? 'tokens_today' : 'tokens_all';
    grid.innerHTML = (divs || [])
      .map((d) => {
        const isSharedBucket = d.id === 'div_verification';
        const sharedTok = isSharedBucket && d.agents && d.agents[0] ? (d.agents[0][tokField] || '0') : '';
        return `
      <article class="div-card">
        <div class="div-card__head">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <span class="div-card__code mono">${esc(d.code)}</span>
            ${isSharedBucket ? `<span class="pill pill--amber">${isToday ? '오늘 합산' : '합산'} ${esc(sharedTok)}</span>` : ''}
          </div>
          <h3>${esc(d.name)}</h3>
          <p>${esc(d.summary)}</p>
        </div>
        <div class="agent-list">
          ${(d.agents || [])
            .map(
              (a) => `
            <div class="agent-item">
              <div class="agent-item__top">
                <span class="agent-item__id mono">${esc(a.id)}</span>
                <div style="display:flex;gap:6px;flex-wrap:wrap;">
                  ${a.read_only ? '<span class="pill pill--ro">0% WRITE</span>' : ''}
                  ${!isSharedBucket ? `<span class="pill pill--amber">${esc(a[tokField] || '0')}</span>` : ''}
                </div>
              </div>
              <div class="agent-item__role">${esc(a.name)} · ${esc(a.guardrail)}</div>
              <div class="agent-item__paths mono">${esc((a.owned_paths || []).join(' · '))}</div>
            </div>
          `
            )
            .join('')}
        </div>
      </article>
    `;
      })
      .join('');
  }

  // ── Render Tab 2: Deliveries & Git Snapshot ─────────────────────────────
  function renderDeliveries(delivJson, gitJson) {
    const lr = delivJson && delivJson.latest_release;
    const lrVer = lr ? String(lr.version || lr.tag || '').replace(/^v/, '') : '';
    const useLive = Boolean(lrVer && compareVer(lrVer, MIN_RELEASE.version) >= 0);
    const relTag = useLive ? (lr.tag || 'v' + lrVer) : MIN_RELEASE.tag;
    const relDate = useLive ? (lr.date || '') : MIN_RELEASE.date;
    const rawMac = String((lr && (lr.macos_dmg_url || lr.macos_zip_url)) || '');
    const macHref = rawMac.endsWith('.dmg')
      ? LATEST_MAC_DMG_URL
      : (rawMac.endsWith('.zip')
        ? LATEST_MAC_ZIP_URL
        : (rawMac.startsWith('https://github.com/') ? rawMac : LATEST_MAC_DMG_URL));
    const relBar = $('#latest-release-bar');
    if (relBar) {
      const pill = relBar.querySelector('.pill');
      if (pill) pill.textContent = 'LATEST RELEASE · WIN & MACOS';
      const sub = relBar.querySelector('.panel-sub');
      if (sub) sub.textContent = 'Windows 단일 EXE · macOS .dmg 자동 업데이트 실행기';
    }
    const titleEl = $('#rel-ver-title');
    if (titleEl) titleEl.textContent = relDate ? `HeroCraft ${relTag} (${relDate})` : `HeroCraft ${relTag}`;
    const gameBtn = $('#rel-game-btn');
    if (gameBtn) gameBtn.href = LATEST_GAME_EXE_URL;
    const studioBtn = $('#rel-studio-btn');
    if (studioBtn) studioBtn.href = LATEST_STUDIO_EXE_URL;
    let macBtn = $('#rel-mac-btn');
    if (!macBtn && studioBtn && studioBtn.parentElement) {
      macBtn = document.createElement('a');
      macBtn.id = 'rel-mac-btn';
      macBtn.className = 'btn btn--ghost';
      studioBtn.parentElement.insertBefore(macBtn, studioBtn);
    }
    if (macBtn) {
      macBtn.href = macHref;
      macBtn.textContent = macHref.endsWith('.dmg') ? 'HeroCraft-macOS.dmg (macOS)' : 'HeroCraft-macos.zip (macOS)';
    }

    const items = ((delivJson && delivJson.deliveries) || []).slice(0, 6);
    $('#deliv-count').textContent = `최근 ${items.length}건`;
    $('#deliv-list').innerHTML = items
      .map((d) => {
        const hasReport = Boolean(d.has_report);
        const repBtn = hasReport
          ? `<a class="btn btn--ghost" href="../reports/${esc(d.id)}/">다크 리포트 열기 →</a>`
          : '<span class="mono">아카이브됨</span>';
        return `
          <article class="deliv-row">
            <div class="deliv-row__top">
              <span class="pill ${d.status === 'pass' ? 'pill--ok' : 'pill--amber'}">${esc((d.status || '').toUpperCase())} · ${esc(d.id)}</span>
              <span class="mono" style="font-size:12px;color:var(--ink-3);">commit ${esc(d.commit || '-')}</span>
            </div>
            <div class="deliv-row__title">${esc(d.title)}</div>
            <p class="deliv-row__sum">${esc(d.auditor || d.summary || '')}</p>
            <div class="deliv-row__foot">
              <span class="mono">${esc(d.date)} ${esc(d.slot || '')} KST</span>
              ${repBtn}
            </div>
          </article>
        `;
      })
      .join('');

    if (gitJson) {
      $('#git-head-tag').textContent = `${gitJson.current_local_branch || 'main'} @ ${gitJson.head_sha || '-'}`;
      $('#commit-list').innerHTML = (gitJson.recent_commits || [])
        .slice(0, 10)
        .map(
          (c) => `
        <div class="commit-row">
          <span class="commit-row__sha mono">${esc(c.sha)}</span>
          <span class="commit-row__msg">${esc(c.subject)}</span>
          <span class="commit-row__date mono">${esc((c.date || '').slice(0, 10))}</span>
        </div>
      `
        )
        .join('');

      const rels = (gitJson.releases || []).slice(0, 5);
      const branches = gitJson.branches || [];
      $('#git-branch-cnt').textContent = `${rels.length} releases · ${branches.length} branches`;
      $('#release-list').innerHTML = rels
        .map(
          (r) => `
        <div class="deliv-row">
          <div class="deliv-row__top">
            <span class="pill ${r.is_latest ? 'pill--amber' : ''}">${esc(r.tag_name)}</span>
            <span class="mono" style="font-size:12px;color:var(--ink-3);">${esc((r.published_at || '').slice(0, 10))}</span>
          </div>
          <div class="deliv-row__title">${esc(r.name)}</div>
          <div class="deliv-row__foot">
            <span class="mono">${esc(r.asset_name || 'Release')} (${esc(r.asset_size_mb || 0)} MB)</span>
            <a class="btn btn--ghost" href="${esc(r.download_url || r.html_url)}" target="_blank" rel="noopener">다운로드 ↓</a>
          </div>
        </div>
      `
        )
        .join('');
    }
  }

  // ── Render Tab 3: Lightweight Reels Screening ───────────────────────────
  function renderReels(reelsJson) {
    if (!reelsJson) return;
    if (reelsJson.policy) $('#reels-policy').textContent = reelsJson.policy;
    const items = reelsJson.items || [];
    $('#reels-grid').innerHTML = items
      .map(
        (r, i) => `
      <article class="reel-card">
        <div class="reel-video-box" data-reel-box>
          <video src="${esc(r.video)}" poster="${esc(r.poster)}" playsinline preload="none"></video>
          <button class="reel-play-btn" type="button" aria-label="${esc(r.title)} 재생">
            <span><svg viewBox="0 0 18 18" aria-hidden="true"><path d="M4 2l12 7-12 7z"/></svg></span>
          </button>
        </div>
        <div class="reel-info">
          <div style="display:flex;flex-wrap:wrap;gap:6px;align-items:center;">
            <span class="pill pill--amber">${esc(r.release_label || r.kind)}</span>
            <span class="pill pill--ok">auto_upload=false</span>
          </div>
          <h3>${esc(r.title)}</h3>
          <p class="panel-sub">${esc(r.spec)}</p>
          <ol class="beat-list">
            ${(r.beats || [])
              .map((b) => `<li class="beat-item"><b class="mono">${esc(b.label)}</b>${esc(b.headline)} — ${esc(b.subtitle)}</li>`)
              .join('')}
          </ol>
          <div class="caption-box" id="cap-${i}">${esc(r.copyable_caption || '')}</div>
          <div>
            <button class="btn btn--ghost" type="button" data-copy-cap="cap-${i}">캡션 복사</button>
          </div>
        </div>
      </article>
    `
      )
      .join('');

    document.querySelectorAll('[data-reel-box]').forEach((box) => {
      const video = box.querySelector('video');
      const playBtn = box.querySelector('.reel-play-btn');
      if (!video || !playBtn) return;
      playBtn.addEventListener('click', () => {
        document.querySelectorAll('[data-reel-box] video').forEach((other) => {
          if (other !== video) other.pause();
        });
        video.controls = true;
        box.classList.add('is-playing');
        video.play().catch(() => {});
      });
    });

    document.querySelectorAll('[data-copy-cap]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const el = document.getElementById(btn.dataset.copyCap);
        if (!el) return;
        const txt = el.textContent || '';
        const done = () => {
          btn.textContent = '복사됨';
          setTimeout(() => { btn.textContent = '캡션 복사'; }, 1600);
        };
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(txt).then(done).catch(done);
        } else {
          done();
        }
      });
    });
  }

  // ── Load All 4 Clean JSON Feeds in Parallel ─────────────────────────────
  Promise.all([
    fetch('../data/studio_live.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    fetch('../data/deliveries.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    fetch('../data/git_snapshot.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
    fetch('../data/reels_showcase.json', { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
  ]).then(([live, deliv, git, reels]) => {
    if (live) {
      liveData = live;
      $('#ops-updated').textContent = '갱신 ' + String(live.generated_at || '').replace('T', ' ').slice(0, 16);
      renderCockpit(live.cockpit);
      renderTelemetry(live);
      renderOrg(live.org_divisions, period);
    } else {
      $('#ops-updated').textContent = 'studio_live.json 로드 실패';
    }
    renderDeliveries(deliv, git);
    renderReels(reels);
  });
})();
