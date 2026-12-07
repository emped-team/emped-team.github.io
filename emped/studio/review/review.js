(() => {
  'use strict';

  const STORAGE_KEY = 'bf_review_picks_v2';
  const LEGACY_STORAGE_KEY = 'bf_review_picks_v1';
  const RELAY_API_BASE = 'https://13-124-111-218.sslip.io';
  const MOVE_MATRIX_URL = '../../data/move_matrix.json';
  const SFX_URL = '../../data/sfx_audition.json';
  const DECK_URL = '../../data/review_deck.json';
  const REELS_URL = '../../data/reels_showcase.json';
  const DELIVERIES_URL = '../../data/deliveries.json';
  const PROCUREMENT_URL = '../../data/procurement.json';
  const BALANCE_URL = '../../data/balance_tournament.json';
  const NET_2P_E2E_URL = '../../data/net_2p_e2e_report.json';
  const MOBILE_INBOX_FEED_URL = '../../data/mobile_inbox_feed.json';
  const CHECKLIST_2P_STORAGE_KEY = 'bf_pvp_2p_checklist_v1';
  const FOUNDER_PIN_STORAGE_KEY = 'bf_studio_founder_pin_v1';
  const MOBILE_INBOX_CACHE_KEY = 'bf_mobile_inbox_records_v1';
  const BACKGROUND_PULL_MS = 20000;
  const MEMO_DEBOUNCE_MS = 650;

  const FOUNDERS = {
    junghyuk: { id: 'junghyuk', short: '임정혁', full: '임정혁 · 공동창업자' },
    jungwon: { id: 'jungwon', short: '우정원', full: '우정원 · 공동창업자' }
  };

  const AXIS_SPECS = [
    { key: 'm', field: 'm', label: '1️⃣ 모션', short: '모', aria: '모션 평가' },
    { key: 'vfx', field: 'vfx', label: '2️⃣ 이펙트', short: '이', aria: '이펙트 평가' },
    { key: 's', field: 's', label: '3️⃣ 타격음', short: '음', aria: '타격음 평가' }
  ];

  const CHOICE_LABELS = {
    ok: 'OK',
    polish: '다듬기',
    replace: '교체'
  };

  const CHOICE_BADGES = {
    ok: '✅ OK',
    polish: '🔧 다듬기',
    replace: '❌ 교체'
  };

  const CHOICE_GLYPHS = {
    ok: '✅',
    polish: '🔧',
    replace: '❌'
  };

  const DEFAULT_STATUS_MAP = {
    adopted: { label: '채택됨 🟢', cls: 'is-adopted', cardCls: 'is-adopted-default' },
    pending: { label: '선정 대기 🟡', cls: 'is-pending', cardCls: 'is-pending-default' },
    hold: { label: '보류 ⚪', cls: 'is-hold', cardCls: 'is-hold-default' }
  };

  const SFX_CAT_LABELS = {
    snap: '맨손 타격 (Snap)',
    slash: '검/무기 베기 (Slash)',
    thud: '둔기/강타 (Thud)',
    whoosh: '바람 휘두름 (Whoosh)',
    guard: '가드/패리',
    reaction: '피격/다운'
  };

  const PROC_CHOICE_BADGES = {
    approve_buy: '💳 구매 승인',
    free_enough: '⏸ 무료로 충분',
    pass: '❌ 패스',
    purchased: '✅ 구매 완료'
  };

  const PROC_CHOICE_SHORT = {
    approve_buy: '구매 승인',
    free_enough: '무료로 충분',
    pass: '패스',
    purchased: '구매 완료'
  };

  const WORKSPACE_TABS = [
    'ws-inbox',
    'ws-matrix',
    'ws-candidates',
    'ws-polish',
    'ws-reels',
    'ws-audio',
    'ws-balance',
    'ws-calendar',
    'ws-procurement'
  ];
  const HASH_TO_WS = {
    '#ws-inbox': 'ws-inbox',
    '#inbox': 'ws-inbox',
    '#board-inbox': 'ws-inbox',
    '#mobile-inbox': 'ws-inbox',
    '#inbox-sec-conflicts': 'ws-inbox',
    '#inbox-sec-clips': 'ws-inbox',
    '#inbox-sec-wave2': 'ws-inbox',
    '#inbox-sec-marketing': 'ws-inbox',
    '#inbox-completed-drawer': 'ws-inbox',
    '#ws-matrix': 'ws-matrix',
    '#board-matrix': 'ws-matrix',
    '#ws-candidates': 'ws-candidates',
    '#board-candidates': 'ws-candidates',
    '#ws-polish': 'ws-polish',
    '#ws-clips': 'ws-polish',
    '#board-polish': 'ws-polish',
    '#founders-comment-box': 'ws-polish',
    '#ws-reels': 'ws-reels',
    '#board-reels': 'ws-reels',
    '#ws-audio': 'ws-audio',
    '#board-audio': 'ws-audio',
    '#ws-balance': 'ws-balance',
    '#balance': 'ws-balance',
    '#tournament': 'ws-balance',
    '#board-balance': 'ws-balance',
    '#checklist-2p': 'ws-balance',
    '#ws-calendar': 'ws-calendar',
    '#calendar': 'ws-calendar',
    '#deliveries': 'ws-calendar',
    '#board-calendar': 'ws-calendar',
    '#ws-procurement': 'ws-procurement',
    '#procurement': 'ws-procurement',
    '#sourcing': 'ws-procurement',
    '#board-procurement': 'ws-procurement'
  };

  const DEFAULT_BODIES = [
    {
      id: 'body_agile',
      short: 'agile',
      tab_label: '⚡ 날씬이',
      tab_sub: 'Agile · 공중 콤보형',
      engine_name: '날렵이'
    },
    {
      id: 'body_balanced',
      short: 'balanced',
      tab_label: '🥊 평범이',
      tab_sub: 'Balanced · 지상 바운드형',
      engine_name: '평범이'
    },
    {
      id: 'body_heavy',
      short: 'heavy',
      tab_label: '🛡️ 뚱띠',
      tab_sub: 'Heavy · 풀차지·장외 강타형',
      engine_name: '뚱이'
    }
  ];

  const DEFAULT_WEAPONS = [
    { id: 'bare_fist', short: 'bare', label: '맨손', sfx_material: 'flesh_punch' },
    { id: 'boxing_gloves', short: 'gloves', label: '복싱 글러브', sfx_material: 'flesh_punch' },
    { id: 'blade_sword', short: 'sword', label: '한 자루의 검', sfx_material: 'blade_slash' }
  ];

  let state = loadState();
  let activeWorkspace = 'ws-inbox';
  let mobileInboxFeed = null;
  let mobileDirectiveRecords = loadMobileDirectiveRecords();
  let mobileInboxRenderDeferred = false;
  let inboxPinEditorForcedOpen = false;
  const inboxInlineDrafts = new Map();
  let moveMatrix = null;
  let matrixBodies = DEFAULT_BODIES.slice();
  let matrixWeapons = DEFAULT_WEAPONS.slice();
  let matrixClips = [];
  let matrixClipById = new Map();
  let activeBodyId = 'body_agile';
  let activeWeaponId = 'bare_fist';

  let sfxItems = [];
  let sfxById = new Map();
  let sfxPresets = [];
  let reviewDeck = null;
  let reelsItems = [];
  let activeReelIndex = 0;
  let allItemTitles = new Map();
  let activeAudioCat = 'all';
  let activeMotionCat = 'all';
  let candidatesSilentPreviewOn = false;

  // Calendar (Workspace 6) & Procurement Desk (Workspace 7) State
  let deliveriesData = null;
  let allDeliveryEntries = [];
  let calYear = 2026;
  let calMonth = 11; // 0-indexed (11 = December)
  let procurementData = null;
  let procurementItems = [];
  let procurementById = new Map();
  let activeProcCat = 'all';

  // Global single-active audio & video mutex state
  let activeSoundVideo = null;
  const videoStageBindings = new Map();
  let currentHtmlAudio = null;
  let currentPlayingId = null;

  // WebAudio 3-Layer Mixer & Real-Time Video Frame-Sync Audition Engine
  let audioCtx = null;
  let mixerMasterGain = null;
  let activeMixerSources = [];
  let activeFrameSync = null;
  const decodedBuffers = new Map();
  const decodingPromises = new Map();

  // Server Sync Engine State (default directly to implemented /api/ideas transport to avoid 404 probe noise)
  let syncTransport = 'ideas'; // 'native' | 'ideas'
  let isSyncing = false;
  let lastSyncedAt = null;
  const remoteIdeaIdsByKey = new Map(); // `${founder}::${item}` -> string[]
  const memoDebounceTimers = new Map(); // `${founder}::${item}` -> timeoutId
  const pendingUploadKeys = new Set();

  function el(tag, attrs = {}, text = null) {
    const node = document.createElement(tag);
    Object.entries(attrs).forEach(([k, v]) => {
      if (v === null || v === undefined) return;
      if (k === 'className') node.className = String(v);
      else if (k === 'hidden') node.hidden = Boolean(v);
      else node.setAttribute(k, String(v));
    });
    if (text !== null && text !== undefined) node.textContent = String(text);
    return node;
  }

  function clearNode(node) {
    if (!node) return;
    while (node.firstChild) node.removeChild(node.firstChild);
  }

  function clampVolume(val) {
    const num = Number(val);
    if (!Number.isFinite(num)) return 0.85;
    return Math.min(1, Math.max(0, num));
  }

  function normalizeHref(rawPath) {
    const raw = String(rawPath || '').trim();
    if (!raw) return '';
    if (raw.startsWith('http://') || raw.startsWith('https://')) return raw;
    if (raw.startsWith('../../')) return raw;
    if (raw.startsWith('../')) return `../../${raw.slice(3)}`;
    if (raw.startsWith('./')) return `../../${raw.slice(2)}`;
    return `../../${raw.replace(/^\/+/, '')}`;
  }

  function normalizeChoice(raw) {
    const val = String(raw || '').trim().toLowerCase();
    if (val === 'ok' || val === 'adopt') return 'ok';
    if (val === 'polish' || val === 'fix' || val === 'hold') return 'polish';
    if (val === 'replace' || val === 'drop') return 'replace';
    return null;
  }

  function normalizeProcChoice(raw) {
    const val = String(raw || '').trim().toLowerCase();
    if (val === 'approve_buy' || val === 'free_enough' || val === 'pass' || val === 'purchased') {
      return val;
    }
    return null;
  }

  function emptyFounderEntry() {
    return {
      m: null,
      vfx: null,
      s: null,
      verdict: null,
      proc: null,
      sfx_pick: '',
      note: '',
      ts: ''
    };
  }

  function normalizeFounderEntry(raw) {
    const out = emptyFounderEntry();
    if (!raw || typeof raw !== 'object') return out;
    out.m = normalizeChoice(raw.m ?? raw.motion);
    out.vfx = normalizeChoice(raw.vfx);
    out.s = normalizeChoice(raw.s ?? raw.sfx);
    out.verdict = normalizeChoice(raw.verdict);
    out.proc = normalizeProcChoice(raw.proc);
    out.sfx_pick = String(raw.sfx_pick ?? raw.chosen_sfx ?? '').trim().slice(0, 80);
    out.note = String(raw.note || '').slice(0, 200);
    out.ts = String(raw.ts || '');
    return out;
  }

  function migrateLegacyV1(v1) {
    const picks = {};
    const srcPicks = v1 && v1.picks && typeof v1.picks === 'object' ? v1.picks : {};
    Object.entries(srcPicks).forEach(([itemId, rec]) => {
      if (!rec || typeof rec !== 'object') return;
      const entry = {
        junghyuk: emptyFounderEntry(),
        jungwon: emptyFounderEntry()
      };
      ['junghyuk', 'jungwon'].forEach((fId) => {
        const ch = normalizeChoice(rec[fId]);
        const note = rec.notes && rec.notes[fId] ? String(rec.notes[fId]).slice(0, 200) : '';
        if (ch || note) {
          if (itemId.startsWith('mtx_')) {
            entry[fId].m = ch;
            entry[fId].vfx = ch;
            entry[fId].s = ch;
          } else {
            entry[fId].verdict = ch;
          }
          entry[fId].note = note;
          entry[fId].ts = new Date().toISOString();
        }
      });
      picks[itemId] = entry;
    });
    return {
      activeFounder: v1 && v1.activeFounder === 'jungwon' ? 'jungwon' : 'junghyuk',
      volume: v1 && v1.volume !== undefined ? clampVolume(v1.volume) : 0.85,
      picks,
      comments: Array.isArray(v1 && v1.comments) ? v1.comments : []
    };
  }

  function loadState() {
    try {
      const rawV2 = window.localStorage.getItem(STORAGE_KEY);
      if (rawV2) {
        const parsed = JSON.parse(rawV2);
        if (parsed && typeof parsed === 'object') {
          const cleanPicks = {};
          const rawPicks = parsed.picks && typeof parsed.picks === 'object' ? parsed.picks : {};
          Object.entries(rawPicks).forEach(([itemId, rec]) => {
            if (!rec || typeof rec !== 'object') return;
            cleanPicks[itemId] = {
              junghyuk: normalizeFounderEntry(rec.junghyuk),
              jungwon: normalizeFounderEntry(rec.jungwon)
            };
          });
          return {
            activeFounder: parsed.activeFounder === 'jungwon' ? 'jungwon' : 'junghyuk',
            volume: parsed.volume !== undefined ? clampVolume(parsed.volume) : 0.85,
            picks: cleanPicks,
            comments: Array.isArray(parsed.comments) ? parsed.comments : []
          };
        }
      }
      const rawV1 = window.localStorage.getItem(LEGACY_STORAGE_KEY);
      if (rawV1) {
        return migrateLegacyV1(JSON.parse(rawV1));
      }
    } catch (_err) {
      // ignore storage errors
    }
    return { activeFounder: 'junghyuk', volume: 0.85, picks: {}, comments: [] };
  }

  function saveState() {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (_err) {
      // ignore quota errors
    }
  }

  let toastTimer = null;
  function showToast(msg) {
    const elToast = document.getElementById('sticky-toast');
    if (!elToast) return;
    elToast.textContent = msg;
    elToast.hidden = false;
    if (toastTimer) window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      elToast.hidden = true;
    }, 2800);
  }

  async function copyText(text) {
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        return true;
      }
    } catch (_err) {
      // fallback below
    }
    try {
      const ta = document.createElement('textarea');
      ta.value = text;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return Boolean(ok);
    } catch (_err2) {
      return false;
    }
  }

  /* ==========================================================================
     Workspace Sub-Tab Navigation (5 Clean Panels + URL Hash Auto-Select)
     ========================================================================== */

  function switchWorkspace(targetId, { updateHash = true, scroll = false } = {}) {
    if (!WORKSPACE_TABS.includes(targetId)) return;
    if (activeWorkspace !== targetId) {
      stopAllPlayback();
    }
    activeWorkspace = targetId;

    document.querySelectorAll('.ws-subtab[data-ws-target]').forEach((tab) => {
      const active = tab.getAttribute('data-ws-target') === targetId;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });

    document.querySelectorAll('.ws-tabpanel').forEach((panel) => {
      panel.hidden = panel.id !== targetId;
    });

    if (targetId === 'ws-audio') {
      const details = document.getElementById('audio-library-details');
      if (details) details.open = true;
    }

    if (updateHash && window.history && typeof window.history.replaceState === 'function') {
      const targetHash = `#${targetId}`;
      if (window.location.hash !== targetHash) {
        window.history.replaceState(null, '', targetHash);
      }
    }

    if (scroll) {
      const bar = document.getElementById('review-subtab-bar');
      if (bar) {
        window.requestAnimationFrame(() => {
          bar.scrollIntoView({ behavior: 'smooth', block: 'start' });
        });
      }
    }
  }

  function applyHashRoute({ scroll = false } = {}) {
    const h = String(window.location.hash || '').trim().toLowerCase();
    if (!h) {
      switchWorkspace('ws-inbox', { updateHash: false, scroll: false });
      return;
    }
    const mapped = HASH_TO_WS[h];
    if (mapped) {
      switchWorkspace(mapped, { updateHash: false, scroll });
      if (h === '#founders-comment-box') {
        const box = document.getElementById('founders-comment-box');
        if (box) window.requestAnimationFrame(() => box.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      } else if (h === '#checklist-2p') {
        const box2p = document.getElementById('checklist-2p');
        if (box2p) window.requestAnimationFrame(() => box2p.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      } else if (h.startsWith('#inbox-')) {
        const secEl = document.getElementById(h.slice(1));
        if (secEl) window.requestAnimationFrame(() => secEl.scrollIntoView({ behavior: 'smooth', block: 'start' }));
      }
    } else {
      switchWorkspace('ws-inbox', { updateHash: false, scroll: false });
    }
  }

  /* ==========================================================================
     Global Volume, Slow-Mo, Audio/Video Mutex & WebAudio Frame-Sync Engine
     ========================================================================== */

  function stopFrameSyncEngine() {
    if (!activeFrameSync) return;
    const session = activeFrameSync;
    activeFrameSync = null;
    if (session.rafId) {
      window.cancelAnimationFrame(session.rafId);
    }
    if (Array.isArray(session.sources)) {
      session.sources.forEach((src) => {
        try {
          src.stop();
        } catch (_err) {
          // ignore already ended
        }
      });
    }
  }

  function stopMixerSources() {
    if (activeMixerSources.length > 0) {
      activeMixerSources.forEach((src) => {
        try {
          src.stop();
        } catch (_err) {
          // ignore already stopped
        }
      });
      activeMixerSources = [];
    }
  }

  function syncAllVideoCardsUI() {
    videoStageBindings.forEach((binding, videoEl) => {
      if (!document.contains(videoEl)) {
        videoStageBindings.delete(videoEl);
        return;
      }
      const isActive = activeSoundVideo === videoEl;
      const inFrameSync = Boolean(isActive && activeFrameSync && activeFrameSync.videoEl === videoEl);
      const isMuted = inFrameSync ? Boolean(activeFrameSync.isMuted) : Boolean(videoEl.muted);
      const isSlowmo = Math.abs((videoEl.playbackRate || 1) - 0.5) < 0.05;

      if (binding.cardEl) {
        binding.cardEl.classList.toggle('is-sound-active', isActive);
      }
      if (binding.soundBtn) {
        binding.soundBtn.textContent = isActive ? '🔊 소리 ON · 다시 재생' : '▶ 소리 켜고 재생';
        binding.soundBtn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
      }
      if (binding.muteBtn) {
        binding.muteBtn.hidden = !isActive;
        binding.muteBtn.textContent = isMuted ? '🔊 음소거 해제' : '🔇 음소거';
        binding.muteBtn.classList.toggle('is-muted', isMuted);
      }
      if (binding.slowmoBtn) {
        binding.slowmoBtn.classList.toggle('is-slowmo', isSlowmo);
        binding.slowmoBtn.setAttribute('aria-pressed', isSlowmo ? 'true' : 'false');
        binding.slowmoBtn.textContent = isSlowmo ? '🐢 0.5x ON' : '🐢 0.5x 슬로모';
      }
      if (binding.auditionBtn) {
        binding.auditionBtn.classList.toggle('is-auditioning', inFrameSync);
        binding.auditionBtn.textContent = inFrameSync ? '🔊 이 소리로 재생 중' : '▶ 이 소리로 재생';
      }
      if (binding.badgeEl) {
        if (isActive) {
          if (isMuted) {
            binding.badgeEl.textContent = '🔇 음소거 상태';
            binding.badgeEl.classList.remove('is-playing');
          } else if (inFrameSync) {
            binding.badgeEl.textContent = '🔊 교체음 실시간 합주';
            binding.badgeEl.classList.add('is-playing');
          } else {
            binding.badgeEl.textContent = '🔊 소리 재생 중';
            binding.badgeEl.classList.add('is-playing');
          }
        } else {
          binding.badgeEl.textContent = binding.defaultBadgeText;
          binding.badgeEl.classList.remove('is-playing');
        }
      }
    });
  }

  function stopAllVideoSound(exceptVideo = null) {
    if (!exceptVideo || (activeFrameSync && activeFrameSync.videoEl !== exceptVideo)) {
      stopFrameSyncEngine();
    }
    document.querySelectorAll('video').forEach((v) => {
      if (v === exceptVideo) return;
      if (!v.classList.contains('inbox-video-player')) {
        v.muted = true;
      }
      try {
        v.pause();
      } catch (_err) {
        // ignore
      }
    });
    if (exceptVideo === null) {
      activeSoundVideo = null;
    }
    syncAllVideoCardsUI();
  }

  function stopAllPlayback() {
    stopSingleTrack();
    stopMixerSources();
    stopAllVideoSound(null);
  }

  function activateSoundVideo(targetVideo, { restart = true } = {}) {
    if (!targetVideo) return;
    const binding = videoStageBindings.get(targetVideo);
    if (binding && binding.sfxSelect && binding.sfxSelect.value && binding.clip) {
      startFrameSyncAudition(targetVideo, binding.clip, binding.sfxSelect.value, { restart });
      return;
    }
    stopSingleTrack();
    stopMixerSources();
    stopFrameSyncEngine();
    stopAllVideoSound(targetVideo);

    targetVideo.muted = false;
    targetVideo.volume = state.volume;
    if (restart) {
      try {
        targetVideo.currentTime = 0;
      } catch (_err) {
        // ignore seek before ready
      }
    }
    activeSoundVideo = targetVideo;
    syncAllVideoCardsUI();

    const p = targetVideo.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        syncAllVideoCardsUI();
      });
    }
  }

  function toggleSoundVideoMute(targetVideo) {
    if (!targetVideo) return;
    if (activeSoundVideo !== targetVideo) {
      activateSoundVideo(targetVideo, { restart: true });
      return;
    }
    if (activeFrameSync && activeFrameSync.videoEl === targetVideo) {
      activeFrameSync.isMuted = !activeFrameSync.isMuted;
      if (activeFrameSync.isMuted && Array.isArray(activeFrameSync.sources)) {
        activeFrameSync.sources.forEach((src) => {
          try {
            src.stop();
          } catch (_err) {
            // ignore
          }
        });
        activeFrameSync.sources = [];
      }
      syncAllVideoCardsUI();
      return;
    }
    const nextMuted = !targetVideo.muted;
    if (!nextMuted) {
      stopSingleTrack();
      stopMixerSources();
      stopAllVideoSound(targetVideo);
      targetVideo.volume = state.volume;
      if (targetVideo.paused) {
        targetVideo.play().catch(() => {});
      }
    }
    targetVideo.muted = nextMuted;
    syncAllVideoCardsUI();
  }

  function toggleVideoSlowmo(targetVideo) {
    if (!targetVideo) return;
    const isCurrentlySlow = Math.abs((targetVideo.playbackRate || 1) - 0.5) < 0.05;
    targetVideo.playbackRate = isCurrentlySlow ? 1.0 : 0.5;
    if (targetVideo.paused && activeSoundVideo === targetVideo) {
      targetVideo.play().catch(() => {});
    }
    syncAllVideoCardsUI();
  }

  function resolveWhooshIdForClip(clip) {
    if (!clip) return 'mat_fist_whoosh_01';
    if (clip.sfx_material === 'blade_slash' || clip.weapon_id === 'blade_sword') {
      return 'mat_blade_whoosh_01';
    }
    if (clip.sfx_material === 'heavy_blunt') {
      return 'mat_blunt_whoosh_01';
    }
    return 'mat_fist_whoosh_01';
  }

  function getClipWhooshTimestamps(clip) {
    if (Array.isArray(clip.whoosh_timestamps_ms) && clip.whoosh_timestamps_ms.length > 0) {
      return clip.whoosh_timestamps_ms.map(Number).filter((n) => Number.isFinite(n) && n >= 0);
    }
    if (clip.first_whoosh_ms !== undefined && clip.first_whoosh_ms !== null) {
      const n = Number(clip.first_whoosh_ms);
      if (Number.isFinite(n) && n >= 0) return [n];
    }
    return [];
  }

  function getClipHitTimestamps(clip) {
    if (Array.isArray(clip.hit_timestamps_ms) && clip.hit_timestamps_ms.length > 0) {
      return clip.hit_timestamps_ms.map(Number).filter((n) => Number.isFinite(n) && n >= 0);
    }
    if (clip.first_hit_ms !== undefined && clip.first_hit_ms !== null && Number(clip.first_hit_ms) > 0) {
      return [Number(clip.first_hit_ms)];
    }
    return [];
  }

  function playBufferedSound(ctx, buffer, gainVal, session) {
    if (!ctx || !mixerMasterGain || !buffer) return;
    if (session && session.isMuted) return;
    try {
      const src = ctx.createBufferSource();
      src.buffer = buffer;
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(gainVal, ctx.currentTime);
      src.connect(gain);
      gain.connect(mixerMasterGain);
      src.start();
      if (session && Array.isArray(session.sources)) {
        session.sources.push(src);
        src.addEventListener('ended', () => {
          if (session.sources) {
            session.sources = session.sources.filter((s) => s !== src);
          }
        });
      }
    } catch (_err) {
      // ignore playback error
    }
  }

  async function startFrameSyncAudition(videoEl, clip, sfxId, { restart = true } = {}) {
    if (!videoEl || !clip) return;
    if (!sfxId) {
      stopFrameSyncEngine();
      activateSoundVideo(videoEl, { restart });
      return;
    }

    const chosenItem = sfxById.get(sfxId);
    if (!chosenItem) {
      showToast(`선택한 타격음(${sfxId})을 찾을 수 없습니다.`);
      return;
    }

    stopSingleTrack();
    stopMixerSources();
    stopFrameSyncEngine();
    stopAllVideoSound(videoEl);

    const ctx = ensureAudioContext();
    if (!ctx || !mixerMasterGain) {
      showToast('이 브라우저는 WebAudio AudioContext를 지원하지 않습니다.');
      return;
    }
    mixerMasterGain.gain.setValueAtTime(state.volume, ctx.currentTime);

    const whooshItem = sfxById.get(resolveWhooshIdForClip(clip)) || sfxById.get('mat_fist_whoosh_01');
    const whooshTs = getClipWhooshTimestamps(clip);
    const hitTs = getClipHitTimestamps(clip);

    const session = {
      videoEl,
      clip,
      sfxId,
      chosenItem,
      whooshTs,
      hitTs,
      rafId: 0,
      prevMs: -1,
      firedWhoosh: new Set(),
      firedHit: new Set(),
      sources: [],
      isMuted: false,
      whooshBuf: null,
      hitBuf: null
    };
    activeFrameSync = session;
    activeSoundVideo = videoEl;
    videoEl.muted = true; // Suppress native MP4 audio track during WebAudio replacement audition
    if (restart) {
      try {
        videoEl.currentTime = 0;
      } catch (_err) {
        // ignore seek before ready
      }
    }
    syncAllVideoCardsUI();

    try {
      const [hitBuf, whooshBuf] = await Promise.all([
        loadAudioBuffer(ctx, normalizeHref(chosenItem.file)),
        whooshItem ? loadAudioBuffer(ctx, normalizeHref(whooshItem.file)).catch(() => null) : Promise.resolve(null)
      ]);
      if (activeFrameSync !== session) return; // superseded while decoding
      session.hitBuf = hitBuf;
      session.whooshBuf = whooshBuf;
    } catch (err) {
      if (activeFrameSync === session) {
        stopFrameSyncEngine();
        syncAllVideoCardsUI();
      }
      showToast(`타격음 디코딩 실패: ${err && err.message ? err.message : err}`);
      return;
    }

    const p = videoEl.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        syncAllVideoCardsUI();
      });
    }

    const tick = () => {
      if (activeFrameSync !== session || !document.contains(videoEl)) return;
      if (!videoEl.paused && !videoEl.ended) {
        const curMs = videoEl.currentTime * 1000;
        if (session.prevMs >= 0 && curMs + 120 < session.prevMs) {
          // Loop wrap detected
          session.firedWhoosh.clear();
          session.firedHit.clear();
          session.prevMs = -1;
        }

        const isPureWhooshChoice = session.chosenItem.category === 'whoosh';
        if (session.whooshBuf && !isPureWhooshChoice) {
          for (let i = 0; i < session.whooshTs.length; i += 1) {
            const ts = session.whooshTs[i];
            if (session.firedWhoosh.has(i)) continue;
            const crossed = session.prevMs < 0 ? curMs >= ts && curMs - ts < 350 : curMs >= ts && (session.prevMs < ts || curMs - ts < 350);
            if (crossed) {
              session.firedWhoosh.add(i);
              playBufferedSound(ctx, session.whooshBuf, 0.398, session); // -8dB subtle whoosh
            }
          }
        }

        const targetHits =
          session.hitTs.length > 0
            ? session.hitTs
            : isPureWhooshChoice
              ? session.whooshTs
              : session.whooshTs.length > 0 && Number(clip.hits_landed || 0) > 0
                ? session.whooshTs
                : [220];

        if (session.hitBuf) {
          for (let i = 0; i < targetHits.length; i += 1) {
            const ts = targetHits[i];
            if (session.firedHit.has(i)) continue;
            const crossed = session.prevMs < 0 ? curMs >= ts && curMs - ts < 350 : curMs >= ts && (session.prevMs < ts || curMs - ts < 350);
            if (crossed) {
              session.firedHit.add(i);
              playBufferedSound(ctx, session.hitBuf, 1.0, session); // 0dB chosen hit SFX
            }
          }
        }

        session.prevMs = curMs;
      }
      session.rafId = window.requestAnimationFrame(tick);
    };

    session.rafId = window.requestAnimationFrame(tick);
  }

  function bindSoundVideoStage({
    cardEl,
    stageEl,
    videoEl,
    soundBtn,
    muteBtn,
    slowmoBtn = null,
    sfxSelect = null,
    auditionBtn = null,
    clip = null,
    badgeEl,
    defaultBadgeText = '🔊 타격음 포함'
  }) {
    if (!videoEl || !stageEl) return;
    videoEl.volume = state.volume;
    videoStageBindings.set(videoEl, {
      cardEl,
      stageEl,
      soundBtn,
      muteBtn,
      slowmoBtn,
      sfxSelect,
      auditionBtn,
      clip,
      badgeEl,
      defaultBadgeText
    });

    const handleActivate = (ev) => {
      if (ev) ev.stopPropagation();
      activateSoundVideo(videoEl, { restart: true });
    };

    stageEl.addEventListener('click', handleActivate);
    if (soundBtn) soundBtn.addEventListener('click', handleActivate);
    if (muteBtn) {
      muteBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        toggleSoundVideoMute(videoEl);
      });
    }
    if (slowmoBtn) {
      slowmoBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        toggleVideoSlowmo(videoEl);
      });
    }
    if (auditionBtn && clip && sfxSelect) {
      auditionBtn.addEventListener('click', (ev) => {
        ev.stopPropagation();
        const chosenId = sfxSelect.value;
        if (!chosenId) {
          activateSoundVideo(videoEl, { restart: true });
        } else {
          startFrameSyncAudition(videoEl, clip, chosenId, { restart: true });
        }
      });
    }
    if (sfxSelect && clip) {
      sfxSelect.addEventListener('change', () => {
        if (activeSoundVideo === videoEl) {
          const chosenId = sfxSelect.value;
          if (!chosenId) {
            activateSoundVideo(videoEl, { restart: true });
          } else {
            startFrameSyncAudition(videoEl, clip, chosenId, { restart: true });
          }
        }
      });
    }

    // Desktop muted hover preview (never interferes with an active sound video)
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    stageEl.addEventListener('mouseenter', () => {
      if (reduced || activeSoundVideo === videoEl) return;
      videoEl.muted = true;
      videoEl.play().catch(() => {});
    });
    stageEl.addEventListener('mouseleave', () => {
      if (activeSoundVideo === videoEl) return;
      const inCandidates = Boolean(stageEl.closest('#board-candidates'));
      if (inCandidates && candidatesSilentPreviewOn) return;
      try {
        videoEl.pause();
      } catch (_err) {
        // ignore
      }
    });

    syncAllVideoCardsUI();
  }

  function applyGlobalVolume(vol01) {
    const clamped = clampVolume(vol01);
    state.volume = clamped;
    saveState();

    const pct = Math.round(clamped * 100);
    const slider = document.getElementById('global-volume-slider');
    const readout = document.getElementById('global-volume-readout');
    const label = document.getElementById('global-volume-label');

    if (slider && Number(slider.value) !== pct) slider.value = String(pct);
    if (readout) readout.textContent = `${pct}%`;
    if (label) label.textContent = pct === 0 ? '🔇 볼륨' : '🔊 볼륨';

    document.querySelectorAll('video').forEach((v) => {
      v.volume = clamped;
    });
    if (currentHtmlAudio) {
      currentHtmlAudio.volume = clamped;
    }
    if (mixerMasterGain && audioCtx) {
      try {
        mixerMasterGain.gain.setValueAtTime(clamped, audioCtx.currentTime);
      } catch (_err) {
        mixerMasterGain.gain.value = clamped;
      }
    }
  }

  /* ==========================================================================
     Co-Founder 3-Axis Picks & Real-Time Server Sync (Im Junghyuk = Woo Jungwon)
     ========================================================================== */

  function ensurePickEntry(itemId, founderId) {
    if (!state.picks[itemId] || typeof state.picks[itemId] !== 'object') {
      state.picks[itemId] = {
        junghyuk: emptyFounderEntry(),
        jungwon: emptyFounderEntry()
      };
    } else {
      state.picks[itemId].junghyuk = normalizeFounderEntry(state.picks[itemId].junghyuk);
      state.picks[itemId].jungwon = normalizeFounderEntry(state.picks[itemId].jungwon);
    }
    return state.picks[itemId][founderId];
  }

  function getFounderEntry(itemId, founderId) {
    const rec = state.picks[itemId];
    if (!rec || !rec[founderId]) return emptyFounderEntry();
    return normalizeFounderEntry(rec[founderId]);
  }

  function hasAnyEntryData(entry) {
    return Boolean(
      entry &&
        (entry.m ||
          entry.vfx ||
          entry.s ||
          entry.verdict ||
          entry.proc ||
          (entry.sfx_pick && entry.sfx_pick.trim()) ||
          (entry.note && entry.note.trim()))
    );
  }

  function isMatrixItem(itemId) {
    return String(itemId || '').startsWith('mtx_') || matrixClipById.has(itemId);
  }

  function formatKstClock(dateObj = new Date()) {
    try {
      return new Intl.DateTimeFormat('ko-KR', {
        timeZone: 'Asia/Seoul',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
      }).format(dateObj);
    } catch (_err) {
      const hh = String(dateObj.getHours()).padStart(2, '0');
      const mi = String(dateObj.getMinutes()).padStart(2, '0');
      return `${hh}:${mi}`;
    }
  }

  function setSyncPill(mode, text) {
    const pill = document.getElementById('server-sync-pill');
    if (!pill) return;
    pill.classList.remove('is-synced', 'is-syncing', 'is-local', 'is-error');
    pill.classList.add(`is-${mode}`);
    pill.textContent = text;
  }

  function buildServerPickObject(founderId, itemId, entry) {
    const clean = normalizeFounderEntry(entry);
    const obj = {
      v: 2,
      founder: founderId,
      item: itemId
    };
    if (clean.m) obj.m = clean.m;
    if (clean.vfx) obj.vfx = clean.vfx;
    if (clean.s) obj.s = clean.s;
    if (clean.verdict) obj.verdict = clean.verdict;
    if (clean.proc) obj.proc = clean.proc;
    if (clean.sfx_pick) obj.sfx_pick = clean.sfx_pick;
    if (clean.note.trim()) obj.note = clean.note.trim();
    obj.ts = clean.ts || new Date().toISOString();
    return obj;
  }

  function encodeCompactPickText(founderId, itemId, entry) {
    const obj = buildServerPickObject(founderId, itemId, entry);
    let raw = JSON.stringify(obj);
    if (raw.length <= 390) return raw;
    // Trim note cleanly until JSON string stays strictly < 400 chars
    let note = String(obj.note || '');
    while (raw.length > 390 && note.length > 0) {
      note = note.slice(0, Math.max(0, note.length - 12));
      if (note) obj.note = note;
      else delete obj.note;
      raw = JSON.stringify(obj);
    }
    return raw.slice(0, 395);
  }

  async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 6000) {
    const ctrl = typeof AbortController === 'function' ? new AbortController() : null;
    const timer = ctrl ? window.setTimeout(() => ctrl.abort(), timeoutMs) : null;
    try {
      const res = await fetch(url, {
        ...options,
        cache: 'no-store',
        signal: ctrl ? ctrl.signal : undefined
      });
      const text = await res.text();
      let data = null;
      try {
        data = text ? JSON.parse(text) : null;
      } catch (_err) {
        data = null;
      }
      return { ok: res.ok, status: res.status, data };
    } finally {
      if (timer) window.clearTimeout(timer);
    }
  }

  function parseTimestampMs(rawTs) {
    const ms = Date.parse(String(rawTs || ''));
    return Number.isFinite(ms) ? ms : 0;
  }

  function mergeRemotePickRecords(records) {
    let changed = false;
    const latestByKey = new Map();

    records.forEach((rec) => {
      if (!rec || typeof rec !== 'object') return;
      const founderId = rec.founder === 'jungwon' ? 'jungwon' : rec.founder === 'junghyuk' ? 'junghyuk' : null;
      const itemId = String(rec.item || '').trim();
      if (!founderId || !itemId) return;
      const key = `${founderId}::${itemId}`;
      const tsMs = parseTimestampMs(rec.ts || rec.updated_at || rec.created_at);
      const prev = latestByKey.get(key);
      if (!prev || tsMs >= prev.tsMs) {
        latestByKey.set(key, { rec, tsMs });
      }
    });

    latestByKey.forEach(({ rec, tsMs }, key) => {
      if (pendingUploadKeys.has(key) || memoDebounceTimers.has(key)) return;
      const founderId = rec.founder === 'jungwon' ? 'jungwon' : 'junghyuk';
      const itemId = String(rec.item).trim();
      const local = getFounderEntry(itemId, founderId);
      const localMs = parseTimestampMs(local.ts);
      if (!hasAnyEntryData(local) || (tsMs > 0 && tsMs > localMs)) {
        const target = ensurePickEntry(itemId, founderId);
        const norm = normalizeFounderEntry(rec);
        target.m = norm.m;
        target.vfx = norm.vfx;
        target.s = norm.s;
        target.verdict = norm.verdict;
        target.proc = norm.proc;
        target.sfx_pick = norm.sfx_pick;
        target.note = norm.note;
        target.ts = norm.ts || new Date(tsMs || Date.now()).toISOString();
        changed = true;
      }
    });

    return changed;
  }

  function mergeRemoteComments(ideaList) {
    const commentRecords = [];
    ideaList.forEach((idea) => {
      if (!idea || idea.category !== 'review_comment') return;
      const rawText = String(idea.text || '').trim();
      if (!rawText) return;
      let topic = '일반';
      let body = rawText;
      const m = rawText.match(/^\[([^\]]{1,24})\]\s*([\s\S]+)$/);
      if (m) {
        topic = m[1].trim();
        body = m[2].trim();
      }
      commentRecords.push({
        id: String(idea.id || `srv_${Date.now()}`),
        author: String(idea.author || '공동창업자'),
        topic,
        text: body,
        time: String(idea.created_kst || idea.created_at || ''),
        tsMs: parseTimestampMs(idea.created_at || idea.updated_at)
      });
    });
    if (commentRecords.length === 0) return false;

    const existingSigs = new Set(
      state.comments.map((c) => `${c.id}|${c.author}|${c.text}`)
    );
    let changed = false;
    commentRecords.forEach((c) => {
      const sig = `${c.id}|${c.author}|${c.text}`;
      const textSig = `${c.author}|${c.text}`;
      const dupText = state.comments.some((old) => `${old.author}|${old.text}` === textSig);
      if (!existingSigs.has(sig) && !dupText) {
        state.comments.unshift({
          id: c.id,
          author: c.author,
          topic: c.topic,
          text: c.text,
          time: c.time
        });
        existingSigs.add(sig);
        changed = true;
      }
    });
    if (changed) {
      state.comments = state.comments.slice(0, 60);
    }
    return changed;
  }

  async function pullFromServer({ silent = false } = {}) {
    if (isSyncing) return false;
    isSyncing = true;
    if (!silent) setSyncPill('syncing', '🟡 동기화 중...');

    try {
      let pickRecords = [];
      let shouldAlsoPullIdeas = false;

      if (syncTransport === null || syncTransport === 'native') {
        const probe = await fetchJsonWithTimeout(`${RELAY_API_BASE}/api/review-picks`, { method: 'GET' });
        if (probe.ok && probe.data && Array.isArray(probe.data.picks)) {
          syncTransport = 'native';
          pickRecords = probe.data.picks;
          shouldAlsoPullIdeas = !silent || activeWorkspace === 'ws-inbox';
        } else if (probe.status === 404 || probe.status === 405 || probe.status === 501) {
          syncTransport = 'ideas';
        } else {
          throw new Error(`HTTP ${probe.status}`);
        }
      }

      if (syncTransport === 'ideas' || shouldAlsoPullIdeas) {
        const ideasRes = await fetchJsonWithTimeout(`${RELAY_API_BASE}/api/ideas`, { method: 'GET' });
        if (ideasRes.ok && ideasRes.data && Array.isArray(ideasRes.data.ideas)) {
          const ideasList = ideasRes.data.ideas;
          if (syncTransport === 'ideas') {
            remoteIdeaIdsByKey.clear();
            ideasList.forEach((idea) => {
              if (!idea || idea.category !== 'review_pick_v2') return;
              let parsed = null;
              try {
                parsed = JSON.parse(String(idea.text || ''));
              } catch (_err) {
                return;
              }
              if (!parsed || typeof parsed !== 'object') return;
              const fId = parsed.founder === 'jungwon' ? 'jungwon' : parsed.founder === 'junghyuk' ? 'junghyuk' : null;
              const itemId = String(parsed.item || '').trim();
              if (!fId || !itemId) return;
              const key = `${fId}::${itemId}`;
              if (!remoteIdeaIdsByKey.has(key)) remoteIdeaIdsByKey.set(key, []);
              if (idea.id) remoteIdeaIdsByKey.get(key).push(String(idea.id));
              if (!parsed.ts && (idea.updated_at || idea.created_at)) {
                parsed.ts = idea.updated_at || idea.created_at;
              }
              pickRecords.push(parsed);
            });
          }
          const commentsChanged = mergeRemoteComments(ideasList);
          if (commentsChanged) {
            saveState();
            renderCommentsList();
          }
          const mobileChanged = mergeRemoteMobileDirectives(ideasList);
          if (mobileChanged) {
            renderMobileInboxRecentStrip();
            scheduleMobileInboxRender({ allowInterrupt: false });
          }
        } else if (syncTransport === 'ideas') {
          throw new Error(`HTTP ${ideasRes.status}`);
        }
      }

      const picksChanged = mergeRemotePickRecords(pickRecords);
      if (picksChanged) {
        saveState();
        refreshAllEvaluationWidgets();
        updateCounters();
        updateBodyProgressChips();
      } else {
        renderMobileInboxRecentStrip();
      }

      lastSyncedAt = new Date();
      setSyncPill('synced', `🟢 서버 실시간 동기화됨 ${formatKstClock(lastSyncedAt)}`);
      if (!silent) {
        showToast(`🔄 서버 불러오기 완료 (${pickRecords.length}건 수신)`);
      }
      return true;
    } catch (_err) {
      if (!lastSyncedAt) {
        setSyncPill('local', '⚪ 로컬 캐시');
      } else {
        setSyncPill('error', '🟡 오프라인 · 로컬 저장됨');
      }
      if (!silent) {
        showToast('서버 연결 실패 — 브라우저 로컬 캐시를 유지합니다.');
      }
      return false;
    } finally {
      isSyncing = false;
    }
  }

  async function ensureTransportMode() {
    if (syncTransport) return syncTransport;
    try {
      const probe = await fetchJsonWithTimeout(`${RELAY_API_BASE}/api/review-picks`, { method: 'GET' }, 4500);
      if (probe.ok && probe.data && Array.isArray(probe.data.picks)) {
        syncTransport = 'native';
        return syncTransport;
      }
      if (probe.status === 404 || probe.status === 405 || probe.status === 501) {
        syncTransport = 'ideas';
        return syncTransport;
      }
    } catch (_err) {
      // ignore probe failure
    }
    return null;
  }

  async function pushSinglePickToServer(founderId, itemId, { quiet = true } = {}) {
    const key = `${founderId}::${itemId}`;
    pendingUploadKeys.add(key);
    if (!quiet) setSyncPill('syncing', '🟡 동기화 중...');

    try {
      const mode = await ensureTransportMode();
      if (!mode) throw new Error('서버 연결 불가');

      const entry = getFounderEntry(itemId, founderId);

      if (mode === 'native') {
        const res = await fetchJsonWithTimeout(`${RELAY_API_BASE}/api/review-picks`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(buildServerPickObject(founderId, itemId, entry))
        });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } else {
        const oldIds = (remoteIdeaIdsByKey.get(key) || []).slice();
        if (hasAnyEntryData(entry)) {
          const text = encodeCompactPickText(founderId, itemId, entry);
          const postRes = await fetchJsonWithTimeout(`${RELAY_API_BASE}/api/ideas`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              author: founderId,
              category: 'review_pick_v2',
              text
            })
          });
          if (!postRes.ok) throw new Error(`HTTP ${postRes.status}`);
          const newId = postRes.data && postRes.data.idea && postRes.data.idea.id ? String(postRes.data.idea.id) : '';
          remoteIdeaIdsByKey.set(key, newId ? [newId] : []);
          // Deduplicate superseded idea records on the remote EC2 server
          for (const oldId of oldIds) {
            if (!oldId || oldId === newId) continue;
            fetchJsonWithTimeout(`${RELAY_API_BASE}/api/ideas/${encodeURIComponent(oldId)}`, {
              method: 'DELETE'
            }).catch(() => {});
          }
        } else {
          for (const oldId of oldIds) {
            if (!oldId) continue;
            await fetchJsonWithTimeout(`${RELAY_API_BASE}/api/ideas/${encodeURIComponent(oldId)}`, {
              method: 'DELETE'
            }).catch(() => {});
          }
          remoteIdeaIdsByKey.set(key, []);
        }
      }

      lastSyncedAt = new Date();
      setSyncPill('synced', `🟢 서버 실시간 동기화됨 ${formatKstClock(lastSyncedAt)}`);
      return true;
    } catch (_err) {
      setSyncPill('local', '⚪ 로컬 캐시 (서버 미연결)');
      return false;
    } finally {
      pendingUploadKeys.delete(key);
    }
  }

  async function pushAllPicksToServer() {
    setSyncPill('syncing', '🟡 동기화 중...');
    const entriesToPush = [];
    Object.entries(state.picks).forEach(([itemId, rec]) => {
      if (!rec) return;
      ['junghyuk', 'jungwon'].forEach((fId) => {
        const entry = normalizeFounderEntry(rec[fId]);
        if (hasAnyEntryData(entry)) {
          entriesToPush.push({ founderId: fId, itemId, entry });
        }
      });
    });

    if (entriesToPush.length === 0) {
      const pulled = await pullFromServer({ silent: true });
      showToast(pulled ? '업로드할 로컬 평가가 없어 서버 최신 상태를 확인했습니다.' : '저장된 평가가 아직 없습니다.');
      return;
    }

    try {
      const mode = await ensureTransportMode();
      if (!mode) throw new Error('서버 연결 불가');

      if (mode === 'native') {
        const batch = entriesToPush.map((e) => buildServerPickObject(e.founderId, e.itemId, e.entry));
        const res = await fetchJsonWithTimeout(
          `${RELAY_API_BASE}/api/review-picks`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ picks: batch })
          },
          10000
        );
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
      } else {
        for (const item of entriesToPush) {
          const ok = await pushSinglePickToServer(item.founderId, item.itemId, { quiet: true });
          if (!ok) throw new Error('아이디어 릴레이 업로드 중 일부 실패');
        }
      }

      lastSyncedAt = new Date();
      setSyncPill('synced', `🟢 서버 실시간 동기화됨 ${formatKstClock(lastSyncedAt)}`);
      showToast(`☁️ 평가 ${entriesToPush.length}건 서버 업로드 완료!`);
    } catch (_err) {
      setSyncPill('error', '🟡 업로드 지연 · 로컬 보관 중');
      showToast('서버 연결에 실패했습니다. 모든 평가는 브라우저 로컬에 안전 저장되어 있습니다.');
    }
  }

  function scheduleMemoUpload(founderId, itemId) {
    const key = `${founderId}::${itemId}`;
    if (memoDebounceTimers.has(key)) {
      window.clearTimeout(memoDebounceTimers.get(key));
    }
    setSyncPill('syncing', '🟡 저장 대기...');
    const tid = window.setTimeout(() => {
      memoDebounceTimers.delete(key);
      pushSinglePickToServer(founderId, itemId, { quiet: true });
    }, MEMO_DEBOUNCE_MS);
    memoDebounceTimers.set(key, tid);
  }

  /* ==========================================================================
     3-Axis Evaluation & Standard Pick Handlers
     ========================================================================== */

  function setMatrixAxisChoice(itemId, axisField, choice) {
    const fId = state.activeFounder;
    const entry = ensurePickEntry(itemId, fId);
    entry[axisField] = entry[axisField] === choice ? null : choice;
    entry.ts = new Date().toISOString();
    saveState();

    refreshAllEvaluationWidgets();
    updateCounters();
    updateBodyProgressChips();

    const title = allItemTitles.get(itemId) || itemId;
    const axisObj = AXIS_SPECS.find((a) => a.field === axisField);
    const axisName = axisObj ? axisObj.label : axisField;
    const label = entry[axisField] ? CHOICE_BADGES[entry[axisField]] : '선택 해제';
    showToast(`${FOUNDERS[fId].short} · [${title}] ${axisName} → ${label}`);

    pushSinglePickToServer(fId, itemId, { quiet: true });
  }

  function setStandardVerdict(itemId, choice) {
    const fId = state.activeFounder;
    const entry = ensurePickEntry(itemId, fId);
    entry.verdict = entry.verdict === choice ? null : choice;
    entry.ts = new Date().toISOString();
    saveState();

    refreshAllEvaluationWidgets();
    updateCounters();

    const title = allItemTitles.get(itemId) || itemId;
    const label = entry.verdict ? CHOICE_BADGES[entry.verdict] : '판정 해제';
    showToast(`${FOUNDERS[fId].short} · [${title}] → ${label}`);

    pushSinglePickToServer(fId, itemId, { quiet: true });
  }

  function confirmMatrixSfx(itemId, sfxId) {
    const fId = state.activeFounder;
    const entry = ensurePickEntry(itemId, fId);
    const cleanId = String(sfxId || '').trim();
    entry.sfx_pick = cleanId;
    entry.ts = new Date().toISOString();
    saveState();

    refreshAllEvaluationWidgets();
    updateCounters();
    updateBodyProgressChips();

    const title = allItemTitles.get(itemId) || itemId;
    if (cleanId) {
      const sfxObj = sfxById.get(cleanId);
      const sfxLabel = sfxObj ? sfxObj.label : cleanId;
      showToast(`${FOUNDERS[fId].short} · [${title}] 타격음 확정 ✅ → ${sfxLabel}`);
    } else {
      showToast(`${FOUNDERS[fId].short} · [${title}] 기본 내장음으로 복원`);
    }

    pushSinglePickToServer(fId, itemId, { quiet: true });
  }

  function setItemNote(itemId, noteText) {
    const fId = state.activeFounder;
    const entry = ensurePickEntry(itemId, fId);
    entry.note = String(noteText || '').slice(0, 200);
    entry.ts = new Date().toISOString();
    saveState();
    updateBodyProgressChips();
    scheduleMemoUpload(fId, itemId);
  }

  function formatFounder3AxisSummary(founderId, entry) {
    const name = FOUNDERS[founderId].short;
    const parts = AXIS_SPECS.map((ax) => {
      const val = entry[ax.field];
      return `${ax.short}${val ? CHOICE_GLYPHS[val] : '·'}`;
    });
    return `${name}: ${parts.join(' ')}`;
  }

  function buildMatrix3AxisBlock(itemId) {
    const wrap = el('div', {
      className: 'eval-3axis-block',
      'data-3axis-item': itemId
    });

    const summaryStrip = el('div', { className: 'founder-3axis-strip' });
    ['junghyuk', 'jungwon'].forEach((fId) => {
      const pill = el('span', { className: 'founder-3axis-pill mono', 'data-3axis-founder': fId });
      summaryStrip.appendChild(pill);
    });

    const axisRows = el('div', { className: 'axis-rows' });
    AXIS_SPECS.forEach((ax) => {
      const row = el('div', {
        className: 'axis-row',
        'data-axis': ax.field,
        role: 'group',
        'aria-label': ax.aria
      });
      row.appendChild(el('span', { className: 'axis-label' }, ax.label));
      [
        ['ok', '✅ OK'],
        ['polish', '🔧 다듬기'],
        ['replace', '❌ 교체']
      ].forEach(([choice, label]) => {
        const btn = el(
          'button',
          {
            type: 'button',
            className: 'axis-btn',
            'data-axis': ax.field,
            'data-choice': choice,
            'aria-pressed': 'false'
          },
          label
        );
        btn.addEventListener('click', () => setMatrixAxisChoice(itemId, ax.field, choice));
        row.appendChild(btn);
      });
      axisRows.appendChild(row);
    });

    const memoWrap = el('div', { className: 'pick-memo-wrap' });
    const memoInput = el('input', {
      type: 'text',
      className: 'pick-memo-input',
      maxlength: '200',
      placeholder: '한 줄 메모 (예: 모션 좋은데 3타 소리가 가벼움)',
      'aria-label': '기술 평가 한 줄 메모 입력'
    });
    memoInput.addEventListener('input', () => {
      setItemNote(itemId, memoInput.value);
    });
    const partnerMemo = el('div', { className: 'pick-partner-memo', hidden: true });
    memoWrap.append(memoInput, partnerMemo);

    wrap.append(summaryStrip, axisRows, memoWrap);
    syncMatrix3AxisBlock(wrap);
    return wrap;
  }

  function syncMatrix3AxisBlock(block) {
    const itemId = block.getAttribute('data-3axis-item');
    if (!itemId) return;
    const fActive = state.activeFounder;
    const partnerId = fActive === 'junghyuk' ? 'jungwon' : 'junghyuk';
    const activeEntry = getFounderEntry(itemId, fActive);
    const partnerEntry = getFounderEntry(itemId, partnerId);

    block.querySelectorAll('.founder-3axis-pill').forEach((pill) => {
      const fId = pill.getAttribute('data-3axis-founder');
      const ent = getFounderEntry(itemId, fId);
      pill.classList.toggle('is-active-founder', fId === fActive);
      pill.textContent = formatFounder3AxisSummary(fId, ent);
    });

    block.querySelectorAll('.axis-btn').forEach((btn) => {
      const axField = btn.getAttribute('data-axis');
      const ch = btn.getAttribute('data-choice');
      const selected = Boolean(axField && activeEntry[axField] === ch);
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });

    const memoInput = block.querySelector('.pick-memo-input');
    if (memoInput && document.activeElement !== memoInput) {
      memoInput.value = activeEntry.note || '';
    }
    const partnerMemoEl = block.querySelector('.pick-partner-memo');
    if (partnerMemoEl) {
      const pNote = (partnerEntry.note || '').trim();
      if (pNote) {
        partnerMemoEl.hidden = false;
        partnerMemoEl.textContent = `${FOUNDERS[partnerId].short} 메모: ${pNote}`;
      } else {
        partnerMemoEl.hidden = true;
        partnerMemoEl.textContent = '';
      }
    }

    // Sync sibling card SFX confirmation display & dropdown
    const card = block.closest('.matrix-card');
    if (card) {
      syncMatrixCardSfxBar(card, itemId);
    }
  }

  function syncMatrixCardSfxBar(card, itemId) {
    const fActive = state.activeFounder;
    const jhEntry = getFounderEntry(itemId, 'junghyuk');
    const jwEntry = getFounderEntry(itemId, 'jungwon');
    const activeEntry = fActive === 'junghyuk' ? jhEntry : jwEntry;

    const sel = card.querySelector('.card-sfx-select');
    if (sel && document.activeElement !== sel) {
      const desired = activeEntry.sfx_pick || '';
      if (sel.value !== desired) {
        sel.value = desired;
      }
    }

    const confirmBtn = card.querySelector('.card-sfx-confirm-btn');
    if (confirmBtn) {
      const isConfirmed = Boolean(activeEntry.sfx_pick && (!sel || sel.value === activeEntry.sfx_pick));
      confirmBtn.classList.toggle('is-confirmed', isConfirmed);
    }

    const row = card.querySelector('.card-sfx-confirmed-row');
    if (row) {
      clearNode(row);
      const badges = [];
      [
        ['junghyuk', jhEntry],
        ['jungwon', jwEntry]
      ].forEach(([fId, ent]) => {
        if (!ent.sfx_pick) return;
        const sfxObj = sfxById.get(ent.sfx_pick);
        const sfxLabel = sfxObj ? sfxObj.label : ent.sfx_pick;
        const prefix = fId === fActive ? '확정 타격음' : `${FOUNDERS[fId].short} 확정`;
        badges.push(el('span', { className: 'sfx-confirmed-pill mono' }, `${prefix}: ${sfxLabel}`));
      });
      if (badges.length > 0) {
        badges.forEach((b) => row.appendChild(b));
        row.hidden = false;
      } else {
        row.hidden = true;
      }
    }
  }

  function buildPickBlock(itemId) {
    const wrap = el('div', {
      className: 'pick-block',
      'data-pick-item': itemId
    });

    const badges = el('div', { className: 'founder-badges-row' });
    ['junghyuk', 'jungwon'].forEach((fId) => {
      const p = el('span', { className: 'founder-status-pill', 'data-badge-founder': fId });
      badges.appendChild(p);
    });

    const row = el('div', {
      className: 'pick-btn-row',
      role: 'group',
      'aria-label': '선정 판정 버튼'
    });

    [
      ['ok', '✅ OK'],
      ['polish', '🔧 다듬기'],
      ['replace', '❌ 교체']
    ].forEach(([choice, label]) => {
      const btn = el('button', { type: 'button', className: 'pick-btn', 'data-choice': choice }, label);
      btn.addEventListener('click', () => setStandardVerdict(itemId, choice));
      row.appendChild(btn);
    });

    const memoWrap = el('div', { className: 'pick-memo-wrap' });
    const memoInput = el('input', {
      type: 'text',
      className: 'pick-memo-input',
      maxlength: '200',
      placeholder: '한 줄 메모 (선택)',
      'aria-label': '판정 한 줄 메모 입력'
    });
    memoInput.addEventListener('input', () => {
      setItemNote(itemId, memoInput.value);
    });
    const partnerMemo = el('div', { className: 'pick-partner-memo', hidden: true });
    memoWrap.append(memoInput, partnerMemo);

    wrap.append(badges, row, memoWrap);
    syncSinglePickBlock(wrap);
    return wrap;
  }

  function syncSinglePickBlock(block) {
    const itemId = block.getAttribute('data-pick-item');
    if (!itemId) return;
    const fActive = state.activeFounder;
    const partnerId = fActive === 'junghyuk' ? 'jungwon' : 'junghyuk';
    const activeEntry = getFounderEntry(itemId, fActive);
    const partnerEntry = getFounderEntry(itemId, partnerId);

    block.querySelectorAll('.founder-status-pill').forEach((pill) => {
      const fId = pill.getAttribute('data-badge-founder');
      const val = getFounderEntry(itemId, fId).verdict;
      pill.classList.remove('is-ok', 'is-polish', 'is-replace', 'is-adopt', 'is-fix', 'is-hold', 'is-drop');
      if (val) {
        pill.classList.add(`is-${val}`);
        pill.textContent = `${FOUNDERS[fId].short}: ${CHOICE_BADGES[val]}`;
      } else {
        pill.textContent = `${FOUNDERS[fId].short}: 미정`;
      }
    });

    block.querySelectorAll('.pick-btn').forEach((btn) => {
      const ch = btn.getAttribute('data-choice');
      const selected = activeEntry.verdict === ch;
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });

    const memoInput = block.querySelector('.pick-memo-input');
    if (memoInput && document.activeElement !== memoInput) {
      memoInput.value = activeEntry.note || '';
    }
    const partnerMemoEl = block.querySelector('.pick-partner-memo');
    if (partnerMemoEl) {
      const pNote = (partnerEntry.note || '').trim();
      if (pNote) {
        partnerMemoEl.hidden = false;
        partnerMemoEl.textContent = `${FOUNDERS[partnerId].short} 메모: ${pNote}`;
      } else {
        partnerMemoEl.hidden = true;
        partnerMemoEl.textContent = '';
      }
    }
  }

  function refreshAllEvaluationWidgets() {
    document.querySelectorAll('.eval-3axis-block[data-3axis-item]').forEach(syncMatrix3AxisBlock);
    document.querySelectorAll('.pick-block[data-pick-item]').forEach(syncSinglePickBlock);
    document.querySelectorAll('.proc-eval-block[data-proc-item]').forEach(syncProcurementBlock);
    updateProcurementSummary();
    scheduleMobileInboxRender({ allowInterrupt: false });
  }

  function updateCounters() {
    const fId = state.activeFounder;
    let okCnt = 0;
    let polishCnt = 0;
    let replaceCnt = 0;
    let sfxPickCnt = 0;

    Object.entries(state.picks).forEach(([itemId, rec]) => {
      if (!rec) return;
      const ent = normalizeFounderEntry(rec[fId]);
      if (isMatrixItem(itemId)) {
        [ent.m, ent.vfx, ent.s].forEach((val) => {
          if (val === 'ok') okCnt += 1;
          else if (val === 'polish') polishCnt += 1;
          else if (val === 'replace') replaceCnt += 1;
        });
      } else if (ent.verdict) {
        if (ent.verdict === 'ok') okCnt += 1;
        else if (ent.verdict === 'polish') polishCnt += 1;
        else if (ent.verdict === 'replace') replaceCnt += 1;
      }
      if (ent.sfx_pick) sfxPickCnt += 1;
    });

    const elOk = document.getElementById('cnt-ok');
    const elPo = document.getElementById('cnt-polish');
    const elRp = document.getElementById('cnt-replace');
    const elSfx = document.getElementById('cnt-sfx-pick');
    if (elOk) elOk.textContent = String(okCnt);
    if (elPo) elPo.textContent = String(polishCnt);
    if (elRp) elRp.textContent = String(replaceCnt);
    if (elSfx) elSfx.textContent = String(sfxPickCnt);
  }

  function updateBodyProgressChips() {
    const fId = state.activeFounder;
    const perBodyFallback = matrixClips.length > 0 ? Math.round(matrixClips.length / Math.max(1, matrixBodies.length)) : 24;
    matrixBodies.forEach((body) => {
      const chip = document.querySelector(`[data-body-progress="${body.id}"]`);
      if (!chip) return;
      const bodyClips = matrixClips.filter((c) => c.body_id === body.id);
      const total = bodyClips.length || perBodyFallback;
      let picked = 0;
      bodyClips.forEach((c) => {
        const ent = getFounderEntry(c.id, fId);
        if (hasAnyEntryData(ent)) picked += 1;
      });
      chip.textContent = `${total}종 · 소리 ON · ${picked}/${total}`;
    });
  }

  function syncFounderSwitchers() {
    document.querySelectorAll('.founder-btn[data-founder]').forEach((btn) => {
      const isAct = btn.getAttribute('data-founder') === state.activeFounder;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
    });
    document.querySelectorAll('#comment-author-chips .chip-btn').forEach((btn) => {
      const isAct = btn.getAttribute('data-comment-founder') === state.activeFounder;
      btn.classList.toggle('is-selected', isAct);
    });
    document.querySelectorAll('.inbox-founder-btn[data-inbox-founder]').forEach((btn) => {
      const isAct = btn.getAttribute('data-inbox-founder') === state.activeFounder;
      btn.classList.toggle('is-active', isAct);
      btn.setAttribute('aria-pressed', isAct ? 'true' : 'false');
    });
    refreshAllEvaluationWidgets();
    updateCounters();
    updateBodyProgressChips();
  }

  function buildExportPayload() {
    const entries = [];
    Object.entries(state.picks).forEach(([id, rec]) => {
      if (!rec) return;
      const jh = normalizeFounderEntry(rec.junghyuk);
      const jw = normalizeFounderEntry(rec.jungwon);
      if (!hasAnyEntryData(jh) && !hasAnyEntryData(jw)) return;
      entries.push({
        id,
        title: allItemTitles.get(id) || id,
        is_matrix: isMatrixItem(id),
        junghyuk: jh,
        jungwon: jw
      });
    });
    return {
      schema_version: 2,
      exported_at: new Date().toISOString(),
      active_reviewer: FOUNDERS[state.activeFounder].full,
      global_volume_pct: Math.round(state.volume * 100),
      total_reviewed_items: entries.length,
      picks: entries,
      comments: state.comments
    };
  }

  function formatEntryMarkdownLine(itemTitle, founderShort, ent, isMatrix) {
    if (isMatrix) {
      const mTxt = ent.m ? CHOICE_LABELS[ent.m] : '미정';
      const vfxTxt = ent.vfx ? CHOICE_LABELS[ent.vfx] : '미정';
      const sBase = ent.s ? CHOICE_LABELS[ent.s] : '미정';
      const sTxt = ent.sfx_pick ? `${sBase}(확정: ${ent.sfx_pick})` : sBase;
      const noteTxt = ent.note && ent.note.trim() ? ` — 메모: ${ent.note.trim()}` : '';
      return `- [ ] [${itemTitle}] (${founderShort}) 모션:${mTxt} | VFX:${vfxTxt} | 소리:${sTxt}${noteTxt}`;
    }
    const vTxt = ent.verdict ? CHOICE_LABELS[ent.verdict] : '미정';
    const noteTxt = ent.note && ent.note.trim() ? ` — 메모: ${ent.note.trim()}` : '';
    return `- [ ] [${itemTitle}] (${founderShort}) 판정:${vTxt}${noteTxt}`;
  }

  function formatPicksMarkdown() {
    const payload = buildExportPayload();
    const lines = [
      `# BioForge × HeroCraft 3축 시사 · 선정 결과 (${new Date().toLocaleString('ko-KR')})`,
      ''
    ];

    const replaceLines = [];
    const polishLines = [];
    const sfxConfirmedLines = [];
    const okLines = [];
    const procLines = [];

    payload.picks.forEach((p) => {
      ['junghyuk', 'jungwon'].forEach((fId) => {
        const ent = p[fId];
        if (!hasAnyEntryData(ent)) return;
        const fShort = FOUNDERS[fId].short;

        if (ent.proc || String(p.id || '').startsWith('proc_') || procurementById.has(p.id)) {
          const itemObj = procurementById.get(p.id);
          const priceTxt = itemObj ? ` (${itemObj.price_display || `$${Number(itemObj.price_usd || 0).toFixed(2)}`})` : '';
          const procTxt = ent.proc ? PROC_CHOICE_BADGES[ent.proc] : '메모';
          const noteTxt = ent.note && ent.note.trim() ? ` — 메모: ${ent.note.trim()}` : '';
          procLines.push(`- [ ] [${p.title}]${priceTxt} (${fShort}) 결재: ${procTxt}${noteTxt}`);
          return;
        }

        const line = formatEntryMarkdownLine(p.title, fShort, ent, p.is_matrix);

        if (ent.sfx_pick) {
          const sfxObj = sfxById.get(ent.sfx_pick);
          const sfxLabel = sfxObj ? sfxObj.label : ent.sfx_pick;
          sfxConfirmedLines.push(
            `- [ ] [${p.title}] (${fShort}) 확정 타격음: \`${ent.sfx_pick}\` (${sfxLabel})${ent.note ? ` — 메모: ${ent.note}` : ''}`
          );
        }

        const vals = p.is_matrix ? [ent.m, ent.vfx, ent.s] : [ent.verdict];
        if (vals.includes('replace')) {
          replaceLines.push(line);
        } else if (vals.includes('polish') || (ent.note && ent.note.trim() && !vals.includes('ok'))) {
          polishLines.push(line);
        } else if (vals.includes('ok')) {
          okLines.push(line);
        }
      });
    });

    if (
      replaceLines.length === 0 &&
      polishLines.length === 0 &&
      sfxConfirmedLines.length === 0 &&
      okLines.length === 0 &&
      procLines.length === 0
    ) {
      lines.push('- 아직 선정 판정이 기록되지 않았습니다.');
    } else {
      if (replaceLines.length > 0) {
        lines.push('## [❌ 교체]', ...replaceLines, '');
      }
      if (polishLines.length > 0) {
        lines.push('## [🔧 다듬기]', ...polishLines, '');
      }
      if (sfxConfirmedLines.length > 0) {
        lines.push('## [🔊 확정 교체음]', ...sfxConfirmedLines, '');
      }
      if (procLines.length > 0) {
        lines.push('## [🛒 에셋 구매 결재]', ...procLines, '');
      }
      if (okLines.length > 0) {
        lines.push('## [✅ OK]', ...okLines, '');
      }
    }

    if (payload.comments.length > 0) {
      lines.push('## 공동창업자 코멘트');
      payload.comments.slice(0, 20).forEach((c) => {
        lines.push(`- [${c.topic}] ${c.author} (${c.time}): ${c.text}`);
      });
    }
    return lines.join('\n').trimEnd();
  }

  /* ==========================================================================
     Workspace 1: 3-Body x 3-Weapon x 8-Command Matrix + Live SFX Swap
     ========================================================================== */

  function renderKeycaps(container, keycaps) {
    const tokens = Array.isArray(keycaps)
      ? keycaps
      : String(keycaps || '')
          .split(/\s+/)
          .filter(Boolean);

    tokens.forEach((tok) => {
      const t = String(tok).trim();
      if (!t) return;
      if (t === '·' || t === '.') {
        container.appendChild(el('span', { className: 'key-sep', 'aria-hidden': 'true' }, '·'));
      } else if (t === '+' || t === '→' || t === '->') {
        container.appendChild(
          el('span', { className: 'key-op', 'aria-hidden': 'true' }, t === '->' ? '→' : t)
        );
      } else {
        container.appendChild(el('kbd', { className: 'keycap' }, t));
      }
    });
  }

  function formatClipTelemetry(clip, weaponLabel) {
    const parts = [];
    if (clip.hits_landed !== undefined && clip.hits_landed !== null) {
      parts.push(`${clip.hits_landed}타 적중`);
    }
    if (clip.total_damage !== undefined && clip.total_damage !== null) {
      parts.push(`${Number(clip.total_damage).toFixed(1)} DMG`);
    }
    const timingParts = [];
    if (clip.first_whoosh_ms !== undefined && clip.first_whoosh_ms !== null) {
      timingParts.push(`스윙 ${clip.first_whoosh_ms}ms`);
    }
    const hitList = getClipHitTimestamps(clip);
    if (hitList.length > 0) {
      timingParts.push(`타격 ${hitList.join('/')}ms`);
    }
    if (timingParts.length > 0) parts.push(timingParts.join(' / '));
    if (clip.sfx_material) parts.push(clip.sfx_material);
    if (parts.length === 0 && weaponLabel) parts.push(weaponLabel);
    return parts.join(' · ');
  }

  function populateCardSfxSelect(selectEl) {
    if (!selectEl) return;
    clearNode(selectEl);
    selectEl.appendChild(el('option', { value: '' }, '[기본 내장음 (MP4 원본)]'));

    const combatSfx = sfxItems.filter((it) => it.category !== 'bgm');
    const order = ['snap', 'slash', 'thud', 'whoosh', 'guard', 'reaction'];
    const groups = new Map();
    combatSfx.forEach((it) => {
      const cat = it.category || 'snap';
      if (!groups.has(cat)) groups.set(cat, []);
      groups.get(cat).push(it);
    });

    order.forEach((cat) => {
      const list = groups.get(cat);
      if (!list || list.length === 0) return;
      const og = el('optgroup', { label: SFX_CAT_LABELS[cat] || cat });
      list.forEach((it) => {
        const dur = Number(it.duration_sec || 0).toFixed(2);
        og.appendChild(el('option', { value: it.id }, `${it.label} (${dur}s)`));
      });
      selectEl.appendChild(og);
    });
  }

  function renderMatrixBodyTabs() {
    const wrap = document.getElementById('matrix-body-tabs');
    if (!wrap) return;
    clearNode(wrap);

    const perBodyFallback = matrixClips.length > 0 ? Math.round(matrixClips.length / Math.max(1, matrixBodies.length)) : 24;
    matrixBodies.forEach((body) => {
      const isAct = body.id === activeBodyId;
      const btn = el('button', {
        type: 'button',
        className: isAct ? 'body-tab-btn is-active' : 'body-tab-btn',
        'data-body-id': body.id,
        role: 'tab',
        'aria-selected': isAct ? 'true' : 'false'
      });

      const top = el('span', { className: 'body-tab-top' });
      top.append(
        el('strong', { className: 'body-tab-title' }, body.tab_label),
        el('span', { className: 'body-progress-chip mono', 'data-body-progress': body.id }, `${perBodyFallback}종 · 소리 ON · 0/${perBodyFallback}`)
      );
      const sub = el('span', { className: 'body-tab-sub' }, body.tab_sub);
      btn.append(top, sub);

      btn.addEventListener('click', () => {
        if (activeBodyId === body.id) return;
        activeBodyId = body.id;
        if (activeSoundVideo && activeSoundVideo.closest('#matrix-cards-grid')) {
          stopAllVideoSound(null);
        }
        renderMatrixBodyTabs();
        renderMatrixWeaponTabs();
        renderMatrixGrid();
        updateBodyProgressChips();
      });

      wrap.appendChild(btn);
    });
    updateBodyProgressChips();
  }

  function renderMatrixWeaponTabs() {
    const wrap = document.getElementById('matrix-weapon-tabs');
    if (!wrap) return;
    clearNode(wrap);

    const bodyClipCount = matrixClips.filter((c) => c.body_id === activeBodyId).length || 24;
    const tabs = [
      ...matrixWeapons.map((w) => ({ id: w.id, label: w.label })),
      { id: 'all', label: `전체 무기 (${bodyClipCount})` }
    ];

    tabs.forEach((tab) => {
      const isAct = tab.id === activeWeaponId;
      const btn = el(
        'button',
        {
          type: 'button',
          className: isAct ? 'filter-tab is-active' : 'filter-tab',
          'data-weapon-id': tab.id,
          role: 'tab',
          'aria-selected': isAct ? 'true' : 'false'
        },
        tab.label
      );
      btn.addEventListener('click', () => {
        if (activeWeaponId === tab.id) return;
        activeWeaponId = tab.id;
        if (activeSoundVideo && activeSoundVideo.closest('#matrix-cards-grid')) {
          stopAllVideoSound(null);
        }
        renderMatrixWeaponTabs();
        renderMatrixGrid();
      });
      wrap.appendChild(btn);
    });
  }

  function buildMatrixCard(clip) {
    const weaponObj = matrixWeapons.find((w) => w.id === clip.weapon_id);
    const weaponLabel = weaponObj ? weaponObj.label : clip.weapon_id;
    const hasAudio = clip.has_audio_aac !== false;
    const defaultBadge = hasAudio ? '🔊 타격음 포함' : '🔇 오디오 대기';

    const card = el('article', {
      className: 'matrix-card',
      'data-matrix-id': clip.id
    });

    // Top Keycap Header Bar (Consistent min-height for 3-col desktop alignment)
    const head = el('div', { className: 'matrix-card-head' });
    const keyGroup = el('div', { className: 'keycap-group' });
    renderKeycaps(keyGroup, clip.keycaps);
    if (clip.cmd_role) {
      keyGroup.appendChild(el('span', { className: 'cmd-role-pill' }, clip.cmd_role));
    }

    const soundBadge = el(
      'span',
      {
        className: hasAudio ? 'sound-status-badge mono' : 'sound-status-badge is-no-audio mono'
      },
      defaultBadge
    );
    head.append(keyGroup, soundBadge);

    // Interactive Sound-ON Video Stage
    const stage = el('div', { className: 'sound-video-stage matrix-video-wrap' });
    const videoAttrs = {
      className: 'matrix-video',
      loop: '',
      muted: '',
      playsinline: '',
      preload: 'metadata',
      'aria-label': `${clip.title_ko || clip.cmd_role || clip.id} 소리 ON 시사 영상`
    };
    if (clip.poster || clip.poster_path) {
      videoAttrs.poster = normalizeHref(clip.poster || clip.poster_path);
    }
    const video = el('video', videoAttrs);
    const src = el('source', {
      src: normalizeHref(clip.video_path || clip.video),
      type: 'video/mp4'
    });
    video.appendChild(src);

    const hoverHint = el('span', { className: 'video-hover-hint mono', 'aria-hidden': 'true' }, '클릭 → 타격음 ON 🔊');

    const fallback = el('div', { className: 'video-fallback-overlay', hidden: true });
    fallback.append(
      el('span', { className: 'mono' }, 'MATRIX CLIP PENDING'),
      el('strong', {}, `${String(clip.video_path || clip.id).split('/').pop()} 클립 동기화 중`),
      el('span', {}, '매트릭스 렌더링 완료 후 새로고침하면 즉시 재생됩니다.')
    );

    const markMissing = () => {
      fallback.hidden = false;
    };
    src.addEventListener('error', markMissing);
    video.addEventListener('error', markMissing);
    video.addEventListener('loadeddata', () => {
      fallback.hidden = true;
    });

    stage.append(video, hoverHint, fallback);

    // Dedicated Transport Control Bar directly below Video (Sound ON + Mute + 0.5x Slow-Mo)
    const controlBar = el('div', { className: 'video-control-bar' });
    const soundBtn = el('button', { type: 'button', className: 'video-sound-cta' }, '▶ 소리 켜고 재생');
    const muteBtn = el('button', { type: 'button', className: 'video-mute-cta', hidden: true }, '🔇 음소거');
    const slowmoBtn = el('button', { type: 'button', className: 'video-slowmo-btn mono', 'aria-pressed': 'false' }, '🐢 0.5x 슬로모');
    controlBar.append(soundBtn, muteBtn, slowmoBtn);

    // Body: 1-line title + telemetry + Live SFX Swap Bar + 3-Axis Evaluation Block
    const body = el('div', { className: 'matrix-card-body' });
    const titleRow = el('div', { className: 'matrix-title-row' });
    const titleText = clip.title_ko || `${clip.cmd_role || clip.cmd_id}`;
    titleRow.append(
      el('h3', { className: 'matrix-card-title', title: titleText }, titleText),
      el('span', { className: 'matrix-weapon-tag mono' }, weaponLabel)
    );

    const telemetry = formatClipTelemetry(clip, weaponLabel);

    // Live In-Card SFX Audition Swap Bar
    const sfxBar = el('div', { className: 'card-sfx-bar' });
    const sfxTop = el('div', { className: 'card-sfx-top' });
    const sfxLabel = el('label', { className: 'card-sfx-label mono' }, '🔊 소리 교체:');
    const sfxSelect = el('select', {
      className: 'card-sfx-select',
      'aria-label': `${titleText} 타격음 교체 선택`
    });
    populateCardSfxSelect(sfxSelect);
    sfxTop.append(sfxLabel, sfxSelect);

    const sfxActions = el('div', { className: 'card-sfx-actions' });
    const auditionBtn = el('button', { type: 'button', className: 'card-sfx-play-btn' }, '▶ 이 소리로 재생');
    const confirmBtn = el('button', { type: 'button', className: 'card-sfx-confirm-btn' }, '확정 ✅');
    confirmBtn.addEventListener('click', () => {
      confirmMatrixSfx(clip.id, sfxSelect.value);
    });
    sfxActions.append(auditionBtn, confirmBtn);

    const confirmedRow = el('div', { className: 'card-sfx-confirmed-row', hidden: true });
    sfxBar.append(sfxTop, sfxActions, confirmedRow);

    body.append(
      titleRow,
      el('div', { className: 'matrix-telemetry mono', title: telemetry }, telemetry),
      sfxBar,
      buildMatrix3AxisBlock(clip.id)
    );

    card.append(head, stage, controlBar, body);
    syncMatrixCardSfxBar(card, clip.id);

    bindSoundVideoStage({
      cardEl: card,
      stageEl: stage,
      videoEl: video,
      soundBtn,
      muteBtn,
      slowmoBtn,
      sfxSelect,
      auditionBtn,
      clip,
      badgeEl: soundBadge,
      defaultBadgeText: defaultBadge
    });

    return card;
  }

  function renderMatrixGrid() {
    const grid = document.getElementById('matrix-cards-grid');
    if (!grid) return;
    clearNode(grid);

    if (!Array.isArray(matrixClips) || matrixClips.length === 0) {
      grid.appendChild(
        el(
          'p',
          { className: 'loading-placeholder mono' },
          'move_matrix.json 동기화 대기 중 — 체형 × 무기 × 커맨드 매트릭스 생성 완료 후 새로고침하세요.'
        )
      );
      return;
    }

    const weaponRank = new Map(matrixWeapons.map((w, idx) => [w.id, idx]));
    const filtered = matrixClips
      .filter(
        (c) =>
          c.body_id === activeBodyId &&
          (activeWeaponId === 'all' || c.weapon_id === activeWeaponId)
      )
      .slice()
      .sort((a, b) => {
        const wa = weaponRank.has(a.weapon_id) ? weaponRank.get(a.weapon_id) : 99;
        const wb = weaponRank.has(b.weapon_id) ? weaponRank.get(b.weapon_id) : 99;
        if (wa !== wb) return wa - wb;
        return Number(a.slot_order || 0) - Number(b.slot_order || 0);
      });

    if (filtered.length === 0) {
      grid.appendChild(
        el('p', { className: 'loading-placeholder mono' }, '선택한 체형/무기 조합의 커맨드 클립이 없습니다.')
      );
      return;
    }

    filtered.forEach((clip) => {
      grid.appendChild(buildMatrixCard(clip));
    });
  }

  /* ==========================================================================
     Workspace 2: Unified Candidates (7 Motions + 4 VFX) with Sound-ON + 0.5x
     ========================================================================== */

  function buildVideoReviewCard(item, showCategoryBadge) {
    const stInfo = DEFAULT_STATUS_MAP[item.default_status] || DEFAULT_STATUS_MAP.pending;
    const defaultBadge = item.has_audio_aac === false ? '🔇 오디오 대기' : '🔊 타격음 포함';

    const card = el('article', {
      className: `media-review-card ${stInfo.cardCls}`,
      'data-media-id': item.id
    });

    const stage = el('div', { className: 'media-shell is-16x9 sound-video-stage' });
    const video = el('video', {
      className: 'review-video',
      loop: '',
      muted: '',
      playsinline: '',
      preload: 'metadata',
      poster: normalizeHref(item.poster || '../../assets/clips/studio_after_3s.jpg'),
      'aria-label': item.title
    });
    const src = el('source', { src: normalizeHref(item.video), type: 'video/mp4' });
    video.appendChild(src);

    const hoverHint = el('span', { className: 'video-hover-hint mono', 'aria-hidden': 'true' }, '클릭 → 타격음 ON 🔊');

    const fallback = el('div', { className: 'video-fallback-overlay', hidden: true });
    fallback.append(
      el('span', { className: 'mono' }, 'CLIP SYNC PENDING'),
      el('strong', {}, `${String(item.video || '').split('/').pop()} 클립 녹화 동기화 대기 중`),
      el('span', {}, '녹화 완료 후 클릭 시 타격음과 함께 재생됩니다.')
    );

    const markMissing = () => {
      fallback.hidden = false;
    };
    src.addEventListener('error', markMissing);
    video.addEventListener('error', markMissing);
    video.addEventListener('loadeddata', () => {
      fallback.hidden = true;
    });

    stage.append(video, hoverHint, fallback);

    const controlBar = el('div', { className: 'video-control-bar' });
    const soundBtn = el('button', { type: 'button', className: 'video-sound-cta' }, '▶ 소리 켜고 재생');
    const muteBtn = el('button', { type: 'button', className: 'video-mute-cta', hidden: true }, '🔇 음소거');
    const slowmoBtn = el('button', { type: 'button', className: 'video-slowmo-btn mono', 'aria-pressed': 'false' }, '🐢 0.5x 슬로모');
    controlBar.append(soundBtn, muteBtn, slowmoBtn);

    const body = el('div', { className: 'media-card-body' });
    const head = el('div', { className: 'media-card-head' });
    const headBadges = el('div', { className: 'media-card-head-badges' });
    const soundBadge = el('span', { className: 'sound-status-badge mono' }, defaultBadge);
    headBadges.append(
      soundBadge,
      el('span', { className: `status-badge ${stInfo.cls}` }, stInfo.label)
    );
    head.append(el('h3', { className: 'media-card-title' }, item.title), headBadges);

    const metaRow = el('div', { className: 'media-meta-row mono' });
    if (showCategoryBadge && item.category_label) {
      metaRow.appendChild(el('span', { className: 'dur-badge' }, item.category_label));
    } else if (item.badge) {
      metaRow.appendChild(el('span', { className: 'dur-badge' }, item.badge));
    }
    metaRow.appendChild(
      el('span', { className: 'source-tag' }, `${item.source || ''} · ${item.license || 'CC0 1.0'}`)
    );
    if (item.ref_url) {
      metaRow.appendChild(
        el(
          'a',
          {
            className: 'sha-link',
            href: item.ref_url,
            target: '_blank',
            rel: 'noopener'
          },
          item.ref_label || '원본 팩 ↗'
        )
      );
    }

    body.append(
      head,
      metaRow,
      el('p', { className: 'media-card-summary' }, item.summary || ''),
      buildPickBlock(item.id)
    );
    card.append(stage, controlBar, body);

    bindSoundVideoStage({
      cardEl: card,
      stageEl: stage,
      videoEl: video,
      soundBtn,
      muteBtn,
      slowmoBtn,
      badgeEl: soundBadge,
      defaultBadgeText: defaultBadge
    });

    return card;
  }

  function renderMotionBoard() {
    const grid = document.getElementById('motion-cards-grid');
    if (!grid || !reviewDeck || !Array.isArray(reviewDeck.motions)) return;
    clearNode(grid);

    const list =
      activeMotionCat === 'all'
        ? reviewDeck.motions
        : reviewDeck.motions.filter(
            (m) => Array.isArray(m.categories) && m.categories.includes(activeMotionCat)
          );

    list.forEach((m) => grid.appendChild(buildVideoReviewCard(m, true)));
  }

  function renderVfxBoard() {
    const grid = document.getElementById('vfx-cards-grid');
    if (!grid || !reviewDeck || !Array.isArray(reviewDeck.vfx)) return;
    clearNode(grid);
    reviewDeck.vfx.forEach((v) => grid.appendChild(buildVideoReviewCard(v, false)));
  }

  function setupCandidatesPreviewToggle() {
    const btn = document.getElementById('btn-candidates-play-toggle');
    const wrap = document.getElementById('board-candidates');
    if (!btn || !wrap) return;

    const sync = () => {
      btn.setAttribute('aria-pressed', candidatesSilentPreviewOn ? 'true' : 'false');
      btn.classList.toggle('is-paused', candidatesSilentPreviewOn);
      btn.textContent = candidatesSilentPreviewOn ? '■ 무음 전체 일시정지' : '▶ 무음 전체 미리보기';
      wrap.querySelectorAll('video').forEach((v) => {
        if (activeSoundVideo === v) return;
        if (candidatesSilentPreviewOn) {
          v.muted = true;
          v.play().catch(() => {});
        } else {
          v.pause();
        }
      });
    };

    btn.addEventListener('click', () => {
      candidatesSilentPreviewOn = !candidatesSilentPreviewOn;
      sync();
    });
    sync();
  }

  /* ==========================================================================
     Workspace 3: 10s Combat (Sound-ON + 0.5x) + Lightbox + Equal Co-Founders Comments
     ========================================================================== */

  function renderCommentsList() {
    const listEl = document.getElementById('review-comment-list');
    if (!listEl) return;
    clearNode(listEl);
    if (state.comments.length === 0) {
      const li = el('li', { className: 'idea-item' });
      li.appendChild(
        el(
          'p',
          { className: 'idea-item-text' },
          '아직 기록된 검수 코멘트가 없습니다. 임정혁 · 우정원 공동창업자 메모를 남겨주세요.'
        )
      );
      listEl.appendChild(li);
      return;
    }
    state.comments.slice(0, 30).forEach((c) => {
      const li = el('li', { className: 'idea-item' });
      const meta = el('div', { className: 'idea-item-meta mono' });
      meta.append(
        el('strong', {}, c.author),
        document.createTextNode(' · '),
        el('span', {}, c.topic),
        document.createTextNode(' · '),
        el('span', {}, c.time)
      );
      li.append(meta, el('p', { className: 'idea-item-text' }, c.text));
      listEl.appendChild(li);
    });
  }

  function setupBoard3Polish() {
    document.querySelectorAll('.pick-widget-host[data-pick-host]').forEach((host) => {
      const id = host.getAttribute('data-pick-host');
      if (!id) return;
      clearNode(host);
      host.appendChild(buildPickBlock(id));
    });

    const c10Wrap = document.getElementById('featured-combat-wrap');
    const c10Stage = document.getElementById('combat-10s-stage');
    const c10 = document.getElementById('combat-10s-video');
    const c10SoundBtn = document.getElementById('btn-combat10-sound');
    const c10MuteBtn = document.getElementById('btn-combat10-mute');
    const c10SlowmoBtn = document.getElementById('btn-combat10-slowmo');
    const c10Badge = document.getElementById('combat-10s-sound-badge');
    const c10Fallback = document.getElementById('combat-10s-fallback');

    if (c10) {
      const srcEl = c10.querySelector('source');
      const onErr = () => {
        if (c10Fallback) c10Fallback.hidden = false;
      };
      if (srcEl) srcEl.addEventListener('error', onErr);
      c10.addEventListener('error', onErr);
      c10.addEventListener('loadeddata', () => {
        if (c10Fallback) c10Fallback.hidden = true;
      });

      bindSoundVideoStage({
        cardEl: c10Wrap,
        stageEl: c10Stage,
        videoEl: c10,
        soundBtn: c10SoundBtn,
        muteBtn: c10MuteBtn,
        slowmoBtn: c10SlowmoBtn,
        badgeEl: c10Badge,
        defaultBadgeText: '🔊 실전투 타격음 포함'
      });
    }

    // Native <dialog> 1080p still lightbox
    const dlg = document.getElementById('review-lightbox');
    const lbImg = document.getElementById('review-lb-img');
    const lbTitle = document.getElementById('review-lb-title');
    const lbCaption = document.getElementById('review-lb-caption');
    const lbClose = document.getElementById('review-lb-close');

    document.querySelectorAll('[data-zoom-src]').forEach((trigger) => {
      trigger.addEventListener('click', () => {
        if (!dlg || !lbImg) return;
        lbImg.src = trigger.getAttribute('data-zoom-src') || '';
        if (lbTitle) lbTitle.textContent = trigger.getAttribute('data-zoom-title') || '원본 보기';
        if (lbCaption) lbCaption.textContent = trigger.getAttribute('data-zoom-caption') || '';
        if (typeof dlg.showModal === 'function') dlg.showModal();
      });
    });

    if (lbClose && dlg) {
      lbClose.addEventListener('click', () => dlg.close());
      dlg.addEventListener('click', (ev) => {
        if (ev.target === dlg) dlg.close();
      });
    }

    // Equal Co-Founders Comment Recorder (#comment-form -> POST /api/ideas review_comment)
    const form = document.getElementById('comment-form');
    const textarea = document.getElementById('review-comment-input');
    const feedback = document.getElementById('comment-feedback');
    const copyBtn = document.getElementById('btn-copy-comments');
    const bridgeBtn = document.getElementById('btn-send-bridge');

    const initialTopicBtn = document.querySelector('#comment-topic-chips .chip-btn.is-selected');
    let selectedTopic =
      (initialTopicBtn && initialTopicBtn.getAttribute('data-topic')) || '기술 매트릭스';

    document.querySelectorAll('#comment-author-chips .chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        const fId = btn.getAttribute('data-comment-founder');
        if (fId === 'junghyuk' || fId === 'jungwon') {
          state.activeFounder = fId;
          saveState();
          syncFounderSwitchers();
        }
      });
    });

    document.querySelectorAll('#comment-topic-chips .chip-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedTopic = btn.getAttribute('data-topic') || '기술 매트릭스';
        document
          .querySelectorAll('#comment-topic-chips .chip-btn')
          .forEach((b) => b.classList.toggle('is-selected', b === btn));
      });
    });

    const setFeedback = (tone, msg) => {
      if (!feedback) return;
      feedback.classList.remove('is-ok', 'is-warn', 'is-err');
      if (tone) feedback.classList.add(`is-${tone}`);
      feedback.textContent = msg;
    };

    const addCommentLocal = (text) => {
      const entry = {
        id: `cm-${Date.now()}`,
        author: FOUNDERS[state.activeFounder].full,
        topic: selectedTopic,
        text,
        time: new Date().toLocaleString('ko-KR', { hour12: false })
      };
      state.comments.unshift(entry);
      state.comments = state.comments.slice(0, 60);
      saveState();
      renderCommentsList();
      return entry;
    };

    if (textarea && form) {
      textarea.addEventListener('keydown', (ev) => {
        if ((ev.ctrlKey || ev.metaKey) && ev.key === 'Enter') {
          ev.preventDefault();
          form.requestSubmit();
        }
      });
    }

    if (form) {
      form.addEventListener('submit', async (ev) => {
        ev.preventDefault();
        const text = (textarea && textarea.value.trim()) || '';
        if (!text) {
          setFeedback('err', '코멘트 내용을 입력해주세요.');
          return;
        }
        const sender = FOUNDERS[state.activeFounder].full;
        addCommentLocal(text);
        if (textarea) textarea.value = '';
        setFeedback('', '공유 서버(review_comment)로 전송 중…');

        try {
          const res = await fetchJsonWithTimeout(`${RELAY_API_BASE}/api/ideas`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              author: sender,
              category: 'review_comment',
              text: `[${selectedTopic}] ${text}`
            })
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          setFeedback('ok', '공유 릴레이 서버(review_comment)에 기록 완료!');
        } catch (_err) {
          setFeedback('warn', '로컬 검수 기록함에 저장했습니다 (서버 미연결 — 추후 복사 가능).');
        }
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const md = formatPicksMarkdown();
        const ok = await copyText(md);
        setFeedback(ok ? 'ok' : 'warn', ok ? '3축 선정 결과 + 코멘트를 클립보드에 복사했습니다.' : '복사에 실패했습니다.');
      });
    }

    if (bridgeBtn) {
      bridgeBtn.addEventListener('click', async () => {
        const text = (textarea && textarea.value.trim()) || '';
        const bodyText = text || formatPicksMarkdown();
        const sender = FOUNDERS[state.activeFounder].full;
        setFeedback('', '브릿지 전송 중…');
        const isLocal =
          window.location.hostname === '127.0.0.1' || window.location.hostname === 'localhost';
        try {
          if (isLocal) {
            const res = await fetch('/api/dispatch', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                prompt: `[시사·선정실 · ${selectedTopic}] ${bodyText}`,
                sender,
                dispatch_mode: 'inbox'
              })
            });
            if (!res.ok) throw new Error(`HTTP ${res.status}`);
            if (text) {
              addCommentLocal(text);
              if (textarea) textarea.value = '';
            }
            setFeedback('ok', '로컬 브릿지(/api/dispatch)로 전송 완료!');
            return;
          }
          const res = await fetchJsonWithTimeout(`${RELAY_API_BASE}/api/ideas`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              author: sender,
              category: 'review_comment',
              text: `[${selectedTopic}] ${bodyText}`
            })
          });
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          if (text) {
            addCommentLocal(text);
            if (textarea) textarea.value = '';
          }
          setFeedback('ok', '공유 릴레이 서버로 전송 완료!');
        } catch (_err) {
          if (text) {
            addCommentLocal(text);
            if (textarea) textarea.value = '';
          }
          setFeedback('warn', '브릿지 미연결 — 브라우저 로컬에 안전 저장했습니다 (복사 버튼으로 전달 가능).');
        }
      });
    }

    renderCommentsList();
  }

  /* ==========================================================================
     Workspace 4: Daily PatchNoteReel3Split Screening (Separate from BioForge Media)
     ========================================================================== */

  function selectActiveReel(idx) {
    if (!Array.isArray(reelsItems) || reelsItems.length === 0) return;
    const clampedIdx = Math.max(0, Math.min(reelsItems.length - 1, idx));
    activeReelIndex = clampedIdx;
    const item = reelsItems[clampedIdx];

    document.querySelectorAll('#reels-selector-bar .filter-tab').forEach((btn, i) => {
      const act = i === clampedIdx;
      btn.classList.toggle('is-active', act);
      btn.setAttribute('aria-selected', act ? 'true' : 'false');
    });

    const video = document.getElementById('review-reel-video');
    const titleEl = document.getElementById('review-reel-title');
    const specEl = document.getElementById('review-reel-spec');
    const summaryEl = document.getElementById('review-reel-summary');
    const captionEl = document.getElementById('review-reel-caption');
    const figIdEl = document.getElementById('review-reel-fig-id');
    const shortBadgeEl = document.getElementById('review-reel-badge-short');
    const pickHost = document.getElementById('review-reel-pick-host');
    const playLabel = document.getElementById('review-reel-play-label');
    const reelFallback = document.getElementById('review-reel-fallback');

    if (video) {
      try {
        video.pause();
      } catch (_err) {
        // ignore
      }
      if (reelFallback) reelFallback.hidden = true;
      const nextSrc = normalizeHref(item.video || item.video_path || 'assets/reels/pilot_01_combat_xray_30s.mp4');
      const nextPoster = normalizeHref(item.poster || item.thumb_path || item.poster_path || 'assets/reels/pilot_01_combat_xray_30s.jpg');
      video.poster = nextPoster;
      const srcNode = video.querySelector('source');
      if (srcNode) {
        if (srcNode.getAttribute('src') !== nextSrc) {
          srcNode.setAttribute('src', nextSrc);
          video.load();
        }
      } else {
        video.src = nextSrc;
      }
      if (playLabel) playLabel.textContent = '▶ 음성 켜고 미리보기';
    }

    if (figIdEl) {
      const badge = item.series_badge || 'PATCH NOTE 3-SPLIT';
      figIdEl.textContent = `REMOTION v2 // ${badge} · 1080×1920 9:16`;
    }
    if (shortBadgeEl) {
      const isPatchSplit = item.template === 'PatchNoteReel3Split' || item.composition_id === 'PatchNoteReel3Split';
      shortBadgeEl.textContent = isPatchSplit ? 'PATCH 3-SPLIT' : (item.rfc || 'REEL');
    }
    if (titleEl && item.title) titleEl.textContent = item.title;
    if (specEl && item.spec) specEl.textContent = item.spec;
    if (summaryEl) summaryEl.textContent = item.subtitle || item.summary || '';
    if (captionEl) {
      const fullCap = [item.copyable_caption || item.caption || '', item.hashtags_line || ''].filter(Boolean).join('\n\n');
      captionEl.textContent = fullCap;
    }
    if (pickHost && item.id) {
      allItemTitles.set(item.id, item.title || item.id);
      pickHost.setAttribute('data-pick-host', item.id);
      clearNode(pickHost);
      pickHost.appendChild(buildPickBlock(item.id));
    }
  }

  function setupBoard4Reels(reelsData) {
    const video = document.getElementById('review-reel-video');
    const playBtn = document.getElementById('review-reel-play-btn');
    const playLabel = document.getElementById('review-reel-play-label');
    const copyBtn = document.getElementById('review-reel-copy-btn');
    const copyFb = document.getElementById('review-reel-copy-feedback');
    const captionEl = document.getElementById('review-reel-caption');
    const selectorBar = document.getElementById('reels-selector-bar');

    const rawItems = reelsData && Array.isArray(reelsData.items) ? reelsData.items.slice() : [];
    // Prioritize PatchNoteReel3Split daily delivery reel first if present
    rawItems.sort((a, b) => {
      const aPatch = a && (a.template === 'PatchNoteReel3Split' || a.composition_id === 'PatchNoteReel3Split' || String(a.id || '').includes('patch'));
      const bPatch = b && (b.template === 'PatchNoteReel3Split' || b.composition_id === 'PatchNoteReel3Split' || String(b.id || '').includes('patch'));
      if (aPatch !== bPatch) return aPatch ? -1 : 1;
      return 0;
    });
    reelsItems = rawItems;

    if (selectorBar) {
      clearNode(selectorBar);
      if (reelsItems.length > 1) {
        selectorBar.hidden = false;
        reelsItems.forEach((it, idx) => {
          const tab = el(
            'button',
            {
              type: 'button',
              className: idx === 0 ? 'filter-tab is-active' : 'filter-tab',
              role: 'tab',
              'aria-selected': idx === 0 ? 'true' : 'false'
            },
            it.short_label || it.series_badge || it.title || `릴스 #${idx + 1}`
          );
          tab.addEventListener('click', () => selectActiveReel(idx));
          selectorBar.appendChild(tab);
        });
      } else {
        selectorBar.hidden = true;
      }
    }

    if (reelsItems.length > 0) {
      selectActiveReel(0);
    }

    if (video && playBtn) {
      video.volume = state.volume;
      const reelFallback = document.getElementById('review-reel-fallback');
      const srcNode = video.querySelector('source');
      const onErr = () => {
        if (reelFallback) reelFallback.hidden = false;
      };
      if (srcNode) srcNode.addEventListener('error', onErr);
      video.addEventListener('error', onErr);
      video.addEventListener('loadeddata', () => {
        if (reelFallback) reelFallback.hidden = true;
      });
      const syncLabel = () => {
        if (playLabel) playLabel.textContent = video.paused ? '▶ 음성 켜고 미리보기' : '■ 일시정지';
      };
      video.addEventListener('play', () => {
        if (!video.muted) {
          stopSingleTrack();
          stopMixerSources();
          stopAllVideoSound(video);
          video.volume = state.volume;
          activeSoundVideo = video;
          syncAllVideoCardsUI();
        }
        syncLabel();
      });
      video.addEventListener('volumechange', () => {
        if (!video.paused && !video.muted) {
          stopSingleTrack();
          stopMixerSources();
          stopAllVideoSound(video);
          activeSoundVideo = video;
          syncAllVideoCardsUI();
        }
      });
      video.addEventListener('pause', syncLabel);
      video.addEventListener('ended', syncLabel);
      playBtn.addEventListener('click', () => {
        if (video.paused) {
          activateSoundVideo(video, { restart: false });
        } else {
          video.pause();
        }
      });
    }

    if (copyBtn && captionEl) {
      copyBtn.addEventListener('click', async () => {
        const ok = await copyText((captionEl.textContent || '').trim());
        if (copyFb) copyFb.textContent = ok ? '복사 완료!' : '복사 실패';
        window.setTimeout(() => {
          if (copyFb) copyFb.textContent = '';
        }, 2200);
      });
    }
  }

  /* ==========================================================================
     Workspace 5: WebAudio 3-Layer Hit Mixer + 39-Track Audio Wall
     ========================================================================== */

  function ensureAudioContext() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return null;
      audioCtx = new Ctx();
      mixerMasterGain = audioCtx.createGain();
      mixerMasterGain.gain.setValueAtTime(state.volume, audioCtx.currentTime);
      mixerMasterGain.connect(audioCtx.destination);
    }
    if (audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    const pill = document.getElementById('mixer-status-pill');
    if (pill) {
      pill.textContent = `WebAudio 활성 (${audioCtx.sampleRate}Hz)`;
      pill.classList.add('is-live');
    }
    return audioCtx;
  }

  async function loadAudioBuffer(ctx, url) {
    if (decodedBuffers.has(url)) return decodedBuffers.get(url);
    if (decodingPromises.has(url)) return decodingPromises.get(url);
    const p = (async () => {
      const res = await fetch(url);
      if (!res.ok) throw new Error(`HTTP ${res.status} (${url})`);
      const arr = await res.arrayBuffer();
      const buf = await ctx.decodeAudioData(arr);
      decodedBuffers.set(url, buf);
      return buf;
    })();
    decodingPromises.set(url, p);
    try {
      return await p;
    } finally {
      decodingPromises.delete(url);
    }
  }

  function flashSlot(slotId, delayMs) {
    const node = document.getElementById(slotId);
    if (!node) return;
    window.setTimeout(() => {
      node.classList.add('is-firing');
      window.setTimeout(() => node.classList.remove('is-firing'), 170);
    }, delayMs);
  }

  async function playThreeLayerMix(whooshId, snapId, thudId, labelNote) {
    stopAllVideoSound(null);
    stopSingleTrack();
    stopMixerSources();

    const ctx = ensureAudioContext();
    const readout = document.getElementById('mixer-readout');
    if (!ctx || !mixerMasterGain) {
      if (readout) readout.textContent = '이 브라우저는 WebAudio AudioContext를 지원하지 않습니다.';
      return;
    }

    mixerMasterGain.gain.setValueAtTime(state.volume, ctx.currentTime);

    const wItem = sfxById.get(whooshId);
    const sItem = sfxById.get(snapId);
    const tItem = sfxById.get(thudId);
    if (!wItem || !sItem || !tItem) {
      if (readout) readout.textContent = '3겹 음원 목록을 불러오는 중입니다.';
      return;
    }

    if (readout) readout.textContent = `디코딩 중… ${labelNote || '커스텀 3겹 믹스'}`;
    try {
      const [wBuf, sBuf, tBuf] = await Promise.all([
        loadAudioBuffer(ctx, normalizeHref(wItem.file)),
        loadAudioBuffer(ctx, normalizeHref(sItem.file)),
        loadAudioBuffer(ctx, normalizeHref(tItem.file))
      ]);

      const randPitchOn = Boolean(
        document.getElementById('mixer-random-pitch') &&
          document.getElementById('mixer-random-pitch').checked
      );
      const pickRate = () => (randPitchOn ? 0.92 + Math.random() * 0.16 : 1.0);
      const rW = pickRate();
      const rS = pickRate();
      const rT = pickRate();

      const t0 = ctx.currentTime + 0.025;
      const scheduleLayer = (buffer, offsetSec, gainVal, rate) => {
        const src = ctx.createBufferSource();
        src.buffer = buffer;
        src.playbackRate.value = rate;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(gainVal, t0 + offsetSec);
        src.connect(gain);
        gain.connect(mixerMasterGain);
        src.start(t0 + offsetSec);
        activeMixerSources.push(src);
        src.addEventListener('ended', () => {
          activeMixerSources = activeMixerSources.filter((s) => s !== src);
        });
      };

      scheduleLayer(wBuf, 0.0, 0.5, rW);
      scheduleLayer(sBuf, 0.06, 1.0, rS);
      scheduleLayer(tBuf, 0.075, 0.79, rT);

      flashSlot('slot-whoosh', 10);
      flashSlot('slot-snap', 70);
      flashSlot('slot-thud', 85);

      if (readout) {
        readout.textContent =
          `▶ 재생: ${labelNote || '커스텀 3겹'} | L1 ${wItem.filename} (${rW.toFixed(2)}×) + L2 ${sItem.filename} (${rS.toFixed(2)}×) + L3 ${tItem.filename} (${rT.toFixed(2)}×)`;
      }
    } catch (err) {
      if (readout) readout.textContent = `3겹 재생 실패: ${err && err.message ? err.message : err}`;
    }
  }

  function populateMixerSelects() {
    const selW = document.getElementById('select-whoosh');
    const selS = document.getElementById('select-snap');
    const selT = document.getElementById('select-thud');
    if (!selW || !selS || !selT) return;

    const fillSelect = (sel, list, defaultId) => {
      clearNode(sel);
      list.forEach((item) => {
        const opt = el('option', { value: item.id }, `${item.label} (${Number(item.duration_sec || 0).toFixed(2)}s)`);
        if (item.id === defaultId) opt.selected = true;
        sel.appendChild(opt);
      });
    };

    const whooshes = sfxItems.filter((i) => i.category === 'whoosh' || i.mixer_role === 'whoosh');
    const snaps = sfxItems.filter((i) => i.category === 'snap' || i.category === 'slash' || i.category === 'guard');
    const thuds = sfxItems.filter((i) => i.category === 'thud' || i.category === 'reaction' || i.mixer_role === 'thud');

    fillSelect(selW, whooshes, 'mat_fist_whoosh_01');
    fillSelect(selS, snaps, 'mat_fist_hit_01');
    fillSelect(selT, thuds, 'mat_fist_heavy_01');
  }

  function stopSingleTrack() {
    if (currentHtmlAudio) {
      try {
        currentHtmlAudio.pause();
        currentHtmlAudio.currentTime = 0;
      } catch (_err) {
        // ignore
      }
      currentHtmlAudio = null;
    }
    currentPlayingId = null;
    document.querySelectorAll('.audio-card.is-playing').forEach((c) => c.classList.remove('is-playing'));
    document.querySelectorAll('.audio-play-btn.is-playing').forEach((b) => {
      b.classList.remove('is-playing');
      b.textContent = '▶ 재생';
      b.setAttribute('aria-pressed', 'false');
    });
    const stopAllBtn = document.getElementById('btn-audio-stop-all');
    if (stopAllBtn) stopAllBtn.hidden = true;
  }

  function playSingleTrack(item, cardEl, btnEl) {
    const wasSame = currentPlayingId === item.id;
    stopAllVideoSound(null);
    stopMixerSources();
    stopSingleTrack();

    const nowText = document.getElementById('audio-now-text');
    const stopAllBtn = document.getElementById('btn-audio-stop-all');
    if (wasSame) {
      if (nowText) nowText.textContent = `정지됨 · ${item.label}`;
      return;
    }

    const audio = new Audio(normalizeHref(item.file));
    audio.volume = state.volume;
    currentHtmlAudio = audio;
    currentPlayingId = item.id;

    if (cardEl) cardEl.classList.add('is-playing');
    if (btnEl) {
      btnEl.classList.add('is-playing');
      btnEl.textContent = '■ 정지';
      btnEl.setAttribute('aria-pressed', 'true');
    }
    if (stopAllBtn) stopAllBtn.hidden = false;
    if (nowText) {
      nowText.textContent = `■ 재생 중 · ${item.label} (${item.filename} · ${Number(item.duration_sec).toFixed(2)}s · ${item.license})`;
    }

    audio.addEventListener('ended', () => {
      if (currentHtmlAudio !== audio) return;
      stopSingleTrack();
      if (nowText) nowText.textContent = `청음 완료 · ${item.label}`;
    });
    audio.addEventListener('error', () => {
      if (currentHtmlAudio !== audio) return;
      stopSingleTrack();
      if (nowText) nowText.textContent = `재생 실패 · ${item.filename}`;
    });

    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch((err) => {
        if (err && err.name === 'AbortError') return;
        stopSingleTrack();
        if (nowText) nowText.textContent = `재생 차단 또는 오류 · ${item.filename}`;
      });
    }
  }

  function updateAudioCategoryTabCounts() {
    const counts = { all: sfxItems.length };
    sfxItems.forEach((it) => {
      counts[it.category] = (counts[it.category] || 0) + 1;
    });
    document.querySelectorAll('#audio-filter-tabs .filter-tab').forEach((tab) => {
      const cat = tab.getAttribute('data-audio-cat');
      const baseLabel = tab.textContent.replace(/\s*\(\d+\)\s*$/, '');
      const n = counts[cat] || 0;
      tab.textContent = `${baseLabel} (${n})`;
    });
  }

  function renderAudioWall() {
    const grid = document.getElementById('audio-wall-grid');
    if (!grid) return;
    clearNode(grid);

    const visible =
      activeAudioCat === 'all'
        ? sfxItems
        : sfxItems.filter((item) => item.category === activeAudioCat);

    visible.forEach((item) => {
      const card = el('article', { className: 'audio-card', 'data-track-id': item.id });
      const top = el('div', { className: 'audio-card-top' });
      const playBtn = el(
        'button',
        {
          type: 'button',
          className: 'audio-play-btn mono',
          'aria-pressed': currentPlayingId === item.id ? 'true' : 'false'
        },
        currentPlayingId === item.id ? '■ 정지' : '▶ 재생'
      );
      if (currentPlayingId === item.id) {
        card.classList.add('is-playing');
        playBtn.classList.add('is-playing');
      }
      playBtn.addEventListener('click', () => playSingleTrack(item, card, playBtn));

      const titles = el('div', { className: 'audio-card-titles' });
      titles.append(
        el('h3', { className: 'audio-card-name' }, item.label),
        el('p', { className: 'audio-card-role' }, item.role || item.filename)
      );
      top.append(playBtn, titles);

      const meta = el('div', { className: 'audio-card-meta mono' });
      const stInfo = DEFAULT_STATUS_MAP[item.default_status] || DEFAULT_STATUS_MAP.pending;
      meta.append(
        el('span', { className: 'dur-badge' }, `${Number(item.duration_sec || 0).toFixed(2)}s`),
        el('span', { className: `status-badge ${stInfo.cls}` }, stInfo.label),
        el('span', { className: 'source-tag', title: `${item.source_pack} (${item.license})` }, `${item.license} · ${item.source_pack}`)
      );

      card.append(top, meta, buildPickBlock(item.id));
      grid.appendChild(card);
    });
  }

  /* ==========================================================================
     Workspace 6: Front-and-Center Visual Delivery Calendar (07:30 / 19:30 KST)
     ========================================================================== */

  const WEEKDAY_KO = ['일', '월', '화', '수', '목', '금', '토'];

  function pad2(num) {
    return String(num).padStart(2, '0');
  }

  function formatDateYmd(year, monthIdx, day) {
    return `${year}-${pad2(monthIdx + 1)}-${pad2(day)}`;
  }

  function addOneDayYmd(dateStr) {
    const parts = String(dateStr || '').split('-').map(Number);
    if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return '2026-12-07';
    const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2] + 1));
    return `${d.getUTCFullYear()}-${pad2(d.getUTCMonth() + 1)}-${pad2(d.getUTCDate())}`;
  }

  function formatDateHeadingKo(dateStr) {
    const parts = String(dateStr || '').split('-').map(Number);
    if (parts.length !== 3 || parts.some((n) => !Number.isFinite(n))) return String(dateStr || '');
    const d = new Date(Date.UTC(parts[0], parts[1] - 1, parts[2]));
    const dow = WEEKDAY_KO[d.getUTCDay()] || '';
    return `${dateStr} (${dow})`;
  }

  function buildNextUpcomingSlot(deliveries) {
    const sorted = deliveries.slice().sort((a, b) => {
      const ka = `${a.date || ''} ${a.slot || ''}`;
      const kb = `${b.date || ''} ${b.slot || ''}`;
      return kb.localeCompare(ka);
    });
    const latest = sorted[0];
    let nextDate = '2026-12-07';
    let nextSlot = '07:30';
    if (latest && latest.date) {
      const latestSlot = String(latest.slot || '19:30').trim();
      if (latestSlot < '19:30') {
        nextDate = latest.date;
        nextSlot = '19:30';
      } else {
        nextDate = addOneDayYmd(latest.date);
        nextSlot = '07:30';
      }
    }
    return {
      id: `${nextDate}-${nextSlot.replace(':', '')}-upcoming`,
      date: nextDate,
      slot: nextSlot,
      status: 'upcoming',
      title: `다음 정기 납품 예정 (${nextDate} ${nextSlot} KST · 납품 캘린더 · 에셋 구매 보드 · 3분할 릴스)`,
      highlights: [
        '정기 납품 캘린더(/studio/review/#ws-calendar) 전면 부활 및 일자별 07:30·19:30 슬롯 카드 자동 누적',
        '에셋 소싱·구매 결재 보드(/studio/review/#ws-procurement) & 3본부 협업 파이프라인 반영',
        'Windows PC HeroCraft.exe + Remotion v2 3분할 패치노트 릴스 + 30/30 QA 감사 통과 시 자동 출고'
      ],
      windows_download_url: 'https://github.com/emped-team/emped-team.github.io/releases/latest',
      auditor: '자동 출고 대기 중 — 직전 납품 이후 새 커밋이 있고 30/30 QA·감사관 승인 통과 시 정시 출고됩니다.'
    };
  }

  function extractThreeHighlights(entry) {
    if (Array.isArray(entry.highlights) && entry.highlights.length > 0) {
      return entry.highlights.slice(0, 3);
    }
    const rawTitleParts = String(entry.title || '')
      .split(/\s*[·•]\s*/)
      .map((s) => s.trim())
      .filter((s) => s.length >= 4);

    const bullets = [];
    if (rawTitleParts.length >= 6) {
      bullets.push(`${rawTitleParts[0]} · ${rawTitleParts[1]}`);
      bullets.push(`${rawTitleParts[2]} · ${rawTitleParts[3]}`);
      bullets.push(rawTitleParts.slice(4).join(' · '));
    } else if (rawTitleParts.length >= 3) {
      bullets.push(rawTitleParts[0], rawTitleParts[1], rawTitleParts.slice(2).join(' · '));
    } else if (rawTitleParts.length > 0) {
      bullets.push(...rawTitleParts);
    }

    if (bullets.length < 3 && entry.summary) {
      const clauses = String(entry.summary)
        .split(/(?:\.\s+|!\s+|,\s+(?=[가-힣A-Za-z0-9/]))/)
        .map((s) => s.trim().replace(/\.$/, ''))
        .filter((s) => s.length >= 8);
      for (const cl of clauses) {
        if (bullets.length >= 3) break;
        if (!bullets.some((b) => b.includes(cl.slice(0, 14)))) {
          bullets.push(cl);
        }
      }
    }
    while (bullets.length < 3 && entry.title) {
      bullets.push(entry.title);
      break;
    }
    return bullets.slice(0, 3);
  }

  function renderCalendarGrid() {
    const grid = document.getElementById('cal-month-grid');
    const monthLbl = document.getElementById('cal-month-label');
    if (!grid) return;
    if (monthLbl) monthLbl.textContent = `${calYear}년 ${calMonth + 1}월`;
    clearNode(grid);

    const byDate = new Map();
    allDeliveryEntries.forEach((entry) => {
      if (!entry || !entry.date) return;
      if (!byDate.has(entry.date)) byDate.set(entry.date, []);
      byDate.get(entry.date).push(entry);
    });
    byDate.forEach((list) => {
      list.sort((a, b) => String(a.slot || '').localeCompare(String(b.slot || '')));
    });

    const firstDow = new Date(Date.UTC(calYear, calMonth, 1)).getUTCDay();
    const daysInMonth = new Date(Date.UTC(calYear, calMonth + 1, 0)).getUTCDate();
    const prevMonthDays = new Date(Date.UTC(calYear, calMonth, 0)).getUTCDate();
    const totalCells = Math.ceil((firstDow + daysInMonth) / 7) * 7;

    for (let idx = 0; idx < totalCells; idx += 1) {
      const col = idx % 7;
      const dayNum = idx - firstDow + 1;

      if (dayNum < 1 || dayNum > daysInMonth) {
        const padVal = dayNum < 1 ? prevMonthDays + dayNum : dayNum - daysInMonth;
        const padCell = el('div', { className: 'cal-cell is-pad', 'aria-hidden': 'true' });
        padCell.appendChild(el('span', { className: 'cal-day-num mono' }, String(padVal)));
        grid.appendChild(padCell);
        continue;
      }

      const ymd = formatDateYmd(calYear, calMonth, dayNum);
      const dayItems = byDate.get(ymd) || [];
      const hasEvents = dayItems.length > 0;
      const hasUpcoming = dayItems.some((it) => it.status === 'upcoming');

      const classes = ['cal-cell'];
      if (col === 0) classes.push('is-sun-col');
      if (col === 6) classes.push('is-sat-col');
      classes.push(hasEvents ? 'has-events' : 'is-empty');
      if (hasUpcoming) classes.push('has-upcoming');
      const todayKst = new Intl.DateTimeFormat('sv-SE', { timeZone: 'Asia/Seoul' }).format(new Date());
      if (ymd === todayKst) classes.push('is-today-mark');

      const cellEl = hasEvents
        ? el('button', {
            type: 'button',
            className: classes.join(' '),
            'data-cal-date': ymd,
            'aria-label': `${ymd} 납품 ${dayItems.length}건으로 이동`
          })
        : el('div', { className: classes.join(' '), 'data-cal-date': ymd });

      const head = el('div', { className: 'cal-cell-head' });
      head.appendChild(el('span', { className: 'cal-day-num mono' }, String(dayNum)));
      if (dayItems.length > 0) {
        head.appendChild(el('span', { className: 'cal-day-count mono' }, `${dayItems.length}건`));
      }
      cellEl.appendChild(head);

      if (hasEvents) {
        const pills = el('div', { className: 'cal-cell-pills' });
        dayItems.forEach((ev) => {
          const st = String(ev.status || 'hold').toLowerCase();
          const stCls = st === 'pass' ? 'is-pass' : st === 'upcoming' ? 'is-upcoming' : 'is-hold';
          const stTag = st === 'pass' ? 'PASS' : st === 'upcoming' ? '예정' : 'HOLD';
          const pill = el('span', { className: `cal-slot-pill mono ${stCls}`, title: `${ev.slot} ${stTag}` });
          pill.append(
            el('span', {}, ev.slot || '07:30'),
            el('span', { className: 'cal-slot-pill-tag' }, stTag)
          );
          pills.appendChild(pill);
        });
        cellEl.appendChild(pills);

        cellEl.addEventListener('click', () => {
          const grp = document.getElementById(`delivery-group-${ymd}`);
          if (grp) {
            grp.scrollIntoView({ behavior: 'smooth', block: 'start' });
            grp.classList.add('is-flash');
            window.setTimeout(() => grp.classList.remove('is-flash'), 1200);
          }
        });
      }

      grid.appendChild(cellEl);
    }
  }

  function openDeliveryReel(entry) {
    const rawUrl = String(entry.reels_url || '').trim();
    if (!rawUrl) return;
    const filename = rawUrl.split('/').pop() || '';
    const matchIdx = reelsItems.findIndex((it) => {
      const vp = String(it.video_path || it.video || '');
      return filename && vp.endsWith(filename);
    });
    if (matchIdx >= 0) {
      selectActiveReel(matchIdx);
      switchWorkspace('ws-reels', { updateHash: true, scroll: true });
      showToast(`🎬 ${entry.date} ${entry.slot} 패치노트 릴스를 시사실에서 열었습니다.`);
      return;
    }
    window.open(rawUrl, '_blank', 'noopener');
  }

  function renderCalendarSlotCards() {
    const host = document.getElementById('cal-slots-list');
    if (!host) return;
    clearNode(host);

    if (allDeliveryEntries.length === 0) {
      host.appendChild(el('p', { className: 'loading-placeholder mono' }, '납품 이력이 아직 없습니다.'));
      return;
    }

    const sorted = allDeliveryEntries.slice().sort((a, b) => {
      const ka = `${a.date || ''} ${a.slot || ''}`;
      const kb = `${b.date || ''} ${b.slot || ''}`;
      return kb.localeCompare(ka);
    });

    const groups = [];
    const groupMap = new Map();
    sorted.forEach((entry) => {
      const d = entry.date || 'unknown';
      if (!groupMap.has(d)) {
        const g = { date: d, items: [] };
        groupMap.set(d, g);
        groups.push(g);
      }
      groupMap.get(d).items.push(entry);
    });

    groups.forEach((grp) => {
      const isUpcomingDay = grp.items.every((it) => it.status === 'upcoming');
      const sec = el('div', {
        className: 'cal-date-group',
        id: `delivery-group-${grp.date}`
      });

      const heading = el('div', {
        className: isUpcomingDay ? 'cal-date-heading is-upcoming' : 'cal-date-heading'
      });
      heading.append(
        el('strong', {}, `${formatDateHeadingKo(grp.date)}${isUpcomingDay ? ' · 다음 정기 출고 예정' : ''}`),
        el('span', { className: 'mono' }, `${grp.items.length}개 납품 슬롯`)
      );
      sec.appendChild(heading);

      const cardsWrap = el('div', {
        className: grp.items.length === 1 ? 'cal-slot-cards is-single' : 'cal-slot-cards'
      });

      grp.items.forEach((entry) => {
        const st = String(entry.status || 'hold').toLowerCase();
        const stCls = st === 'pass' ? 'is-pass' : st === 'upcoming' ? 'is-upcoming' : 'is-hold';
        const stLabel = st === 'pass' ? 'PASS · 승인' : st === 'upcoming' ? '예정 · 07:30' : 'HOLD · 보류';

        const card = el('article', {
          className: `delivery-slot-card ${stCls}`,
          'data-delivery-id': entry.id || `${entry.date}-${entry.slot}`
        });

        const top = el('div', { className: 'slot-card-top' });
        const left = el('div', { className: 'slot-badges-left' });
        left.append(
          el('span', { className: 'slot-time-chip mono' }, `${entry.date} · ${entry.slot} KST`),
          el('span', { className: `slot-status-pill mono ${stCls}` }, st === 'upcoming' ? `예정 · ${entry.slot}` : stLabel)
        );
        top.appendChild(left);

        if (entry.commit) {
          top.appendChild(
            el(
              'a',
              {
                className: 'slot-commit-link mono',
                href: `https://github.com/emped-team/emped/commit/${encodeURIComponent(entry.commit)}`,
                target: '_blank',
                rel: 'noopener'
              },
              `commit ${entry.commit} ↗`
            )
          );
        }

        const title = el('h4', { className: 'slot-card-title' }, entry.title || `${entry.date} ${entry.slot} 납품`);
        const ul = el('ul', { className: 'slot-highlights' });
        extractThreeHighlights(entry).forEach((line) => {
          ul.appendChild(el('li', {}, line));
        });

        const actions = el('div', { className: 'slot-actions-row' });
        if (entry.reels_url) {
          const reelBtn = el(
            'button',
            {
              type: 'button',
              className: 'slot-action-btn is-reel',
              title: entry.reels_title || '3분할 패치노트 릴스 보기'
            },
            '▶ 3분할 패치노트 릴스'
          );
          reelBtn.addEventListener('click', () => openDeliveryReel(entry));
          actions.appendChild(reelBtn);
        } else if (st === 'upcoming') {
          actions.appendChild(
            el('span', { className: 'slot-action-btn is-disabled mono' }, '▶ 패치노트 릴스 (출고 시 생성)')
          );
        }

        if (entry.report) {
          actions.appendChild(
            el(
              'a',
              {
                className: 'slot-action-btn is-report',
                href: normalizeHref(entry.report),
                target: '_blank',
                rel: 'noopener'
              },
              '📄 리포트 보기 ↗'
            )
          );
        }

        const exeUrl = entry.windows_download_url || 'https://github.com/emped-team/emped-team.github.io/releases/latest';
        actions.appendChild(
          el(
            'a',
            {
              className: 'slot-action-btn is-exe',
              href: exeUrl,
              target: '_blank',
              rel: 'noopener'
            },
            '↓ PC .exe'
          )
        );

        card.append(top, title, ul, actions);

        if (entry.auditor) {
          const foot = el('div', { className: 'slot-auditor-foot' });
          const det = el('details');
          const sum = el('summary');
          sum.append(
            el('span', { className: 'slot-auditor-preview' }, `감사관 판정: ${entry.auditor}`),
            el('span', { className: 'mono' }, '상세 ▾')
          );
          det.append(sum, el('p', { className: 'slot-auditor-full' }, entry.auditor));
          foot.appendChild(det);
          card.appendChild(foot);
        }

        cardsWrap.appendChild(card);
      });

      sec.appendChild(cardsWrap);
      host.appendChild(sec);
    });
  }

  function setupBoard6Calendar(data) {
    deliveriesData = data;
    const rawList = data && Array.isArray(data.deliveries) ? data.deliveries.slice() : [];
    const upcoming = buildNextUpcomingSlot(rawList);
    allDeliveryEntries = [upcoming, ...rawList];

    const parts = String(upcoming.date || '2026-12-07').split('-').map(Number);
    if (parts.length === 3 && Number.isFinite(parts[0]) && Number.isFinite(parts[1])) {
      calYear = parts[0];
      calMonth = parts[1] - 1;
    }

    const passCnt = rawList.filter((d) => String(d.status || '').toLowerCase() === 'pass').length;
    const holdCnt = rawList.filter((d) => String(d.status || '').toLowerCase() !== 'pass').length;
    const metaPill = document.getElementById('cal-meta-pill');
    if (metaPill) {
      metaPill.textContent = `누적 ${rawList.length}회 (PASS ${passCnt} · HOLD ${holdCnt}) · 다음 예정 ${upcoming.date} ${upcoming.slot}`;
    }

    const prevBtn = document.getElementById('cal-prev-month');
    const nextBtn = document.getElementById('cal-next-month');
    if (prevBtn) {
      prevBtn.addEventListener('click', () => {
        calMonth -= 1;
        if (calMonth < 0) {
          calMonth = 11;
          calYear -= 1;
        }
        renderCalendarGrid();
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', () => {
        calMonth += 1;
        if (calMonth > 11) {
          calMonth = 0;
          calYear += 1;
        }
        renderCalendarGrid();
      });
    }

    renderCalendarGrid();
    renderCalendarSlotCards();
  }

  /* ==========================================================================
     Workspace 7: Asset Sourcing & Procurement Approval Board (Procurement Desk)
     ========================================================================== */

  function getEffectiveProcurementStatus(item) {
    const jh = getFounderEntry(item.id, 'junghyuk').proc;
    const jw = getFounderEntry(item.id, 'jungwon').proc;
    if (jh === 'purchased' || jw === 'purchased') return 'purchased';
    const fActive = state.activeFounder;
    const partnerId = fActive === 'junghyuk' ? 'jungwon' : 'junghyuk';
    const act = fActive === 'junghyuk' ? jh : jw;
    const par = partnerId === 'junghyuk' ? jh : jw;
    if (act) return act;
    if (par) return par;
    return item.default_status || 'pending';
  }

  function updateProcurementSummary() {
    if (!Array.isArray(procurementItems)) return;
    const total = procurementItems.length;
    let freeCatalogCnt = 0;
    let paidCatalogCnt = 0;
    let freeAdoptedCnt = 0;
    let approvedUsd = 0;
    let approvedCnt = 0;
    let waitingUsd = 0;
    let waitingCnt = 0;
    let purchasedUsd = 0;
    let purchasedCnt = 0;

    procurementItems.forEach((item) => {
      const price = Number(item.price_usd) || 0;
      const eff = getEffectiveProcurementStatus(item);
      if (price <= 0) freeCatalogCnt += 1;
      else paidCatalogCnt += 1;

      if (eff === 'free_enough') {
        freeAdoptedCnt += 1;
      } else if (eff === 'approve_buy') {
        if (price > 0) {
          approvedUsd += price;
          approvedCnt += 1;
        }
      } else if (eff === 'purchased') {
        if (price > 0) {
          purchasedUsd += price;
          purchasedCnt += 1;
        }
      } else if (eff === 'pending') {
        if (price > 0) {
          waitingUsd += price;
          waitingCnt += 1;
        }
      }
    });

    const pendingTotalUsd = approvedUsd + waitingUsd;
    const elTotal = document.getElementById('proc-sum-total');
    const elTotalSub = document.getElementById('proc-sum-total-sub');
    const elFree = document.getElementById('proc-sum-free');
    const elFreeSub = document.getElementById('proc-sum-free-sub');
    const elPending = document.getElementById('proc-sum-pending-usd');
    const elPendingSub = document.getElementById('proc-sum-pending-sub');
    const elPurchased = document.getElementById('proc-sum-purchased-usd');
    const elPurchasedSub = document.getElementById('proc-sum-purchased-sub');

    if (elTotal) elTotal.textContent = `${total}종`;
    if (elTotalSub) elTotalSub.textContent = `무료 ${freeCatalogCnt} · 유료 ${paidCatalogCnt}`;
    if (elFree) elFree.textContent = `${freeAdoptedCnt}종`;
    if (elFreeSub) elFreeSub.textContent = '$0 상업 허용 유지';
    if (elPending) elPending.textContent = `$${pendingTotalUsd.toFixed(2)}`;
    if (elPendingSub) {
      elPendingSub.textContent = `승인 $${approvedUsd.toFixed(2)} (${approvedCnt}건) · 검토대기 ${waitingCnt}건`;
    }
    if (elPurchased) elPurchased.textContent = `$${purchasedUsd.toFixed(2)}`;
    if (elPurchasedSub) elPurchasedSub.textContent = `결제 완료 ${purchasedCnt}건`;
  }

  function setProcurementDecision(itemId, choice) {
    const fId = state.activeFounder;
    const entry = ensurePickEntry(itemId, fId);
    entry.proc = entry.proc === choice ? null : choice;
    entry.ts = new Date().toISOString();
    saveState();

    refreshAllEvaluationWidgets();
    updateCounters();

    const title = allItemTitles.get(itemId) || itemId;
    const label = entry.proc ? PROC_CHOICE_BADGES[entry.proc] : '결재 해제';
    showToast(`${FOUNDERS[fId].short} · [${title}] → ${label}`);

    pushSinglePickToServer(fId, itemId, { quiet: true });
  }

  function syncProcurementBlock(block) {
    const itemId = block.getAttribute('data-proc-item');
    if (!itemId) return;
    const itemObj = procurementById.get(itemId);
    const fActive = state.activeFounder;
    const partnerId = fActive === 'junghyuk' ? 'jungwon' : 'junghyuk';
    const activeEntry = getFounderEntry(itemId, fActive);
    const partnerEntry = getFounderEntry(itemId, partnerId);

    block.querySelectorAll('.founder-status-pill[data-proc-founder]').forEach((pill) => {
      const fId = pill.getAttribute('data-proc-founder');
      const val = getFounderEntry(itemId, fId).proc;
      pill.classList.remove(
        'is-proc-approve_buy',
        'is-proc-free_enough',
        'is-proc-pass',
        'is-proc-purchased'
      );
      if (val) {
        pill.classList.add(`is-proc-${val}`);
        pill.textContent = `${FOUNDERS[fId].short}: ${PROC_CHOICE_BADGES[val]}`;
      } else {
        const defHint =
          itemObj && itemObj.default_status && PROC_CHOICE_SHORT[itemObj.default_status]
            ? `미정 (기본: ${PROC_CHOICE_SHORT[itemObj.default_status]})`
            : '미정';
        pill.textContent = `${FOUNDERS[fId].short}: ${defHint}`;
      }
    });

    block.querySelectorAll('.proc-decision-btn').forEach((btn) => {
      const ch = btn.getAttribute('data-proc-choice');
      const selected = activeEntry.proc === ch;
      btn.classList.toggle('is-selected', selected);
      btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });

    const memoInput = block.querySelector('.pick-memo-input');
    if (memoInput && document.activeElement !== memoInput) {
      memoInput.value = activeEntry.note || '';
    }
    const partnerMemoEl = block.querySelector('.pick-partner-memo');
    if (partnerMemoEl) {
      const pNote = (partnerEntry.note || '').trim();
      if (pNote) {
        partnerMemoEl.hidden = false;
        partnerMemoEl.textContent = `${FOUNDERS[partnerId].short} 메모: ${pNote}`;
      } else {
        partnerMemoEl.hidden = true;
        partnerMemoEl.textContent = '';
      }
    }

    const card = block.closest('.proc-card');
    if (card && itemObj) {
      const eff = getEffectiveProcurementStatus(itemObj);
      card.classList.toggle('is-purchased', eff === 'purchased');
    }
  }

  function buildProcurementDecisionBlock(item) {
    const wrap = el('div', {
      className: 'proc-eval-block',
      'data-proc-item': item.id
    });

    const badges = el('div', { className: 'founder-badges-row' });
    ['junghyuk', 'jungwon'].forEach((fId) => {
      badges.appendChild(
        el('span', { className: 'founder-status-pill', 'data-proc-founder': fId })
      );
    });

    const row = el('div', {
      className: 'proc-decision-row',
      role: 'group',
      'aria-label': `${item.title} 공동창업자 구매 결재`
    });

    [
      ['approve_buy', '💳 구매 승인'],
      ['free_enough', '⏸ 무료로 충분'],
      ['pass', '❌ 패스'],
      ['purchased', '✅ 구매 완료']
    ].forEach(([choice, label]) => {
      const btn = el(
        'button',
        {
          type: 'button',
          className: 'proc-decision-btn',
          'data-proc-choice': choice,
          'aria-pressed': 'false'
        },
        label
      );
      btn.addEventListener('click', () => setProcurementDecision(item.id, choice));
      row.appendChild(btn);
    });

    const memoWrap = el('div', { className: 'pick-memo-wrap' });
    const memoInput = el('input', {
      type: 'text',
      className: 'pick-memo-input',
      maxlength: '200',
      placeholder: '구매·체험 한 줄 메모 (예: Lite 화풍 통과, 다음 세일 때 구매)',
      'aria-label': `${item.title} 한 줄 메모`
    });
    memoInput.addEventListener('input', () => {
      setItemNote(item.id, memoInput.value);
    });
    const partnerMemo = el('div', { className: 'pick-partner-memo', hidden: true });
    memoWrap.append(memoInput, partnerMemo);

    wrap.append(badges, row, memoWrap);
    syncProcurementBlock(wrap);
    return wrap;
  }

  function buildProcurementCard(item) {
    const isPaid = Number(item.price_usd) > 0;
    const isCommercial = item.commercial_ok !== false;
    const toneCls = !isCommercial ? 'is-noncommercial' : isPaid ? 'is-paid' : 'is-free';

    const card = el('article', {
      className: `proc-card ${toneCls}`,
      'data-proc-card': item.id
    });

    const head = el('div', { className: 'proc-card-head' });
    const headLeft = el('div', { className: 'proc-head-left' });
    headLeft.appendChild(
      el('span', { className: 'proc-cat-pill' }, item.category_label || item.category)
    );
    if (item.priority) {
      headLeft.appendChild(el('span', { className: 'proc-priority-pill mono' }, item.priority));
    }
    const headRight = el('div', { className: 'proc-head-right' });
    headRight.append(
      el(
        'span',
        { className: `proc-price-pill mono ${isPaid ? 'is-paid' : 'is-free'}` },
        item.price_display || (isPaid ? `$${Number(item.price_usd).toFixed(2)}` : '$0 무료')
      ),
      el(
        'span',
        { className: `proc-license-pill ${isCommercial ? 'is-ok' : 'is-warn'}` },
        item.commercial_label || (isCommercial ? 'Commercial OK ✅' : '테스트 전용·상업금지 ⚠️')
      )
    );
    head.append(headLeft, headRight);
    card.appendChild(head);

    // 3s Preview Video OR Clean "체험 대기" Placeholder
    if (item.preview_video) {
      const stage = el('div', { className: 'media-shell is-16x9 sound-video-stage' });
      const rawPreviewHref = normalizeHref(item.preview_video);
      const videoAttrs = {
        className: 'review-video',
        loop: '',
        muted: '',
        playsinline: '',
        preload: 'metadata',
        'aria-label': `${item.title} 3초 체험 비교 영상`
      };
      if (rawPreviewHref.endsWith('studio_after_3s.mp4')) {
        videoAttrs.poster = normalizeHref('../../assets/clips/studio_after_3s.jpg');
      } else if (rawPreviewHref.endsWith('v4_hero_gameplay_3s.mp4')) {
        videoAttrs.poster = normalizeHref('../../assets/clips/v4_hero_gameplay_3s.jpg');
      }
      const video = el('video', videoAttrs);
      const srcEl = el('source', {
        src: rawPreviewHref,
        type: 'video/mp4'
      });
      video.appendChild(srcEl);

      const hoverHint = el('span', { className: 'video-hover-hint mono', 'aria-hidden': 'true' }, '클릭 → 소리 ON 🔊');
      const fallback = el('div', { className: 'video-fallback-overlay', hidden: true });
      fallback.append(
        el('span', { className: 'mono' }, 'TRIAL CLIP SYNC PENDING'),
        el('strong', {}, '체험 비교 영상 동기화 대기 중'),
        el('span', {}, '촬영 완료 후 새로고침하면 즉시 재생됩니다.')
      );

      const markMissing = () => {
        fallback.hidden = false;
      };
      srcEl.addEventListener('error', markMissing);
      video.addEventListener('error', markMissing);
      video.addEventListener('loadeddata', () => {
        fallback.hidden = true;
      });
      stage.append(video, hoverHint, fallback);

      const controlBar = el('div', { className: 'video-control-bar' });
      const soundBtn = el('button', { type: 'button', className: 'video-sound-cta' }, '▶ 소리 켜고 재생');
      const muteBtn = el('button', { type: 'button', className: 'video-mute-cta', hidden: true }, '🔇 음소거');
      const slowmoBtn = el(
        'button',
        { type: 'button', className: 'video-slowmo-btn mono', 'aria-pressed': 'false' },
        '🐢 0.5x 슬로모'
      );
      controlBar.append(soundBtn, muteBtn, slowmoBtn);

      card.append(stage, controlBar);

      if (item.before_after_video) {
        const clipSwitchBar = el('div', { className: 'proc-clip-toggle-bar mono' });
        const btnBase = el(
          'button',
          { type: 'button', className: 'proc-clip-switch-btn is-active' },
          '기본 체험 3초'
        );
        const btnBA = el(
          'button',
          { type: 'button', className: 'proc-clip-switch-btn' },
          'RFC-006 Before/After'
        );
        const swapSrc = (nextPath, activeBtn) => {
          [btnBase, btnBA].forEach((b) => b.classList.toggle('is-active', b === activeBtn));
          fallback.hidden = true;
          srcEl.setAttribute('src', normalizeHref(nextPath));
          video.load();
          if (activeSoundVideo === video) {
            video.play().catch(() => {});
          }
        };
        btnBase.addEventListener('click', () => swapSrc(item.preview_video, btnBase));
        btnBA.addEventListener('click', () => swapSrc(item.before_after_video, btnBA));
        clipSwitchBar.append(btnBase, btnBA);
        card.appendChild(clipSwitchBar);
      }

      bindSoundVideoStage({
        cardEl: card,
        stageEl: stage,
        videoEl: video,
        soundBtn,
        muteBtn,
        slowmoBtn,
        defaultBadgeText: '🔊 3초 체험 클립'
      });
    } else {
      const placeholder = el('div', { className: 'proc-media-placeholder' });
      placeholder.append(
        el('span', { className: 'proc-placeholder-kicker mono' }, 'TRIAL QUEUE // 체험 대기'),
        el('strong', { className: 'proc-placeholder-title' }, item.preview_label || '체험 대기 (3초 비교 촬영 예정)'),
        el(
          'span',
          { className: 'proc-placeholder-sub mono' },
          item.format || 'BioForge Studio 무료 장착 · Combat X-Ray 검증 대기'
        )
      );
      card.appendChild(placeholder);
    }

    const body = el('div', { className: 'proc-card-body' });
    const titleBlock = el('div', { className: 'proc-title-block' });
    titleBlock.append(
      el('h3', { className: 'proc-card-title' }, item.title),
      el(
        'div',
        { className: 'proc-card-author mono' },
        `${item.author || ''} · ${item.license || ''}`
      )
    );

    const storeRow = el('div', { className: 'proc-store-row' });
    storeRow.append(
      el('span', { className: 'proc-format-tag mono' }, item.format || ''),
      el(
        'a',
        {
          className: 'proc-store-btn',
          href: item.store_url || '#',
          target: '_blank',
          rel: 'noopener'
        },
        item.store_label || 'itch.io / 스토어 바로가기 ↗'
      )
    );

    body.append(
      titleBlock,
      el('p', { className: 'proc-card-summary' }, item.summary || ''),
      storeRow
    );

    if (!isCommercial) {
      body.appendChild(
        el(
          'div',
          { className: 'proc-warn-callout' },
          '⚠️ 비상업 테스트 전용 — 상업 출시 빌드 혼입 금지! Godot BoneMap 호환 통과 후 반드시 유료판을 승인하세요.'
        )
      );
    }

    body.appendChild(buildProcurementDecisionBlock(item));
    card.appendChild(body);
    return card;
  }

  function updateProcurementCategoryTabCounts() {
    const counts = { all: procurementItems.length };
    procurementItems.forEach((it) => {
      counts[it.category] = (counts[it.category] || 0) + 1;
    });
    document.querySelectorAll('#proc-filter-tabs .filter-tab').forEach((tab) => {
      const cat = tab.getAttribute('data-proc-cat');
      const baseLabel = tab.textContent.replace(/\s*\(\d+\)\s*$/, '');
      const n = counts[cat] || 0;
      tab.textContent = `${baseLabel} (${n})`;
    });
  }

  function renderProcurementBoard() {
    const grid = document.getElementById('proc-cards-grid');
    if (!grid) return;
    clearNode(grid);

    const visible =
      activeProcCat === 'all'
        ? procurementItems
        : procurementItems.filter((it) => it.category === activeProcCat);

    if (visible.length === 0) {
      grid.appendChild(
        el('p', { className: 'loading-placeholder mono' }, '선택한 카테고리의 에셋 후보가 없습니다.')
      );
      return;
    }

    visible.forEach((item) => {
      grid.appendChild(buildProcurementCard(item));
    });
    updateProcurementSummary();
  }

  function setupBoard7Procurement(data) {
    procurementData = data;
    procurementItems = data && Array.isArray(data.items) ? data.items.slice() : [];
    procurementById = new Map(procurementItems.map((it) => [it.id, it]));
    procurementItems.forEach((it) => {
      allItemTitles.set(it.id, it.title || it.id);
    });

    if (data && data.catalog_wiki_url) {
      const link = document.getElementById('proc-catalog-link');
      if (link) link.setAttribute('href', data.catalog_wiki_url);
    }

    document.querySelectorAll('#proc-filter-tabs .filter-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        activeProcCat = tab.getAttribute('data-proc-cat') || 'all';
        document.querySelectorAll('#proc-filter-tabs .filter-tab').forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        renderProcurementBoard();
      });
    });

    updateProcurementCategoryTabCounts();
    renderProcurementBoard();
  }

  /* ==========================================================================
     Board 05 (#ws-balance): PVP 3-Body AI Win-Rate Tournament & 2P Checklist
     ========================================================================== */

  let balanceTournamentData = null;
  let net2pE2eData = null;

  const CHECKLIST_2P_STEP_DEFS = [
    { key: 'step1_exe', label: 'HeroCraft.exe 실행' },
    { key: 'step2_mypage', label: '마이페이지 v8.4 체형/외형 저장' },
    { key: 'step3_room', label: '4자리 방코드 입장 & READY' },
    { key: 'step4_sync', label: '체형/외형·타격/넉백/장외 동기화 확인' },
    { key: 'step5_rtt', label: '지연(ms) 기록' }
  ];

  function loadChecklist2pState() {
    const empty = {
      checks: {
        step1_exe: false,
        step2_mypage: false,
        step3_room: false,
        step4_sync: false,
        step5_rtt: false
      },
      rtt_avg_ms: '',
      rtt_max_ms: '',
      note: '',
      updated_at: ''
    };
    try {
      const raw = window.localStorage.getItem(CHECKLIST_2P_STORAGE_KEY);
      if (!raw) return empty;
      const parsed = JSON.parse(raw);
      if (!parsed || typeof parsed !== 'object') return empty;
      const checks = Object.assign({}, empty.checks);
      if (parsed.checks && typeof parsed.checks === 'object') {
        CHECKLIST_2P_STEP_DEFS.forEach((d) => {
          checks[d.key] = Boolean(parsed.checks[d.key]);
        });
      }
      return {
        checks,
        rtt_avg_ms: String(parsed.rtt_avg_ms ?? '').slice(0, 8),
        rtt_max_ms: String(parsed.rtt_max_ms ?? '').slice(0, 8),
        note: String(parsed.note ?? '').slice(0, 240),
        updated_at: String(parsed.updated_at ?? '')
      };
    } catch (_err) {
      return empty;
    }
  }

  function saveChecklist2pState(st) {
    try {
      window.localStorage.setItem(CHECKLIST_2P_STORAGE_KEY, JSON.stringify(st));
    } catch (_err) {
      // ignore quota errors
    }
  }

  function formatBalanceBodyIcon(bodyId) {
    if (bodyId === 'body_agile') return '⚡';
    if (bodyId === 'body_heavy') return '🛡️';
    return '🥊';
  }

  function classifyMatrixCellTone(cell) {
    if (cell.is_mirror) return 'is-mirror';
    const wp = Number(cell.win_pct || 0);
    if (wp > 60.0) return 'is-adv-hi';
    if (wp > 55.0) return 'is-adv';
    if (wp < 40.0) return 'is-dis-hi';
    if (wp < 45.0) return 'is-dis';
    return 'is-even';
  }

  function renderBalanceTournament(data) {
    balanceTournamentData = data;
    const metaPill = document.getElementById('balance-meta-pill');
    const auditBadge = document.getElementById('balance-audit-badge');
    const outliersPanel = document.getElementById('balance-outliers-panel');
    const matrixWrap = document.getElementById('balance-matrix-wrap');
    const bodiesGrid = document.getElementById('balance-bodies-grid');

    if (!data || !Array.isArray(data.win_matrix_3x3) || data.win_matrix_3x3.length === 0) {
      if (auditBadge) {
        auditBadge.className = 'bal-audit-badge mono is-warn';
        auditBadge.textContent = '데이터 대기 중';
      }
      if (outliersPanel) {
        clearNode(outliersPanel);
        outliersPanel.appendChild(
          el(
            'div',
            { className: 'bal-audit-strip is-warn' },
            'balance_tournament.json 데이터를 찾을 수 없습니다. run_balance_tournament.ps1 실행 후 새로고침하세요.'
          )
        );
      }
      if (matrixWrap) {
        clearNode(matrixWrap);
        matrixWrap.appendChild(el('p', { className: 'loading-placeholder mono' }, '토너먼트 결과 대기 중…'));
      }
      return;
    }

    const tel = data.telemetry || {};
    const outliers = Array.isArray(data.outliers) ? data.outliers : [];
    const hasCritical = outliers.some((o) => String(o.severity || '').toUpperCase() === 'CRITICAL');
    const hasKbExplosion = outliers.some((o) => o.code === 'KNOCKBACK_EXPLOSION');
    const hasOtd = outliers.some((o) => o.code === 'ONE_TOUCH_DEATH');
    const hasSkew = outliers.some((o) => o.code === 'WINRATE_SKEW');
    const hasTimeout = outliers.some((o) => o.code === 'STALL_TIMEOUT');

    if (metaPill) {
      const stage = data.stage || 'SKY_ARENA';
      const build = data.build_label || 'v8.4 + 15-mocap';
      const hz = data.physics_hz || 60;
      const eng = data.physics_engine || 'Jolt 3D';
      const diff = data.ai_difficulty || 'HARD';
      metaPill.textContent = `${data.tag || '3body_bare'} · ${build} · ${stage} · ${hz}Hz ${eng} · ${diff} AI`;
    }

    if (auditBadge) {
      if (outliers.length === 0) {
        auditBadge.className = 'bal-audit-badge mono is-pass';
        auditBadge.textContent = '✓ 이상치 0건 · 물리/밸런스 정상';
      } else if (hasCritical) {
        auditBadge.className = 'bal-audit-badge mono is-critical';
        auditBadge.textContent = `⚠ CRITICAL 이상치 ${outliers.length}건 감지`;
      } else {
        auditBadge.className = 'bal-audit-badge mono is-warn';
        auditBadge.textContent = `⚠ 이상치 ${outliers.length}건 감지`;
      }
    }

    // 6-KPI Strip
    const setTxt = (id, text) => {
      const node = document.getElementById(id);
      if (node) node.textContent = String(text);
    };
    const totalMatches = Number(data.total_matches || 0);
    const roundsPerPair = Number(data.rounds_per_pair || 30);
    const shards = Number(data.shards || 9);
    setTxt('bal-kpi-matches', `${totalMatches}경기`);
    setTxt('bal-kpi-matches-sub', `3×3 × ${roundsPerPair}시드 · ${shards}샤드`);

    const avgRound = Number(tel.avg_round_sec ?? data.avg_match_duration_sec ?? 0);
    const medRound = Number(tel.median_round_sec ?? avgRound);
    setTxt('bal-kpi-round', `${avgRound.toFixed(2)}s`);
    setTxt('bal-kpi-round-sub', `중앙값 ${medRound.toFixed(2)}s`);

    const avgKb = Number(tel.avg_knockback_m || 0);
    const maxKb = Number(tel.max_knockback_m || 0);
    const maxStep = Number(tel.max_frame_step_m || 0);
    setTxt('bal-kpi-kb', `${avgKb.toFixed(2)}m`);
    setTxt('bal-kpi-kb-sub', `최대 ${maxKb.toFixed(2)}m · 1틱 ${maxStep.toFixed(3)}m`);
    const kbCard = document.getElementById('bal-kpi-kb-card');
    if (kbCard) {
      kbCard.classList.toggle('is-critical', hasKbExplosion);
      kbCard.classList.toggle('is-pass', !hasKbExplosion);
    }

    const roPct = Number(tel.ring_out_rate_pct || 0);
    const koPct = Number(tel.hp_ko_rate_pct || 0);
    const toPct = Number(tel.timeout_rate_pct || 0);
    setTxt('bal-kpi-ringout', `RO ${roPct.toFixed(1)}%`);
    setTxt('bal-kpi-ringout-sub', `HP KO ${koPct.toFixed(1)}% · 시간 ${toPct.toFixed(1)}%`);

    const avgCombo = Number(tel.avg_combo_damage || 0);
    const maxCombo = Number(tel.max_combo_damage || 0);
    const maxComboPct = Number(tel.max_combo_damage_pct || 0);
    setTxt('bal-kpi-combo', `${avgCombo.toFixed(1)} dmg`);
    setTxt('bal-kpi-combo-sub', `최대 ${maxCombo.toFixed(1)} (${maxComboPct.toFixed(1)}% HP)`);
    const comboCard = document.getElementById('bal-kpi-combo-card');
    if (comboCard) {
      comboCard.classList.toggle('is-critical', hasOtd);
      comboCard.classList.toggle('is-pass', !hasOtd);
    }

    const ms = data.mirror_symmetry || {};
    if (ms.p1_left_winrate !== null && ms.p1_left_winrate !== undefined) {
      setTxt('bal-kpi-symmetry', `${Number(ms.p1_left_winrate).toFixed(1)}% : ${Number(ms.p2_right_winrate).toFixed(1)}%`);
      setTxt('bal-kpi-symmetry-sub', `미러 ${ms.matches || 0}경기 P1/P2 대칭`);
    } else {
      setTxt('bal-kpi-symmetry', `${Number(data.left_side_winrate || 50).toFixed(1)}% : ${Number(data.right_side_winrate || 50).toFixed(1)}%`);
      setTxt('bal-kpi-symmetry-sub', '전체 좌/우 사이드 비율');
    }

    // Outlier Auto-Audit Strip
    if (outliersPanel) {
      clearNode(outliersPanel);
      const stripCls = outliers.length === 0 ? 'is-pass' : hasCritical ? 'is-critical' : 'is-warn';
      const strip = el('div', { className: `bal-audit-strip ${stripCls}` });
      const head = el('div', { className: 'bal-audit-head' });
      const titleText =
        outliers.length === 0
          ? '이상치 0건 — 넉백 폭주 · 원터치 즉사 · 상성 편향 · 타임아웃 4종 자동 감사 전부 통과'
          : `자동 이상치 감사 경고 ${outliers.length}건 감지 (물리 폭주 ${hasKbExplosion ? '감지' : '0건'} · 원터치 즉사 ${hasOtd ? '감지' : '0건'})`;
      head.appendChild(el('strong', { className: 'bal-audit-title' }, titleText));

      const guards = el('div', { className: 'bal-audit-guards mono' });
      const toLimit = Number((data.outlier_thresholds || {}).stall_timeout_pct || 35.0);
      const guardDefs = [
        { ok: !hasKbExplosion, txt: `넉백폭주 ≤28m/4m틱: ${hasKbExplosion ? '경고' : '정상'}` },
        { ok: !hasOtd, txt: `원터치 ≤75%HP: ${hasOtd ? '경고' : '정상'}` },
        { ok: !hasSkew, txt: `비미러 30~70%: ${hasSkew ? '편향' : '정상'}` },
        { ok: !hasTimeout, txt: `타임아웃 ≤${toLimit.toFixed(0)}%: ${hasTimeout ? `${toPct.toFixed(1)}%` : '정상'}` }
      ];
      guardDefs.forEach((g) => {
        guards.appendChild(
          el('span', { className: `bal-guard-pill ${g.ok ? 'is-ok' : 'is-alert'}` }, `${g.ok ? '✓' : '⚠'} ${g.txt}`)
        );
      });
      head.appendChild(guards);
      strip.appendChild(head);

      if (outliers.length > 0) {
        const ul = el('ul', { className: 'bal-outlier-list' });
        outliers.forEach((o) => {
          const sev = String(o.severity || 'WARN').toUpperCase();
          const li = el('li', { className: 'bal-outlier-item' });
          li.append(
            el('span', { className: `bal-outlier-code mono ${sev === 'CRITICAL' ? 'is-critical' : 'is-warn'}` }, `${sev} · ${o.code}`),
            el('strong', {}, o.label || o.code),
            el('span', { className: 'mono' }, `${o.observed || ''} (기준: ${o.threshold || ''})`)
          );
          ul.appendChild(li);
        });
        strip.appendChild(ul);
      }
      outliersPanel.appendChild(strip);
    }

    // Before -> After 270-Match Convergence Comparison Panel
    renderBalanceConvergence(data.baseline_comparison, data);

    // 3x3 Win-Rate Matrix Table
    if (matrixWrap) {
      clearNode(matrixWrap);
      const rows = data.win_matrix_3x3;
      const table = el('table', { className: 'bal-matrix-table', 'aria-label': '3체형 맨손 3x3 승률 매트릭스' });
      const thead = el('thead');
      const htr = el('tr');
      htr.appendChild(el('th', { scope: 'col', className: 'mono' }, '행 체형 \\ 상대'));
      rows.forEach((rObj) => {
        const th = el('th', { scope: 'col' });
        th.append(
          document.createTextNode(`${formatBalanceBodyIcon(rObj.body_id)} ${rObj.name}`),
          el('span', { className: 'bal-col-sub mono' }, `HP ${Math.round(Number(rObj.max_hp || 100))} · ${rObj.role_badge || ''}`)
        );
        htr.appendChild(th);
      });
      const thSum = el('th', { scope: 'col' });
      thSum.append(
        document.createTextNode('종합 승률'),
        el('span', { className: 'bal-col-sub mono' }, '비미러 120경기 · 95% CI')
      );
      htr.appendChild(thSum);
      thead.appendChild(htr);
      table.appendChild(thead);

      const tbody = el('tbody');
      rows.forEach((rObj) => {
        const tr = el('tr');
        const rth = el('th', { scope: 'row', className: 'bal-row-head' });
        rth.append(
          el('span', { className: 'bal-row-name' }, `${formatBalanceBodyIcon(rObj.body_id)} ${rObj.name}`),
          el('span', { className: 'bal-row-meta mono' }, `HP ${Math.round(Number(rObj.max_hp || 100))} · ${rObj.role_badge || ''}`)
        );
        tr.appendChild(rth);

        (rObj.cells || []).forEach((cell) => {
          const tone = classifyMatrixCellTone(cell);
          const isSkewCell = !cell.is_mirror && (Number(cell.win_pct) < 30.0 || Number(cell.win_pct) > 70.0);
          const td = el('td', { className: `bal-cell ${tone}${isSkewCell ? ' is-skew-flag' : ''}` });
          td.append(
            el('span', { className: 'bal-cell-pct mono' }, `${Number(cell.win_pct).toFixed(1)}%`),
            el(
              'span',
              { className: 'bal-cell-wld mono' },
              `${cell.wins}승 ${cell.losses}패${Number(cell.draws || 0) > 0 ? ` ${cell.draws}무` : ''} (TO ${cell.timeouts})`
            ),
            el('span', { className: 'bal-cell-ci mono' }, `95% CI ${Number(cell.ci95_low).toFixed(0)}~${Number(cell.ci95_high).toFixed(0)}%`),
            el(
              'span',
              { className: 'bal-cell-ci mono' },
              `${Number(cell.avg_round_sec).toFixed(1)}s · 넉백 ${Number(cell.avg_knockback_m).toFixed(2)}m`
            )
          );
          if (cell.is_mirror) {
            td.appendChild(el('span', { className: 'bal-cell-tag mono' }, '미러 P1 대칭'));
          } else if (isSkewCell) {
            td.appendChild(el('span', { className: 'bal-cell-tag mono' }, '상성 편향'));
          }
          tr.appendChild(td);
        });

        const overallPct = Number(rObj.overall_win_pct || 0);
        const tdSum = el('td', { className: 'bal-overall-cell' });
        const top = el('div', { className: 'bal-overall-top' });
        top.append(
          el('strong', { className: 'bal-overall-pct mono' }, `${overallPct.toFixed(1)}%`),
          el('span', { className: 'bal-cell-ci mono' }, `CI ${Number(rObj.ci95_low).toFixed(0)}~${Number(rObj.ci95_high).toFixed(0)}%`)
        );
        const track = el('div', { className: 'bal-overall-bar-track', 'aria-hidden': 'true' });
        const fillCls = overallPct >= 55.0 ? 'is-high' : overallPct <= 45.0 ? 'is-low' : '';
        const fill = el('div', { className: `bal-overall-bar-fill ${fillCls}` });
        fill.style.width = `${Math.max(0, Math.min(100, overallPct))}%`;
        track.append(el('span', { className: 'bal-overall-bar-mid' }), fill);
        tdSum.append(top, track);
        tr.appendChild(tdSum);

        tbody.appendChild(tr);
      });
      table.appendChild(tbody);
      matrixWrap.appendChild(table);
    }

    // 3-Body Telemetry Breakdown Cards
    if (bodiesGrid) {
      clearNode(bodiesGrid);
      const bodies = Array.isArray(data.bodies) ? data.bodies : [];
      bodies.forEach((b) => {
        const card = el('article', { className: 'bal-body-card' });
        const head = el('div', { className: 'bal-body-head' });
        head.append(
          el('strong', { className: 'bal-body-title' }, `${formatBalanceBodyIcon(b.body_id)} ${b.name} (HP ${Math.round(Number(b.max_hp || 100))})`),
          el('span', { className: 'bal-body-role mono' }, b.role_badge || '맨손')
        );
        const grid = el('div', { className: 'bal-body-stats' });
        const pairs = [
          ['비미러 승률', `${Number(b.winrate).toFixed(1)}% (${b.wins}승 ${b.losses}패)`],
          ['평균 / 최대 넉백', `${Number(b.avg_knockback_m).toFixed(2)}m / ${Number(b.max_knockback_m).toFixed(2)}m`],
          ['평균 / 최대 콤보', `${Number(b.avg_combo_damage).toFixed(1)} / ${Number(b.max_combo_damage).toFixed(1)} (${Number(b.max_combo_damage_pct).toFixed(1)}%)`],
          ['승리 유형 (KO/장외/시간)', `${b.ko_wins} / ${b.ring_wins} / ${b.to_wins}`]
        ];
        pairs.forEach(([k, v]) => {
          const item = el('div', { className: 'bal-stat-pair' });
          item.append(el('span', { className: 'bal-stat-k mono' }, k), el('strong', { className: 'bal-stat-v mono' }, v));
          grid.appendChild(item);
        });
        card.append(head, grid);
        bodiesGrid.appendChild(card);
      });
    }
  }

  function renderBalanceConvergence(comp, rootData) {
    const card = document.getElementById('balance-convergence-card');
    const meta = document.getElementById('balance-conv-meta');
    const deltasGrid = document.getElementById('balance-conv-deltas');
    const tableWrap = document.getElementById('balance-conv-table-wrap');
    if (!card || !deltasGrid || !tableWrap) return;

    if (!comp || !comp.before || !comp.after) {
      card.hidden = true;
      return;
    }

    const b = comp.before;
    const a = comp.after;
    const d = comp.deltas || {};
    card.hidden = false;

    if (meta) {
      meta.textContent = `${b.tag || 'v125_3body_bare'} (n=${b.total_matches || 270}) → ${a.tag || rootData.tag || 'latest'} (n=${a.total_matches || 270})`;
    }

    const fmtSigned = (num, digits, unit) => {
      const n = Number(num || 0);
      const sign = n > 0 ? '+' : '';
      return `${sign}${n.toFixed(digits)}${unit}`;
    };

    // 4 Editorial Delta Cards
    clearNode(deltasGrid);
    const toLimit = Number(((rootData && rootData.outlier_thresholds) || {}).stall_timeout_pct || 35.0);
    const koRoBefore = Number(b.ko_plus_ro_rate_pct ?? (Number(b.hp_ko_rate_pct || 0) + Number(b.ring_out_rate_pct || 0)));
    const koRoAfter = Number(a.ko_plus_ro_rate_pct ?? (Number(a.hp_ko_rate_pct || 0) + Number(a.ring_out_rate_pct || 0)));
    const deltaCards = [
      {
        label: '3체형 승률 격차 (Spread)',
        beforeVal: `${Number(b.spread_pp || 0).toFixed(1)} pp`,
        afterVal: `${Number(a.spread_pp || 0).toFixed(1)} pp`,
        deltaTxt: fmtSigned(d.spread_pp ?? (Number(a.spread_pp || 0) - Number(b.spread_pp || 0)), 1, ' pp'),
        good: Number(a.spread_pp || 0) <= 10.0,
        target: '목표 ≤ 10.0 pp'
      },
      {
        label: '타임아웃 교착률 (TO)',
        beforeVal: `${Number(b.timeout_rate_pct || 0).toFixed(1)}%`,
        afterVal: `${Number(a.timeout_rate_pct || 0).toFixed(1)}%`,
        deltaTxt: fmtSigned(d.timeout_rate_pct ?? (Number(a.timeout_rate_pct || 0) - Number(b.timeout_rate_pct || 0)), 1, '%p'),
        good: Number(a.timeout_rate_pct || 0) <= toLimit,
        target: `목표 ≤ ${toLimit.toFixed(1)}%`
      },
      {
        label: '결정전 비율 (HP KO + 장외)',
        beforeVal: `${koRoBefore.toFixed(1)}%`,
        afterVal: `${koRoAfter.toFixed(1)}%`,
        deltaTxt: fmtSigned(d.ko_plus_ro_rate_pct ?? (koRoAfter - koRoBefore), 1, '%p'),
        good: koRoAfter >= 65.0,
        target: '목표 ≥ 65.0%'
      },
      {
        label: '평균 콤보 데미지',
        beforeVal: `${Number(b.avg_combo_damage || 0).toFixed(1)}`,
        afterVal: `${Number(a.avg_combo_damage || 0).toFixed(1)}`,
        deltaTxt: fmtSigned(d.avg_combo_damage ?? (Number(a.avg_combo_damage || 0) - Number(b.avg_combo_damage || 0)), 1, ' dmg'),
        good: Number(a.avg_combo_damage || 0) >= 10.0 && Number(a.max_combo_damage_pct || 0) <= 45.0,
        target: `최대 ${Number(a.max_combo_damage_pct || 0).toFixed(1)}% HP (≤45%)`
      }
    ];

    deltaCards.forEach((item) => {
      const box = el('article', { className: `bal-conv-delta-card ${item.good ? 'is-pass' : 'is-warn'}` });
      const topRow = el('div', { className: 'bal-conv-delta-top' });
      topRow.append(
        el('span', { className: 'bal-kpi-label mono' }, item.label),
        el('span', { className: `bal-conv-delta-pill mono ${item.good ? 'is-pass' : 'is-warn'}` }, item.deltaTxt)
      );
      const valRow = el('div', { className: 'bal-conv-delta-flow mono' });
      valRow.append(
        el('span', { className: 'bal-conv-before' }, item.beforeVal),
        el('span', { className: 'bal-conv-arrow', 'aria-hidden': 'true' }, '→'),
        el('strong', { className: 'bal-conv-after' }, item.afterVal)
      );
      box.append(topRow, valRow, el('span', { className: 'bal-kpi-sub mono' }, item.target));
      deltasGrid.appendChild(box);
    });

    // Editorial Before -> After Comparison Table
    clearNode(tableWrap);
    const bBodies = b.bodies || {};
    const aBodies = a.bodies || {};
    const bPairs = b.pairs || {};
    const aPairs = a.pairs || {};

    const bodyRowDef = (bid, label) => {
      const bw = Number((bBodies[bid] || {}).winrate || 0);
      const aw = Number((aBodies[bid] || {}).winrate || 0);
      const ok = aw >= 45.0 && aw <= 55.0;
      return {
        metric: `${formatBalanceBodyIcon(bid)} ${label} 비미러 승률`,
        before: `${bw.toFixed(2)}% (HP ${Math.round(Number((bBodies[bid] || {}).max_hp || 100))})`,
        after: `${aw.toFixed(2)}% (HP ${Math.round(Number((aBodies[bid] || {}).max_hp || 100))})`,
        delta: fmtSigned(aw - bw, 2, '%p'),
        ok,
        status: ok ? 'PASS · 45~55%' : 'CHECK · 45~55%'
      };
    };

    const pairRowDef = (key, label) => {
      const bv = Number(bPairs[key] ?? 50.0);
      const av = Number(aPairs[key] ?? 50.0);
      const ok = av >= 38.0 && av <= 62.0;
      return {
        metric: `1:1 상성 · ${label}`,
        before: `${bv.toFixed(1)}% : ${(100 - bv).toFixed(1)}%`,
        after: `${av.toFixed(1)}% : ${(100 - av).toFixed(1)}%`,
        delta: fmtSigned(av - bv, 1, '%p'),
        ok,
        status: ok ? 'PASS · 38~62%' : 'CHECK · 38~62%'
      };
    };

    const rows = [
      bodyRowDef('body_heavy', '뚱이'),
      bodyRowDef('body_agile', '날렵이'),
      bodyRowDef('body_balanced', '평범이'),
      pairRowDef('body_heavy_vs_body_agile', '뚱이 vs 날렵이'),
      pairRowDef('body_heavy_vs_body_balanced', '뚱이 vs 평범이'),
      pairRowDef('body_agile_vs_body_balanced', '날렵이 vs 평범이'),
      {
        metric: '3체형 승률 격차 (Spread)',
        before: `${Number(b.spread_pp || 0).toFixed(2)} pp (45~55%: ${b.in_45_55 || 0}/3)`,
        after: `${Number(a.spread_pp || 0).toFixed(2)} pp (45~55%: ${a.in_45_55 || 0}/3)`,
        delta: fmtSigned(Number(a.spread_pp || 0) - Number(b.spread_pp || 0), 2, ' pp'),
        ok: Number(a.spread_pp || 0) <= 10.0 && Number(a.in_45_55 || 0) === 3,
        status: Number(a.spread_pp || 0) <= 10.0 && Number(a.in_45_55 || 0) === 3 ? 'PASS · ≤10pp · 3/3' : 'WARN · ≤10pp'
      },
      {
        metric: '라운드 결말 (KO / 장외 / 타임아웃)',
        before: `KO ${Number(b.hp_ko_rate_pct || 0).toFixed(1)}% · RO ${Number(b.ring_out_rate_pct || 0).toFixed(1)}% · TO ${Number(b.timeout_rate_pct || 0).toFixed(1)}%`,
        after: `KO ${Number(a.hp_ko_rate_pct || 0).toFixed(1)}% · RO ${Number(a.ring_out_rate_pct || 0).toFixed(1)}% · TO ${Number(a.timeout_rate_pct || 0).toFixed(1)}%`,
        delta: `TO ${fmtSigned(Number(a.timeout_rate_pct || 0) - Number(b.timeout_rate_pct || 0), 1, '%p')}`,
        ok: Number(a.timeout_rate_pct || 0) <= toLimit && koRoAfter >= 65.0,
        status: Number(a.timeout_rate_pct || 0) <= toLimit && koRoAfter >= 65.0 ? `PASS · TO ≤${toLimit.toFixed(0)}%` : `WARN · TO >${toLimit.toFixed(0)}%`
      },
      {
        metric: '콤보 / 넉백 안전 상한',
        before: `최대 ${Number(b.max_combo_damage_pct || 0).toFixed(1)}% HP · 넉백 ${Number(b.max_knockback_m || 0).toFixed(2)}m`,
        after: `최대 ${Number(a.max_combo_damage_pct || 0).toFixed(1)}% HP · 넉백 ${Number(a.max_knockback_m || 0).toFixed(2)}m`,
        delta: `콤보 ${fmtSigned(Number(a.avg_combo_damage || 0) - Number(b.avg_combo_damage || 0), 1, '')}`,
        ok: Number(a.max_combo_damage_pct || 0) <= 45.0 && Number(a.max_knockback_m || 0) <= 24.0,
        status: Number(a.max_combo_damage_pct || 0) <= 45.0 && Number(a.max_knockback_m || 0) <= 24.0 ? 'PASS · ≤45% / ≤24m' : 'WARN · 상한 초과'
      }
    ];

    const table = el('table', { className: 'bal-conv-table', 'aria-label': 'v125 대비 수렴 전후 비교표' });
    const thead = el('thead');
    const htr = el('tr');
    ['비교 지표', `Before (${b.tag || 'v125'})`, `After (${a.tag || 'v126'})`, '변화 (Δ)', '수렴 판정'].forEach((label) => {
      htr.appendChild(el('th', { scope: 'col', className: 'mono' }, label));
    });
    thead.appendChild(htr);
    table.appendChild(thead);

    const tbody = el('tbody');
    rows.forEach((r) => {
      const tr = el('tr');
      const statusTd = el('td', { className: 'bal-conv-val-status' });
      statusTd.appendChild(
        el('span', { className: `bal-conv-status-pill mono ${r.ok ? 'is-pass' : 'is-warn'}` }, r.status)
      );
      tr.append(
        el('th', { scope: 'row', className: 'bal-conv-metric' }, r.metric),
        el('td', { className: 'bal-conv-val-before mono' }, r.before),
        el('td', { className: 'bal-conv-val-after mono' }, r.after),
        el('td', { className: 'bal-conv-val-delta mono' }, r.delta),
        statusTd
      );
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);
    tableWrap.appendChild(table);
  }

  function renderNet2pE2eCard(report) {
    net2pE2eData = report;
    const pill = document.getElementById('net-e2e-status-pill');
    const body = document.getElementById('net-e2e-body');
    if (!body) return;
    clearNode(body);

    if (!report || typeof report !== 'object') {
      if (pill) {
        pill.className = 'bal-net-pill mono is-waiting';
        pill.textContent = '리포트 생성 대기';
      }
      const fb = el('div', { className: 'bal-net-fallback' });
      fb.append(
        el('span', { className: 'bal-net-fallback-kicker mono' }, 'AUTO-SYNC READY // data/net_2p_e2e_report.json'),
        el('strong', { className: 'bal-net-fallback-title' }, '2인 자동 넷코드 E2E 리포트 생성 대기 중'),
        el(
          'p',
          { className: 'bal-net-fallback-desc' },
          '자동 2P 방 생성·입장·체형/타격/넉백/장외 동기화 E2E 테스트 결과가 site/data/net_2p_e2e_report.json에 배포되면 이 카드에 RTT(ms)·동기화 통과 항목·오차 지표가 읽기 전용으로 자동 표시됩니다.'
        )
      );
      body.appendChild(fb);
      return;
    }

    const rawVerdict = String(report.verdict || report.status || (report.ok === true ? 'PASS' : report.ok === false ? 'FAIL' : 'READY')).toUpperCase();
    const isPass = rawVerdict === 'PASS' || rawVerdict === 'OK' || report.ok === true;
    if (pill) {
      pill.className = `bal-net-pill mono ${isPass ? 'is-pass' : 'is-fail'}`;
      pill.textContent = isPass ? `✓ E2E ${rawVerdict}` : `⚠ E2E ${rawVerdict}`;
    }

    const rtt = report.rtt_metrics && typeof report.rtt_metrics === 'object' ? report.rtt_metrics : {};
    const recon = report.reconnect && typeof report.reconnect === 'object' ? report.reconnect : {};
    const m = report.metrics && typeof report.metrics === 'object' ? report.metrics : report;

    const avgRtt = rtt.mean_ms ?? rtt.p50_ms ?? m.avg_rtt_ms ?? m.rtt_avg_ms ?? report.avg_rtt_ms ?? null;
    const p50Rtt = rtt.p50_ms ?? null;
    const p95Rtt = rtt.p95_ms ?? m.p95_rtt_ms ?? null;
    const maxRtt = rtt.max_ms ?? m.max_rtt_ms ?? m.rtt_max_ms ?? report.max_rtt_ms ?? null;
    const jitterRtt = rtt.jitter_ms ?? null;
    const lossPct = rtt.loss_pct ?? null;
    const reconMs = recon.reconnect_elapsed_ms ?? null;
    const posDrift = m.max_pos_drift_m ?? m.pos_drift_m ?? m.sync_drift_m ?? null;
    const passedChecks = report.passed_steps ?? report.passed_checks ?? m.passed_checks ?? null;
    const totalChecks = report.total_steps ?? report.total_checks ?? m.total_checks ?? null;

    const kv = el('div', { className: 'bal-net-kv-grid' });
    const avgStr =
      avgRtt !== null
        ? `${Number(avgRtt).toFixed(2)} ms${p50Rtt !== null ? ` (P50 ${Number(p50Rtt).toFixed(1)})` : ''}`
        : '—';
    const maxStr =
      p95Rtt !== null && maxRtt !== null
        ? `${Number(p95Rtt).toFixed(1)} / ${Number(maxRtt).toFixed(1)} ms`
        : maxRtt !== null
          ? `${Number(maxRtt).toFixed(1)} ms`
          : '—';
    const thirdLabel = reconMs !== null ? '재접속 복구 / 손실' : '최대 위치 오차';
    const thirdVal =
      reconMs !== null
        ? `${Number(reconMs).toFixed(1)} ms · 손실 ${Number(lossPct ?? 0).toFixed(1)}%`
        : posDrift !== null
          ? `${Number(posDrift).toFixed(3)} m`
          : '—';
    const fourthVal =
      passedChecks !== null && totalChecks !== null
        ? `${passedChecks} / ${totalChecks} PASS`
        : rawVerdict;

    const kvEntries = [
      ['평균 RTT', avgStr],
      ['P95 / 최대 RTT', maxStr],
      [thirdLabel, thirdVal],
      ['자동 E2E 단계', fourthVal]
    ];
    kvEntries.forEach(([k, v]) => {
      const box = el('div', { className: 'bal-stat-pair' });
      box.append(el('span', { className: 'bal-stat-k mono' }, k), el('strong', { className: 'bal-stat-v mono' }, v));
      kv.appendChild(box);
    });
    body.appendChild(kv);

    const STEP_LABELS = {
      health_probe: '릴레이 서버 헬스 체크',
      ws_connect_2p: '2P WebSocket 연결',
      host_create_room: '호스트 4자리 방 생성',
      guest_join_4char_code: '게스트 4자리 방코드 입장',
      guest_ready_sync: '양측 READY 동기화',
      av84_bidirectional_sync: 'v8.4 체형·외형 양방향 동기화',
      match_start_relay: '1:1 대전 시작 릴레이',
      gameplay_in_and_snap_relay: '입력·타격/넉백/장외 스냅샷',
      ping_pong_rtt_20x: `20회 Ping-Pong RTT${jitterRtt !== null ? ` (지터 ${Number(jitterRtt).toFixed(2)}ms)` : ''}`,
      guest_disconnect_and_reconnect_same_code: '동일 방코드 재접속 복구'
    };

    const checkRows = [];
    if (Array.isArray(report.checks) && report.checks.length > 0) {
      report.checks.slice(0, 10).forEach((chk) => {
        checkRows.push({
          label: chk.label || chk.name || chk.id || '검증 항목',
          ok: Boolean(chk.pass ?? chk.ok ?? String(chk.status || '').toUpperCase() === 'PASS')
        });
      });
    } else if (report.steps && typeof report.steps === 'object' && !Array.isArray(report.steps)) {
      Object.entries(report.steps).forEach(([stepKey, stepVal]) => {
        if (!stepVal || typeof stepVal !== 'object') return;
        checkRows.push({
          label: STEP_LABELS[stepKey] || stepKey,
          ok: Boolean(stepVal.ok)
        });
      });
    }

    if (checkRows.length > 0) {
      const ul = el('ul', { className: 'bal-net-checks' });
      checkRows.forEach((chk) => {
        const li = el('li', { className: 'bal-net-check-row' });
        li.append(
          el('span', {}, chk.label),
          el('strong', { className: 'mono' }, chk.ok ? 'PASS ✓' : 'FAIL ✕')
        );
        ul.appendChild(li);
      });
      body.appendChild(ul);
    }

    const genAt = report.generated_at || report.generated_at_utc || report.timestamp || '';
    if (genAt) {
      body.appendChild(el('div', { className: 'bal-cell-ci mono' }, `최근 자동 E2E 기록: ${genAt}`));
    }
  }

  function setup2pFoundersChecklist() {
    let chkState = loadChecklist2pState();
    const progressEl = document.getElementById('bal-check-progress');
    const savedAtEl = document.getElementById('bal-check-saved-at');
    const rttAvgInput = document.getElementById('bal-input-rtt-avg');
    const rttMaxInput = document.getElementById('bal-input-rtt-max');
    const noteInput = document.getElementById('bal-input-2p-note');
    const copyBtn = document.getElementById('btn-copy-2p-checklist');
    const resetBtn = document.getElementById('btn-reset-2p-checklist');

    const syncUI = () => {
      let doneCount = 0;
      CHECKLIST_2P_STEP_DEFS.forEach((def) => {
        const checked = Boolean(chkState.checks[def.key]);
        if (checked) doneCount += 1;
        const cb = document.querySelector(`.bal-step-checkbox[data-step-check="${def.key}"]`);
        if (cb) cb.checked = checked;
        const li = document.querySelector(`.bal-step-item[data-step-key="${def.key}"]`);
        if (li) li.classList.toggle('is-checked', checked);
      });
      if (progressEl) {
        progressEl.textContent = `${doneCount} / ${CHECKLIST_2P_STEP_DEFS.length} 완료`;
        progressEl.classList.toggle('is-done', doneCount === CHECKLIST_2P_STEP_DEFS.length);
      }
      if (savedAtEl) {
        savedAtEl.textContent = chkState.updated_at ? `저장됨 · ${chkState.updated_at}` : '로컬 자동 저장 대기';
      }
      if (rttAvgInput && rttAvgInput.value !== chkState.rtt_avg_ms) rttAvgInput.value = chkState.rtt_avg_ms;
      if (rttMaxInput && rttMaxInput.value !== chkState.rtt_max_ms) rttMaxInput.value = chkState.rtt_max_ms;
      if (noteInput && noteInput.value !== chkState.note) noteInput.value = chkState.note;
    };

    const persist = () => {
      const now = new Date();
      const pad = (n) => String(n).padStart(2, '0');
      chkState.updated_at = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
      saveChecklist2pState(chkState);
      syncUI();
    };

    CHECKLIST_2P_STEP_DEFS.forEach((def) => {
      const cb = document.querySelector(`.bal-step-checkbox[data-step-check="${def.key}"]`);
      if (cb) {
        cb.addEventListener('change', () => {
          chkState.checks[def.key] = cb.checked;
          persist();
        });
      }
    });

    if (rttAvgInput) {
      rttAvgInput.addEventListener('input', () => {
        chkState.rtt_avg_ms = rttAvgInput.value.slice(0, 8);
        persist();
      });
    }
    if (rttMaxInput) {
      rttMaxInput.addEventListener('input', () => {
        chkState.rtt_max_ms = rttMaxInput.value.slice(0, 8);
        persist();
      });
    }
    if (noteInput) {
      noteInput.addEventListener('input', () => {
        chkState.note = noteInput.value.slice(0, 240);
        persist();
      });
    }

    if (copyBtn) {
      copyBtn.addEventListener('click', async () => {
        const lines = [
          '### 임정혁 · 우정원 오늘 저녁 2인 온라인 대전 실전 체크리스트',
          '- 점검자: 임정혁 · 공동창업자 / 우정원 · 공동창업자'
        ];
        CHECKLIST_2P_STEP_DEFS.forEach((d, idx) => {
          lines.push(`- [${chkState.checks[d.key] ? 'x' : ' '}] ${idx + 1}. ${d.label}`);
        });
        lines.push(`- 실측 지연(ms): 평균 ${chkState.rtt_avg_ms || '미입력'} ms / 최대 ${chkState.rtt_max_ms || '미입력'} ms`);
        if (chkState.note) lines.push(`- 메모: ${chkState.note}`);
        if (net2pE2eData) {
          const v = net2pE2eData.verdict || net2pE2eData.status || (net2pE2eData.ok ? 'PASS' : 'CHECK');
          lines.push(`- 자동 2P E2E 리포트: ${v}`);
        }
        const ok = await copyText(lines.join('\n'));
        showToast(ok ? '2인 온라인 대전 점검 결과를 클립보드에 복사했습니다!' : '복사에 실패했습니다.');
      });
    }

    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        chkState = {
          checks: {
            step1_exe: false,
            step2_mypage: false,
            step3_room: false,
            step4_sync: false,
            step5_rtt: false
          },
          rtt_avg_ms: '',
          rtt_max_ms: '',
          note: '',
          updated_at: ''
        };
        saveChecklist2pState(chkState);
        syncUI();
        showToast('2인 실전 체크리스트를 초기화했습니다.');
      });
    }

    syncUI();
  }

  function setupBoard5Balance(balanceData, netReportData) {
    renderBalanceTournament(balanceData);
    renderNet2pE2eCard(netReportData);
    setup2pFoundersChecklist();
  }

  /* ==========================================================================
     Workspace 0 (DEFAULT): Mobile Commute Studio Loop (#ws-inbox)
     SHA-256 PIN-Signed Directives · Wave 2 1-Tap Auditions · Verbatim Approvals
     ========================================================================== */

  const INBOX_KIND_LABELS = {
    directive: '🎙️ 수정 지시',
    wave2_pick: '⚔️ Wave2 픽',
    blog_approve: '📰 블로그 승인',
    cafe_stage0_approve: '☕ 카페 승인'
  };

  const SHA256_K = [
    0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
    0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
    0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
    0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
    0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
    0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
    0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
    0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
  ];

  function utf8EncodeBytes(input) {
    const str = String(input || '');
    if (typeof TextEncoder === 'function') {
      return new TextEncoder().encode(str);
    }
    const out = [];
    for (let i = 0; i < str.length; i += 1) {
      let cp = str.charCodeAt(i);
      if (cp >= 0xd800 && cp <= 0xdbff && i + 1 < str.length) {
        const low = str.charCodeAt(i + 1);
        if (low >= 0xdc00 && low <= 0xdfff) {
          cp = 0x10000 + ((cp - 0xd800) << 10) + (low - 0xdc00);
          i += 1;
        }
      }
      if (cp < 0x80) {
        out.push(cp);
      } else if (cp < 0x800) {
        out.push(0xc0 | (cp >> 6), 0x80 | (cp & 0x3f));
      } else if (cp < 0x10000) {
        out.push(0xe0 | (cp >> 12), 0x80 | ((cp >> 6) & 0x3f), 0x80 | (cp & 0x3f));
      } else {
        out.push(
          0xf0 | (cp >> 18),
          0x80 | ((cp >> 12) & 0x3f),
          0x80 | ((cp >> 6) & 0x3f),
          0x80 | (cp & 0x3f)
        );
      }
    }
    return new Uint8Array(out);
  }

  function pureJsSha256Hex(str) {
    const bytes = utf8EncodeBytes(str);
    const bitLen = bytes.length * 8;
    const paddedLen = Math.ceil((bytes.length + 9) / 64) * 64;
    const buf = new Uint8Array(paddedLen);
    buf.set(bytes);
    buf[bytes.length] = 0x80;
    const view = new DataView(buf.buffer);
    const hiBits = Math.floor(bitLen / 0x100000000);
    const loBits = bitLen >>> 0;
    view.setUint32(paddedLen - 8, hiBits, false);
    view.setUint32(paddedLen - 4, loBits, false);

    let h0 = 0x6a09e667;
    let h1 = 0xbb67ae85;
    let h2 = 0x3c6ef372;
    let h3 = 0xa54ff53a;
    let h4 = 0x510e527f;
    let h5 = 0x9b05688c;
    let h6 = 0x1f83d9ab;
    let h7 = 0x5be0cd19;

    const w = new Uint32Array(64);
    const rotr = (x, n) => (x >>> n) | (x << (32 - n));

    for (let offset = 0; offset < paddedLen; offset += 64) {
      for (let i = 0; i < 16; i += 1) {
        w[i] = view.getUint32(offset + i * 4, false);
      }
      for (let i = 16; i < 64; i += 1) {
        const s0 = rotr(w[i - 15], 7) ^ rotr(w[i - 15], 18) ^ (w[i - 15] >>> 3);
        const s1 = rotr(w[i - 2], 17) ^ rotr(w[i - 2], 19) ^ (w[i - 2] >>> 10);
        w[i] = (w[i - 16] + s0 + w[i - 7] + s1) >>> 0;
      }

      let a = h0;
      let b = h1;
      let c = h2;
      let d = h3;
      let e = h4;
      let f = h5;
      let g = h6;
      let h = h7;

      for (let i = 0; i < 64; i += 1) {
        const S1 = rotr(e, 6) ^ rotr(e, 11) ^ rotr(e, 25);
        const ch = (e & f) ^ (~e & g);
        const temp1 = (h + S1 + ch + SHA256_K[i] + w[i]) >>> 0;
        const S0 = rotr(a, 2) ^ rotr(a, 13) ^ rotr(a, 22);
        const maj = (a & b) ^ (a & c) ^ (b & c);
        const temp2 = (S0 + maj) >>> 0;

        h = g;
        g = f;
        f = e;
        e = (d + temp1) >>> 0;
        d = c;
        c = b;
        b = a;
        a = (temp1 + temp2) >>> 0;
      }

      h0 = (h0 + a) >>> 0;
      h1 = (h1 + b) >>> 0;
      h2 = (h2 + c) >>> 0;
      h3 = (h3 + d) >>> 0;
      h4 = (h4 + e) >>> 0;
      h5 = (h5 + f) >>> 0;
      h6 = (h6 + g) >>> 0;
      h7 = (h7 + h) >>> 0;
    }

    return [h0, h1, h2, h3, h4, h5, h6, h7]
      .map((val) => (val >>> 0).toString(16).padStart(8, '0'))
      .join('');
  }

  async function sha256HexUtf8(str) {
    const raw = String(str || '');
    try {
      if (
        window.crypto &&
        window.crypto.subtle &&
        typeof window.crypto.subtle.digest === 'function'
      ) {
        const bytes = utf8EncodeBytes(raw);
        const digest = await window.crypto.subtle.digest('SHA-256', bytes);
        return Array.from(new Uint8Array(digest))
          .map((b) => b.toString(16).padStart(2, '0'))
          .join('');
      }
    } catch (_err) {
      // Fallback to standard pure-JS SHA-256 on non-HTTPS LAN / restricted contexts
    }
    return pureJsSha256Hex(raw);
  }

  function getStoredFounderPin() {
    try {
      return String(window.localStorage.getItem(FOUNDER_PIN_STORAGE_KEY) || '').trim();
    } catch (_err) {
      return '';
    }
  }

  function setStoredFounderPin(rawPin) {
    const clean = String(rawPin || '').trim().slice(0, 12);
    try {
      if (clean) {
        window.localStorage.setItem(FOUNDER_PIN_STORAGE_KEY, clean);
      } else {
        window.localStorage.removeItem(FOUNDER_PIN_STORAGE_KEY);
      }
    } catch (_err) {
      // ignore storage errors
    }
    return clean;
  }

  function loadMobileDirectiveRecords() {
    try {
      const raw = window.localStorage.getItem(MOBILE_INBOX_CACHE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed.filter((r) => r && typeof r === 'object') : [];
    } catch (_err) {
      return [];
    }
  }

  function saveMobileDirectiveRecords() {
    try {
      window.localStorage.setItem(
        MOBILE_INBOX_CACHE_KEY,
        JSON.stringify(mobileDirectiveRecords.slice(0, 160))
      );
    } catch (_err) {
      // ignore quota errors
    }
  }

  function normalizeMobileDirectiveRecord(raw, extra = {}) {
    if (!raw || typeof raw !== 'object') return null;
    const kind = String(raw.kind || '').trim();
    if (!['directive', 'wave2_pick', 'blog_approve', 'cafe_stage0_approve'].includes(kind)) {
      return null;
    }
    const founder = raw.founder === 'jungwon' ? 'jungwon' : raw.founder === 'junghyuk' ? 'junghyuk' : null;
    if (!founder) return null;
    const itemId = String(raw.item_id || 'general').trim() || 'general';
    const text = String(raw.text || '').trim();
    if (!text) return null;
    const ts = String(raw.ts || extra.created_at || new Date().toISOString());
    const sig = String(raw.sig || '').trim().toLowerCase();
    return {
      v: 1,
      kind,
      founder,
      ts,
      item_id: itemId,
      text,
      sig,
      category:
        extra.category ||
        (kind === 'cafe_stage0_approve' ? 'cafe_stage0_approval_v1' : 'mobile_studio_directive_v1'),
      server_id: String(extra.id || ''),
      ts_ms: parseTimestampMs(ts)
    };
  }

  function recordDedupKey(rec) {
    return `${rec.founder}|${rec.kind}|${rec.item_id}|${rec.ts}|${rec.sig.slice(0, 12)}`;
  }

  function mergeRemoteMobileDirectives(ideaList) {
    if (!Array.isArray(ideaList) || ideaList.length === 0) return false;
    const existingKeys = new Set(mobileDirectiveRecords.map(recordDedupKey));
    let changed = false;

    ideaList.forEach((idea) => {
      if (
        !idea ||
        (idea.category !== 'mobile_studio_directive_v1' && idea.category !== 'cafe_stage0_approval_v1')
      ) {
        return;
      }
      let parsed = null;
      try {
        parsed = JSON.parse(String(idea.text || ''));
      } catch (_err) {
        return;
      }
      const rec = normalizeMobileDirectiveRecord(parsed, {
        id: idea.id,
        category: idea.category,
        created_at: idea.created_at
      });
      if (!rec) return;
      const key = recordDedupKey(rec);
      if (!existingKeys.has(key)) {
        existingKeys.add(key);
        mobileDirectiveRecords.push(rec);
        changed = true;
      }
    });

    if (changed) {
      mobileDirectiveRecords.sort((a, b) => (b.ts_ms || 0) - (a.ts_ms || 0));
      mobileDirectiveRecords = mobileDirectiveRecords.slice(0, 160);
      saveMobileDirectiveRecords();
    }
    return changed;
  }

  function extractWave2OptionKey(text) {
    const m = String(text || '')
      .trim()
      .match(/^([ABC])(?:\s*안|\b|\s*[:|·])/i);
    return m ? m[1].toUpperCase() : null;
  }

  function getLatestMobileRecord(itemId, kind, founderId) {
    let best = null;
    for (let i = 0; i < mobileDirectiveRecords.length; i += 1) {
      const rec = mobileDirectiveRecords[i];
      if (rec.item_id !== itemId || rec.kind !== kind || rec.founder !== founderId) continue;
      if (!best || (rec.ts_ms || 0) >= (best.ts_ms || 0)) {
        best = rec;
      }
    }
    return best;
  }

  function getWave2FounderPick(itemId, founderId) {
    const rec = getLatestMobileRecord(itemId, 'wave2_pick', founderId);
    return rec ? extractWave2OptionKey(rec.text) : null;
  }

  function getMarketingFounderApproval(itemId, kind, founderId) {
    return getLatestMobileRecord(itemId, kind, founderId);
  }

  function setInboxComposerStatus(tone, msg) {
    const elStatus = document.getElementById('inbox-composer-status');
    if (!elStatus) return;
    elStatus.classList.remove('is-ok', 'is-warn', 'is-err');
    if (tone) elStatus.classList.add(`is-${tone}`);
    elStatus.textContent = msg;
  }

  function syncInboxPinUI() {
    const pin = getStoredFounderPin();
    const badge = document.getElementById('inbox-pin-badge');
    const editor = document.getElementById('inbox-pin-editor');
    const input = document.getElementById('inbox-pin-input');
    const clearBtn = document.getElementById('btn-inbox-pin-clear');
    const saveBtn = document.getElementById('btn-inbox-pin-save');
    const cluster = document.getElementById('inbox-pin-cluster');

    if (cluster && pin) {
      cluster.classList.remove('is-pin-needed');
    }
    if (badge) {
      badge.classList.toggle('is-unlocked', Boolean(pin));
      badge.classList.toggle('is-locked', !pin);
      badge.textContent = pin ? '🔓 인증 준비됨 · 변경' : '🔒 PIN 미입력';
      const showEditor = !pin || inboxPinEditorForcedOpen;
      badge.setAttribute('aria-expanded', showEditor ? 'true' : 'false');
    }
    if (editor) {
      editor.hidden = Boolean(pin) && !inboxPinEditorForcedOpen;
    }
    if (input && document.activeElement !== input) {
      input.value = pin;
    }
    if (clearBtn) {
      clearBtn.hidden = !pin;
    }
    if (saveBtn) {
      saveBtn.textContent = pin ? '변경 저장' : '잠금 해제';
    }
  }

  function promptForMissingPin() {
    inboxPinEditorForcedOpen = true;
    syncInboxPinUI();
    const cluster = document.getElementById('inbox-pin-cluster');
    const input = document.getElementById('inbox-pin-input');
    if (cluster) {
      cluster.classList.add('is-pin-needed');
      cluster.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
    if (input) {
      window.setTimeout(() => {
        try {
          input.focus();
        } catch (_err) {
          // ignore
        }
      }, 120);
    }
    setInboxComposerStatus('warn', '먼저 상단 공동창업자 6자리 PIN을 입력해 주세요.');
    showToast('먼저 상단 공동창업자 6자리 PIN을 입력해 주세요');
  }

  async function signAndPostMobileDirective({ kind, itemId, messageText }) {
    const pin = getStoredFounderPin();
    if (!pin) {
      promptForMissingPin();
      return { ok: false, reason: 'missing_pin' };
    }

    const founder = state.activeFounder === 'jungwon' ? 'jungwon' : 'junghyuk';
    const cleanItemId = String(itemId || 'general').trim() || 'general';
    const cleanText = String(messageText || '').trim().slice(0, 1400);
    if (!cleanText) {
      showToast('전송할 내용을 입력해 주세요.');
      return { ok: false, reason: 'empty_text' };
    }

    const ts = new Date().toISOString();
    const preimage = `bioforge_mobile_v1|${pin}|${founder}|${ts}|${cleanItemId}|${cleanText}`;
    const sig = await sha256HexUtf8(preimage);
    const payload = {
      v: 1,
      kind,
      founder,
      ts,
      item_id: cleanItemId,
      text: cleanText,
      sig
    };
    const category =
      kind === 'cafe_stage0_approve' ? 'cafe_stage0_approval_v1' : 'mobile_studio_directive_v1';

    setInboxComposerStatus('', 'SHA-256 서명 검증 패킷 전송 중…');
    try {
      const res = await fetchJsonWithTimeout(
        `${RELAY_API_BASE}/api/ideas`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            author: FOUNDERS[founder].full,
            category,
            text: JSON.stringify(payload)
          })
        },
        7000
      );
      if (!res.ok) throw new Error(`HTTP ${res.status}`);

      const createdId =
        res.data && res.data.idea && res.data.idea.id ? String(res.data.idea.id) : '';
      const rec = normalizeMobileDirectiveRecord(payload, { id: createdId, category });
      if (rec) {
        mobileDirectiveRecords.unshift(rec);
        mobileDirectiveRecords = mobileDirectiveRecords.slice(0, 160);
        saveMobileDirectiveRecords();
      }

      lastSyncedAt = new Date();
      setSyncPill('synced', `🟢 서버 실시간 동기화됨 ${formatKstClock(lastSyncedAt)}`);
      setInboxComposerStatus(
        'ok',
        `전송 완료 (${FOUNDERS[founder].short} · ${INBOX_KIND_LABELS[kind] || kind} · ${formatKstClock(lastSyncedAt)})`
      );
      showToast(`🚀 ${FOUNDERS[founder].short} · ${INBOX_KIND_LABELS[kind] || kind} 서버 전송 완료!`);
      renderMobileInboxRecentStrip();
      renderMobileInboxBoard({ allowInterrupt: true });
      return { ok: true, payload };
    } catch (_err) {
      setInboxComposerStatus('err', '릴레이 서버 전송 실패 — 네트워크 연결을 확인한 뒤 다시 눌러 주세요.');
      showToast('릴레이 서버 전송 실패 — 네트워크 상태를 확인해 주세요.');
      return { ok: false, reason: 'network_error' };
    }
  }

  function renderMobileInboxRecentStrip() {
    const listEl = document.getElementById('inbox-recent-list');
    if (!listEl) return;
    clearNode(listEl);

    if (mobileDirectiveRecords.length === 0) {
      listEl.appendChild(
        el(
          'li',
          { className: 'inbox-recent-empty mono' },
          '아직 전송된 서명 지시·승인 내역이 없습니다. 위 입력창이나 아래 카드에서 1탭으로 전송해 보세요.'
        )
      );
      return;
    }

    mobileDirectiveRecords.slice(0, 5).forEach((rec) => {
      const li = el('li', { className: `inbox-recent-item is-kind-${rec.kind}` });
      const kindLabel = INBOX_KIND_LABELS[rec.kind] || rec.kind;
      const founderShort = FOUNDERS[rec.founder] ? FOUNDERS[rec.founder].short : rec.founder;
      const clockStr = rec.ts_ms ? formatKstClock(new Date(rec.ts_ms)) : '';
      const itemTag = rec.item_id && rec.item_id !== 'general' ? ` · ${rec.item_id}` : '';
      li.append(
        el('span', { className: 'inbox-recent-kind mono' }, kindLabel),
        el('span', { className: 'inbox-recent-meta mono' }, `${founderShort}${clockStr ? ` ${clockStr}` : ''}${itemTag}`),
        el('span', { className: 'inbox-recent-text' }, rec.text)
      );
      listEl.appendChild(li);
    });
  }

  function hasPlayingInboxVideo() {
    const ws = document.getElementById('ws-inbox');
    if (!ws) return false;
    const videos = ws.querySelectorAll('video');
    for (let i = 0; i < videos.length; i += 1) {
      if (!videos[i].paused && !videos[i].ended) return true;
    }
    return false;
  }

  function hasFocusedInboxInlineInput() {
    const active = document.activeElement;
    return Boolean(active && active.classList && active.classList.contains('inbox-inline-input'));
  }

  function scheduleMobileInboxRender({ allowInterrupt = false } = {}) {
    if (!mobileInboxFeed) return;
    if (!allowInterrupt && (hasPlayingInboxVideo() || hasFocusedInboxInlineInput())) {
      mobileInboxRenderDeferred = true;
      return;
    }
    mobileInboxRenderDeferred = false;
    renderMobileInboxBoard({ allowInterrupt });
  }

  function buildInboxInlineDirectiveBar(itemId, placeholderText) {
    const bar = el('div', { className: 'inbox-inline-bar' });
    const input = el('input', {
      type: 'text',
      className: 'inbox-inline-input',
      maxlength: '400',
      'data-inline-item-id': itemId,
      placeholder: placeholderText || '🎙️ 한 줄 수정 지시 (음성 입력 가능)',
      'aria-label': `${itemId} 한 줄 수정 지시`
    });
    if (inboxInlineDrafts.has(itemId)) {
      input.value = inboxInlineDrafts.get(itemId);
    }
    input.addEventListener('input', () => {
      inboxInlineDrafts.set(itemId, input.value);
    });

    const btn = el('button', { type: 'button', className: 'inbox-inline-send-btn' }, '🚀 전송');
    const submitInline = async () => {
      const msg = input.value.trim();
      if (!msg) {
        showToast('한 줄 수정 지시 내용을 입력해 주세요.');
        input.focus();
        return;
      }
      btn.disabled = true;
      const result = await signAndPostMobileDirective({
        kind: 'directive',
        itemId,
        messageText: msg
      });
      btn.disabled = false;
      if (result.ok) {
        input.value = '';
        inboxInlineDrafts.delete(itemId);
      }
    };

    btn.addEventListener('click', submitInline);
    input.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter') {
        ev.preventDefault();
        submitInline();
      }
    });

    bar.append(input, btn);
    return bar;
  }

  function resolveDetailTabForItem(itemId) {
    if (isMatrixItem(itemId)) return 'ws-matrix';
    if (String(itemId).startsWith('frank_') || String(itemId).startsWith('mot_') || String(itemId).startsWith('vfx_') || String(itemId).startsWith('rfc006')) {
      return 'ws-candidates';
    }
    if (String(itemId).startsWith('pilot_') || String(itemId).startsWith('patchnote_')) {
      return 'ws-reels';
    }
    if (String(itemId).startsWith('hud_') || String(itemId).startsWith('v4_') || String(itemId).startsWith('v126_')) {
      return 'ws-polish';
    }
    if (String(itemId).startsWith('proc_')) return 'ws-procurement';
    return 'ws-candidates';
  }

  function collectInboxConflicts() {
    const items = [];

    // 1) Scan existing review_pick_v2 state.picks (3-axis matrix + standard verdicts)
    Object.entries(state.picks).forEach(([itemId, rec]) => {
      if (!rec || String(itemId).startsWith('proc_') || procurementById.has(itemId)) return;
      const jh = normalizeFounderEntry(rec.junghyuk);
      const jw = normalizeFounderEntry(rec.jungwon);
      const tsMs = Math.max(parseTimestampMs(jh.ts), parseTimestampMs(jw.ts));

      if (isMatrixItem(itemId)) {
        const axes = ['m', 'vfx', 's'];
        const hasConflict = axes.some((ax) => jh[ax] && jw[ax] && jh[ax] !== jw[ax]);
        const hasPolish = axes.some(
          (ax) => jh[ax] === 'polish' || jh[ax] === 'replace' || jw[ax] === 'polish' || jw[ax] === 'replace'
        );
        if (hasConflict || hasPolish) {
          items.push({
            kind: 'matrix',
            itemId,
            title: allItemTitles.get(itemId) || itemId,
            isConflict: hasConflict,
            isPolish: hasPolish,
            jhLabel: formatFounder3AxisSummary('junghyuk', jh),
            jwLabel: formatFounder3AxisSummary('jungwon', jw),
            jhTone: [jh.m, jh.vfx, jh.s].includes('replace') ? 'replace' : [jh.m, jh.vfx, jh.s].includes('polish') ? 'polish' : [jh.m, jh.vfx, jh.s].includes('ok') ? 'ok' : '',
            jwTone: [jw.m, jw.vfx, jw.s].includes('replace') ? 'replace' : [jw.m, jw.vfx, jw.s].includes('polish') ? 'polish' : [jw.m, jw.vfx, jw.s].includes('ok') ? 'ok' : '',
            notes: [
              jh.note ? `임정혁: ${jh.note}` : '',
              jw.note ? `우정원: ${jw.note}` : ''
            ].filter(Boolean),
            detailTab: 'ws-matrix',
            tsMs
          });
        }
      } else {
        const hasConflict = Boolean(jh.verdict && jw.verdict && jh.verdict !== jw.verdict);
        const hasPolish = Boolean(
          jh.verdict === 'polish' ||
            jh.verdict === 'replace' ||
            jw.verdict === 'polish' ||
            jw.verdict === 'replace'
        );
        if (hasConflict || hasPolish) {
          items.push({
            kind: 'standard',
            itemId,
            title: allItemTitles.get(itemId) || itemId,
            isConflict: hasConflict,
            isPolish: hasPolish,
            jhLabel: `임정혁: ${jh.verdict ? CHOICE_BADGES[jh.verdict] : '미정'}`,
            jwLabel: `우정원: ${jw.verdict ? CHOICE_BADGES[jw.verdict] : '미정'}`,
            jhTone: jh.verdict || '',
            jwTone: jw.verdict || '',
            notes: [
              jh.note ? `임정혁: ${jh.note}` : '',
              jw.note ? `우정원: ${jw.note}` : ''
            ].filter(Boolean),
            detailTab: resolveDetailTabForItem(itemId),
            tsMs
          });
        }
      }
    });

    // 2) Scan Wave 2 A/B/C picks for founder disagreement
    const wave2List = (mobileInboxFeed && Array.isArray(mobileInboxFeed.wave2_auditions))
      ? mobileInboxFeed.wave2_auditions
      : [];
    wave2List.forEach((w) => {
      const jhRec = getLatestMobileRecord(w.id, 'wave2_pick', 'junghyuk');
      const jwRec = getLatestMobileRecord(w.id, 'wave2_pick', 'jungwon');
      const jhOpt = jhRec ? extractWave2OptionKey(jhRec.text) : null;
      const jwOpt = jwRec ? extractWave2OptionKey(jwRec.text) : null;
      if (jhOpt && jwOpt && jhOpt !== jwOpt) {
        items.push({
          kind: 'wave2',
          itemId: w.id,
          title: `Wave 2 · ${w.title}`,
          isConflict: true,
          isPolish: false,
          jhLabel: `임정혁: ${jhOpt}안`,
          jwLabel: `우정원: ${jwOpt}안`,
          jhTone: 'wave2',
          jwTone: 'wave2',
          notes: [],
          wave2Obj: w,
          detailTab: 'ws-inbox',
          tsMs: Math.max(jhRec ? jhRec.ts_ms : 0, jwRec ? jwRec.ts_ms : 0)
        });
      }
    });

    items.sort((a, b) => {
      if (a.isConflict !== b.isConflict) return a.isConflict ? -1 : 1;
      return (b.tsMs || 0) - (a.tsMs || 0);
    });
    return items;
  }

  function buildInboxConflictCard(item) {
    const card = el('article', {
      className: `inbox-card ${item.isConflict ? 'is-conflict-card' : 'is-polish-card'}`,
      'data-inbox-conflict': item.itemId
    });

    const head = el('div', { className: 'inbox-card-head' });
    const left = el('div', { className: 'inbox-card-head-left' });
    left.appendChild(
      el(
        'span',
        { className: `inbox-tag-pill mono ${item.isConflict ? 'is-conflict' : 'is-polish'}` },
        item.isConflict ? '⚡ 의견 갈림' : '🔧 다듬기/교체 대기'
      )
    );
    const right = el('div', { className: 'inbox-card-head-right' });
    right.appendChild(el('span', { className: 'inbox-tag-pill mono' }, item.itemId));
    head.append(left, right);

    const body = el('div', { className: 'inbox-card-body' });
    body.appendChild(el('h4', { className: 'inbox-card-title' }, item.title));

    const fRow = el('div', { className: 'inbox-founders-row' });
    fRow.append(
      el('span', { className: `inbox-f-pill mono${item.jhTone ? ` is-${item.jhTone}` : ''}` }, item.jhLabel),
      el('span', { className: `inbox-f-pill mono${item.jwTone ? ` is-${item.jwTone}` : ''}` }, item.jwLabel)
    );
    body.appendChild(fRow);

    if (item.notes.length > 0) {
      body.appendChild(el('div', { className: 'inbox-partner-note' }, item.notes.join(' / ')));
    }

    const actions = el('div', { className: 'inbox-action-row' });
    if (item.kind === 'wave2' && item.wave2Obj) {
      (item.wave2Obj.options || []).forEach((opt) => {
        const myPick = getWave2FounderPick(item.itemId, state.activeFounder);
        const btn = el(
          'button',
          {
            type: 'button',
            className: `inbox-vote-btn is-ok${myPick === opt.key ? ' is-selected' : ''}`
          },
          `${opt.key}안으로 통일`
        );
        btn.addEventListener('click', () => {
          signAndPostMobileDirective({
            kind: 'wave2_pick',
            itemId: item.itemId,
            messageText: `${opt.key}안 선택: ${opt.label}`
          });
        });
        actions.appendChild(btn);
      });
    } else if (item.kind === 'standard') {
      const myVerdict = getFounderEntry(item.itemId, state.activeFounder).verdict;
      const okBtn = el(
        'button',
        {
          type: 'button',
          className: `inbox-vote-btn is-ok${myVerdict === 'ok' ? ' is-selected' : ''}`
        },
        '✅ OK'
      );
      okBtn.addEventListener('click', () => {
        setStandardVerdict(item.itemId, 'ok');
        renderMobileInboxBoard({ allowInterrupt: true });
      });

      const polBtn = el(
        'button',
        {
          type: 'button',
          className: `inbox-vote-btn is-polish${myVerdict === 'polish' ? ' is-selected' : ''}`
        },
        '🔧 다듬기'
      );
      polBtn.addEventListener('click', () => {
        setStandardVerdict(item.itemId, 'polish');
        renderMobileInboxBoard({ allowInterrupt: true });
      });

      actions.append(okBtn, polBtn);
    }

    if (item.detailTab && item.detailTab !== 'ws-inbox') {
      const jumpBtn = el('button', { type: 'button', className: 'inbox-jump-btn mono' }, '상세 보기 ↗');
      jumpBtn.addEventListener('click', () => {
        switchWorkspace(item.detailTab, { updateHash: true, scroll: true });
      });
      actions.appendChild(jumpBtn);
    }

    body.append(actions, buildInboxInlineDirectiveBar(item.itemId, '🎙️ 이 항목 수정 지시 (예: 타이밍 2프레임 조정)'));
    card.append(head, body);
    return card;
  }

  function attachSoundOnVideoListeners(videoEl, speedBtn) {
    videoEl.volume = state.volume;
    videoEl.addEventListener('play', () => {
      stopSingleTrack();
      stopMixerSources();
      stopAllVideoSound(videoEl);
      videoEl.volume = state.volume;
      activeSoundVideo = videoEl;
    });
    const flushIfDone = () => {
      if (mobileInboxRenderDeferred && !hasPlayingInboxVideo() && !hasFocusedInboxInlineInput()) {
        mobileInboxRenderDeferred = false;
        renderMobileInboxBoard({ allowInterrupt: false });
      }
    };
    videoEl.addEventListener('pause', flushIfDone);
    videoEl.addEventListener('ended', flushIfDone);

    if (speedBtn) {
      speedBtn.addEventListener('click', () => {
        const isSlow = Math.abs((videoEl.playbackRate || 1) - 0.5) < 0.05;
        videoEl.playbackRate = isSlow ? 1.0 : 0.5;
        speedBtn.classList.toggle('is-slow', !isSlow);
        speedBtn.setAttribute('aria-pressed', !isSlow ? 'true' : 'false');
        speedBtn.textContent = !isSlow ? '🐢 0.5x ON (1x 복귀)' : '🐢 0.5x 슬로모';
      });
    }
  }

  function buildInboxPatchClipCard(clip) {
    const jh = getFounderEntry(clip.id, 'junghyuk');
    const jw = getFounderEntry(clip.id, 'jungwon');
    const myVerdict = getFounderEntry(clip.id, state.activeFounder).verdict;

    const card = el('article', {
      className: 'inbox-card is-clip-card',
      'data-inbox-clip': clip.id
    });

    const head = el('div', { className: 'inbox-card-head' });
    const left = el('div', { className: 'inbox-card-head-left' });
    left.appendChild(el('span', { className: 'inbox-tag-pill mono' }, clip.badge || clip.patch_tag || 'v1.3.x'));
    const right = el('div', { className: 'inbox-card-head-right' });
    right.appendChild(
      el(
        'span',
        { className: 'inbox-tag-pill is-sound mono' },
        clip.has_audio === false ? '🔇 무음 클립' : '🔊 사운드 ON'
      )
    );
    head.append(left, right);

    const videoWrap = el('div', { className: 'inbox-video-wrap' });
    const vAttrs = {
      className: 'inbox-video-player',
      controls: '',
      playsinline: '',
      preload: 'metadata',
      'aria-label': `${clip.title} 소리 ON 시사 영상`
    };
    if (clip.poster_url) {
      vAttrs.poster = normalizeHref(clip.poster_url);
    }
    const video = el('video', vAttrs);
    video.appendChild(el('source', { src: normalizeHref(clip.video_url), type: 'video/mp4' }));

    const toolbar = el('div', { className: 'inbox-video-toolbar mono' });
    const speedBtn = el(
      'button',
      { type: 'button', className: 'inbox-speed-btn mono', 'aria-pressed': 'false' },
      '🐢 0.5x 슬로모'
    );
    toolbar.append(
      el('span', {}, `🔊 재생 시 소리 ON · ${clip.patch_tag || '60fps'}`),
      speedBtn
    );
    videoWrap.append(video, toolbar);
    attachSoundOnVideoListeners(video, speedBtn);

    const body = el('div', { className: 'inbox-card-body' });
    body.append(
      el('h4', { className: 'inbox-card-title' }, clip.title),
      el('p', { className: 'inbox-card-summary' }, clip.summary || '')
    );

    const fRow = el('div', { className: 'inbox-founders-row' });
    fRow.append(
      el(
        'span',
        { className: `inbox-f-pill mono${jh.verdict ? ` is-${jh.verdict}` : ''}` },
        `임정혁: ${jh.verdict ? CHOICE_BADGES[jh.verdict] : '미확인'}`
      ),
      el(
        'span',
        { className: `inbox-f-pill mono${jw.verdict ? ` is-${jw.verdict}` : ''}` },
        `우정원: ${jw.verdict ? CHOICE_BADGES[jw.verdict] : '미확인'}`
      )
    );
    body.appendChild(fRow);

    const actions = el('div', { className: 'inbox-action-row' });
    const okBtn = el(
      'button',
      {
        type: 'button',
        className: `inbox-vote-btn is-ok${myVerdict === 'ok' ? ' is-selected' : ''}`,
        'aria-pressed': myVerdict === 'ok' ? 'true' : 'false'
      },
      '✅ OK 확인'
    );
    okBtn.addEventListener('click', () => {
      setStandardVerdict(clip.id, 'ok');
      renderMobileInboxBoard({ allowInterrupt: true });
    });

    const polishBtn = el(
      'button',
      {
        type: 'button',
        className: `inbox-vote-btn is-polish${myVerdict === 'polish' ? ' is-selected' : ''}`,
        'aria-pressed': myVerdict === 'polish' ? 'true' : 'false'
      },
      '🔧 다듬기 요청'
    );
    polishBtn.addEventListener('click', () => {
      setStandardVerdict(clip.id, 'polish');
      renderMobileInboxBoard({ allowInterrupt: true });
    });

    actions.append(okBtn, polishBtn);
    body.append(
      actions,
      buildInboxInlineDirectiveBar(clip.id, '🎙️ 이 클립 한 줄 수정 지시 (예: 히트스톱 +2f)')
    );
    card.append(head, videoWrap, body);
    return card;
  }

  function buildInboxWave2Card(item) {
    const jhPick = getWave2FounderPick(item.id, 'junghyuk');
    const jwPick = getWave2FounderPick(item.id, 'jungwon');
    const myPick = state.activeFounder === 'jungwon' ? jwPick : jhPick;
    const isConflict = Boolean(jhPick && jwPick && jhPick !== jwPick);

    const card = el('article', {
      className: `inbox-card is-wave2-card${isConflict ? ' is-conflict-card' : ''}`,
      'data-inbox-wave2': item.id
    });

    const head = el('div', { className: 'inbox-card-head' });
    const left = el('div', { className: 'inbox-card-head-left' });
    left.appendChild(el('span', { className: 'inbox-tag-pill mono' }, item.badge || 'Wave 2'));
    left.appendChild(el('span', { className: 'inbox-tag-pill mono' }, item.subtitle || item.category));
    const right = el('div', { className: 'inbox-card-head-right' });
    if (isConflict) {
      right.appendChild(el('span', { className: 'inbox-tag-pill is-conflict mono' }, '⚡ 의견 갈림'));
    }
    head.append(left, right);

    const body = el('div', { className: 'inbox-card-body' });
    body.append(
      el('h4', { className: 'inbox-card-title' }, item.title),
      el('p', { className: 'inbox-card-summary' }, item.summary || '')
    );

    const fRow = el('div', { className: 'inbox-founders-row' });
    fRow.append(
      el(
        'span',
        { className: `inbox-f-pill mono${jhPick ? ' is-wave2' : ''}` },
        `정혁: ${jhPick ? `${jhPick}안` : '미정'}`
      ),
      el(
        'span',
        { className: `inbox-f-pill mono${jwPick ? ' is-wave2' : ''}` },
        `정원: ${jwPick ? `${jwPick}안` : '미정'}`
      )
    );
    body.appendChild(fRow);

    const optWrap = el('div', {
      className: 'inbox-wave2-options',
      role: 'group',
      'aria-label': `${item.title} A/B/C 오디션 선택`
    });
    const optionsWithVideos = [];

    (item.options || []).forEach((opt) => {
      const selected = myPick === opt.key;
      const btn = el('button', {
        type: 'button',
        className: `inbox-w2-opt-btn${selected ? ' is-selected' : ''}`,
        'aria-pressed': selected ? 'true' : 'false'
      });
      const top = el('div', { className: 'inbox-w2-opt-top' });
      top.append(
        el('span', { className: 'inbox-w2-opt-label' }, `${selected ? '✓ ' : ''}${opt.label}`),
        el('span', { className: 'inbox-w2-opt-spec mono' }, opt.spec_badge || `${opt.key}안`)
      );
      btn.append(top, el('span', { className: 'inbox-w2-opt-desc' }, opt.desc || ''));
      btn.addEventListener('click', async () => {
        btn.disabled = true;
        await signAndPostMobileDirective({
          kind: 'wave2_pick',
          itemId: item.id,
          messageText: `${opt.key}안 선택: ${opt.label}`
        });
        btn.disabled = false;
      });
      optWrap.appendChild(btn);

      if (opt.preview_video) {
        optionsWithVideos.push(opt);
      }
    });
    body.appendChild(optWrap);

    if (optionsWithVideos.length > 0) {
      const prevDetails = el('details', { className: 'inbox-w2-preview-details' });
      prevDetails.appendChild(
        el('summary', { className: 'mono' }, `🎬 참고 실화면 클립 ${optionsWithVideos.length}종 펼치기 (Sound ON)`)
      );
      const prevGrid = el('div', { className: 'inbox-w2-preview-grid' });
      optionsWithVideos.forEach((opt) => {
        const box = el('div', {});
        box.appendChild(el('div', { className: 'inbox-w2-mini-clip-label mono' }, `${opt.key}안 참고 클립 · ${opt.spec_badge}`));
        const vid = el('video', {
          className: 'inbox-video-player',
          controls: '',
          playsinline: '',
          preload: 'metadata',
          'aria-label': `${item.title} ${opt.key}안 참고 영상`
        });
        vid.appendChild(el('source', { src: normalizeHref(opt.preview_video), type: 'video/mp4' }));
        attachSoundOnVideoListeners(vid, null);
        box.appendChild(vid);
        prevGrid.appendChild(box);
      });
      prevDetails.appendChild(prevGrid);
      body.appendChild(prevDetails);
    }

    body.appendChild(
      buildInboxInlineDirectiveBar(item.id, `🎙️ ${item.category} 세부 의견 (예: C안 기준 2타 선딜 빠르게)`)
    );
    card.append(head, body);
    return card;
  }

  function buildInboxMarketingCard(item, isCafe) {
    const kind = isCafe ? 'cafe_stage0_approve' : 'blog_approve';
    const jhApp = getMarketingFounderApproval(item.id, kind, 'junghyuk');
    const jwApp = getMarketingFounderApproval(item.id, kind, 'jungwon');
    const myApp = state.activeFounder === 'jungwon' ? jwApp : jhApp;

    const card = el('article', {
      className: 'inbox-card is-mkt-card',
      'data-inbox-mkt': item.id
    });

    const head = el('div', { className: 'inbox-card-head' });
    const left = el('div', { className: 'inbox-card-head-left' });
    if (isCafe) {
      left.append(
        el('span', { className: 'inbox-tag-pill is-cafe mono' }, `${item.slot} · ${item.cafe_target}`),
        el('span', { className: 'inbox-tag-pill mono' }, item.board || '자유게시판')
      );
    } else {
      left.append(
        el('span', { className: 'inbox-tag-pill mono' }, item.day_label || 'BLOG'),
        el('span', { className: 'inbox-tag-pill is-cafe mono' }, item.target_date || '')
      );
    }
    const right = el('div', { className: 'inbox-card-head-right' });
    right.appendChild(
      el('span', { className: 'inbox-tag-pill mono' }, isCafe ? '기검수 원문' : item.category || '블로그')
    );
    head.append(left, right);

    const body = el('div', { className: 'inbox-card-body' });
    body.appendChild(el('h4', { className: 'inbox-card-title' }, item.title));

    if (isCafe) {
      body.appendChild(el('div', { className: 'inbox-verbatim-box' }, item.preview_body || ''));
      const det = el('details', { className: 'inbox-mkt-details' });
      det.appendChild(el('summary', { className: 'mono' }, '📋 대체 제목 · 댓글 응대 1줄 · 출처 확인'));
      const fullLines = [];
      if (item.alt_title) fullLines.push(`대체 제목: ${item.alt_title}`);
      if (item.reply_hint) fullLines.push(`댓글 응대 1줄: ${item.reply_hint}`);
      fullLines.push(`원문 출처: ${item.source_doc || 'docs/marketing/COMMUNITY_PR_PLAYBOOK.md'} (${item.slot})`);
      det.appendChild(el('div', { className: 'inbox-mkt-fulltext mono' }, fullLines.join('\n\n')));
      body.appendChild(det);
    } else {
      body.appendChild(el('p', { className: 'inbox-card-summary' }, item.excerpt || ''));
      if (item.full_body) {
        const det = el('details', { className: 'inbox-mkt-details' });
        det.appendChild(el('summary', { className: 'mono' }, '📄 블로그 원고 전문 펼치기'));
        det.appendChild(el('div', { className: 'inbox-mkt-fulltext' }, item.full_body));
        body.appendChild(det);
      }
    }

    const fRow = el('div', { className: 'inbox-founders-row' });
    fRow.append(
      el(
        'span',
        { className: `inbox-f-pill mono${jhApp ? ' is-ok' : ''}` },
        jhApp ? '임정혁 승인됨 ✅' : '임정혁 대기'
      ),
      el(
        'span',
        { className: `inbox-f-pill mono${jwApp ? ' is-ok' : ''}` },
        jwApp ? '우정원 승인됨 ✅' : '우정원 대기'
      )
    );
    body.appendChild(fRow);

    const actions = el('div', { className: 'inbox-action-row' });
    const appBtn = el(
      'button',
      {
        type: 'button',
        className: `inbox-vote-btn is-approve${myApp ? ' is-selected' : ''}`,
        'aria-pressed': myApp ? 'true' : 'false'
      },
      myApp ? '✅ 발행 승인 완료 (재전송)' : '✅ 발행 승인'
    );
    appBtn.addEventListener('click', async () => {
      appBtn.disabled = true;
      const msg = isCafe
        ? `카페 Stage 0 발행 승인: ${item.slot} [${item.cafe_target}] ${item.title}`
        : `블로그 발행 승인: ${item.day_label} (${item.target_date}) ${item.title}`;
      await signAndPostMobileDirective({
        kind,
        itemId: item.id,
        messageText: msg
      });
      appBtn.disabled = false;
    });
    actions.appendChild(appBtn);

    body.append(
      actions,
      buildInboxInlineDirectiveBar(
        item.id,
        isCafe ? '🎙️ 이 카페 글 보류/수정 메모' : '🎙️ 이 블로그 원고 수정 지시'
      )
    );
    card.append(head, body);
    return card;
  }

  function buildInboxCompletedCard(entry) {
    const card = el('article', { className: 'inbox-card is-completed-card' });
    const head = el('div', { className: 'inbox-card-head' });
    head.append(
      el('span', { className: 'inbox-tag-pill is-done mono' }, `✅ 완료 · ${entry.groupLabel}`),
      el('span', { className: 'inbox-tag-pill mono' }, entry.itemId)
    );
    const body = el('div', { className: 'inbox-card-body' });
    body.appendChild(el('h4', { className: 'inbox-card-title' }, entry.title));
    const fRow = el('div', { className: 'inbox-founders-row' });
    fRow.append(
      el('span', { className: 'inbox-f-pill is-ok mono' }, entry.jhSummary),
      el('span', { className: 'inbox-f-pill is-ok mono' }, entry.jwSummary)
    );
    body.appendChild(fRow);

    if (entry.onReopen) {
      const actions = el('div', { className: 'inbox-action-row' });
      const reopenBtn = el('button', { type: 'button', className: 'inbox-jump-btn mono' }, '🔧 다듬기로 다시 열기');
      reopenBtn.addEventListener('click', entry.onReopen);
      actions.appendChild(reopenBtn);
      body.appendChild(actions);
    }

    body.appendChild(buildInboxInlineDirectiveBar(entry.itemId, '🎙️ 추가 지시가 있으면 한 줄로 전송'));
    card.append(head, body);
    return card;
  }

  function renderMobileInboxBoard() {
    const conflictsGrid = document.getElementById('inbox-conflicts-grid');
    const clipsGrid = document.getElementById('inbox-clips-grid');
    const wave2Grid = document.getElementById('inbox-wave2-grid');
    const blogGrid = document.getElementById('inbox-blog-grid');
    const cafeGrid = document.getElementById('inbox-cafe-grid');
    const completedGrid = document.getElementById('inbox-completed-grid');

    if (!conflictsGrid || !clipsGrid || !wave2Grid || !blogGrid || !cafeGrid || !completedGrid) return;

    const completedEntries = [];

    // 1. Conflicts / Polish Queue
    clearNode(conflictsGrid);
    const conflicts = collectInboxConflicts();
    if (conflicts.length === 0) {
      conflictsGrid.appendChild(
        el(
          'div',
          { className: 'inbox-clean-banner' },
          '✅ 현재 공동창업자 의견 갈림 및 다듬기 대기 항목이 0건입니다.'
        )
      );
    } else {
      conflicts.forEach((c) => conflictsGrid.appendChild(buildInboxConflictCard(c)));
    }

    // 2. Patch Clips (Sound ON)
    clearNode(clipsGrid);
    const patchClips =
      mobileInboxFeed && Array.isArray(mobileInboxFeed.patch_clips) ? mobileInboxFeed.patch_clips : [];
    let activeClipsCount = 0;
    patchClips.forEach((clip) => {
      const jh = getFounderEntry(clip.id, 'junghyuk');
      const jw = getFounderEntry(clip.id, 'jungwon');
      if (jh.verdict === 'ok' && jw.verdict === 'ok') {
        completedEntries.push({
          groupLabel: '패치 실화면',
          itemId: clip.id,
          title: clip.title,
          jhSummary: '임정혁: ✅ OK',
          jwSummary: '우정원: ✅ OK',
          onReopen: () => {
            setStandardVerdict(clip.id, 'polish');
            renderMobileInboxBoard();
          }
        });
      } else {
        activeClipsCount += 1;
        clipsGrid.appendChild(buildInboxPatchClipCard(clip));
      }
    });
    if (activeClipsCount === 0) {
      clipsGrid.appendChild(
        el(
          'div',
          { className: 'inbox-clean-banner' },
          patchClips.length > 0
            ? '✅ 모든 최신 패치 실화면 클립이 두 공동창업자 OK 완료되어 하단 완료 서랍으로 접혔습니다.'
            : '패치 실화면 피드 로딩 대기 중…'
        )
      );
    }

    // 3. Wave 2 Auditions
    clearNode(wave2Grid);
    const wave2List =
      mobileInboxFeed && Array.isArray(mobileInboxFeed.wave2_auditions)
        ? mobileInboxFeed.wave2_auditions
        : [];
    let activeWave2Count = 0;
    wave2List.forEach((w) => {
      const jhPick = getWave2FounderPick(w.id, 'junghyuk');
      const jwPick = getWave2FounderPick(w.id, 'jungwon');
      if (jhPick && jwPick && jhPick === jwPick) {
        completedEntries.push({
          groupLabel: 'Wave 2 픽',
          itemId: w.id,
          title: w.title,
          jhSummary: `정혁: ${jhPick}안 합의`,
          jwSummary: `정원: ${jwPick}안 합의`
        });
      } else {
        activeWave2Count += 1;
        wave2Grid.appendChild(buildInboxWave2Card(w));
      }
    });
    if (activeWave2Count === 0 && wave2List.length > 0) {
      wave2Grid.appendChild(
        el(
          'div',
          { className: 'inbox-clean-banner' },
          '✅ Wave 2 4대 무기 카테고리 모두 두 공동창업자 합의가 완료되어 하단 완료 서랍으로 이동했습니다.'
        )
      );
    }

    // 4. Marketing Previews (Blog + Verbatim Cafe Stage 0)
    const mkt = (mobileInboxFeed && mobileInboxFeed.marketing_previews) || {};
    const policyEl = document.getElementById('inbox-mkt-policy');
    if (policyEl && mkt.policy_note) {
      policyEl.textContent = mkt.policy_note;
    }

    clearNode(blogGrid);
    const blogs = Array.isArray(mkt.blog_drafts) ? mkt.blog_drafts : [];
    let activeBlogCount = 0;
    blogs.forEach((b) => {
      const jhApp = getMarketingFounderApproval(b.id, 'blog_approve', 'junghyuk');
      const jwApp = getMarketingFounderApproval(b.id, 'blog_approve', 'jungwon');
      if (jhApp && jwApp) {
        completedEntries.push({
          groupLabel: `블로그 ${b.day_label}`,
          itemId: b.id,
          title: b.title,
          jhSummary: '임정혁 승인됨 ✅',
          jwSummary: '우정원 승인됨 ✅'
        });
      } else {
        activeBlogCount += 1;
        blogGrid.appendChild(buildInboxMarketingCard(b, false));
      }
    });
    if (activeBlogCount === 0 && blogs.length > 0) {
      blogGrid.appendChild(
        el('div', { className: 'inbox-clean-banner' }, '✅ 예정된 블로그 원고 모두 양측 발행 승인 완료!')
      );
    }

    clearNode(cafeGrid);
    const cafes = Array.isArray(mkt.cafe_stage0_pool) ? mkt.cafe_stage0_pool : [];
    let activeCafeCount = 0;
    cafes.forEach((c) => {
      const jhApp = getMarketingFounderApproval(c.id, 'cafe_stage0_approve', 'junghyuk');
      const jwApp = getMarketingFounderApproval(c.id, 'cafe_stage0_approve', 'jungwon');
      if (jhApp && jwApp) {
        completedEntries.push({
          groupLabel: `카페 ${c.slot}`,
          itemId: c.id,
          title: `[${c.cafe_target}] ${c.title}`,
          jhSummary: '임정혁 승인됨 ✅',
          jwSummary: '우정원 승인됨 ✅'
        });
      } else {
        activeCafeCount += 1;
        cafeGrid.appendChild(buildInboxMarketingCard(c, true));
      }
    });
    if (activeCafeCount === 0 && cafes.length > 0) {
      cafeGrid.appendChild(
        el('div', { className: 'inbox-clean-banner' }, '✅ 미게시 카페 Stage 0 풀 모두 양측 승인 완료!')
      );
    }

    // 5. Auto-Fold Completed Drawer
    clearNode(completedGrid);
    if (completedEntries.length === 0) {
      completedGrid.appendChild(
        el(
          'p',
          { className: 'loading-placeholder mono' },
          '두 공동창업자(임정혁 · 우정원)가 모두 OK/합의/승인한 항목이 자동으로 여기에 접힙니다.'
        )
      );
    } else {
      completedEntries.forEach((entry) => completedGrid.appendChild(buildInboxCompletedCard(entry)));
    }

    // 6. Update Counters & Tab Badge
    const activeMktCount = activeBlogCount + activeCafeCount;
    const totalPending = conflicts.length + activeClipsCount + activeWave2Count + activeMktCount;
    const setNum = (id, n) => {
      const node = document.getElementById(id);
      if (node) node.textContent = String(n);
    };
    setNum('inbox-cnt-conflicts', conflicts.length);
    setNum('inbox-cnt-clips', activeClipsCount);
    setNum('inbox-cnt-wave2', activeWave2Count);
    setNum('inbox-cnt-marketing', activeMktCount);
    setNum('inbox-cnt-completed', completedEntries.length);
    setNum('inbox-completed-count', completedEntries.length);
    setNum('ws-inbox-badge', totalPending);
  }

  function setupBoard0MobileInbox(feedData) {
    mobileInboxFeed = feedData || null;

    if (mobileInboxFeed) {
      (mobileInboxFeed.patch_clips || []).forEach((c) => {
        if (c && c.id && c.title) allItemTitles.set(c.id, c.title);
      });
      (mobileInboxFeed.wave2_auditions || []).forEach((w) => {
        if (w && w.id && w.title) allItemTitles.set(w.id, `Wave 2 · ${w.title}`);
      });
      const metaEl = document.getElementById('inbox-feed-meta');
      if (metaEl && mobileInboxFeed.version) {
        metaEl.textContent = `${mobileInboxFeed.version} · Sound ON · SHA-256 PIN 서명`;
      }
    }

    // Synced Founder Toggle inside #ws-inbox
    document.querySelectorAll('.inbox-founder-btn[data-inbox-founder]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const fId = btn.getAttribute('data-inbox-founder');
        if (fId === 'junghyuk' || fId === 'jungwon') {
          state.activeFounder = fId;
          saveState();
          syncFounderSwitchers();
          renderMobileInboxBoard();
          showToast(`인박스 발신자: ${FOUNDERS[fId].full}`);
        }
      });
    });

    // PIN Lock / Unlock Controls (stored ONLY in localStorage bf_studio_founder_pin_v1)
    const pinBadge = document.getElementById('inbox-pin-badge');
    const pinInput = document.getElementById('inbox-pin-input');
    const pinSaveBtn = document.getElementById('btn-inbox-pin-save');
    const pinClearBtn = document.getElementById('btn-inbox-pin-clear');

    const persistPinFromInput = ({ announce = true } = {}) => {
      if (!pinInput) return;
      const saved = setStoredFounderPin(pinInput.value);
      if (saved) {
        inboxPinEditorForcedOpen = false;
        if (announce) {
          setInboxComposerStatus('ok', '공동창업자 서명 PIN이 브라우저 로컬에 안전 저장되었습니다.');
          showToast('🔓 공동창업자 PIN 저장 완료 (로컬 전용)');
        }
      } else if (announce) {
        setInboxComposerStatus('warn', 'PIN을 입력해 주세요.');
      }
      syncInboxPinUI();
    };

    if (pinBadge) {
      pinBadge.addEventListener('click', () => {
        inboxPinEditorForcedOpen = !inboxPinEditorForcedOpen;
        syncInboxPinUI();
        if (inboxPinEditorForcedOpen && pinInput) {
          pinInput.focus();
        }
      });
    }
    if (pinSaveBtn) {
      pinSaveBtn.addEventListener('click', () => persistPinFromInput({ announce: true }));
    }
    if (pinInput) {
      pinInput.addEventListener('keydown', (ev) => {
        if (ev.key === 'Enter') {
          ev.preventDefault();
          persistPinFromInput({ announce: true });
        }
      });
      pinInput.addEventListener('change', () => {
        if (pinInput.value.trim().length >= 4) {
          persistPinFromInput({ announce: false });
        }
      });
    }
    if (pinClearBtn) {
      pinClearBtn.addEventListener('click', () => {
        setStoredFounderPin('');
        if (pinInput) pinInput.value = '';
        inboxPinEditorForcedOpen = true;
        syncInboxPinUI();
        setInboxComposerStatus('warn', '저장된 PIN을 초기화했습니다.');
        showToast('🔒 저장된 PIN을 초기화했습니다.');
      });
    }

    // Top Voice-Friendly Quick Directive Composer
    const directiveTextarea = document.getElementById('inbox-directive-input');
    const directiveSendBtn = document.getElementById('btn-inbox-directive-send');
    const syncNowBtn = document.getElementById('btn-inbox-sync-now');

    const submitTopDirective = async () => {
      if (!directiveTextarea || !directiveSendBtn) return;
      const msg = directiveTextarea.value.trim();
      if (!msg) {
        setInboxComposerStatus('warn', '통화 결정사항이나 한 줄 수정 지시 내용을 입력해 주세요.');
        directiveTextarea.focus();
        return;
      }
      directiveSendBtn.disabled = true;
      const result = await signAndPostMobileDirective({
        kind: 'directive',
        itemId: 'general',
        messageText: msg
      });
      directiveSendBtn.disabled = false;
      if (result.ok) {
        directiveTextarea.value = '';
      }
    };

    if (directiveSendBtn) {
      directiveSendBtn.addEventListener('click', submitTopDirective);
    }
    if (directiveTextarea) {
      directiveTextarea.addEventListener('keydown', (ev) => {
        if ((ev.ctrlKey || ev.metaKey) && ev.key === 'Enter') {
          ev.preventDefault();
          submitTopDirective();
        }
      });
    }
    if (syncNowBtn) {
      syncNowBtn.addEventListener('click', () => {
        pullFromServer({ silent: false });
      });
    }

    syncInboxPinUI();
    renderMobileInboxRecentStrip();
    renderMobileInboxBoard();
  }

  /* ==========================================================================
     Bootstrap
     ========================================================================== */

  async function init() {
    // Register static Board 03/04 item titles
    allItemTitles.set('v4_full_combat_10s', 'HeroCraft v4 10초 실전투 풀 콤보 녹화');
    allItemTitles.set('hud_v4_neutral', '신규 개편 HUD · 평시 대칭 3D 초상화 (1080p)');
    allItemTitles.set('hud_v4_combo_5hit', '신규 개편 HUD · 5 HIT 콤보 & 피격 플래시 (1080p)');
    allItemTitles.set('pilot_01_combat_xray', 'Remotion v2 9:16 릴스 파일럿 #01');

    // Workspace Sub-Tabs
    document.querySelectorAll('.ws-subtab[data-ws-target]').forEach((tab) => {
      tab.addEventListener('click', () => {
        const target = tab.getAttribute('data-ws-target');
        if (target) switchWorkspace(target, { updateHash: true, scroll: false });
      });
    });
    applyHashRoute({ scroll: false });
    window.addEventListener('hashchange', () => applyHashRoute({ scroll: true }));

    // Global volume slider
    const volumeSlider = document.getElementById('global-volume-slider');
    if (volumeSlider) {
      volumeSlider.addEventListener('input', () => {
        applyGlobalVolume(Number(volumeSlider.value) / 100);
      });
    }
    applyGlobalVolume(state.volume);

    // Sticky founder switcher
    document.querySelectorAll('.founder-btn[data-founder]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const fId = btn.getAttribute('data-founder');
        if (fId === 'junghyuk' || fId === 'jungwon') {
          state.activeFounder = fId;
          saveState();
          syncFounderSwitchers();
          showToast(`현재 선정자: ${FOUNDERS[fId].full}`);
        }
      });
    });

    // Server Sync Buttons
    const pullBtn = document.getElementById('btn-server-pull');
    if (pullBtn) {
      pullBtn.addEventListener('click', () => {
        pullFromServer({ silent: false });
      });
    }
    const pushBtn = document.getElementById('btn-server-push');
    if (pushBtn) {
      pushBtn.addEventListener('click', () => {
        pushAllPicksToServer();
      });
    }

    // Copy & Export buttons
    const copyPicksBtn = document.getElementById('btn-copy-picks');
    if (copyPicksBtn) {
      copyPicksBtn.addEventListener('click', async () => {
        const ok = await copyText(formatPicksMarkdown());
        showToast(ok ? '공동창업자 3축 선정 결과 + 확정 타격음 체크리스트를 복사했습니다!' : '복사에 실패했습니다.');
      });
    }

    const exportBtn = document.getElementById('btn-export-picks');
    if (exportBtn) {
      exportBtn.addEventListener('click', () => {
        const blob = new Blob([JSON.stringify(buildExportPayload(), null, 2)], {
          type: 'application/json;charset=utf-8'
        });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        const dateTag = new Date().toISOString().slice(0, 10);
        a.href = url;
        a.download = `bioforge_review_picks_${dateTag}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast(`bioforge_review_picks_${dateTag}.json 내보내기 완료!`);
      });
    }

    // Stop-all single audio button
    const stopAllBtn = document.getElementById('btn-audio-stop-all');
    if (stopAllBtn) {
      stopAllBtn.addEventListener('click', () => {
        stopSingleTrack();
        const nowText = document.getElementById('audio-now-text');
        if (nowText) nowText.textContent = '재생을 정지했습니다.';
      });
    }

    // Render initial Board 01 tabs immediately before fetch resolves
    renderMatrixBodyTabs();
    renderMatrixWeaponTabs();

    // Fetch JSON decks in parallel (load SFX before rendering matrix cards so select dropdowns have all 35 CC0 SFX!)
    const [matrixRes, sfxRes, deckRes, reelsRes, deliveriesRes, procRes, balanceRes, net2pRes, mobileInboxRes] = await Promise.allSettled([
      fetch(MOVE_MATRIX_URL, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)),
      fetch(SFX_URL, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)),
      fetch(DECK_URL, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)),
      fetch(REELS_URL, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)),
      fetch(DELIVERIES_URL, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)),
      fetch(PROCUREMENT_URL, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)),
      fetch(BALANCE_URL, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch(NET_2P_E2E_URL, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null),
      fetch(MOBILE_INBOX_FEED_URL, { cache: 'no-store' }).then((r) => (r.ok ? r.json() : null)).catch(() => null)
    ]);

    moveMatrix = matrixRes.status === 'fulfilled' ? matrixRes.value : null;
    const sfxData = sfxRes.status === 'fulfilled' ? sfxRes.value : null;
    reviewDeck = deckRes.status === 'fulfilled' ? deckRes.value : null;
    const reelsData = reelsRes.status === 'fulfilled' ? reelsRes.value : null;
    const fetchedDeliveries = deliveriesRes.status === 'fulfilled' ? deliveriesRes.value : null;
    const fetchedProcurement = procRes.status === 'fulfilled' ? procRes.value : null;
    const fetchedBalance = balanceRes.status === 'fulfilled' ? balanceRes.value : null;
    const fetchedNet2p = net2pRes.status === 'fulfilled' ? net2pRes.value : null;
    const fetchedMobileInbox = mobileInboxRes.status === 'fulfilled' ? mobileInboxRes.value : null;

    if (sfxData && Array.isArray(sfxData.items)) {
      sfxItems = sfxData.items;
      sfxPresets = Array.isArray(sfxData.mixer_presets) ? sfxData.mixer_presets : [];
      sfxItems.forEach((it) => {
        sfxById.set(it.id, it);
        allItemTitles.set(it.id, it.label);
      });
      populateMixerSelects();
      updateAudioCategoryTabCounts();
      renderAudioWall();
    }

    if (moveMatrix && Array.isArray(moveMatrix.clips)) {
      if (Array.isArray(moveMatrix.bodies) && moveMatrix.bodies.length > 0) {
        matrixBodies = moveMatrix.bodies;
      }
      if (Array.isArray(moveMatrix.weapons) && moveMatrix.weapons.length > 0) {
        matrixWeapons = moveMatrix.weapons;
      }
      matrixClips = moveMatrix.clips;
      matrixClipById = new Map(matrixClips.map((c) => [c.id, c]));
      if (!matrixBodies.some((b) => b.id === activeBodyId)) {
        activeBodyId = matrixBodies[0].id;
      }
      if (activeWeaponId !== 'all' && !matrixWeapons.some((w) => w.id === activeWeaponId)) {
        activeWeaponId = matrixWeapons[0].id;
      }
      matrixClips.forEach((c) => {
        const bodyObj = matrixBodies.find((b) => b.id === c.body_id);
        const weaponObj = matrixWeapons.find((w) => w.id === c.weapon_id);
        const bName = bodyObj ? bodyObj.engine_name || bodyObj.tab_label : c.body_id;
        const wName = weaponObj ? weaponObj.label : c.weapon_id;
        allItemTitles.set(c.id, `${bName} · ${wName} · ${c.title_ko || c.cmd_role || c.cmd_id}`);
      });

      const total = moveMatrix.total_clips || matrixClips.length;
      const codec = moveMatrix.audio_codec || 'aac 48000Hz stereo';
      const metaPill = document.getElementById('matrix-meta-pill');
      if (metaPill) metaPill.textContent = `${total}종 · ${codec}`;
      const wsCnt = document.getElementById('ws-matrix-count');
      if (wsCnt) wsCnt.textContent = String(total);
      const syncText = document.getElementById('review-sync-text');
      if (syncText) {
        syncText.textContent = `🔊 소리 ON ${total}종 3축 매트릭스 · 0.5x 슬로모 · 실시간 WebAudio 타격음 교체`;
      }
    }

    renderMatrixBodyTabs();
    renderMatrixWeaponTabs();
    renderMatrixGrid();

    if (reviewDeck) {
      (reviewDeck.motions || []).forEach((m) => allItemTitles.set(m.id, m.title));
      (reviewDeck.vfx || []).forEach((v) => allItemTitles.set(v.id, v.title));
      renderMotionBoard();
      renderVfxBoard();
    }

    // Audio filter tabs
    document.querySelectorAll('#audio-filter-tabs .filter-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        activeAudioCat = tab.getAttribute('data-audio-cat') || 'all';
        document.querySelectorAll('#audio-filter-tabs .filter-tab').forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        renderAudioWall();
      });
    });

    // Motion filter tabs
    document.querySelectorAll('#motion-filter-tabs .filter-tab').forEach((tab) => {
      tab.addEventListener('click', () => {
        activeMotionCat = tab.getAttribute('data-motion-cat') || 'all';
        document.querySelectorAll('#motion-filter-tabs .filter-tab').forEach((t) => {
          const active = t === tab;
          t.classList.toggle('is-active', active);
          t.setAttribute('aria-selected', active ? 'true' : 'false');
        });
        renderMotionBoard();
      });
    });

    // 3-Layer Mixer Presets & Custom Play
    document.querySelectorAll('.mixer-preset-btn[data-preset]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pid = btn.getAttribute('data-preset');
        const preset = sfxPresets.find((p) => p.id === pid);
        if (!preset) return;
        const selW = document.getElementById('select-whoosh');
        const selS = document.getElementById('select-snap');
        const selT = document.getElementById('select-thud');
        if (selW) selW.value = preset.whoosh;
        if (selS) selS.value = preset.snap;
        if (selT) selT.value = preset.thud;
        playThreeLayerMix(preset.whoosh, preset.snap, preset.thud, preset.label);
      });
    });

    const customMixBtn = document.getElementById('btn-play-custom-mix');
    if (customMixBtn) {
      customMixBtn.addEventListener('click', () => {
        const wId = (document.getElementById('select-whoosh') || {}).value;
        const sId = (document.getElementById('select-snap') || {}).value;
        const tId = (document.getElementById('select-thud') || {}).value;
        playThreeLayerMix(wId, sId, tId, '커스텀 3겹 믹스');
      });
    }

    setupCandidatesPreviewToggle();
    setupBoard3Polish();
    setupBoard4Reels(reelsData);
    setupBoard5Balance(fetchedBalance, fetchedNet2p);
    setupBoard6Calendar(fetchedDeliveries);
    setupBoard7Procurement(fetchedProcurement);
    setupBoard0MobileInbox(fetchedMobileInbox);
    syncFounderSwitchers();

    // Auto-load co-founder picks from shared server + periodic 20s pull when visible
    pullFromServer({ silent: true });
    window.setInterval(() => {
      if (!document.hidden && !isSyncing) {
        pullFromServer({ silent: true });
      }
    }, BACKGROUND_PULL_MS);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
