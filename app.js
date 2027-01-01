/* JurisKeep — Offline PWA Core (Phases 1–3) */

const DB_NAME = 'juriskeep_db';
const DB_VERSION = 1;
const STORE_NAME = 'kv';
const STATE_KEY = 'player_state_v1';

const DEFAULT_STATE = {
  coins: 0,
  totalStudySeconds: 0,
  activeSessionStart: null, // epoch ms if currently clocked in
  gateUnlockedDate: null,   // YYYY-MM-DD when >= 15 min study completed
  wotdClaimedDate: null,    // YYYY-MM-DD when daily term claimed
  buildingLevels: {
    courthouse: 0,
    library: 0,
    barracks: 0,
    academy: 0,
    clocktower: 0
  },
  customExams: [],          // [{ id, title, date, subjectId }]
  studyLog: []              // [{ endedAt, seconds, coinsEarned, source }]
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
  timerInterval: null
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
    .replace(/"/g, '&quot;');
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
  toastTimeout = setTimeout(() => el.classList.add('hidden'), 3000);
}

/* Auto-loads ./sprites/<filename> if uploaded later, otherwise shows emoji placeholder */
function renderSpriteHtml(filename, fallbackEmoji) {
  const safeFile = escapeHtml(filename);
  const safeEmoji = escapeHtml(fallbackEmoji);
  return `<img src="./sprites/${safeFile}" alt="" onerror="this.remove(); this.parentNode.textContent='${safeEmoji}';" />`;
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

/* ---------- Renderers ---------- */
function renderAll() {
  renderHud();
  renderTimer();
  renderTownTree();
  renderBuildings();
  renderWotd();
  renderExams();
  renderPhasePlaceholders();
}

function renderHud() {
  const totalHours = getEffectiveTotalSeconds() / 3600;
  document.getElementById('hudCoins').textContent = APP.state.coins.toLocaleString();
  document.getElementById('hudHours').textContent = `${totalHours.toFixed(1)}h`;

  const unlocked = isGateUnlocked();
  const gateChip = document.getElementById('hudGateChip');
  const gateIcon = document.getElementById('hudGateIcon');
  const gateText = document.getElementById('hudGateText');

  gateChip.classList.toggle('unlocked', unlocked);
  gateIcon.textContent = unlocked ? '🔓' : '🔒';
  gateText.textContent = unlocked ? 'Upgrades Open' : '15m Gate Locked';
}

function renderTimer() {
  const activeSecs = getActiveSessionSeconds();
  const gateSecs = getGateMinSeconds();
  const coinsPerMin = APP.config.studyGate.coinsPerMinuteClockedIn;
  const isClockedIn = Boolean(APP.state.activeSessionStart);

  document.getElementById('timerDisplay').textContent = formatHMS(activeSecs);

  const badge = document.getElementById('timerStateBadge');
  badge.textContent = isClockedIn ? 'Clocked In' : 'Clocked Out';
  badge.className = `pill ${isClockedIn ? 'pill-live' : 'pill-muted'}`;

  const btn = document.getElementById('btnClockToggle');
  btn.textContent = isClockedIn ? 'Clock Out & Claim Coins' : 'Clock In to Study';
  btn.className = `btn btn-lg ${isClockedIn ? 'btn-danger' : 'btn-primary'}`;

  const unlocked = isGateUnlocked();
  const capped = unlocked ? gateSecs : Math.min(activeSecs, gateSecs);
  const pct = Math.min(100, (capped / gateSecs) * 100);

  document.getElementById('gateProgressBar').style.width = `${pct}%`;
  document.getElementById('gateProgressLabel').textContent = unlocked
    ? '15-min Upgrade Gate: Unlocked for today!'
    : `15-min Upgrade Gate: ${formatMS(capped)} / ${formatMS(gateSecs)}`;

  const pendingCoins = Math.floor(activeSecs / 60) * coinsPerMin;
  document.getElementById('sessionCoinsPreview').textContent = `+${pendingCoins} 🪙 pending`;
}

function renderTownTree() {
  const totalHours = getEffectiveTotalSeconds() / 3600;
  const { current, next } = getCurrentTreeStage(totalHours);

  document.getElementById('treeStageBadge').textContent = `Stage ${current.stage} · ${current.name}`;
  document.getElementById('treeStageName').textContent = current.name;
  document.getElementById('treeHoursSummary').textContent = `${totalHours.toFixed(2)} hrs logged across all sessions`;

  const visual = document.getElementById('treeVisual');
  if (visual.dataset.sprite !== current.sprite) {
    visual.dataset.sprite = current.sprite;
    visual.innerHTML = renderSpriteHtml(current.sprite, current.icon || '🌳');
  }

  if (next) {
    const span = next.minCumulativeHours - current.minCumulativeHours;
    const progress = Math.max(0, totalHours - current.minCumulativeHours);
    const pct = Math.min(100, (progress / span) * 100);
    const remaining = Math.max(0, next.minCumulativeHours - totalHours);
    document.getElementById('treeProgressBar').style.width = `${pct}%`;
    document.getElementById('treeNextHint').textContent =
      `${remaining.toFixed(2)}h more to reach ${next.name} (${next.minCumulativeHours}h)`;
  } else {
    document.getElementById('treeProgressBar').style.width = '100%';
    document.getElementById('treeNextHint').textContent = 'Maximum stage reached — Radiant Crown!';
  }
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

    let btnLabel = 'Max Level';
    if (!isMax) {
      if (!unlocked) btnLabel = `🔒 Study 15m (${nextCost} 🪙)`;
      else btnLabel = `Upgrade Lv.${level + 1} (${nextCost} 🪙)`;
    }

    return `
      <div class="building-card">
        <div class="building-top">
          <div class="sprite-slot sprite-md">
            ${renderSpriteHtml(spriteFile, b.icon || '🏛️')}
          </div>
          <div>
            <p class="building-name">${escapeHtml(b.name)}</p>
            <span class="pill ${level > 0 ? 'pill-gold' : 'pill-muted'}">
              ${level === 0 ? 'Empty Lot' : `Level ${level} / ${b.costs.length}`}
            </span>
          </div>
        </div>
        <button
          class="btn ${canUpgrade ? 'btn-gold' : 'btn-secondary'} btn-sm"
          data-upgrade-id="${escapeHtml(b.id)}"
          ${canUpgrade ? '' : 'disabled'}
        >
          ${btnLabel}
        </button>
      </div>
    `;
  }).join('');

  const maxTotal = APP.config.buildings.reduce((sum, b) => sum + b.costs.length, 0);
  document.getElementById('villageLevelSummary').textContent = `Total Tier: ${totalTiers} / ${maxTotal}`;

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
  btn.textContent = claimed ? 'Claimed Today ✓' : `Claim Daily +${reward} 🪙`;
}

function renderExams() {
  // Combine 2027 Bar Exam schedule from subjects.json + user custom exams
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
    const countdown = diffDays > 0 ? `${diffDays}d left` : diffDays === 0 ? 'Today!' : `${Math.abs(diffDays)}d ago`;

    return `
      <li class="exam-item">
        <div class="exam-meta">
          <strong>${escapeHtml(ex.title)}</strong>
          <span class="small muted">${escapeHtml(ex.date)} · ${escapeHtml(ex.subjectId)}</span>
        </div>
        <div style="display:flex; align-items:center; gap:8px;">
          <span class="exam-countdown">${countdown}</span>
          ${ex.isDefault ? '' : `<button class="btn btn-ghost btn-sm" data-del-exam="${escapeHtml(ex.id)}" title="Remove exam">✕</button>`}
        </div>
      </li>
    `;
  }).join('');

  list.querySelectorAll('[data-del-exam]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      APP.state.customExams = APP.state.customExams.filter((e) => e.id !== btn.dataset.delExam);
      await saveState();
      renderExams();
      showToast('Exam removed.');
    });
  });
}

function renderPhasePlaceholders() {
  // Academy summary
  const qs = APP.questions.questions;
  const mcqCount = qs.filter((q) => q.type === 'mcq').length;
  const idCount = qs.filter((q) => q.type === 'identification').length;
  const barCount = qs.filter((q) => q.type === 'bar_essay').length;

  document.getElementById('academyDataSummary').innerHTML = `
    <div class="summary-box"><strong>${mcqCount}</strong><span class="small muted">MCQ Starter Items</span></div>
    <div class="summary-box"><strong>${idCount}</strong><span class="small muted">Identification Items</span></div>
    <div class="summary-box"><strong>${barCount}</strong><span class="small muted">ALAC Bar Essays</span></div>
    <div class="summary-box"><strong>${APP.flashcards.cards.length}</strong><span class="small muted">Starter Flashcards</span></div>
  `;

  document.getElementById('subjectsWeightList').innerHTML = APP.subjects.subjects.map((s) => `
    <div class="subject-card" style="border-left-color: ${escapeHtml(s.colorHex)}">
      <strong>${escapeHtml(s.name)}</strong>
      <div class="small muted">${s.weightPercent}% weight · ${escapeHtml(s.examDate)} (${escapeHtml(s.session)})</div>
    </div>
  `).join('');

  // Barracks raid phrases preview
  document.getElementById('raidWordsPreview').innerHTML = APP.raidWords.phrases.map((p) => `
    <span class="word-chip">${escapeHtml(p.text)} <span class="muted">(${escapeHtml(p.difficulty)})</span></span>
  `).join('');

  // Library digests preview
  document.getElementById('digestList').innerHTML = APP.digests.digests.map((d) => `
    <article class="digest-card">
      <h3>${escapeHtml(d.title)}</h3>
      <div class="small muted">${escapeHtml(d.grNumber)} · ${escapeHtml(d.date)} · ${escapeHtml(d.ponente)} · ${escapeHtml(d.subjectId)}</div>
      <p><strong>Facts:</strong> ${escapeHtml(d.facts)}</p>
      <p><strong>Issue:</strong> ${escapeHtml(d.issue)}</p>
      <p><strong>Ruling:</strong> ${escapeHtml(d.ruling)}</p>
      <p><strong>Doctrine:</strong> ${escapeHtml(d.doctrine)}</p>
    </article>
  `).join('');
}

/* ---------- Actions ---------- */
async function toggleClock() {
  if (!APP.state.activeSessionStart) {
    APP.state.activeSessionStart = Date.now();
    await saveState();
    showToast('Clocked in! Town Tree is growing.');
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
    showToast(`Clocked out (+${coinsEarned} 🪙)! Town Tree grew to ${newStage.name}!`);
  } else {
    showToast(`Clocked out! Logged ${formatMS(elapsed)} (+${coinsEarned} 🪙).`);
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
    showToast(`Logged ${minutes}m (+${coinsEarned} 🪙)! Town Tree grew to ${newStage.name}!`);
  } else {
    showToast(`Logged ${minutes}m (+${coinsEarned} 🪙).`);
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
    showToast(`Need ${cost} coins to upgrade ${b.name}.`);
    return;
  }

  APP.state.coins -= cost;
  APP.state.buildingLevels[buildingId] = currentLevel + 1;
  await saveState();
  renderAll();
  showToast(`${b.name} upgraded to Level ${currentLevel + 1}!`);
}

async function claimWotd() {
  if (APP.state.wotdClaimedDate === todayKey()) return;
  const reward = APP.config.rewards.wordOfTheDayDaily;
  APP.state.wotdClaimedDate = todayKey();
  APP.state.coins += reward;
  await saveState();
  renderAll();
  showToast(`Daily term claimed! +${reward} 🪙`);
}

function exportBackup() {
  const payload = {
    app: 'JurisKeep',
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
    APP.state = {
      ...structuredClone(DEFAULT_STATE),
      ...incoming,
      buildingLevels: {
        ...DEFAULT_STATE.buildingLevels,
        ...(incoming.buildingLevels || {})
      }
    };
    await saveState();
    renderAll();
    showToast('Backup restored successfully!');
  } catch {
    showToast('Could not read that backup file.');
  }
}

/* ---------- Bootstrap ---------- */
function wireEvents() {
  // Tabs
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
    });
  });

  // Clocktower & manual log
  document.getElementById('btnClockToggle').addEventListener('click', toggleClock);

  const manualForm = document.getElementById('manualLogForm');
  document.getElementById('btnManualLogToggle').addEventListener('click', () => {
    manualForm.classList.toggle('hidden');
  });
  document.getElementById('btnCancelManualLog').addEventListener('click', () => {
    manualForm.classList.add('hidden');
  });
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

  // Custom exam form
  const examForm = document.getElementById('examForm');
  document.getElementById('btnToggleExamForm').addEventListener('click', () => {
    examForm.classList.toggle('hidden');
  });
  document.getElementById('btnCancelExamForm').addEventListener('click', () => {
    examForm.classList.add('hidden');
  });
  examForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('examTitleInput').value.trim();
    const date = document.getElementById('examDateInput').value;
    const subjectId = document.getElementById('examSubjectInput').value;
    if (!title || !date) return;

    APP.state.customExams.push({
      id: `ex-${Date.now()}`,
      title,
      date,
      subjectId
    });
    await saveState();
    examForm.reset();
    examForm.classList.add('hidden');
    renderExams();
    showToast('Exam added to calendar.');
  });

  // Backup export/import
  document.getElementById('btnExportBackup').addEventListener('click', exportBackup);
  document.getElementById('inputImportBackup').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) importBackup(file);
    e.target.value = '';
  });

  // Online/offline badge updates
  window.addEventListener('online', updateOfflineBadge);
  window.addEventListener('offline', updateOfflineBadge);
}

function updateOfflineBadge() {
  const el = document.getElementById('offlineBadge');
  if (!navigator.onLine) {
    el.textContent = 'Offline Mode · Running locally';
    el.style.color = '#fcd34d';
  } else if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
    el.textContent = 'Online · Cached for offline use';
    el.style.color = '#10b981';
  } else {
    el.textContent = 'Online · Caching files…';
    el.style.color = '#94a3b8';
  }
}

async function init() {
  // Ask Safari/iPadOS to persist local storage
  if (navigator.storage && navigator.storage.persist) {
    navigator.storage.persist().catch(() => {});
  }

  // Register Service Worker for offline caching
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./sw.js').then(() => {
      navigator.serviceWorker.ready.then(updateOfflineBadge);
    }).catch(() => {});
  }

  // Load saved state from IndexedDB
  const saved = await idbGet(STATE_KEY);
  if (saved) {
    APP.state = {
      ...structuredClone(DEFAULT_STATE),
      ...saved,
      buildingLevels: {
        ...DEFAULT_STATE.buildingLevels,
        ...(saved.buildingLevels || {})
      }
    };
  }

  // Load all 7 bundled JSON files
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

  // Populate subject dropdown in Exam form
  const select = document.getElementById('examSubjectInput');
  select.innerHTML = subjects.subjects
    .map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.id)} — ${escapeHtml(s.name)}</option>`)
    .join('') + '<option value="OTHER">OTHER</option>';

  wireEvents();
  renderAll();
  updateOfflineBadge();

  // Tick every second while app is open
  APP.timerInterval = setInterval(() => {
    if (APP.state.activeSessionStart) {
      renderTimer();
      renderHud();
      renderTownTree();
    }
  }, 1000);
}

init().catch((err) => {
  console.error('JurisKeep init error:', err);
  showToast('Error loading data files. Check that all 7 files exist in /data/.');
});