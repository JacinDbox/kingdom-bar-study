/* JurisKeep — Royal Chambers Edition (Phase 6A + iPadOS No-Zoom Fix) */

const DB_NAME = 'juriskeep_db';
const DB_VERSION = 1;
const STORE_NAME = 'kv';
const STATE_KEY = 'player_state_v1';
const ART_CACHE_NAME = 'juriskeep-v5-art';

const OFFLINE_ART_ASSETS = [
  './icon/icon-512.png',
  './sprites/bg_village_courtyard.jpeg',
  './sprites/bg_raid_arena.jpeg',
  './sprites/vfx_sword_slash.png',
  './sprites/tree_stage_01.png',
  './sprites/tree_stage_02.png',
  './sprites/tree_stage_03.png',
  './sprites/tree_stage_04.png',
  './sprites/tree_stage_05.png',
  './sprites/tree_stage_06.png',
  './sprites/bldg_empty_lot.png',
  './sprites/bldg_courthouse_lv1.png',
  './sprites/bldg_courthouse_lv2.png',
  './sprites/bldg_courthouse_lv3.png',
  './sprites/bldg_library_lv1.png',
  './sprites/bldg_library_lv2.png',
  './sprites/bldg_library_lv3.png',
  './sprites/bldg_barracks_lv1.png',
  './sprites/bldg_barracks_lv2.png',
  './sprites/bldg_barracks_lv3.png',
  './sprites/bldg_academy_lv1.png',
  './sprites/bldg_academy_lv2.png',
  './sprites/bldg_academy_lv3.png',
  './sprites/bldg_clocktower_lv1.png',
  './sprites/bldg_clocktower_lv2.png',
  './sprites/bldg_clocktower_lv3.png',
  './sprites/knight_idle.png',
  './sprites/knight_attack.png',
  './sprites/knight_hit.png',
  './sprites/knight_victory.png',
  './sprites/knight_defeat.png',
  './sprites/enemy_minion_idle.png',
  './sprites/enemy_minion_hit.png',
  './sprites/enemy_minion_attack.png',
  './sprites/enemy_minion_defeat.png',
  './sprites/enemy_darkknight_idle.png',
  './sprites/enemy_darkknight_hit.png',
  './sprites/enemy_darkknight_attack.png',
  './sprites/enemy_darkknight_defeat.png',
  './sprites/boss_demonlord_idle.png',
  './sprites/boss_demonlord_hit.png',
  './sprites/boss_demonlord_attack.png',
  './sprites/boss_demonlord_defeat.png'
];

const DEFAULT_STATE = {
  coins: 0,
  totalStudySeconds: 0,
  activeSessionStart: null,
  gateUnlockedDate: null,
  wotdClaimedDate: null,
  buildingLevels: {
    courthouse: 0,
    library: 0,
    barracks: 0,
    academy: 0,
    clocktower: 0
  },
  customExams: [],
  studyLog: [],
  customQuestions: [],
  customFlashcards: [],
  flashcardReviewedCounter: 0,
  flashcardMastery: {},
  quizStats: {
    answered: 0,
    correct: 0,
    bestEndlessStreak: 0,
    essaysCompleted: 0
  },
  customRaidWords: [],
  customDigests: [],
  digestAnnotations: {},
  raidStats: {
    wins: 0,
    bossesDefeated: 0,
    bestWpm: 0,
    bestEndlessHits: 0,
    bestEndlessPhases: 0
  }
};

const RAID_TIERS = {
  skirmish: {
    id: 'skirmish',
    label: 'Skirmish Raid',
    enemyName: 'Goblin Clerk',
    enemyPrefix: 'enemy_minion',
    enemyEmoji: '👺',
    enemyMaxHp: 80,
    enemyAttackDamage: 12,
    attackIntervalSec: 14,
    difficulties: ['easy', 'medium'],
    rewardKey: 'raidWinSkirmish',
    isEndless: false
  },
  standard: {
    id: 'standard',
    label: 'Standard Raid',
    enemyName: 'Dark Knight',
    enemyPrefix: 'enemy_darkknight',
    enemyEmoji: '🛡️',
    enemyMaxHp: 150,
    enemyAttackDamage: 16,
    attackIntervalSec: 12,
    difficulties: ['easy', 'medium', 'hard'],
    rewardKey: 'raidWinStandard',
    isEndless: false
  },
  boss: {
    id: 'boss',
    label: 'Boss Raid',
    enemyName: 'Demon Lord',
    enemyPrefix: 'boss_demonlord',
    enemyEmoji: '👹',
    enemyMaxHp: 260,
    enemyAttackDamage: 20,
    attackIntervalSec: 11,
    difficulties: ['medium', 'hard', 'boss'],
    rewardKey: 'raidWinBoss',
    isEndless: false
  },
  endless: {
    id: 'endless',
    label: 'Endless Siege',
    enemyName: 'Immortal Demon Lord',
    enemyPrefix: 'boss_demonlord',
    enemyEmoji: '👹',
    enemyMaxHp: 220,
    enemyAttackDamage: 16,
    attackIntervalSec: 11.5,
    difficulties: ['easy', 'medium', 'hard', 'boss'],
    rewardKey: null,
    isEndless: true
  }
};

const APP = {
  config: null,
  subjects: null,
  questions: null,
  raidWords: null,
  flashcards: null,
  wotd: null,
  digests: null,
  state: structuredClone(DEFAULT_STATE),
  timerInterval: null,
  swReady: false,
  swRegistration: null,
  artCachingBusy: false,
  activeTab: 'hub',
  activeSubtab: 'quiz',

  quiz: {
    active: false,
    items: [],
    index: 0,
    answeredCurrent: false,
    sessionCoins: 0,
    correctCount: 0,
    essaysDone: 0,
    timerSecondsLeft: 0,
    timerInterval: null
  },
  endless: {
    active: false,
    queue: [],
    current: null,
    answeredCurrent: false,
    streak: 0,
    sessionCoins: 0
  },
  fc: {
    cards: [],
    index: 0,
    flipped: false
  },
  raid: {
    active: false,
    tier: null,
    isEndless: false,
    phase: 1,
    hitsLanded: 0,
    totalHealed: 0,
    endlessCoinsEarned: 0,
    knightHp: 100,
    knightMaxHp: 100,
    enemyHp: 100,
    enemyMaxHp: 100,
    pool: [],
    currentPhrase: null,
    phraseHadMistake: false,
    prevInputLen: 0,
    combo: 0,
    critCoinsEarned: 0,
    totalTypedChars: 0,
    correctTypedChars: 0,
    startedAt: 0,
    damageDealt: 0,
    chargeElapsedMs: 0,
    tickInterval: null,
    poseTimeout: null
  },
  library: {
    activeDigestId: null,
    mode: 'pencil',
    tool: 'highlighter',
    color: '#fde047',
    ruler: false,
    rulerStart: null,
    showInk: true,
    isDrawing: false,
    activePointerId: null,
    currentStroke: null,
    erasedAnything: false,
    resizeObserver: null
  }
};

/* ---------- IndexedDB Storage Wrapper ---------- */
function openDB() {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function idbGet(key) {
  try {
    const db = await openDB();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readonly');
      const req = tx.objectStore(STORE_NAME).get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  } catch {
    const raw = localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  }
}

async function idbSet(key, value) {
  try {
    const db = await openDB();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(STORE_NAME, 'readwrite');
      tx.objectStore(STORE_NAME).put(value, key);
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
    });
  } catch {
    localStorage.setItem(key, JSON.stringify(value));
  }
}

async function saveState() {
  await idbSet(STATE_KEY, APP.state);
}

function mergeState(saved) {
  return {
    ...structuredClone(DEFAULT_STATE),
    ...saved,
    buildingLevels: {
      ...DEFAULT_STATE.buildingLevels,
      ...(saved?.buildingLevels || {})
    },
    quizStats: {
      ...DEFAULT_STATE.quizStats,
      ...(saved?.quizStats || {})
    },
    raidStats: {
      ...DEFAULT_STATE.raidStats,
      ...(saved?.raidStats || {})
    },
    customExams: Array.isArray(saved?.customExams) ? saved.customExams : [],
    studyLog: Array.isArray(saved?.studyLog) ? saved.studyLog : [],
    customQuestions: Array.isArray(saved?.customQuestions) ? saved.customQuestions : [],
    customFlashcards: Array.isArray(saved?.customFlashcards) ? saved.customFlashcards : [],
    flashcardMastery: saved?.flashcardMastery && typeof saved.flashcardMastery === 'object' ? saved.flashcardMastery : {},
    customRaidWords: Array.isArray(saved?.customRaidWords) ? saved.customRaidWords : [],
    customDigests: Array.isArray(saved?.customDigests) ? saved.customDigests : [],
    digestAnnotations: saved?.digestAnnotations && typeof saved.digestAnnotations === 'object' ? saved.digestAnnotations : {}
  };
}

/* ---------- Utilities ---------- */
function todayKey() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function normalizeAnswer(str) {
  return String(str ?? '')
    .toLowerCase()
    .replace(/[.,;:'"()!?-]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function shuffleArray(arr) {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function formatHMS(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const hrs = String(Math.floor(s / 3600)).padStart(2, '0');
  const mins = String(Math.floor((s % 3600) / 60)).padStart(2, '0');
  const secs = String(s % 60).padStart(2, '0');
  return `${hrs}:${mins}:${secs}`;
}

function formatMS(totalSeconds) {
  const s = Math.max(0, Math.floor(totalSeconds));
  const mins = Math.floor(s / 60);
  const secs = String(s % 60).padStart(2, '0');
  return `${mins}:${secs}`;
}

let toastTimeout = null;
function showToast(message) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.classList.remove('hidden');
  clearTimeout(toastTimeout);
  toastTimeout = setTimeout(() => el.classList.add('hidden'), 3200);
}

function renderSpriteHtml(filename, fallbackGlyph, lazy = false) {
  const safeFile = escapeHtml(filename);
  const safeGlyph = escapeHtml(fallbackGlyph);
  const loadingAttr = lazy ? ' loading="lazy"' : '';
  return `<img src="./sprites/${safeFile}" alt="" decoding="async"${loadingAttr} onerror="const p=this.parentNode; this.remove(); if(p) p.textContent='${safeGlyph}';" />`;
}

function triggerCssAnimation(el, className) {
  if (!el) return;
  el.classList.remove(className);
  void el.offsetWidth;
  el.classList.add(className);
}

function getAllQuestions() {
  return [...(APP.questions?.questions || []), ...(APP.state.customQuestions || [])];
}

function getAllFlashcards() {
  return [...(APP.flashcards?.cards || []), ...(APP.state.customFlashcards || [])];
}

function getAllRaidWords() {
  return [...(APP.raidWords?.phrases || []), ...(APP.state.customRaidWords || [])];
}

function getAllDigests() {
  return [...(APP.digests?.digests || []), ...(APP.state.customDigests || [])];
}

function getSubjectColor(subjectId) {
  const found = APP.subjects?.subjects?.find((s) => s.id === subjectId);
  return found ? found.colorHex : '#d4a656';
}

/* ---------- Sequential Offline Art Pre-Loader (Full-Size Assets) ---------- */
async function updateOfflineArtButtonStatus() {
  const btn = document.getElementById('btnDownloadAllArt');
  if (!btn || !('caches' in window) || APP.artCachingBusy) return;
  try {
    const cache = await caches.open(ART_CACHE_NAME);
    let cachedCount = 0;
    for (const path of OFFLINE_ART_ASSETS) {
      const match = await cache.match(path);
      if (match) cachedCount += 1;
    }
    if (cachedCount >= OFFLINE_ART_ASSETS.length) {
      btn.textContent = `✓ All ${OFFLINE_ART_ASSETS.length} Art Cached`;
    } else if (cachedCount > 0) {
      btn.textContent = `⬇ Cache Art (${cachedCount}/${OFFLINE_ART_ASSETS.length})`;
    } else {
      btn.textContent = '⬇ Cache Art Offline';
    }
  } catch {
    btn.textContent = '⬇ Cache Art Offline';
  }
}

async function downloadAllArtOffline() {
  if (APP.artCachingBusy) return;
  if (!navigator.onLine) {
    showToast('Connect to Wi-Fi first to cache full-resolution art.');
    return;
  }
  if (!('caches' in window)) {
    showToast('Cache Storage is unavailable in this browser.');
    return;
  }

  const btn = document.getElementById('btnDownloadAllArt');
  const track = document.getElementById('offlineArtTrack');
  const fill = document.getElementById('offlineArtFill');
  const statusEl = document.getElementById('offlineArtStatus');

  APP.artCachingBusy = true;
  btn.disabled = true;
  track.classList.remove('hidden');
  statusEl.classList.remove('hidden');

  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(() => {});
  }

  const total = OFFLINE_ART_ASSETS.length;
  let cachedCount = 0;
  let failedCount = 0;

  try {
    const cache = await caches.open(ART_CACHE_NAME);

    for (let i = 0; i < total; i++) {
      const path = OFFLINE_ART_ASSETS[i];
      statusEl.textContent = `Caching art ${i + 1} / ${total}…`;
      fill.style.width = `${Math.round(((i + 1) / total) * 100)}%`;

      const existing = await cache.match(path);
      if (existing) {
        cachedCount += 1;
        continue;
      }

      try {
        const res = await fetch(path);
        if (res && res.ok) {
          await cache.put(path, res.clone());
          cachedCount += 1;
        } else {
          failedCount += 1;
        }
      } catch {
        failedCount += 1;
      }
    }

    if (failedCount === 0) {
      statusEl.textContent = `All ${cachedCount} art assets ready for Airplane Mode.`;
      showToast(`Cached all ${cachedCount} art assets offline.`);
    } else {
      statusEl.textContent = `Cached ${cachedCount}/${total} (${failedCount} skipped).`;
      showToast(`Cached ${cachedCount}/${total} assets. Tap again on Wi-Fi to retry missing files.`);
    }
  } finally {
    APP.artCachingBusy = false;
    btn.disabled = false;
    await updateOfflineArtButtonStatus();
  }
}

/* ---------- Navigation Helper ---------- */
function closeMobileDrawer() {
  document.getElementById('sidebar')?.classList.remove('open');
  document.getElementById('sidebarBackdrop')?.classList.add('hidden');
}

function navigateTo(tabId, subtabId = null, scrollTargetId = null) {
  if (tabId !== 'barracks' && APP.raid.active) {
    if (APP.raid.isEndless && APP.raid.hitsLanded > 0) {
      finishRaid(false, true);
    } else {
      exitRaidArena();
      showToast('Paused & exited active raid.');
    }
  }

  APP.activeTab = tabId;
  document.querySelectorAll('.tab-panel').forEach((p) => {
    p.classList.toggle('active', p.id === `tab-${tabId}`);
  });

  if (tabId === 'academy' && subtabId) {
    switchAcademySubtab(subtabId);
  }

  document.querySelectorAll('.nav-item').forEach((btn) => {
    const matchTab = btn.dataset.navTab === tabId;
    const btnSub = btn.dataset.navSubtab || null;
    const btnScroll = btn.dataset.scrollTarget || null;
    let isActive = false;
    if (scrollTargetId) {
      isActive = btnScroll === scrollTargetId;
    } else if (tabId === 'academy') {
      isActive = matchTab && btnSub === APP.activeSubtab;
    } else {
      isActive = matchTab && !btnScroll;
    }
    btn.classList.toggle('active', isActive);
  });

  closeMobileDrawer();

  if (tabId === 'library') {
    requestAnimationFrame(resizeDigestCanvas);
  }

  if (scrollTargetId) {
    setTimeout(() => {
      document.getElementById(scrollTargetId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 60);
  } else {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
}

/* ---------- Core Game Calculations ---------- */
function getActiveSessionSeconds() {
  if (!APP.state.activeSessionStart) return 0;
  return Math.max(0, Math.floor((Date.now() - APP.state.activeSessionStart) / 1000));
}

function getEffectiveTotalSeconds() {
  return APP.state.totalStudySeconds + getActiveSessionSeconds();
}

function getGateMinSeconds() {
  return (APP.config?.studyGate?.minMinutesToUnlockUpgrades ?? 15) * 60;
}

function isGateUnlocked() {
  if (APP.state.gateUnlockedDate === todayKey()) return true;
  if (getActiveSessionSeconds() >= getGateMinSeconds()) {
    APP.state.gateUnlockedDate = todayKey();
    saveState();
    return true;
  }
  return false;
}

function getCurrentTreeStage(totalHours) {
  const stages = APP.config.townTreeStages;
  let current = stages[0];
  let next = null;
  for (let i = 0; i < stages.length; i++) {
    if (totalHours >= stages[i].minCumulativeHours) {
      current = stages[i];
      next = stages[i + 1] || null;
    }
  }
  return { current, next };
}

/* ---------- Main Renderers ---------- */
function renderAll() {
  renderHeroDate();
  renderHud();
  renderTimer();
  renderTownTree();
  renderKpis();
  renderBuildings();
  renderWotd();
  renderExams();
  renderAcademyOverview();
  renderCustomBankLists();
  renderBarracksOverview();
  renderDigestVault();
}

function renderHeroDate() {
  const el = document.getElementById('heroDateLine');
  if (!el) return;
  const formatted = new Date().toLocaleDateString('en-US', {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });
  el.textContent = formatted.toUpperCase();
}

function renderHud() {
  const totalHours = getEffectiveTotalSeconds() / 3600;
  document.getElementById('hudCoins').textContent = APP.state.coins.toLocaleString();
  document.getElementById('hudHours').textContent = `${totalHours.toFixed(1)}h`;
  document.getElementById('sidebarCoinsMini').textContent = `${APP.state.coins.toLocaleString()} GOLD`;

  const unlocked = isGateUnlocked();
  const gateChip = document.getElementById('hudGateChip');
  const gateIcon = document.getElementById('hudGateIcon');
  const gateText = document.getElementById('hudGateText');

  gateChip.classList.toggle('unlocked', unlocked);
  gateIcon.textContent = unlocked ? 'OPEN' : 'LOCK';
  gateText.textContent = unlocked ? 'Upgrades Ready' : '15m Gate';
}

function renderKpis() {
  const totalHours = getEffectiveTotalSeconds() / 3600;
  const { current } = getCurrentTreeStage(totalHours);
  const stats = APP.state.quizStats;
  const acc = stats.answered > 0 ? Math.round((stats.correct / stats.answered) * 100) : 0;

  document.getElementById('kpiCoins').textContent = APP.state.coins.toLocaleString();
  document.getElementById('kpiHours').textContent = `${totalHours.toFixed(1)}h`;
  document.getElementById('kpiTreeSub').textContent = `Stage ${current.stage} · ${current.name}`;
  document.getElementById('kpiAnswered').textContent = stats.answered.toLocaleString();
  document.getElementById('kpiAccuracySub').textContent = `${acc}% objective accuracy`;
  document.getElementById('kpiBestStreak').textContent = String(stats.bestEndlessStreak);
  document.getElementById('kpiRaidWins').textContent = String(APP.state.raidStats.wins);
  document.getElementById('kpiWpmSub').textContent = `Best: ${APP.state.raidStats.bestWpm} WPM · ∞ ${APP.state.raidStats.bestEndlessHits || 0} hits`;
  document.getElementById('kpiDigests').textContent = String(getAllDigests().length);
  document.getElementById('kpiFlashcardSub').textContent = `${getAllFlashcards().length} flashcards active`;
}

function renderTimer() {
  const activeSecs = getActiveSessionSeconds();
  const gateSecs = getGateMinSeconds();
  const coinsPerMin = APP.config.studyGate.coinsPerMinuteClockedIn;
  const isClockedIn = Boolean(APP.state.activeSessionStart);
  const clockStr = formatHMS(activeSecs);

  document.getElementById('timerDisplay').textContent = clockStr;
  document.getElementById('topTimerReadout').textContent = clockStr;

  const topBtn = document.getElementById('btnTopTimerToggle');
  topBtn.textContent = isClockedIn ? 'Clock Out' : 'Start Timer';
  topBtn.className = `btn btn-xs ${isClockedIn ? 'btn-danger' : 'btn-surface'}`;

  const badge = document.getElementById('timerStateBadge');
  badge.textContent = isClockedIn ? 'CLOCKED IN' : 'CLOCKED OUT';
  badge.className = `badge ${isClockedIn ? 'badge-live' : 'badge-muted'}`;

  const btn = document.getElementById('btnClockToggle');
  btn.textContent = isClockedIn ? 'Clock Out & Claim Gold' : 'Clock In to Study';
  btn.className = `btn ${isClockedIn ? 'btn-danger' : 'btn-gold'}`;

  const unlocked = isGateUnlocked();
  const capped = unlocked ? gateSecs : Math.min(activeSecs, gateSecs);
  const pct = Math.min(100, (capped / gateSecs) * 100);

  document.getElementById('gateProgressBar').style.width = `${pct}%`;
  document.getElementById('gateProgressLabel').textContent = unlocked
    ? '15-min Upgrade Gate: Unlocked for today'
    : `15-min Upgrade Gate: ${formatMS(capped)} / ${formatMS(gateSecs)}`;

  const pendingCoins = Math.floor(activeSecs / 60) * coinsPerMin;
  document.getElementById('sessionCoinsPreview').textContent = `+${pendingCoins} Gold pending`;
}

function renderTownTree() {
  const totalHours = getEffectiveTotalSeconds() / 3600;
  const { current, next } = getCurrentTreeStage(totalHours);

  document.getElementById('treeStageBadge').textContent = `STAGE ${current.stage} · ${current.name.toUpperCase()}`;
  document.getElementById('sidebarRankBadge').textContent = `STAGE ${current.stage} · ${current.name.toUpperCase()}`;
  document.getElementById('treeStageName').textContent = current.name;
  document.getElementById('treeHoursSummary').textContent = `${totalHours.toFixed(2)} hrs logged across all sessions`;

  const visual = document.getElementById('treeVisual');
  if (visual.dataset.sprite !== current.sprite) {
    visual.dataset.sprite = current.sprite;
    visual.innerHTML = renderSpriteHtml(current.sprite, current.icon || '🌳', false);
  }

  let pct = 100;
  if (next) {
    const span = next.minCumulativeHours - current.minCumulativeHours;
    const progress = Math.max(0, totalHours - current.minCumulativeHours);
    pct = Math.min(100, (progress / span) * 100);
    const remaining = Math.max(0, next.minCumulativeHours - totalHours);
    document.getElementById('treeNextHint').textContent =
      `${remaining.toFixed(2)}h more to reach ${next.name} (${next.minCumulativeHours}h)`;
    document.getElementById('sidebarRankSub').textContent =
      `${remaining.toFixed(1)}h to ${next.name}`;
  } else {
    document.getElementById('treeNextHint').textContent = 'Maximum stage reached — Radiant Crown.';
    document.getElementById('sidebarRankSub').textContent = 'Sovereign of the Codal Texts';
  }
  document.getElementById('treeProgressBar').style.width = `${pct}%`;
  document.getElementById('sidebarTreeBar').style.width = `${pct}%`;
}

function renderBuildings() {
  const grid = document.getElementById('buildingsGrid');
  const unlocked = isGateUnlocked();
  let totalTiers = 0;

  grid.innerHTML = APP.config.buildings.map((b) => {
    const level = APP.state.buildingLevels[b.id] ?? 0;
    totalTiers += level;
    const isMax = level >= b.costs.length;
    const nextCost = isMax ? null : b.costs[level];
    const spriteFile = level === 0 ? 'bldg_empty_lot.png' : `bldg_${b.id}_lv${level}.png`;
    const canAfford = !isMax && APP.state.coins >= nextCost;
    const canUpgrade = !isMax && unlocked && canAfford;

    let btnLabel = 'Max Level ★';
    if (!isMax) {
      if (!unlocked) btnLabel = `15m Gate (${nextCost} Gold)`;
      else btnLabel = `Upgrade Lv.${level + 1} (${nextCost} Gold)`;
    }

    return `
      <div class="building-card">
        <div class="building-top">
          <div class="sprite-slot sprite-md">
            ${renderSpriteHtml(spriteFile, b.icon || '🏛️', true)}
          </div>
          <div>
            <p class="building-name">${escapeHtml(b.name)}</p>
            <span class="badge ${level > 0 ? 'badge-gold' : 'badge-muted'}">
              ${level === 0 ? 'EMPTY LOT' : `LEVEL ${level} / ${b.costs.length}`}
            </span>
          </div>
        </div>
        <button
          class="btn ${canUpgrade ? 'btn-gold' : 'btn-surface'} btn-xs"
          data-upgrade-id="${escapeHtml(b.id)}"
          ${canUpgrade ? '' : 'disabled'}
        >
          ${btnLabel}
        </button>
      </div>
    `;
  }).join('');

  const maxTotal = APP.config.buildings.reduce((sum, b) => sum + b.costs.length, 0);
  document.getElementById('villageLevelSummary').textContent = `TIER ${totalTiers} / ${maxTotal}`;

  grid.querySelectorAll('[data-upgrade-id]').forEach((btn) => {
    btn.addEventListener('click', () => upgradeBuilding(btn.dataset.upgradeId));
  });
}

function renderWotd() {
  const entries = APP.wotd.entries;
  const dayNumber = Math.floor(Date.now() / 86400000);
  const entry = entries[dayNumber % entries.length];

  document.getElementById('wotdSubjectBadge').textContent = entry.subjectId;
  document.getElementById('wotdTerm').textContent = entry.term;
  document.getElementById('wotdOrigin').textContent = entry.origin;
  document.getElementById('wotdDefinition').textContent = entry.definition;
  document.getElementById('wotdCitation').textContent = entry.citation;

  const claimed = APP.state.wotdClaimedDate === todayKey();
  const reward = APP.config.rewards.wordOfTheDayDaily;
  const btn = document.getElementById('btnClaimWotd');
  btn.disabled = claimed;
  btn.textContent = claimed ? 'Claimed Today ✓' : `Claim Daily +${reward} Gold`;
}

function renderExams() {
  const barDates = APP.subjects.subjects.map((s) => ({
    id: `bar-${s.id}`,
    title: `2027 Bar: ${s.name} (${s.session})`,
    date: s.examDate,
    subjectId: s.id,
    isDefault: true
  }));

  const combined = [...barDates, ...APP.state.customExams].sort((a, b) =>
    a.date.localeCompare(b.date)
  );

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const list = document.getElementById('examList');
  list.innerHTML = combined.map((ex) => {
    const target = new Date(`${ex.date}T00:00:00`);
    const diffDays = Math.ceil((target - today) / 86400000);
    const countdown = diffDays > 0 ? `${diffDays}d left` : diffDays === 0 ? 'Today' : `${Math.abs(diffDays)}d ago`;

    return `
      <li class="exam-item">
        <div class="exam-meta">
          <strong>${escapeHtml(ex.title)}</strong>
          <span class="small muted">${escapeHtml(ex.date)} · ${escapeHtml(ex.subjectId)}</span>
        </div>
        <div style="display:flex; align-items:center; gap:8px;">
          <span class="exam-countdown">${countdown}</span>
          ${ex.isDefault ? '' : `<button class="btn btn-ghost btn-xs" data-del-exam="${escapeHtml(ex.id)}" title="Remove exam">✕</button>`}
        </div>
      </li>
    `;
  }).join('');

  list.querySelectorAll('[data-del-exam]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      APP.state.customExams = APP.state.customExams.filter((e) => e.id !== btn.dataset.delExam);
      await saveState();
      renderExams();
      showToast('Deadline removed.');
    });
  });
}

/* ---------- Global Quick Search ---------- */
function handleGlobalSearch(query) {
  const dropdown = document.getElementById('globalSearchResults');
  const q = query.trim().toLowerCase();
  if (q.length < 2) {
    dropdown.classList.add('hidden');
    dropdown.innerHTML = '';
    return;
  }

  const hits = [];

  for (const d of getAllDigests()) {
    const hay = `${d.title} ${d.grNumber || ''} ${d.doctrine || ''} ${d.facts || ''}`.toLowerCase();
    if (hay.includes(q)) {
      hits.push({ kind: 'DIGEST', title: d.title, sub: d.grNumber || d.subjectId, action: () => {
        APP.library.activeDigestId = d.id;
        navigateTo('library');
        renderDigestVault();
      }});
    }
  }

  for (const item of getAllQuestions()) {
    const hay = `${item.prompt} ${item.topic || ''} ${item.reference || ''}`.toLowerCase();
    if (hay.includes(q)) {
      hits.push({ kind: item.type.toUpperCase(), title: item.topic || item.prompt.slice(0, 50), sub: item.prompt.slice(0, 65), action: () => {
        navigateTo('academy', 'quiz');
        document.getElementById('quizSubjectFilter').value = item.subjectId || 'ALL';
        document.getElementById('quizTypeFilter').value = item.type || 'ALL';
        updateQuizAvailableCount();
      }});
    }
  }

  for (const fc of getAllFlashcards()) {
    const hay = `${fc.front} ${fc.back} ${fc.citation || ''}`.toLowerCase();
    if (hay.includes(q)) {
      hits.push({ kind: 'FLASHCARD', title: fc.front.slice(0, 60), sub: fc.citation || fc.subjectId, action: () => {
        navigateTo('academy', 'flashcards');
        document.getElementById('fcSubjectFilter').value = 'ALL';
        loadFlashcardDeck(false);
        const idx = APP.fc.cards.findIndex((c) => c.id === fc.id);
        if (idx >= 0) {
          APP.fc.index = idx;
          APP.fc.flipped = false;
          renderFlashcard();
        }
      }});
    }
  }

  if (!hits.length) {
    dropdown.innerHTML = '<div class="search-result-item"><span class="small muted">No matching digests, questions, or flashcards.</span></div>';
  } else {
    const top = hits.slice(0, 8);
    dropdown.innerHTML = top.map((h, i) => `
      <button type="button" class="search-result-item" data-search-idx="${i}">
        <div>
          <strong style="display:block; font-size:0.83rem;">${escapeHtml(h.title)}</strong>
          <span class="small muted">${escapeHtml(h.sub)}</span>
        </div>
        <span class="badge badge-gold">${escapeHtml(h.kind)}</span>
      </button>
    `).join('');

    dropdown.querySelectorAll('[data-search-idx]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const hit = top[Number(btn.dataset.searchIdx)];
        dropdown.classList.add('hidden');
        document.getElementById('globalSearchInput').value = '';
        if (hit) hit.action();
      });
    });
  }

  dropdown.classList.remove('hidden');
}

/* ---------- Academy Overview & Weights ---------- */
function renderAcademyOverview() {
  const qs = getAllQuestions();
  const fcs = getAllFlashcards();
  const stats = APP.state.quizStats;

  document.getElementById('academyStatsBadge').textContent =
    `${stats.answered} Answered · Best Streak: ${stats.bestEndlessStreak}`;
  document.getElementById('endlessBestPill').textContent = `Best: ${stats.bestEndlessStreak}`;

  const minCards = APP.config.rewards.flashcardDeckMinCards || 10;
  document.getElementById('fcDeckProgressPill').textContent =
    `Reward Progress: ${APP.state.flashcardReviewedCounter % minCards} / ${minCards}`;

  updateQuizAvailableCount();
  updateEndlessAvailableCount();

  const mcqCount = qs.filter((q) => q.type === 'mcq').length;
  const idCount = qs.filter((q) => q.type === 'identification').length;
  const barCount = qs.filter((q) => q.type === 'bar_essay').length;

  document.getElementById('academyDataSummary').innerHTML = `
    <div class="kpi-card"><div class="kpi-label">MCQ ITEMS</div><div class="kpi-value">${mcqCount}</div></div>
    <div class="kpi-card"><div class="kpi-label">IDENTIFICATION</div><div class="kpi-value">${idCount}</div></div>
    <div class="kpi-card"><div class="kpi-label">ALAC ESSAYS</div><div class="kpi-value">${barCount}</div></div>
    <div class="kpi-card"><div class="kpi-label">FLASHCARDS</div><div class="kpi-value">${fcs.length}</div></div>
  `;

  document.getElementById('subjectsWeightList').innerHTML = APP.subjects.subjects.map((s) => `
    <div class="subject-card" style="border-left-color: ${escapeHtml(s.colorHex)}">
      <strong>${escapeHtml(s.name)}</strong>
      <div class="small muted">${s.weightPercent}% weight · ${escapeHtml(s.examDate)} (${escapeHtml(s.session)})</div>
    </div>
  `).join('');
}

/* ---------- Quiz & Bar Exam Runner ---------- */
function getFilteredQuizPool() {
  const subj = document.getElementById('quizSubjectFilter').value;
  const type = document.getElementById('quizTypeFilter').value;
  return getAllQuestions().filter((q) => {
    const matchSubj = subj === 'ALL' || q.subjectId === subj;
    const matchType = type === 'ALL' || q.type === type;
    return matchSubj && matchType;
  });
}

function updateQuizAvailableCount() {
  const count = getFilteredQuizPool().length;
  const pill = document.getElementById('quizAvailableCount');
  pill.textContent = `${count} matching item${count === 1 ? '' : 's'}`;
  document.getElementById('btnStartQuiz').disabled = count === 0;
}

function stopQuizTimer() {
  if (APP.quiz.timerInterval) {
    clearInterval(APP.quiz.timerInterval);
    APP.quiz.timerInterval = null;
  }
}

function startQuizSession() {
  const pool = shuffleArray(getFilteredQuizPool());
  if (!pool.length) {
    showToast('No questions match that filter. Add custom items in Private Vault.');
    return;
  }

  const countSel = document.getElementById('quizCountFilter').value;
  const items = countSel === 'ALL' ? pool : pool.slice(0, Number(countSel));
  const timerMins = Number(document.getElementById('quizTimerFilter').value);

  stopQuizTimer();
  APP.quiz = {
    active: true,
    items,
    index: 0,
    answeredCurrent: false,
    sessionCoins: 0,
    correctCount: 0,
    essaysDone: 0,
    timerSecondsLeft: timerMins * 60,
    timerInterval: null
  };

  document.getElementById('quizSetupCard').classList.add('hidden');
  document.getElementById('quizSummaryCard').classList.add('hidden');
  document.getElementById('quizRunnerCard').classList.remove('hidden');

  const timerPill = document.getElementById('quizTimerPill');
  if (timerMins > 0) {
    timerPill.classList.remove('hidden');
    timerPill.textContent = formatHMS(APP.quiz.timerSecondsLeft);
    APP.quiz.timerInterval = setInterval(() => {
      APP.quiz.timerSecondsLeft -= 1;
      timerPill.textContent = formatHMS(APP.quiz.timerSecondsLeft);
      if (APP.quiz.timerSecondsLeft <= 0) {
        stopQuizTimer();
        showToast('Time is up! Finishing examination.');
        finishQuizSession();
      }
    }, 1000);
  } else {
    timerPill.classList.add('hidden');
  }

  renderQuizQuestion();
}

function renderQuestionBadges(q) {
  const typeLabels = { mcq: 'MCQ', identification: 'IDENTIFICATION', bar_essay: 'BAR ESSAY (ALAC)' };
  const color = getSubjectColor(q.subjectId);
  return `
    <span class="badge" style="border-color:${escapeHtml(color)};">${escapeHtml(q.subjectId)}</span>
    <span class="badge badge-gold">${escapeHtml(typeLabels[q.type] || q.type)}</span>
    <span class="badge badge-muted">${escapeHtml(q.topic || 'General')}</span>
    <span class="badge badge-muted">${escapeHtml((q.difficulty || 'medium').toUpperCase())}</span>
  `;
}

function renderQuizQuestion() {
  const q = APP.quiz.items[APP.quiz.index];
  APP.quiz.answeredCurrent = false;

  const total = APP.quiz.items.length;
  document.getElementById('quizProgressLabel').textContent = `Question ${APP.quiz.index + 1} of ${total}`;
  document.getElementById('quizScorePill').textContent = `Session: +${APP.quiz.sessionCoins} Gold`;
  document.getElementById('quizProgressBar').style.width = `${(APP.quiz.index / total) * 100}%`;

  document.getElementById('quizMetaRow').innerHTML = renderQuestionBadges(q);
  document.getElementById('quizPrompt').textContent = q.prompt;

  const feedback = document.getElementById('quizFeedbackBox');
  feedback.className = 'feedback-box hidden';
  feedback.innerHTML = '';

  const actions = document.getElementById('quizActionRow');
  actions.innerHTML = '';

  renderQuestionInputUI({
    q,
    container: document.getElementById('quizInputArea'),
    feedbackEl: feedback,
    mode: 'quiz',
    onComplete: () => {
      const isLast = APP.quiz.index >= APP.quiz.items.length - 1;
      actions.innerHTML = `<button id="btnQuizNext" class="btn btn-gold">${isLast ? 'Finish & View Summary' : 'Next Question →'}</button>`;
      document.getElementById('btnQuizNext').addEventListener('click', () => {
        if (isLast) finishQuizSession();
        else {
          APP.quiz.index += 1;
          renderQuizQuestion();
        }
      });
    }
  });
}

function finishQuizSession() {
  stopQuizTimer();
  APP.quiz.active = false;
  document.getElementById('quizRunnerCard').classList.add('hidden');
  document.getElementById('quizSummaryCard').classList.remove('hidden');

  const total = APP.quiz.items.length;
  document.getElementById('quizSummaryStats').innerHTML = `
    <div class="kpi-card"><div class="kpi-label">COMPLETED</div><div class="kpi-value">${total}</div></div>
    <div class="kpi-card"><div class="kpi-label">MCQ / ID CORRECT</div><div class="kpi-value">${APP.quiz.correctCount}</div></div>
    <div class="kpi-card"><div class="kpi-label">ALAC ESSAYS</div><div class="kpi-value">${APP.quiz.essaysDone}</div></div>
    <div class="kpi-card"><div class="kpi-label">GOLD EARNED</div><div class="kpi-value">+${APP.quiz.sessionCoins}</div></div>
  `;
  renderAll();
}

function renderQuestionInputUI({ q, container, feedbackEl, mode, onComplete }) {
  container.innerHTML = '';

  if (q.type === 'mcq') {
    const letters = ['A', 'B', 'C', 'D', 'E'];
    const wrap = document.createElement('div');
    wrap.className = 'choices-list';

    (q.choices || []).forEach((choice, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'choice-btn';
      btn.innerHTML = `<span class="choice-letter">${letters[idx] || idx + 1}.</span><span>${escapeHtml(choice)}</span>`;
      btn.addEventListener('click', async () => {
        const stateObj = mode === 'quiz' ? APP.quiz : APP.endless;
        if (stateObj.answeredCurrent) return;
        stateObj.answeredCurrent = true;

        const isCorrect = normalizeAnswer(choice) === normalizeAnswer(q.correctAnswer);
        wrap.querySelectorAll('.choice-btn').forEach((b, i) => {
          b.disabled = true;
          if (normalizeAnswer(q.choices[i]) === normalizeAnswer(q.correctAnswer)) {
            b.classList.add('correct');
          } else if (i === idx && !isCorrect) {
            b.classList.add('wrong');
          }
        });

        await awardQuestionResult({ q, isCorrect, mode, feedbackEl, extraHtml: '' });
        onComplete();
      });
      wrap.appendChild(btn);
    });
    container.appendChild(wrap);
    return;
  }

  if (q.type === 'identification') {
    container.innerHTML = `
      <div class="id-input-row">
        <input type="text" class="id-answer-input" placeholder="Type your legal term or rule and press Enter…" autocomplete="off" />
        <button type="button" class="btn btn-gold id-submit-btn">Check Answer</button>
      </div>
    `;
    const input = container.querySelector('.id-answer-input');
    const submitBtn = container.querySelector('.id-submit-btn');

    const submitId = async () => {
      const stateObj = mode === 'quiz' ? APP.quiz : APP.endless;
      if (stateObj.answeredCurrent) return;
      const userVal = normalizeAnswer(input.value);
      if (!userVal) {
        showToast('Type an answer first.');
        return;
      }
      stateObj.answeredCurrent = true;
      input.disabled = true;
      submitBtn.disabled = true;

      const accepted = (q.acceptedAnswers || []).map(normalizeAnswer);
      const isCorrect = accepted.some(
        (ans) => userVal === ans || (ans.length >= 4 && userVal.includes(ans)) || (userVal.length >= 5 && ans.includes(userVal))
      );

      const expectedDisplay = (q.acceptedAnswers || []).join(' / ');
      const overrideBtnHtml = isCorrect
        ? ''
        : `<div class="btn-row"><button type="button" class="btn btn-surface btn-xs id-override-btn">My substance matched — Mark Correct</button></div>`;

      await awardQuestionResult({
        q,
        isCorrect,
        mode,
        feedbackEl,
        extraHtml: `<p class="small"><strong>Accepted Answer(s):</strong> ${escapeHtml(expectedDisplay)}</p>${overrideBtnHtml}`
      });

      const overrideBtn = feedbackEl.querySelector('.id-override-btn');
      if (overrideBtn) {
        overrideBtn.addEventListener('click', async () => {
          const rewardDiff = (APP.config.rewards.identificationCorrect || 20) - (APP.config.rewards.mcqParticipation || 2);
          APP.state.coins += rewardDiff;
          APP.state.quizStats.correct += 1;
          if (mode === 'quiz') {
            APP.quiz.sessionCoins += rewardDiff;
            APP.quiz.correctCount += 1;
            document.getElementById('quizScorePill').textContent = `Session: +${APP.quiz.sessionCoins} Gold`;
          } else {
            APP.endless.sessionCoins += rewardDiff;
            APP.endless.streak += 1;
            if (APP.endless.streak > APP.state.quizStats.bestEndlessStreak) {
              APP.state.quizStats.bestEndlessStreak = APP.endless.streak;
            }
            updateEndlessHud();
          }
          await saveState();
          renderHud();
          renderKpis();
          renderBuildings();
          overrideBtn.disabled = true;
          overrideBtn.textContent = `Marked Correct (+${rewardDiff} Gold)`;
          feedbackEl.className = 'feedback-box correct';
          showToast(`Substantial match credited (+${rewardDiff} Gold).`);
        });
      }

      onComplete();
    };

    submitBtn.addEventListener('click', submitId);
    input.addEventListener('keydown', (e) => {
      if (e.key === 'Enter') {
        e.preventDefault();
        submitId();
      }
    });
    setTimeout(() => input.focus(), 50);
    return;
  }

  if (q.type === 'bar_essay') {
    container.innerHTML = `
      <div class="essay-toolbar">
        <button type="button" class="btn btn-surface btn-xs essay-alac-btn">+ Insert ALAC Template</button>
        <span class="small muted essay-wc">0 words</span>
      </div>
      <textarea class="essay-textarea" placeholder="Draft your answer using ALAC (Answer, Legal Basis, Application, Conclusion)…"></textarea>
      <div class="btn-row">
        <button type="button" class="btn btn-gold essay-reveal-btn">Submit &amp; Reveal Doctrine</button>
      </div>
    `;
    const textarea = container.querySelector('.essay-textarea');
    const wcEl = container.querySelector('.essay-wc');
    const alacBtn = container.querySelector('.essay-alac-btn');
    const revealBtn = container.querySelector('.essay-reveal-btn');

    const updateWC = () => {
      const words = textarea.value.trim() ? textarea.value.trim().split(/\s+/).length : 0;
      wcEl.textContent = `${words} word${words === 1 ? '' : 's'}`;
    };
    textarea.addEventListener('input', updateWC);

    alacBtn.addEventListener('click', () => {
      if (!textarea.value.trim()) {
        textarea.value = 'ANSWER:\n\nLEGAL BASIS:\n\nAPPLICATION:\n\nCONCLUSION:\n';
      } else {
        textarea.value += '\n\nANSWER:\nLEGAL BASIS:\nAPPLICATION:\nCONCLUSION:\n';
      }
      updateWC();
      textarea.focus();
    });

    revealBtn.addEventListener('click', () => {
      const stateObj = mode === 'quiz' ? APP.quiz : APP.endless;
      if (stateObj.answeredCurrent) return;
      if (textarea.value.trim().length < 10) {
        showToast('Write at least a brief ALAC answer before revealing the doctrine.');
        return;
      }
      revealBtn.disabled = true;
      alacBtn.disabled = true;
      textarea.readOnly = true;

      const baseCoins = APP.config.rewards.barEssayCompleted || 75;
      feedbackEl.className = 'feedback-box info';
      feedbackEl.innerHTML = `
        <strong>Suggested Doctrine / Model Rule:</strong>
        <p>${escapeHtml(q.suggestedDoctrine || 'No model doctrine saved.')}</p>
        <p class="small citation">${escapeHtml(q.reference || '')}</p>
        <hr style="border-color:var(--border); margin:12px 0;" />
        <p class="small"><strong>ALAC Self-Check Rubric</strong> (Base ${baseCoins} Gold + up to +25 bonus):</p>
        <div class="rubric-grid">
          <label class="rubric-item"><input type="checkbox" class="alac-check" value="6" /> Clear categorical Answer (+6)</label>
          <label class="rubric-item"><input type="checkbox" class="alac-check" value="7" /> Accurate Legal Basis (+7)</label>
          <label class="rubric-item"><input type="checkbox" class="alac-check" value="6" /> Applied Rule to Facts (+6)</label>
          <label class="rubric-item"><input type="checkbox" class="alac-check" value="6" /> Crisp Conclusion (+6)</label>
        </div>
        <button type="button" class="btn btn-gold essay-claim-btn">Claim +${baseCoins} Gold</button>
      `;

      const claimBtn = feedbackEl.querySelector('.essay-claim-btn');
      const checks = feedbackEl.querySelectorAll('.alac-check');

      const calcTotal = () => {
        let bonus = 0;
        checks.forEach((c) => {
          if (c.checked) bonus += Number(c.value);
        });
        return baseCoins + bonus;
      };

      checks.forEach((c) => {
        c.addEventListener('change', () => {
          claimBtn.textContent = `Claim +${calcTotal()} Gold`;
        });
      });

      claimBtn.addEventListener('click', async () => {
        const activeState = mode === 'quiz' ? APP.quiz : APP.endless;
        if (activeState.answeredCurrent) return;
        activeState.answeredCurrent = true;

        let earned = calcTotal();
        let streakNote = '';

        checks.forEach((c) => (c.disabled = true));
        claimBtn.disabled = true;

        APP.state.quizStats.answered += 1;
        APP.state.quizStats.essaysCompleted += 1;

        if (mode === 'quiz') {
          APP.quiz.sessionCoins += earned;
          APP.quiz.essaysDone += 1;
          document.getElementById('quizScorePill').textContent = `Session: +${APP.quiz.sessionCoins} Gold`;
        } else {
          APP.endless.streak += 1;
          if (APP.endless.streak > APP.state.quizStats.bestEndlessStreak) {
            APP.state.quizStats.bestEndlessStreak = APP.endless.streak;
          }
          const interval = APP.config.rewards.endlessStreakInterval || 5;
          const bonus = APP.config.rewards.endlessStreakBonus || 5;
          if (APP.endless.streak % interval === 0) {
            earned += bonus;
            streakNote = ` · ${APP.endless.streak}-Streak (+${bonus} Gold)`;
          }
          APP.endless.sessionCoins += earned;
          updateEndlessHud();
        }

        APP.state.coins += earned;
        claimBtn.textContent = `Claimed +${earned} Gold ✓`;

        await saveState();
        renderHud();
        renderKpis();
        renderBuildings();
        renderAcademyOverview();
        showToast(`Bar Essay completed! +${earned} Gold${streakNote}`);
        onComplete();
      });
    });
  }
}

async function awardQuestionResult({ q, isCorrect, mode, feedbackEl, extraHtml }) {
  const rewards = APP.config.rewards;
  let earned = 0;

  if (q.type === 'mcq') {
    earned = isCorrect ? (rewards.mcqCorrect || 10) : (rewards.mcqParticipation || 2);
  } else if (q.type === 'identification') {
    earned = isCorrect ? (rewards.identificationCorrect || 20) : (rewards.mcqParticipation || 2);
  }

  let streakNote = '';
  APP.state.quizStats.answered += 1;
  if (isCorrect) APP.state.quizStats.correct += 1;

  if (mode === 'quiz') {
    if (isCorrect) APP.quiz.correctCount += 1;
    APP.quiz.sessionCoins += earned;
    document.getElementById('quizScorePill').textContent = `Session: +${APP.quiz.sessionCoins} Gold`;
  } else if (mode === 'endless') {
    if (isCorrect) {
      APP.endless.streak += 1;
      if (APP.endless.streak > APP.state.quizStats.bestEndlessStreak) {
        APP.state.quizStats.bestEndlessStreak = APP.endless.streak;
      }
      const interval = rewards.endlessStreakInterval || 5;
      const bonus = rewards.endlessStreakBonus || 5;
      if (APP.endless.streak % interval === 0) {
        earned += bonus;
        streakNote = ` · ${APP.endless.streak}-Streak Bonus (+${bonus} Gold)`;
      }
    } else {
      APP.endless.streak = 0;
    }
    APP.endless.sessionCoins += earned;
    updateEndlessHud();
  }

  APP.state.coins += earned;
  await saveState();
  renderHud();
  renderKpis();
  renderBuildings();
  renderAcademyOverview();

  feedbackEl.className = `feedback-box ${isCorrect ? 'correct' : 'wrong'}`;
  feedbackEl.innerHTML = `
    <strong>${isCorrect ? `Correct · +${earned} Gold` : `Not quite · +${earned} Gold participation`}${escapeHtml(streakNote)}</strong>
    ${q.type === 'mcq' && !isCorrect ? `<p class="small"><strong>Correct Answer:</strong> ${escapeHtml(q.correctAnswer)}</p>` : ''}
    ${extraHtml}
    ${q.reference ? `<p class="small citation">${escapeHtml(q.reference)}</p>` : ''}
  `;
}

/* ---------- Endless Mode (Academy Questions) ---------- */
function getEndlessPool() {
  const subj = document.getElementById('endlessSubjectFilter').value;
  const type = document.getElementById('endlessTypeFilter').value;

  return getAllQuestions().filter((q) => {
    const matchSubj = subj === 'ALL' || q.subjectId === subj;
    let matchType = true;
    if (type === 'objective') {
      matchType = q.type === 'mcq' || q.type === 'identification';
    } else if (type !== 'ALL') {
      matchType = q.type === type;
    }
    return matchSubj && matchType;
  });
}

function updateEndlessAvailableCount() {
  const count = getEndlessPool().length;
  const pill = document.getElementById('endlessAvailablePill');
  if (pill) pill.textContent = `${count} matching`;
  const btn = document.getElementById('btnStartEndless');
  if (btn && !APP.endless.active) btn.disabled = count === 0;
}

function updateEndlessHud() {
  const interval = APP.config.rewards.endlessStreakInterval || 5;
  const bonus = APP.config.rewards.endlessStreakBonus || 5;
  const remaining = interval - (APP.endless.streak % interval);
  document.getElementById('endlessStreakPill').textContent = `Streak: ${APP.endless.streak}`;
  document.getElementById('endlessBestPill').textContent = `Best: ${APP.state.quizStats.bestEndlessStreak}`;
  document.getElementById('endlessNextBonusHint').textContent =
    `${remaining} more for +${bonus} bonus`;
}

function startEndlessMode() {
  const pool = getEndlessPool();
  if (!pool.length) {
    showToast('No questions match that subject and exam type yet.');
    return;
  }
  APP.endless = {
    active: true,
    queue: shuffleArray(pool),
    current: null,
    answeredCurrent: false,
    streak: 0,
    sessionCoins: 0
  };
  document.getElementById('btnStartEndless').classList.add('hidden');
  document.getElementById('btnStopEndless').classList.remove('hidden');
  document.getElementById('endlessArenaCard').classList.remove('hidden');
  updateEndlessHud();
  nextEndlessQuestion();
}

function nextEndlessQuestion() {
  if (!APP.endless.queue.length) {
    APP.endless.queue = shuffleArray(getEndlessPool());
  }
  const q = APP.endless.queue.pop();
  APP.endless.current = q;
  APP.endless.answeredCurrent = false;

  document.getElementById('endlessMetaRow').innerHTML = renderQuestionBadges(q);
  document.getElementById('endlessPrompt').textContent = q.prompt;
  const fb = document.getElementById('endlessFeedbackBox');
  fb.className = 'feedback-box hidden';
  fb.innerHTML = '';
  document.getElementById('btnNextEndless').classList.add('hidden');

  renderQuestionInputUI({
    q,
    container: document.getElementById('endlessInputArea'),
    feedbackEl: fb,
    mode: 'endless',
    onComplete: () => {
      document.getElementById('btnNextEndless').classList.remove('hidden');
    }
  });
}

function stopEndlessMode() {
  const earned = APP.endless.sessionCoins;
  APP.endless.active = false;
  document.getElementById('endlessArenaCard').classList.add('hidden');
  document.getElementById('btnStartEndless').classList.remove('hidden');
  document.getElementById('btnStopEndless').classList.add('hidden');
  updateEndlessAvailableCount();
  showToast(`Endless run ended. Earned +${earned} Gold.`);
}

/* ---------- Flashcards ---------- */
function loadFlashcardDeck(shuffle = false) {
  const subj = document.getElementById('fcSubjectFilter').value;
  let cards = getAllFlashcards().filter((c) => subj === 'ALL' || c.subjectId === subj);
  if (shuffle) cards = shuffleArray(cards);
  APP.fc = { cards, index: 0, flipped: false };
  renderFlashcard();
}

function renderFlashcard() {
  const { cards, index, flipped } = APP.fc;
  const box = document.getElementById('fcCardBox');
  const faceBadge = document.getElementById('fcCardFaceBadge');
  const subjBadge = document.getElementById('fcCardSubject');
  const textEl = document.getElementById('fcCardText');
  const citEl = document.getElementById('fcCardCitation');
  const hintEl = document.getElementById('fcFlipHint');
  const ratingRow = document.getElementById('fcRatingRow');
  const flipBtn = document.getElementById('btnFcFlip');

  if (!cards.length) {
    document.getElementById('fcCardCounter').textContent = 'Card 0 / 0';
    box.classList.remove('flipped');
    faceBadge.textContent = 'EMPTY';
    subjBadge.textContent = '—';
    textEl.textContent = 'No flashcards in this subject yet. Add one in Private Vault.';
    citEl.classList.add('hidden');
    ratingRow.classList.add('hidden');
    flipBtn.disabled = true;
    return;
  }

  flipBtn.disabled = false;
  const card = cards[index % cards.length];
  const mastery = APP.state.flashcardMastery[card.id] || 'new';

  document.getElementById('fcCardCounter').textContent = `Card ${(index % cards.length) + 1} / ${cards.length}`;
  box.classList.toggle('flipped', flipped);
  faceBadge.textContent = flipped ? 'BACK · DOCTRINE' : 'FRONT · PROMPT';
  subjBadge.textContent = `${card.subjectId} · ${mastery.toUpperCase()}`;
  textEl.textContent = flipped ? card.back : card.front;

  if (flipped && card.citation) {
    citEl.textContent = card.citation;
    citEl.classList.remove('hidden');
  } else {
    citEl.classList.add('hidden');
  }

  hintEl.textContent = flipped ? 'Rate your recall below to log progress' : 'Tap card or press Flip to reveal doctrine';
  ratingRow.classList.toggle('hidden', !flipped);
}

async function rateFlashcard(level) {
  if (!APP.fc.cards.length) return;
  const card = APP.fc.cards[APP.fc.index % APP.fc.cards.length];
  APP.state.flashcardMastery[card.id] = level;
  APP.state.flashcardReviewedCounter += 1;

  const minCards = APP.config.rewards.flashcardDeckMinCards || 10;
  const reward = APP.config.rewards.flashcardDeckReward || 15;

  if (APP.state.flashcardReviewedCounter % minCards === 0) {
    APP.state.coins += reward;
    showToast(`10 flashcards reviewed! +${reward} Gold earned.`);
  }

  if (level === 'learning' && APP.fc.cards.length > 2) {
    const insertAt = Math.min(APP.fc.cards.length, APP.fc.index + 3);
    APP.fc.cards.splice(insertAt, 0, card);
  }

  APP.fc.index = (APP.fc.index + 1) % APP.fc.cards.length;
  APP.fc.flipped = false;

  await saveState();
  renderHud();
  renderKpis();
  renderBuildings();
  renderAcademyOverview();
  renderFlashcard();
}

/* ---------- Private Bank Manager ---------- */
function renderCustomBankLists() {
  const qList = document.getElementById('customQuestionsList');
  if (!APP.state.customQuestions.length) {
    qList.innerHTML = '<li class="small muted">No custom questions added yet.</li>';
  } else {
    qList.innerHTML = APP.state.customQuestions.map((q) => `
      <li class="exam-item">
        <div class="exam-meta">
          <strong>[${escapeHtml(q.subjectId)} · ${escapeHtml(q.type.toUpperCase())}] ${escapeHtml(q.topic)}</strong>
          <span class="small muted">${escapeHtml(q.prompt.slice(0, 90))}${q.prompt.length > 90 ? '…' : ''}</span>
        </div>
        <button class="btn btn-ghost btn-xs" data-del-cq="${escapeHtml(q.id)}" title="Delete">✕</button>
      </li>
    `).join('');

    qList.querySelectorAll('[data-del-cq]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        APP.state.customQuestions = APP.state.customQuestions.filter((x) => x.id !== btn.dataset.delCq);
        await saveState();
        renderAcademyOverview();
        renderCustomBankLists();
        renderKpis();
        showToast('Custom question deleted.');
      });
    });
  }

  const fcList = document.getElementById('customFlashcardsList');
  if (!APP.state.customFlashcards.length) {
    fcList.innerHTML = '<li class="small muted">No custom flashcards added yet.</li>';
  } else {
    fcList.innerHTML = APP.state.customFlashcards.map((c) => `
      <li class="exam-item">
        <div class="exam-meta">
          <strong>[${escapeHtml(c.subjectId)}] ${escapeHtml(c.front.slice(0, 80))}${c.front.length > 80 ? '…' : ''}</strong>
          <span class="small muted">${escapeHtml(c.citation || 'No citation')}</span>
        </div>
        <button class="btn btn-ghost btn-xs" data-del-cfc="${escapeHtml(c.id)}" title="Delete">✕</button>
      </li>
    `).join('');

    fcList.querySelectorAll('[data-del-cfc]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        APP.state.customFlashcards = APP.state.customFlashcards.filter((x) => x.id !== btn.dataset.delCfc);
        await saveState();
        renderAcademyOverview();
        renderCustomBankLists();
        renderKpis();
        loadFlashcardDeck(false);
        showToast('Custom flashcard deleted.');
      });
    });
  }
}
/* ---------- Barracks — Knight Typing Raids, Lifesteal & Endless Immortal Boss ---------- */
function renderBarracksOverview() {
  const rs = APP.state.raidStats;
  const bestHits = rs.bestEndlessHits || 0;
  const bestPhases = rs.bestEndlessPhases || 0;
  document.getElementById('raidStatsBadge').textContent =
    `${rs.wins} Wins (${rs.bossesDefeated} Bosses) · Best WPM: ${rs.bestWpm} · ∞ ${bestHits} Hits (P${bestPhases})`;

  const allPhrases = getAllRaidWords();
  document.getElementById('raidPhraseTotalCount').textContent = allPhrases.length;
  document.getElementById('raidWordsPreview').innerHTML = allPhrases.map((p) => `
    <span class="word-chip">
      ${escapeHtml(p.text)} <span class="muted">(${escapeHtml(p.subjectId)} · ${escapeHtml(p.difficulty)})</span>
      ${p.isCustom ? `<button class="btn btn-ghost btn-xs" style="padding:1px 5px; margin-left:4px;" data-del-rw="${escapeHtml(p.id)}" title="Delete">✕</button>` : ''}
    </span>
  `).join('');

  document.querySelectorAll('[data-del-rw]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      APP.state.customRaidWords = APP.state.customRaidWords.filter((x) => x.id !== btn.dataset.delRw);
      await saveState();
      renderBarracksOverview();
      showToast('Custom phrase removed.');
    });
  });
}

function stopRaidLoop() {
  if (APP.raid.tickInterval) {
    clearInterval(APP.raid.tickInterval);
    APP.raid.tickInterval = null;
  }
  if (APP.raid.poseTimeout) {
    clearTimeout(APP.raid.poseTimeout);
    APP.raid.poseTimeout = null;
  }
}

function setCombatSprites(knightPose, enemyPose) {
  const tier = APP.raid.tier;
  if (!tier) return;
  const kSlot = document.getElementById('knightSpriteSlot');
  const eSlot = document.getElementById('enemySpriteSlot');
  if (kSlot.dataset.pose !== knightPose) {
    kSlot.dataset.pose = knightPose;
    kSlot.innerHTML = renderSpriteHtml(`knight_${knightPose}.png`, '⚔', false);
  }
  const enemyKey = `${tier.enemyPrefix}_${enemyPose}`;
  if (eSlot.dataset.pose !== enemyKey) {
    eSlot.dataset.pose = enemyKey;
    eSlot.innerHTML = renderSpriteHtml(`${enemyKey}.png`, tier.enemyEmoji, false);
  }
}

function spawnCombatFloat(layerId, text, variantClass) {
  const layer = document.getElementById(layerId);
  if (!layer) return;
  const pop = document.createElement('span');
  pop.className = `float-popup ${variantClass}`;
  pop.textContent = text;
  layer.appendChild(pop);
  setTimeout(() => pop.remove(), 880);
}

function triggerSlashVfxOverlay(isCrit) {
  const layer = document.getElementById('raidSlashVfxLayer');
  if (!layer) return;
  layer.innerHTML = '';
  const img = document.createElement('img');
  img.src = './sprites/vfx_sword_slash.png';
  img.alt = '';
  img.decoding = 'async';
  img.className = `slash-vfx-img${isCrit ? ' is-crit' : ''}`;
  img.onerror = () => img.remove();
  layer.appendChild(img);
  setTimeout(() => {
    if (img.parentNode === layer) img.remove();
  }, 360);
}

function getCurrentEnemyAttackIntervalSec() {
  if (!APP.raid.tier) return 12;
  if (!APP.raid.isEndless) return APP.raid.tier.attackIntervalSec;
  // Gently accelerates each Endless phase down to a fair 7.0s floor
  return Math.max(7.0, APP.raid.tier.attackIntervalSec - (APP.raid.phase - 1) * 0.45);
}

function getCurrentEnemyAttackDamage() {
  if (!APP.raid.tier) return 16;
  if (!APP.raid.isEndless) return APP.raid.tier.enemyAttackDamage;
  // Scales gently with phases so survival rewards sustained accuracy & lifesteal
  return Math.min(28, APP.raid.tier.enemyAttackDamage + Math.floor((APP.raid.phase - 1) / 2) * 2);
}

function startRaid(tierId) {
  const tier = RAID_TIERS[tierId];
  if (!tier) return;

  const subjFilter = document.getElementById('raidSubjectFilter').value;
  const all = getAllRaidWords();
  let pool = all.filter((p) => {
    const matchSubj = subjFilter === 'ALL' || p.subjectId === subjFilter;
    const matchDiff = tier.difficulties.includes(p.difficulty);
    return matchSubj && matchDiff;
  });

  if (pool.length < 3) {
    pool = all.filter((p) => subjFilter === 'ALL' || p.subjectId === subjFilter);
  }
  if (!pool.length) pool = all;

  stopRaidLoop();
  APP.raid = {
    active: true,
    tier,
    isEndless: Boolean(tier.isEndless),
    phase: 1,
    hitsLanded: 0,
    totalHealed: 0,
    endlessCoinsEarned: 0,
    knightHp: 100,
    knightMaxHp: 100,
    enemyHp: tier.enemyMaxHp,
    enemyMaxHp: tier.enemyMaxHp,
    pool: shuffleArray(pool),
    currentPhrase: null,
    phraseHadMistake: false,
    prevInputLen: 0,
    combo: 0,
    critCoinsEarned: 0,
    totalTypedChars: 0,
    correctTypedChars: 0,
    startedAt: Date.now(),
    damageDealt: 0,
    chargeElapsedMs: 0,
    tickInterval: null,
    poseTimeout: null
  };

  document.getElementById('raidSetupCard').classList.add('hidden');
  document.getElementById('raidArenaCard').classList.remove('hidden');
  document.getElementById('raidResultBox').classList.add('hidden');
  document.getElementById('raidTierBadge').textContent = `${tier.label} · ${tier.enemyName}`;
  document.getElementById('enemyNameLabel').textContent = APP.raid.isEndless
    ? 'IMMORTAL DEMON LORD · PHASE 1'
    : tier.enemyName.toUpperCase();
  document.getElementById('raidBattleBanner').textContent = APP.raid.isEndless
    ? 'Endless Siege begun! Land strikes to lifesteal and break phases.'
    : 'Type the legal phrase to strike and lifesteal HP.';

  const endlessPill = document.getElementById('raidEndlessScorePill');
  endlessPill.classList.toggle('hidden', !APP.raid.isEndless);

  const enemyBar = document.getElementById('enemyHpBar');
  enemyBar.classList.toggle('hp-endless', APP.raid.isEndless);

  const kSlot = document.getElementById('knightSpriteSlot');
  const eSlot = document.getElementById('enemySpriteSlot');
  kSlot.dataset.pose = '';
  eSlot.dataset.pose = '';
  eSlot.classList.toggle('boss-endless-aura', APP.raid.isEndless);
  document.getElementById('knightFloatLayer').innerHTML = '';
  document.getElementById('enemyFloatLayer').innerHTML = '';
  document.getElementById('raidSlashVfxLayer').innerHTML = '';

  const retreatBtn = document.getElementById('btnRetreatRaid');
  retreatBtn.textContent = APP.raid.isEndless ? 'Retreat & Bank' : 'Retreat';

  const input = document.getElementById('raidTypingInput');
  input.disabled = false;
  input.value = '';

  setCombatSprites('idle', 'idle');
  updateRaidHud();
  loadNextRaidPhrase();

  APP.raid.tickInterval = setInterval(() => {
    if (!APP.raid.active) return;
    APP.raid.chargeElapsedMs += 100;
    const maxMs = getCurrentEnemyAttackIntervalSec() * 1000;
    const pct = Math.min(100, (APP.raid.chargeElapsedMs / maxMs) * 100);
    document.getElementById('enemyChargeBar').style.width = `${pct}%`;

    updateRaidWpmOnly();

    if (APP.raid.chargeElapsedMs >= maxMs) {
      APP.raid.chargeElapsedMs = 0;
      triggerEnemyAttack();
    }
  }, 100);

  setTimeout(() => input.focus(), 60);
}

function loadNextRaidPhrase() {
  if (!APP.raid.pool.length) {
    const subjFilter = document.getElementById('raidSubjectFilter').value;
    const all = getAllRaidWords();
    let refill = all.filter((p) => {
      const matchSubj = subjFilter === 'ALL' || p.subjectId === subjFilter;
      const matchDiff = APP.raid.tier.difficulties.includes(p.difficulty);
      return matchSubj && matchDiff;
    });
    if (refill.length < 3) {
      refill = all.filter((p) => subjFilter === 'ALL' || p.subjectId === subjFilter);
    }
    APP.raid.pool = shuffleArray(refill.length ? refill : all);
  }
  APP.raid.currentPhrase = APP.raid.pool.pop();
  APP.raid.phraseHadMistake = false;
  APP.raid.prevInputLen = 0;

  const p = APP.raid.currentPhrase;
  document.getElementById('raidPhraseMeta').textContent =
    `${p.subjectId} · ${(p.difficulty || 'medium').toUpperCase()} · ${p.baseDamage || 15} BASE DMG`;
  document.getElementById('raidPhraseDamageHint').textContent =
    p.critBonusCoins > 0 || p.difficulty === 'hard' || p.difficulty === 'boss'
      ? `Clean type = CRITICAL (+${p.critBonusCoins || 2} Gold & Bonus Lifesteal)`
      : 'Every clean strike heals your Knight via Lifesteal';

  const input = document.getElementById('raidTypingInput');
  input.value = '';
  renderRaidPhraseDisplay('');
}

function renderRaidPhraseDisplay(typed) {
  const target = APP.raid.currentPhrase?.text || '';
  const lowerTyped = typed.toLowerCase();
  const lowerTarget = target.toLowerCase();

  let html = '';
  for (let i = 0; i < target.length; i++) {
    const ch = escapeHtml(target[i]);
    if (i < typed.length) {
      const cls = lowerTyped[i] === lowerTarget[i] ? 'char-correct' : 'char-wrong';
      html += `<span class="${cls}">${ch}</span>`;
    } else if (i === typed.length) {
      html += `<span class="char-current">${ch}</span>`;
    } else {
      html += `<span class="char-pending">${ch}</span>`;
    }
  }
  document.getElementById('raidPhraseDisplay').innerHTML = html;
}

function updateRaidWpmOnly() {
  const elapsedMin = Math.max(1 / 60, (Date.now() - APP.raid.startedAt) / 60000);
  const wpm = Math.round((APP.raid.correctTypedChars / 5) / elapsedMin);
  const acc = APP.raid.totalTypedChars > 0
    ? Math.round((APP.raid.correctTypedChars / APP.raid.totalTypedChars) * 100)
    : 100;
  document.getElementById('raidWpmPill').textContent = `${wpm} WPM`;
  document.getElementById('raidAccPill').textContent = `${acc}% Acc`;
  return wpm;
}

function updateRaidHud() {
  const kPct = Math.max(0, (APP.raid.knightHp / APP.raid.knightMaxHp) * 100);
  const ePct = Math.max(0, (APP.raid.enemyHp / APP.raid.enemyMaxHp) * 100);
  document.getElementById('knightHpBar').style.width = `${kPct}%`;
  document.getElementById('enemyHpBar').style.width = `${ePct}%`;
  document.getElementById('knightHpText').textContent = `${Math.max(0, APP.raid.knightHp)} / ${APP.raid.knightMaxHp} HP`;

  if (APP.raid.isEndless) {
    document.getElementById('enemyNameLabel').textContent = `IMMORTAL DEMON LORD · PHASE ${APP.raid.phase}`;
    document.getElementById('enemyHpText').textContent =
      `Phase ${APP.raid.phase}: ${Math.max(0, APP.raid.enemyHp)} / ${APP.raid.enemyMaxHp} HP (∞)`;
    document.getElementById('raidEndlessScorePill').textContent =
      `Phase ${APP.raid.phase} · ${APP.raid.hitsLanded} Hits · +${APP.raid.endlessCoinsEarned} Gold`;
  } else {
    document.getElementById('enemyHpText').textContent = `${Math.max(0, APP.raid.enemyHp)} / ${APP.raid.enemyMaxHp} HP`;
  }

  document.getElementById('raidComboPill').textContent = `Combo x${APP.raid.combo}`;
  document.getElementById('raidCritPill').textContent = `Crits: +${APP.raid.critCoinsEarned} Gold`;
  updateRaidWpmOnly();
}

function handleRaidTyping(e) {
  if (!APP.raid.active || !APP.raid.currentPhrase) return;
  const typed = e.target.value;
  const target = APP.raid.currentPhrase.text;

  if (typed.length > APP.raid.prevInputLen) {
    const idx = typed.length - 1;
    APP.raid.totalTypedChars += 1;
    if (idx < target.length && typed[idx].toLowerCase() === target[idx].toLowerCase()) {
      APP.raid.correctTypedChars += 1;
    } else {
      APP.raid.phraseHadMistake = true;
      APP.raid.combo = 0;
    }
  }
  APP.raid.prevInputLen = typed.length;

  renderRaidPhraseDisplay(typed);
  updateRaidHud();

  if (typed.length === target.length && typed.toLowerCase() === target.toLowerCase()) {
    triggerKnightStrike();
  }
}

function triggerKnightStrike() {
  const p = APP.raid.currentPhrase;
  APP.raid.combo += 1;
  APP.raid.hitsLanded += 1;
  const comboBonus = Math.min(16, APP.raid.combo * 2);
  let dmg = (p.baseDamage || 16) + comboBonus;

  const isCritEligible = p.critBonusCoins > 0 || p.difficulty === 'hard' || p.difficulty === 'boss';
  const isCrit = !APP.raid.phraseHadMistake && isCritEligible;

  let critCoins = 0;
  if (isCrit) {
    critCoins = p.critBonusCoins || APP.config.rewards.raidCritPhraseBonus || 2;
    dmg = Math.round(dmg * 1.25);
    APP.raid.critCoinsEarned += critCoins;
    const vfx = document.getElementById('raidSlashVfx');
    vfx.classList.remove('hidden');
    setTimeout(() => vfx.classList.add('hidden'), 360);
  }

  // Lifesteal on every successful hit (25% of dmg, 32% on crit; minimum +4 HP)
  const rawHeal = Math.max(4, Math.round(dmg * (isCrit ? 0.32 : 0.25)));
  const beforeHp = APP.raid.knightHp;
  APP.raid.knightHp = Math.min(APP.raid.knightMaxHp, APP.raid.knightHp + rawHeal);
  const actualHeal = APP.raid.knightHp - beforeHp;
  APP.raid.totalHealed += actualHeal;

  // Endless mode earns Gold per hit
  if (APP.raid.isEndless) {
    APP.raid.endlessCoinsEarned += 3;
  }

  APP.raid.enemyHp = Math.max(0, APP.raid.enemyHp - dmg);
  APP.raid.damageDealt += dmg;
  APP.raid.chargeElapsedMs = Math.max(0, APP.raid.chargeElapsedMs - 2200);

  // Trigger slash VFX overlay, floating damage/heal numbers, and mini hit shake
  triggerSlashVfxOverlay(isCrit);
  spawnCombatFloat('enemyFloatLayer', isCrit ? `CRIT -${dmg}!` : `-${dmg}`, isCrit ? 'float-crit' : 'float-dmg');
  if (actualHeal > 0) {
    spawnCombatFloat('knightFloatLayer', `+${actualHeal} HP`, 'float-heal');
  } else {
    spawnCombatFloat('knightFloatLayer', 'MAX HP', 'float-heal');
  }

  const stage = document.getElementById('raidStage');
  const kSlot = document.getElementById('knightSpriteSlot');
  const eSlot = document.getElementById('enemySpriteSlot');

  setCombatSprites('attack', 'hit');
  kSlot.classList.add('lunge');
  triggerCssAnimation(kSlot, 'heal-pulse');
  triggerCssAnimation(eSlot, 'hit-shake');
  stage.classList.remove('stage-shake-hurt');
  triggerCssAnimation(stage, 'stage-shake-hit');

  if (APP.raid.poseTimeout) clearTimeout(APP.raid.poseTimeout);
  APP.raid.poseTimeout = setTimeout(() => {
    kSlot.classList.remove('lunge', 'heal-pulse');
    eSlot.classList.remove('hit-shake');
    stage.classList.remove('stage-shake-hit');
    if (APP.raid.active) setCombatSprites('idle', 'idle');
  }, 300);

  // Handle Endless seamless phase surge vs. normal victory
  if (APP.raid.isEndless && APP.raid.enemyHp <= 0) {
    const brokenPhase = APP.raid.phase;
    APP.raid.phase += 1;
    APP.raid.endlessCoinsEarned += 25;
    APP.raid.enemyMaxHp = APP.raid.tier.enemyMaxHp + (APP.raid.phase - 1) * 40;
    APP.raid.enemyHp = APP.raid.enemyMaxHp;
    APP.raid.chargeElapsedMs = Math.max(0, APP.raid.chargeElapsedMs - 3000);

    document.getElementById('raidBattleBanner').textContent =
      `PHASE ${brokenPhase} SHATTERED! +25 Gold · Demon Lord surges into Phase ${APP.raid.phase} (+${actualHeal > 0 ? actualHeal : rawHeal} Lifesteal)`;
    spawnCombatFloat('enemyFloatLayer', `PHASE ${APP.raid.phase}!`, 'float-crit');
    showToast(`Phase ${brokenPhase} broken! +25 Gold banked for Endless run.`);
    updateRaidHud();
    loadNextRaidPhrase();
    return;
  }

  const healNote = actualHeal > 0 ? ` · Lifesteal +${actualHeal} HP` : ' · HP Full';
  if (isCrit) {
    document.getElementById('raidBattleBanner').textContent =
      `CRITICAL SLASH · -${dmg} HP (+${critCoins} Gold)${healNote}`;
  } else {
    document.getElementById('raidBattleBanner').textContent =
      `Knight strikes for -${dmg} HP${healNote}`;
  }

  updateRaidHud();

  if (!APP.raid.isEndless && APP.raid.enemyHp <= 0) {
    finishRaid(true, false);
  } else {
    loadNextRaidPhrase();
  }
}

function triggerEnemyAttack() {
  if (!APP.raid.active) return;
  const dmg = getCurrentEnemyAttackDamage();
  APP.raid.knightHp = Math.max(0, APP.raid.knightHp - dmg);
  APP.raid.combo = 0;

  document.getElementById('raidBattleBanner').textContent =
    `${APP.raid.tier.enemyName} counter-attacks for -${dmg} HP!`;

  const stage = document.getElementById('raidStage');
  const kSlot = document.getElementById('knightSpriteSlot');
  const eSlot = document.getElementById('enemySpriteSlot');

  setCombatSprites('hit', 'attack');
  eSlot.classList.add('enemy-lunge');
  triggerCssAnimation(kSlot, 'knight-hurt-shake');
  stage.classList.remove('stage-shake-hit');
  triggerCssAnimation(stage, 'stage-shake-hurt');
  spawnCombatFloat('knightFloatLayer', `-${dmg} HP`, 'float-hurt');

  if (APP.raid.poseTimeout) clearTimeout(APP.raid.poseTimeout);
  APP.raid.poseTimeout = setTimeout(() => {
    eSlot.classList.remove('enemy-lunge');
    kSlot.classList.remove('knight-hurt-shake');
    stage.classList.remove('stage-shake-hurt');
    if (APP.raid.active) setCombatSprites('idle', 'idle');
  }, 340);

  updateRaidHud();

  if (APP.raid.knightHp <= 0) {
    finishRaid(false, false);
  }
}

async function finishRaid(victory, retreated = false) {
  stopRaidLoop();
  APP.raid.active = false;
  document.getElementById('raidTypingInput').disabled = true;

  const finalWpm = updateRaidWpmOnly();
  const tier = APP.raid.tier;
  let totalCoins = 0;
  let headline = '';

  if (APP.raid.isEndless) {
    totalCoins = APP.raid.endlessCoinsEarned + APP.raid.critCoinsEarned;
    APP.state.coins += totalCoins;

    const phasesBroken = Math.max(0, APP.raid.phase - 1);
    if (APP.raid.hitsLanded > (APP.state.raidStats.bestEndlessHits || 0)) {
      APP.state.raidStats.bestEndlessHits = APP.raid.hitsLanded;
    }
    if (phasesBroken > (APP.state.raidStats.bestEndlessPhases || 0)) {
      APP.state.raidStats.bestEndlessPhases = phasesBroken;
    }
    if (finalWpm > APP.state.raidStats.bestWpm) {
      APP.state.raidStats.bestWpm = finalWpm;
    }

    setCombatSprites(retreated ? 'victory' : 'defeat', 'idle');
    document.getElementById('raidBattleBanner').textContent = retreated
      ? `TACTICAL RETREAT · Banked +${totalCoins} Gold after ${APP.raid.hitsLanded} strikes.`
      : `FALLEN IN PHASE ${APP.raid.phase} · ${APP.raid.hitsLanded} strikes landed against the Immortal Demon Lord.`;
    headline = `Endless Siege Ended · Earned +${totalCoins} Gold (${APP.raid.endlessCoinsEarned} siege + ${APP.raid.critCoinsEarned} crit)`;
  } else {
    const baseReward = APP.config.rewards[tier.rewardKey] || 40;
    if (victory) {
      totalCoins = baseReward + APP.raid.critCoinsEarned;
      APP.state.coins += totalCoins;
      APP.state.raidStats.wins += 1;
      if (tier.id === 'boss') APP.state.raidStats.bossesDefeated += 1;
      if (finalWpm > APP.state.raidStats.bestWpm) APP.state.raidStats.bestWpm = finalWpm;
      setCombatSprites('victory', 'defeat');
      document.getElementById('raidBattleBanner').textContent = `VICTORY · ${tier.enemyName} defeated.`;
      headline = `Victory · Earned +${totalCoins} Gold (${baseReward} base + ${APP.raid.critCoinsEarned} crit)`;
    } else {
      totalCoins = APP.raid.damageDealt > 0 ? 5 + APP.raid.critCoinsEarned : 0;
      APP.state.coins += totalCoins;
      setCombatSprites('defeat', 'idle');
      document.getElementById('raidBattleBanner').textContent = `DEFEATED BY ${tier.enemyName.toUpperCase()}. Regroup & strike again.`;
      headline = `Raid Failed${totalCoins > 0 ? ` (+${totalCoins} Gold training reward)` : ''}`;
    }
  }

  await saveState();
  renderHud();
  renderKpis();
  renderBuildings();
  renderBarracksOverview();

  const resBox = document.getElementById('raidResultBox');
  const boxKind = APP.raid.isEndless ? (totalCoins > 0 ? 'info' : 'wrong') : (victory ? 'correct' : 'wrong');
  resBox.className = `feedback-box ${boxKind}`;
  resBox.innerHTML = `
    <strong>${escapeHtml(headline)}</strong>
    <p class="small muted">
      Speed: ${finalWpm} WPM · Strikes: ${APP.raid.hitsLanded} · Damage: ${APP.raid.damageDealt} HP · Lifesteal Healed: +${APP.raid.totalHealed} HP${APP.raid.isEndless ? ` · Phases Broken: ${Math.max(0, APP.raid.phase - 1)}` : ''}
    </p>
    <div class="btn-row">
      <button type="button" class="btn btn-gold btn-sm" id="btnRetryRaid">${APP.raid.isEndless ? 'Run Endless Again' : 'Fight Again'}</button>
      <button type="button" class="btn btn-surface btn-sm" id="btnBackToBarracks">Back to Barracks</button>
    </div>
  `;

  document.getElementById('btnRetryRaid').addEventListener('click', () => startRaid(tier.id));
  document.getElementById('btnBackToBarracks').addEventListener('click', exitRaidArena);
}

function exitRaidArena() {
  stopRaidLoop();
  APP.raid.active = false;
  document.getElementById('raidArenaCard').classList.add('hidden');
  document.getElementById('raidSetupCard').classList.remove('hidden');
}

/* ---------- Library — Case Digests, Apple Pencil Pro & Straight-Line Ruler ---------- */
function renderDigestVault() {
  const search = (document.getElementById('digestSearchInput')?.value || '').trim().toLowerCase();
  const subj = document.getElementById('digestSubjectFilter')?.value || 'ALL';

  const filtered = getAllDigests().filter((d) => {
    const matchSubj = subj === 'ALL' || d.subjectId === subj;
    const hay = `${d.title} ${d.grNumber || ''} ${d.doctrine || ''} ${d.facts || ''}`.toLowerCase();
    const matchSearch = !search || hay.includes(search);
    return matchSubj && matchSearch;
  });

  if (!APP.library.activeDigestId && filtered.length) {
    APP.library.activeDigestId = filtered[0].id;
  }

  const list = document.getElementById('digestVaultList');
  if (!filtered.length) {
    list.innerHTML = '<li class="small muted">No matching digests found.</li>';
  } else {
    list.innerHTML = filtered.map((d) => {
      const strokeCount = (APP.state.digestAnnotations[d.id] || []).length;
      const active = d.id === APP.library.activeDigestId;
      return `
        <li class="vault-item ${active ? 'active' : ''}" data-open-digest="${escapeHtml(d.id)}">
          <div>
            <strong style="font-size:0.86rem;">${escapeHtml(d.title)}</strong>
            <div class="small muted">
              ${escapeHtml(d.subjectId || 'NOTE')}${d.grNumber ? ` · ${escapeHtml(d.grNumber)}` : ''}
              ${strokeCount > 0 ? ` · ${strokeCount} marks` : ''}
            </div>
          </div>
          ${d.isCustom ? `<button class="btn btn-ghost btn-xs" data-del-digest="${escapeHtml(d.id)}" title="Delete">✕</button>` : ''}
        </li>
      `;
    }).join('');

    list.querySelectorAll('[data-open-digest]').forEach((li) => {
      li.addEventListener('click', (e) => {
        if (e.target.closest('[data-del-digest]')) return;
        APP.library.activeDigestId = li.dataset.openDigest;
        renderDigestVault();
        renderActiveDigest();
      });
    });

    list.querySelectorAll('[data-del-digest]').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const id = btn.dataset.delDigest;
        APP.state.customDigests = APP.state.customDigests.filter((x) => x.id !== id);
        delete APP.state.digestAnnotations[id];
        if (APP.library.activeDigestId === id) APP.library.activeDigestId = null;
        await saveState();
        renderDigestVault();
        renderActiveDigest();
        renderKpis();
        showToast('Digest deleted.');
      });
    });
  }

  renderActiveDigest();
}

function renderActiveDigest() {
  const all = getAllDigests();
  const digest = all.find((d) => d.id === APP.library.activeDigestId) || all[0];
  const content = document.getElementById('digestContent');

  if (!digest) {
    content.innerHTML = '<p class="muted">Select or create a case digest to begin reading and highlighting.</p>';
    resizeDigestCanvas();
    return;
  }

  APP.library.activeDigestId = digest.id;
  const metaParts = [digest.grNumber, digest.date, digest.ponente, digest.subjectId].filter(Boolean);

  content.innerHTML = `
    <h3>${escapeHtml(digest.title)}</h3>
    <div class="small muted" style="margin-bottom:16px;">${escapeHtml(metaParts.join(' · '))}</div>
    ${digest.facts ? `<div class="digest-section-title">Facts / Notes</div><p>${escapeHtml(digest.facts)}</p>` : ''}
    ${digest.issue ? `<div class="digest-section-title">Issue</div><p>${escapeHtml(digest.issue)}</p>` : ''}
    ${digest.ruling ? `<div class="digest-section-title">Ruling</div><p>${escapeHtml(digest.ruling)}</p>` : ''}
    ${digest.doctrine ? `<div class="digest-section-title">Controlling Doctrine</div><p>${escapeHtml(digest.doctrine)}</p>` : ''}
  `;

  requestAnimationFrame(resizeDigestCanvas);
}

function resizeDigestCanvas() {
  const stage = document.getElementById('digestStage');
  const canvas = document.getElementById('digestCanvas');
  if (!stage || !canvas) return;

  const rect = stage.getBoundingClientRect();
  if (rect.width < 10 || rect.height < 10) return;

  const dpr = window.devicePixelRatio || 1;
  const targetW = Math.round(rect.width * dpr);
  const targetH = Math.round(rect.height * dpr);

  if (canvas.width !== targetW || canvas.height !== targetH) {
    canvas.width = targetW;
    canvas.height = targetH;
  }
  redrawDigestCanvas();
}

function redrawDigestCanvas() {
  const canvas = document.getElementById('digestCanvas');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  ctx.clearRect(0, 0, w, h);

  if (!APP.library.showInk) return;
  const id = APP.library.activeDigestId;
  if (!id) return;

  const strokes = [...(APP.state.digestAnnotations[id] || [])];
  if (APP.library.currentStroke) strokes.push(APP.library.currentStroke);

  const dpr = window.devicePixelRatio || 1;

  for (const s of strokes) {
    if (!s.points || s.points.length === 0) continue;
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.strokeStyle = s.color;
    ctx.globalAlpha = s.alpha;
    ctx.lineWidth = s.width * dpr;

    ctx.beginPath();
    const first = s.points[0];
    ctx.moveTo(first.x * w, first.y * h);
    if (s.points.length === 1) {
      ctx.lineTo(first.x * w + 0.5, first.y * h + 0.5);
    } else {
      for (let i = 1; i < s.points.length; i++) {
        ctx.lineTo(s.points[i].x * w, s.points[i].y * h);
      }
    }
    ctx.stroke();
    ctx.restore();
  }

  if (APP.library.ruler && APP.library.isDrawing && APP.library.currentStroke && APP.library.currentStroke.points.length === 2) {
    const [p0, p1] = APP.library.currentStroke.points;
    ctx.save();
    ctx.strokeStyle = '#e7c078';
    ctx.globalAlpha = 0.75;
    ctx.lineWidth = 1.2 * dpr;
    ctx.setLineDash([5 * dpr, 4 * dpr]);
    ctx.beginPath();
    ctx.moveTo(p0.x * w, p0.y * h);
    ctx.lineTo(p1.x * w, p1.y * h);
    ctx.stroke();
    ctx.restore();
  }
}

function getNormalizedCanvasPoint(e, canvas) {
  const rect = canvas.getBoundingClientRect();
  return {
    x: Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width)),
    y: Math.max(0, Math.min(1, (e.clientY - rect.top) / rect.height)),
    px: e.clientX - rect.left,
    py: e.clientY - rect.top,
    rectW: rect.width,
    rectH: rect.height
  };
}

function distToSegmentSq(px, py, x1, y1, x2, y2) {
  const dx = x2 - x1;
  const dy = y2 - y1;
  const lenSq = dx * dx + dy * dy;
  if (lenSq === 0) {
    const ex = px - x1;
    const ey = py - y1;
    return ex * ex + ey * ey;
  }
  let t = ((px - x1) * dx + (py - y1) * dy) / lenSq;
  t = Math.max(0, Math.min(1, t));
  const projX = x1 + t * dx;
  const projY = y1 + t * dy;
  const ex = px - projX;
  const ey = py - projY;
  return ex * ex + ey * ey;
}

function eraseStrokesNear(pt) {
  const id = APP.library.activeDigestId;
  if (!id) return;
  const list = APP.state.digestAnnotations[id];
  if (!list || !list.length) return;

  const radiusSq = 20 * 20;
  const kept = list.filter((stroke) => {
    const pts = stroke.points || [];
    let hit = false;
    if (pts.length === 1) {
      const dx = pts[0].x * pt.rectW - pt.px;
      const dy = pts[0].y * pt.rectH - pt.py;
      hit = dx * dx + dy * dy <= radiusSq;
    } else {
      for (let i = 0; i < pts.length - 1; i++) {
        const dSq = distToSegmentSq(
          pt.px,
          pt.py,
          pts[i].x * pt.rectW,
          pts[i].y * pt.rectH,
          pts[i + 1].x * pt.rectW,
          pts[i + 1].y * pt.rectH
        );
        if (dSq <= radiusSq) {
          hit = true;
          break;
        }
      }
    }
    if (hit) APP.library.erasedAnything = true;
    return !hit;
  });

  if (kept.length !== list.length) {
    APP.state.digestAnnotations[id] = kept;
    redrawDigestCanvas();
  }
}

function updatePencilHint() {
  const base = {
    pencil: 'Apple Pencil Mode: Highlight or annotate with your Apple Pencil Pro while scrolling normally with your finger.',
    draw: 'Touch / Mouse Draw Mode: Drag with finger, trackpad, or Pencil to highlight. Switch to Read Only to scroll.',
    read: 'Read Only Mode: Ink stays visible (if toggled ON), while touches scroll or select text freely.'
  };
  const rulerSuffix = APP.library.ruler ? ' · Ruler ON (snaps horizontal across text lines).' : '';
  document.getElementById('pencilModeHint').textContent = base[APP.library.mode] + rulerSuffix;
}

function setLibraryMode(mode) {
  APP.library.mode = mode;
  const stage = document.getElementById('digestStage');
  stage.classList.remove('mode-pencil', 'mode-draw', 'mode-read');
  stage.classList.add(`mode-${mode}`);

  document.getElementById('btnModePencil').className = `btn btn-xs ${mode === 'pencil' ? 'btn-gold' : 'btn-surface'}`;
  document.getElementById('btnModeDraw').className = `btn btn-xs ${mode === 'draw' ? 'btn-gold' : 'btn-surface'}`;
  document.getElementById('btnModeRead').className = `btn btn-xs ${mode === 'read' ? 'btn-gold' : 'btn-surface'}`;
  updatePencilHint();
}

function wireLibraryCanvas() {
  const canvas = document.getElementById('digestCanvas');
  const stage = document.getElementById('digestStage');

  const preventStylusScroll = (e) => {
    if (APP.library.mode === 'pencil' && APP.library.showInk) {
      const t = e.touches && e.touches[0];
      if (t && t.touchType === 'stylus') {
        e.preventDefault();
      }
    }
  };
  canvas.addEventListener('touchstart', preventStylusScroll, { passive: false });
  canvas.addEventListener('touchmove', preventStylusScroll, { passive: false });

  canvas.addEventListener('pointerdown', (e) => {
    if (!APP.library.showInk || APP.library.mode === 'read') return;
    if (!APP.library.activeDigestId) return;
    if (APP.library.mode === 'pencil' && e.pointerType !== 'pen') return;

    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    APP.library.isDrawing = true;
    APP.library.activePointerId = e.pointerId;
    APP.library.erasedAnything = false;

    const pt = getNormalizedCanvasPoint(e, canvas);

    if (APP.library.tool === 'eraser') {
      eraseStrokesNear(pt);
    } else {
      const isHighlight = APP.library.tool === 'highlighter';
      APP.library.rulerStart = pt;
      APP.library.currentStroke = {
        tool: APP.library.tool,
        color: APP.library.color,
        width: isHighlight ? 22 : 2.8,
        alpha: isHighlight ? 0.34 : 0.92,
        points: [{ x: pt.x, y: pt.y }]
      };
      redrawDigestCanvas();
    }
  });

  canvas.addEventListener('pointermove', (e) => {
    if (!APP.library.isDrawing || e.pointerId !== APP.library.activePointerId) return;
    e.preventDefault();
    const pt = getNormalizedCanvasPoint(e, canvas);

    if (APP.library.tool === 'eraser') {
      eraseStrokesNear(pt);
    } else if (APP.library.currentStroke) {
      if (APP.library.ruler && APP.library.rulerStart) {
        const start = APP.library.rulerStart;
        const snapHorizontal = Math.abs(pt.py - start.py) <= 22;
        const endPt = {
          x: pt.x,
          y: snapHorizontal ? start.y : pt.y
        };
        APP.library.currentStroke.points = [{ x: start.x, y: start.y }, endPt];
        redrawDigestCanvas();
      } else {
        const pts = APP.library.currentStroke.points;
        const last = pts[pts.length - 1];
        const dx = pt.x - last.x;
        const dy = pt.y - last.y;
        if (dx * dx + dy * dy > 0.000004) {
          pts.push({ x: pt.x, y: pt.y });
          redrawDigestCanvas();
        }
      }
    }
  });

  const endStroke = async (e) => {
    if (!APP.library.isDrawing || e.pointerId !== APP.library.activePointerId) return;
    APP.library.isDrawing = false;
    APP.library.activePointerId = null;
    APP.library.rulerStart = null;

    const id = APP.library.activeDigestId;
    if (APP.library.currentStroke && id) {
      if (!APP.state.digestAnnotations[id]) APP.state.digestAnnotations[id] = [];
      APP.state.digestAnnotations[id].push(APP.library.currentStroke);
      APP.library.currentStroke = null;
      await saveState();
      redrawDigestCanvas();
      renderDigestVaultBadgeOnly();
    } else if (APP.library.erasedAnything) {
      await saveState();
      renderDigestVaultBadgeOnly();
    }
  };

  canvas.addEventListener('pointerup', endStroke);
  canvas.addEventListener('pointercancel', endStroke);

  if ('ResizeObserver' in window) {
    APP.library.resizeObserver = new ResizeObserver(() => resizeDigestCanvas());
    APP.library.resizeObserver.observe(stage);
  }
  window.addEventListener('resize', resizeDigestCanvas);
}

function renderDigestVaultBadgeOnly() {
  document.querySelectorAll('[data-open-digest]').forEach((li) => {
    const id = li.dataset.openDigest;
    const d = getAllDigests().find((item) => item.id === id);
    if (!d) return;
    const count = (APP.state.digestAnnotations[id] || []).length;
    const sub = li.querySelector('.small.muted');
    if (sub) {
      sub.textContent = `${d.subjectId || 'NOTE'}${d.grNumber ? ` · ${d.grNumber}` : ''}${count > 0 ? ` · ${count} marks` : ''}`;
    }
  });
}

/* ---------- Village & Study Hub Actions ---------- */
async function toggleClock() {
  if (!APP.state.activeSessionStart) {
    APP.state.activeSessionStart = Date.now();
    await saveState();
    showToast('Clocked in. Town Tree is growing.');
    renderAll();
    return;
  }

  const elapsed = getActiveSessionSeconds();
  const prevStage = getCurrentTreeStage(APP.state.totalStudySeconds / 3600).current.stage;

  const coinsEarned = Math.floor(elapsed / 60) * APP.config.studyGate.coinsPerMinuteClockedIn;
  APP.state.totalStudySeconds += elapsed;
  APP.state.coins += coinsEarned;
  APP.state.activeSessionStart = null;

  if (elapsed >= getGateMinSeconds()) {
    APP.state.gateUnlockedDate = todayKey();
  }

  APP.state.studyLog.push({
    endedAt: new Date().toISOString(),
    seconds: elapsed,
    coinsEarned,
    source: 'clocktower'
  });

  const newStage = getCurrentTreeStage(APP.state.totalStudySeconds / 3600).current;
  await saveState();
  renderAll();

  if (newStage.stage > prevStage) {
    showToast(`Clocked out (+${coinsEarned} Gold). Town Tree reached ${newStage.name}.`);
  } else {
    showToast(`Clocked out. Logged ${formatMS(elapsed)} (+${coinsEarned} Gold).`);
  }
}

async function logManualStudy(minutes) {
  const seconds = Math.round(minutes * 60);
  const coinsEarned = Math.floor(minutes) * APP.config.studyGate.coinsPerMinuteClockedIn;
  const prevStage = getCurrentTreeStage(APP.state.totalStudySeconds / 3600).current.stage;

  APP.state.totalStudySeconds += seconds;
  APP.state.coins += coinsEarned;
  if (seconds >= getGateMinSeconds()) {
    APP.state.gateUnlockedDate = todayKey();
  }

  APP.state.studyLog.push({
    endedAt: new Date().toISOString(),
    seconds,
    coinsEarned,
    source: 'manual'
  });

  const newStage = getCurrentTreeStage(APP.state.totalStudySeconds / 3600).current;
  await saveState();
  renderAll();

  if (newStage.stage > prevStage) {
    showToast(`Logged ${minutes}m (+${coinsEarned} Gold). Town Tree reached ${newStage.name}.`);
  } else {
    showToast(`Logged ${minutes}m (+${coinsEarned} Gold).`);
  }
}

async function upgradeBuilding(buildingId) {
  const b = APP.config.buildings.find((item) => item.id === buildingId);
  if (!b) return;
  if (!isGateUnlocked()) {
    showToast('Complete 15 minutes of study today to unlock upgrades.');
    return;
  }

  const currentLevel = APP.state.buildingLevels[buildingId] ?? 0;
  if (currentLevel >= b.costs.length) return;

  const cost = b.costs[currentLevel];
  if (APP.state.coins < cost) {
    showToast(`Need ${cost} Gold to upgrade ${b.name}.`);
    return;
  }

  APP.state.coins -= cost;
  APP.state.buildingLevels[buildingId] = currentLevel + 1;
  await saveState();
  renderAll();
  showToast(`${b.name} upgraded to Level ${currentLevel + 1}.`);
}

async function claimWotd() {
  if (APP.state.wotdClaimedDate === todayKey()) return;
  const reward = APP.config.rewards.wordOfTheDayDaily;
  APP.state.wotdClaimedDate = todayKey();
  APP.state.coins += reward;
  await saveState();
  renderAll();
  showToast(`Daily term claimed (+${reward} Gold).`);
}

function exportBackup() {
  const payload = {
    app: 'JurisKeep',
    version: 'v5',
    exportedAt: new Date().toISOString(),
    state: APP.state
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `juriskeep-backup-${todayKey()}.json`;
  a.click();
  URL.revokeObjectURL(url);
  showToast('Backup JSON downloaded — save it to your Drive /Data_JSON folder.');
}

async function importBackup(file) {
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);
    const incoming = parsed.state || parsed;
    if (typeof incoming.coins !== 'number' || typeof incoming.totalStudySeconds !== 'number') {
      throw new Error('Invalid backup format');
    }
    APP.state = mergeState(incoming);
    await saveState();
    renderAll();
    loadFlashcardDeck(false);
    showToast('Backup restored successfully.');
  } catch {
    showToast('Could not read that backup file.');
  }
}

async function checkForAppUpdate() {
  if (!navigator.onLine) {
    showToast('Connect to Wi-Fi to check for updates.');
    return;
  }
  showToast('Pulling latest version…');
  try {
    if (APP.swRegistration) {
      await APP.swRegistration.update();
      if (APP.swRegistration.waiting) {
        APP.swRegistration.waiting.postMessage({ type: 'SKIP_WAITING' });
      }
    }
    setTimeout(() => window.location.reload(), 500);
  } catch {
    window.location.reload();
  }
}

/* ---------- Events & Bootstrap ---------- */
function switchAcademySubtab(subtabId) {
  APP.activeSubtab = subtabId;
  document.querySelectorAll('.subtab-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.subtab === subtabId);
  });
  document.querySelectorAll('.subtab-panel').forEach((p) => {
    p.classList.toggle('active', p.id === `acad-${subtabId}`);
  });
  if (subtabId === 'flashcards' && !APP.fc.cards.length) {
    loadFlashcardDeck(false);
  }
  if (APP.activeTab === 'academy') {
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.navTab === 'academy' && btn.dataset.navSubtab === subtabId);
    });
  }
}

function populateSubjectDropdowns() {
  const subjectOptions = APP.subjects.subjects
    .map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.id)} — ${escapeHtml(s.name)}</option>`)
    .join('');

  const filterOptions = `<option value="ALL">All 2027 Bar Subjects</option>${subjectOptions}`;

  document.getElementById('examSubjectInput').innerHTML = `${subjectOptions}<option value="OTHER">OTHER</option>`;
  document.getElementById('addQSubject').innerHTML = subjectOptions;
  document.getElementById('addFcSubject').innerHTML = subjectOptions;
  document.getElementById('raidPhraseSubjectInput').innerHTML = subjectOptions;
  document.getElementById('addDigSubject').innerHTML = `${subjectOptions}<option value="NOTE">General Note</option>`;

  document.getElementById('quizSubjectFilter').innerHTML = filterOptions;
  document.getElementById('endlessSubjectFilter').innerHTML = filterOptions;
  document.getElementById('fcSubjectFilter').innerHTML = filterOptions;
  document.getElementById('raidSubjectFilter').innerHTML = filterOptions;
  document.getElementById('digestSubjectFilter').innerHTML = `${filterOptions}<option value="NOTE">General Notes</option>`;
}

function wireEvents() {
  // Sidebar navigation
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      navigateTo(btn.dataset.navTab, btn.dataset.navSubtab || null, btn.dataset.scrollTarget || null);
    });
  });

  // Mobile drawer toggle
  document.getElementById('btnMobileMenu').addEventListener('click', () => {
    document.getElementById('sidebar').classList.toggle('open');
    document.getElementById('sidebarBackdrop').classList.toggle('hidden');
  });
  document.getElementById('sidebarBackdrop').addEventListener('click', closeMobileDrawer);

  // Hero quick CTAs
  document.getElementById('btnHeroStudy').addEventListener('click', () => {
    if (!APP.state.activeSessionStart) toggleClock();
    navigateTo('library');
  });
  document.getElementById('btnHeroArena').addEventListener('click', () => {
    navigateTo('academy', 'quiz');
  });

  // Global search
  const searchInput = document.getElementById('globalSearchInput');
  searchInput.addEventListener('input', (e) => handleGlobalSearch(e.target.value));
  document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-wrap')) {
      document.getElementById('globalSearchResults').classList.add('hidden');
    }
  });

  // Academy sub-tabs
  document.querySelectorAll('.subtab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchAcademySubtab(btn.dataset.subtab));
  });

  // Footer Offline Art Cache, Update & Backup
  document.getElementById('btnDownloadAllArt').addEventListener('click', downloadAllArtOffline);
  document.getElementById('btnCheckUpdate').addEventListener('click', checkForAppUpdate);
  document.getElementById('btnExportBackup').addEventListener('click', exportBackup);
  document.getElementById('inputImportBackup').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) importBackup(file);
    e.target.value = '';
  });

  // Clocktower + Topbar timer sync
  document.getElementById('btnClockToggle').addEventListener('click', toggleClock);
  document.getElementById('btnTopTimerToggle').addEventListener('click', toggleClock);

  const manualForm = document.getElementById('manualLogForm');
  document.getElementById('btnManualLogToggle').addEventListener('click', () => manualForm.classList.toggle('hidden'));
  document.getElementById('btnCancelManualLog').addEventListener('click', () => manualForm.classList.add('hidden'));
  manualForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const mins = Number(document.getElementById('manualMinutesInput').value);
    if (mins > 0) {
      await logManualStudy(mins);
      manualForm.classList.add('hidden');
    }
  });

  // Word of the day
  document.getElementById('btnClaimWotd').addEventListener('click', claimWotd);

  // Exam calendar
  const examForm = document.getElementById('examForm');
  document.getElementById('btnToggleExamForm').addEventListener('click', () => examForm.classList.toggle('hidden'));
  document.getElementById('btnCancelExamForm').addEventListener('click', () => examForm.classList.add('hidden'));
  examForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('examTitleInput').value.trim();
    const date = document.getElementById('examDateInput').value;
    const subjectId = document.getElementById('examSubjectInput').value;
    if (!title || !date) return;

    APP.state.customExams.push({ id: `ex-${Date.now()}`, title, date, subjectId });
    await saveState();
    examForm.reset();
    examForm.classList.add('hidden');
    renderExams();
    showToast('Deadline added to calendar.');
  });

  // Quiz & Bar Exam controls
  document.getElementById('quizSubjectFilter').addEventListener('change', updateQuizAvailableCount);
  document.getElementById('quizTypeFilter').addEventListener('change', updateQuizAvailableCount);
  document.getElementById('btnStartQuiz').addEventListener('click', startQuizSession);
  document.getElementById('btnGoToAddFromQuiz').addEventListener('click', () => switchAcademySubtab('bank'));
  document.getElementById('btnQuitQuiz').addEventListener('click', () => {
    stopQuizTimer();
    APP.quiz.active = false;
    document.getElementById('quizRunnerCard').classList.add('hidden');
    document.getElementById('quizSetupCard').classList.remove('hidden');
  });
  document.getElementById('btnQuizAgain').addEventListener('click', () => {
    document.getElementById('quizSummaryCard').classList.add('hidden');
    document.getElementById('quizSetupCard').classList.remove('hidden');
    updateQuizAvailableCount();
  });

  // Endless mode controls (Academy)
  document.getElementById('btnStartEndless').addEventListener('click', startEndlessMode);
  document.getElementById('btnStopEndless').addEventListener('click', stopEndlessMode);
  document.getElementById('btnNextEndless').addEventListener('click', nextEndlessQuestion);
  const onEndlessFilterChange = () => {
    updateEndlessAvailableCount();
    if (APP.endless.active) {
      if (getEndlessPool().length) startEndlessMode();
      else stopEndlessMode();
    }
  };
  document.getElementById('endlessSubjectFilter').addEventListener('change', onEndlessFilterChange);
  document.getElementById('endlessTypeFilter').addEventListener('change', onEndlessFilterChange);

  // Flashcards controls
  document.getElementById('fcSubjectFilter').addEventListener('change', () => loadFlashcardDeck(false));
  document.getElementById('btnFcShuffle').addEventListener('click', () => {
    loadFlashcardDeck(true);
    showToast('Deck shuffled.');
  });
  const flipCard = () => {
    if (!APP.fc.cards.length) return;
    APP.fc.flipped = !APP.fc.flipped;
    renderFlashcard();
  };
  document.getElementById('fcCardBox').addEventListener('click', flipCard);
  document.getElementById('btnFcFlip').addEventListener('click', flipCard);
  document.getElementById('btnFcAgain').addEventListener('click', () => rateFlashcard('learning'));
  document.getElementById('btnFcGood').addEventListener('click', () => rateFlashcard('good'));
  document.getElementById('btnFcEasy').addEventListener('click', () => rateFlashcard('mastered'));

  // Bank Manager
  const syncAddQFields = () => {
    const t = document.getElementById('addQType').value;
    document.getElementById('addQChoicesWrap').classList.toggle('hidden', t !== 'mcq');
    document.getElementById('addQAcceptedWrap').classList.toggle('hidden', t !== 'identification');
    document.getElementById('addQDoctrineWrap').classList.toggle('hidden', t !== 'bar_essay');
  };
  document.getElementById('addQType').addEventListener('change', syncAddQFields);
  syncAddQFields();

  document.getElementById('addQuestionForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const type = document.getElementById('addQType').value;
    const subjectId = document.getElementById('addQSubject').value;
    const topic = document.getElementById('addQTopic').value.trim();
    const difficulty = document.getElementById('addQDifficulty').value;
    const prompt = document.getElementById('addQPrompt').value.trim();
    const reference = document.getElementById('addQReference').value.trim();

    const newQ = { id: `CUST-Q-${Date.now()}`, subjectId, topic, type, difficulty, prompt, reference };

    if (type === 'mcq') {
      const choices = [
        document.getElementById('addQChoiceA').value.trim(),
        document.getElementById('addQChoiceB').value.trim(),
        document.getElementById('addQChoiceC').value.trim(),
        document.getElementById('addQChoiceD').value.trim()
      ].filter(Boolean);
      if (choices.length < 2) {
        showToast('Enter at least 2 MCQ choices.');
        return;
      }
      const correctIdx = Number(document.getElementById('addQCorrectIndex').value);
      if (!choices[correctIdx]) {
        showToast('Selected correct choice cannot be blank.');
        return;
      }
      newQ.choices = choices;
      newQ.correctAnswer = choices[correctIdx];
      newQ.coinReward = APP.config.rewards.mcqCorrect || 10;
    } else if (type === 'identification') {
      const accepted = document.getElementById('addQAccepted').value.split(',').map((s) => s.trim()).filter(Boolean);
      if (!accepted.length) {
        showToast('Enter at least one accepted answer.');
        return;
      }
      newQ.acceptedAnswers = accepted;
      newQ.coinReward = APP.config.rewards.identificationCorrect || 20;
    } else {
      const doctrine = document.getElementById('addQDoctrine').value.trim();
      if (!doctrine) {
        showToast('Enter a suggested doctrine or model answer.');
        return;
      }
      newQ.suggestedDoctrine = doctrine;
      newQ.coinReward = APP.config.rewards.barEssayCompleted || 75;
    }

    APP.state.customQuestions.push(newQ);
    await saveState();
    e.target.reset();
    syncAddQFields();
    renderAcademyOverview();
    renderCustomBankLists();
    renderKpis();
    showToast('Question saved privately on your iPad.');
  });

  document.getElementById('addFlashcardForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const subjectId = document.getElementById('addFcSubject').value;
    const front = document.getElementById('addFcFront').value.trim();
    const back = document.getElementById('addFcBack').value.trim();
    const citation = document.getElementById('addFcCitation').value.trim();
    if (!front || !back) return;

    APP.state.customFlashcards.push({ id: `CUST-FC-${Date.now()}`, subjectId, front, back, citation });
    await saveState();
    e.target.reset();
    renderAcademyOverview();
    renderCustomBankLists();
    renderKpis();
    loadFlashcardDeck(false);
    showToast('Flashcard saved privately on your iPad.');
  });

  // Barracks Raids
  document.querySelectorAll('[data-start-raid]').forEach((btn) => {
    btn.addEventListener('click', () => startRaid(btn.dataset.startRaid));
  });
  document.getElementById('btnRetreatRaid').addEventListener('click', () => {
    if (APP.raid.active && APP.raid.isEndless && APP.raid.hitsLanded > 0) {
      finishRaid(false, true);
    } else {
      exitRaidArena();
      showToast('Retreated to Barracks.');
    }
  });
  document.getElementById('raidTypingInput').addEventListener('input', handleRaidTyping);

  const raidForm = document.getElementById('raidPhraseForm');
  document.getElementById('btnToggleRaidPhraseForm').addEventListener('click', () => raidForm.classList.toggle('hidden'));
  document.getElementById('btnCancelRaidPhrase').addEventListener('click', () => raidForm.classList.add('hidden'));
  raidForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = document.getElementById('raidPhraseTextInput').value.trim();
    const subjectId = document.getElementById('raidPhraseSubjectInput').value;
    const difficulty = document.getElementById('raidPhraseDiffInput').value;
    if (!text) return;

    const dmgMap = { easy: 12, medium: 22, hard: 36, boss: 50 };
    const critMap = { easy: 0, medium: 0, hard: 2, boss: 2 };
    APP.state.customRaidWords.push({
      id: `CUST-RW-${Date.now()}`,
      text,
      subjectId,
      difficulty,
      baseDamage: dmgMap[difficulty] || 20,
      critBonusCoins: critMap[difficulty] || 0,
      isCustom: true
    });
    await saveState();
    raidForm.reset();
    raidForm.classList.add('hidden');
    renderBarracksOverview();
    showToast('Custom raid phrase added.');
  });

  // Library & Apple Pencil Studio
  document.getElementById('digestSearchInput').addEventListener('input', renderDigestVault);
  document.getElementById('digestSubjectFilter').addEventListener('change', renderDigestVault);

  const digForm = document.getElementById('addDigestForm');
  document.getElementById('btnToggleDigestForm').addEventListener('click', () => digForm.classList.toggle('hidden'));
  document.getElementById('btnCancelDigestForm').addEventListener('click', () => digForm.classList.add('hidden'));
  digForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('addDigTitle').value.trim();
    if (!title) return;
    const newDigest = {
      id: `CUST-DIG-${Date.now()}`,
      title,
      grNumber: document.getElementById('addDigGR').value.trim(),
      date: document.getElementById('addDigDate').value.trim(),
      ponente: document.getElementById('addDigPonente').value.trim(),
      subjectId: document.getElementById('addDigSubject').value,
      facts: document.getElementById('addDigFacts').value.trim(),
      issue: document.getElementById('addDigIssue').value.trim(),
      ruling: document.getElementById('addDigRuling').value.trim(),
      doctrine: document.getElementById('addDigDoctrine').value.trim(),
      isCustom: true
    };
    APP.state.customDigests.unshift(newDigest);
    APP.library.activeDigestId = newDigest.id;
    await saveState();
    digForm.reset();
    digForm.classList.add('hidden');
    renderDigestVault();
    renderKpis();
    showToast('Case digest saved privately on your iPad.');
  });

  document.getElementById('btnModePencil').addEventListener('click', () => setLibraryMode('pencil'));
  document.getElementById('btnModeDraw').addEventListener('click', () => setLibraryMode('draw'));
  document.getElementById('btnModeRead').addEventListener('click', () => setLibraryMode('read'));

  const clearActiveToolButtons = () => {
    document.querySelectorAll('.swatch-btn').forEach((b) => b.classList.remove('active'));
    document.getElementById('btnToolPen').className = 'btn btn-xs btn-surface';
    document.getElementById('btnToolEraser').className = 'btn btn-xs btn-surface';
  };

  document.querySelectorAll('.swatch-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      clearActiveToolButtons();
      btn.classList.add('active');
      APP.library.tool = 'highlighter';
      APP.library.color = btn.dataset.color;
    });
  });

  document.getElementById('btnToolPen').addEventListener('click', (e) => {
    clearActiveToolButtons();
    e.currentTarget.className = 'btn btn-xs btn-gold';
    APP.library.tool = 'pen';
    APP.library.color = e.currentTarget.dataset.color;
  });

  document.getElementById('btnToolEraser').addEventListener('click', (e) => {
    clearActiveToolButtons();
    e.currentTarget.className = 'btn btn-xs btn-danger';
    APP.library.tool = 'eraser';
  });

  document.getElementById('btnToggleRuler').addEventListener('click', (e) => {
    APP.library.ruler = !APP.library.ruler;
    e.currentTarget.textContent = APP.library.ruler ? '📏 Ruler: ON' : '📏 Ruler: OFF';
    e.currentTarget.className = `btn btn-xs ${APP.library.ruler ? 'btn-gold' : 'btn-surface'}`;
    updatePencilHint();
  });

  document.getElementById('btnToggleInk').addEventListener('click', (e) => {
    APP.library.showInk = !APP.library.showInk;
    const canvas = document.getElementById('digestCanvas');
    canvas.classList.toggle('ink-hidden', !APP.library.showInk);
    e.currentTarget.textContent = APP.library.showInk ? 'Ink: ON' : 'Ink: OFF';
    e.currentTarget.className = `btn btn-xs ${APP.library.showInk ? 'btn-gold' : 'btn-ghost'}`;
    redrawDigestCanvas();
  });

  document.getElementById('btnUndoInk').addEventListener('click', async () => {
    const id = APP.library.activeDigestId;
    const list = id && APP.state.digestAnnotations[id];
    if (!list || !list.length) return;
    list.pop();
    await saveState();
    redrawDigestCanvas();
    renderDigestVaultBadgeOnly();
  });

  document.getElementById('btnClearInk').addEventListener('click', async () => {
    const id = APP.library.activeDigestId;
    if (!id || !(APP.state.digestAnnotations[id] || []).length) return;
    APP.state.digestAnnotations[id] = [];
    await saveState();
    redrawDigestCanvas();
    renderDigestVaultBadgeOnly();
    showToast('Highlights cleared for this digest.');
  });

  wireLibraryCanvas();

  window.addEventListener('online', updateOfflineBadge);
  window.addEventListener('offline', updateOfflineBadge);

  // Block residual Safari double-tap zoom outside the Apple Pencil canvas
  let lastTouchEnd = 0;
  document.addEventListener('touchend', (e) => {
    if (e.target.closest('.annotation-canvas, input, textarea, select')) return;
    const now = Date.now();
    if (now - lastTouchEnd <= 300) {
      e.preventDefault();
    }
    lastTouchEnd = now;
  }, { passive: false });
}

function updateOfflineBadge() {
  const el = document.getElementById('offlineBadge');
  if (!navigator.onLine) {
    el.textContent = '● Offline · Running locally';
    el.style.color = '#e7c078';
  } else if (APP.swReady || ('serviceWorker' in navigator && navigator.serviceWorker.controller)) {
    el.textContent = '● Online · Cached offline';
    el.style.color = '#22c55e';
  } else {
    el.textContent = '● Online · Caching files…';
    el.style.color = '#8b95a7';
  }
}

async function init() {
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(() => {});
  }

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.addEventListener('controllerchange', () => {
      APP.swReady = true;
      updateOfflineBadge();
      updateOfflineArtButtonStatus();
    });
    navigator.serviceWorker
      .register('./sw.js')
      .then((reg) => {
        APP.swRegistration = reg;
        if (reg.active) {
          APP.swReady = true;
          updateOfflineBadge();
        }
        return navigator.serviceWorker.ready;
      })
      .then(() => {
        APP.swReady = true;
        updateOfflineBadge();
        updateOfflineArtButtonStatus();
      })
      .catch(() => {});
  }

  const saved = await idbGet(STATE_KEY);
  if (saved) {
    APP.state = mergeState(saved);
  }

  const [config, subjects, questions, raidWords, flashcards, wotd, digests] = await Promise.all([
    fetch('./data/economy_config.json').then((r) => r.json()),
    fetch('./data/subjects.json').then((r) => r.json()),
    fetch('./data/questions.json').then((r) => r.json()),
    fetch('./data/raid_words.json').then((r) => r.json()),
    fetch('./data/flashcards.json').then((r) => r.json()),
    fetch('./data/word_of_the_day.json').then((r) => r.json()),
    fetch('./data/sample_digest.json').then((r) => r.json())
  ]);

  APP.config = config;
  APP.subjects = subjects;
  APP.questions = questions;
  APP.raidWords = raidWords;
  APP.flashcards = flashcards;
  APP.wotd = wotd;
  APP.digests = digests;

  populateSubjectDropdowns();
  wireEvents();
  renderAll();
  loadFlashcardDeck(false);
  updateOfflineBadge();
  updateOfflineArtButtonStatus();

  APP.timerInterval = setInterval(() => {
    if (APP.state.activeSessionStart) {
      renderTimer();
      renderHud();
      renderTownTree();
      renderKpis();
    }
  }, 1000);
}

init().catch((err) => {
  console.error('JurisKeep init error:', err);
  showToast('Error loading data files. Check that all 7 files exist in /data/.');
});
