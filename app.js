/* JurisKeep — Offline PWA Core (Phases 1–4 + Bug Fixes) */

const DB_NAME = 'juriskeep_db';
const DB_VERSION = 1;
const STORE_NAME = 'kv';
const STATE_KEY = 'player_state_v1';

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
  /* Phase 4 additions (backward-compatible) */
  customQuestions: [],
  customFlashcards: [],
  flashcardReviewedCounter: 0,
  flashcardMastery: {},
  quizStats: {
    answered: 0,
    correct: 0,
    bestEndlessStreak: 0,
    essaysCompleted: 0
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

  /* Phase 4 live session states */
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
    customExams: Array.isArray(saved?.customExams) ? saved.customExams : [],
    studyLog: Array.isArray(saved?.studyLog) ? saved.studyLog : [],
    customQuestions: Array.isArray(saved?.customQuestions) ? saved.customQuestions : [],
    customFlashcards: Array.isArray(saved?.customFlashcards) ? saved.customFlashcards : [],
    flashcardMastery: saved?.flashcardMastery && typeof saved.flashcardMastery === 'object' ? saved.flashcardMastery : {}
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

/* Bug Fix #1: Capture parentNode BEFORE removing missing sprite image */
function renderSpriteHtml(filename, fallbackEmoji) {
  const safeFile = escapeHtml(filename);
  const safeEmoji = escapeHtml(fallbackEmoji);
  return `<img src="./sprites/${safeFile}" alt="" onerror="const p=this.parentNode; this.remove(); if(p) p.textContent='${safeEmoji}';" />`;
}

function getAllQuestions() {
  return [...(APP.questions?.questions || []), ...(APP.state.customQuestions || [])];
}

function getAllFlashcards() {
  return [...(APP.flashcards?.cards || []), ...(APP.state.customFlashcards || [])];
}

function getSubjectColor(subjectId) {
  const found = APP.subjects?.subjects?.find((s) => s.id === subjectId);
  return found ? found.colorHex : '#64748b';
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
  renderHud();
  renderTimer();
  renderTownTree();
  renderBuildings();
  renderWotd();
  renderExams();
  renderAcademyOverview();
  renderCustomBankLists();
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

    let btnLabel = 'Max Level ★';
    if (!isMax) {
      if (!unlocked) btnLabel = `🔒 15m Gate (${nextCost} 🪙)`;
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
  document.getElementById('raidWordsPreview').innerHTML = APP.raidWords.phrases.map((p) => `
    <span class="word-chip">${escapeHtml(p.text)} <span class="muted">(${escapeHtml(p.difficulty)})</span></span>
  `).join('');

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

/* ---------- Phase 4: Academy Overview & Weights ---------- */
function renderAcademyOverview() {
  const qs = getAllQuestions();
  const fcs = getAllFlashcards();
  const stats = APP.state.quizStats;

  document.getElementById('academyStatsBadge').textContent =
    `${stats.answered} Answered · Best Streak: ${stats.bestEndlessStreak}`;
  document.getElementById('endlessBestPill').textContent = `🏆 Best: ${stats.bestEndlessStreak}`;

  const minCards = APP.config.rewards.flashcardDeckMinCards || 10;
  document.getElementById('fcDeckProgressPill').textContent =
    `Reward Progress: ${APP.state.flashcardReviewedCounter % minCards} / ${minCards}`;

  updateQuizAvailableCount();

  const mcqCount = qs.filter((q) => q.type === 'mcq').length;
  const idCount = qs.filter((q) => q.type === 'identification').length;
  const barCount = qs.filter((q) => q.type === 'bar_essay').length;

  document.getElementById('academyDataSummary').innerHTML = `
    <div class="summary-box"><strong>${mcqCount}</strong><span class="small muted">MCQ Items</span></div>
    <div class="summary-box"><strong>${idCount}</strong><span class="small muted">Identification Items</span></div>
    <div class="summary-box"><strong>${barCount}</strong><span class="small muted">ALAC Bar Essays</span></div>
    <div class="summary-box"><strong>${fcs.length}</strong><span class="small muted">Total Flashcards</span></div>
  `;

  document.getElementById('subjectsWeightList').innerHTML = APP.subjects.subjects.map((s) => `
    <div class="subject-card" style="border-left-color: ${escapeHtml(s.colorHex)}">
      <strong>${escapeHtml(s.name)}</strong>
      <div class="small muted">${s.weightPercent}% weight · ${escapeHtml(s.examDate)} (${escapeHtml(s.session)})</div>
    </div>
  `).join('');
}

/* ---------- Phase 4: Quiz & Bar Exam Runner ---------- */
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
    showToast('No questions match that filter. Add custom items in Manage Bank!');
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
    timerPill.textContent = `⏱ ${formatHMS(APP.quiz.timerSecondsLeft)}`;
    APP.quiz.timerInterval = setInterval(() => {
      APP.quiz.timerSecondsLeft -= 1;
      timerPill.textContent = `⏱ ${formatHMS(APP.quiz.timerSecondsLeft)}`;
      if (APP.quiz.timerSecondsLeft <= 0) {
        stopQuizTimer();
        showToast('Time is up! Finishing exam session.');
        finishQuizSession();
      }
    }, 1000);
  } else {
    timerPill.classList.add('hidden');
  }

  renderQuizQuestion();
}

function renderQuestionBadges(q) {
  const typeLabels = { mcq: 'MCQ', identification: 'Identification', bar_essay: 'Bar Essay (ALAC)' };
  const color = getSubjectColor(q.subjectId);
  return `
    <span class="pill" style="border-color:${escapeHtml(color)};">${escapeHtml(q.subjectId)}</span>
    <span class="pill pill-gold">${escapeHtml(typeLabels[q.type] || q.type)}</span>
    <span class="pill pill-muted">${escapeHtml(q.topic || 'General')}</span>
    <span class="pill pill-muted">${escapeHtml((q.difficulty || 'medium').toUpperCase())}</span>
  `;
}

function renderQuizQuestion() {
  const q = APP.quiz.items[APP.quiz.index];
  APP.quiz.answeredCurrent = false;

  const total = APP.quiz.items.length;
  document.getElementById('quizProgressLabel').textContent = `Question ${APP.quiz.index + 1} of ${total}`;
  document.getElementById('quizScorePill').textContent = `Session: +${APP.quiz.sessionCoins} 🪙`;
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
      actions.innerHTML = `<button id="btnQuizNext" class="btn btn-primary">${isLast ? 'Finish & View Summary' : 'Next Question →'}</button>`;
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
    <div class="summary-box"><strong>${total}</strong><span class="small muted">Questions Completed</span></div>
    <div class="summary-box"><strong>${APP.quiz.correctCount}</strong><span class="small muted">MCQ / ID Correct</span></div>
    <div class="summary-box"><strong>${APP.quiz.essaysDone}</strong><span class="small muted">ALAC Essays Checked</span></div>
    <div class="summary-box"><strong>+${APP.quiz.sessionCoins} 🪙</strong><span class="small muted">Coins Earned</span></div>
  `;
  renderAll();
}

/* Shared Question Input Renderer for both Quiz Runner & Endless Mode */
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
        <button type="button" class="btn btn-primary id-submit-btn">Check Answer</button>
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
        : `<div class="btn-row"><button type="button" class="btn btn-secondary btn-sm id-override-btn">My substance matched — Mark Correct</button></div>`;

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
            document.getElementById('quizScorePill').textContent = `Session: +${APP.quiz.sessionCoins} 🪙`;
          } else {
            APP.endless.sessionCoins += rewardDiff;
          }
          await saveState();
          renderHud();
          renderBuildings();
          overrideBtn.disabled = true;
          overrideBtn.textContent = `Marked Correct (+${rewardDiff} 🪙)`;
          feedbackEl.className = 'feedback-box correct';
          showToast(`Substantial match credited (+${rewardDiff} 🪙)!`);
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
        <button type="button" class="btn btn-secondary btn-sm essay-alac-btn">+ Insert ALAC Template</button>
        <span class="small muted essay-wc">0 words</span>
      </div>
      <textarea class="essay-textarea" placeholder="Draft your answer using ALAC (Answer, Legal Basis, Application, Conclusion)…"></textarea>
      <div class="btn-row">
        <button type="button" class="btn btn-primary essay-reveal-btn">Submit &amp; Reveal Doctrine</button>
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
      if (APP.quiz.answeredCurrent) return;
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
        <p class="small"><strong>ALAC Self-Check Rubric</strong> (Base ${baseCoins} 🪙 + up to +25 🪙 bonus):</p>
        <div class="rubric-grid">
          <label class="rubric-item"><input type="checkbox" class="alac-check" value="6" /> Clear categorical Answer (+6 🪙)</label>
          <label class="rubric-item"><input type="checkbox" class="alac-check" value="7" /> Accurate Legal Basis (+7 🪙)</label>
          <label class="rubric-item"><input type="checkbox" class="alac-check" value="6" /> Applied Rule to Facts (+6 🪙)</label>
          <label class="rubric-item"><input type="checkbox" class="alac-check" value="6" /> Crisp Conclusion (+6 🪙)</label>
        </div>
        <button type="button" class="btn btn-gold essay-claim-btn">Claim +${baseCoins} 🪙</button>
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
          claimBtn.textContent = `Claim +${calcTotal()} 🪙`;
        });
      });

      claimBtn.addEventListener('click', async () => {
        if (APP.quiz.answeredCurrent) return;
        APP.quiz.answeredCurrent = true;
        const earned = calcTotal();
        checks.forEach((c) => (c.disabled = true));
        claimBtn.disabled = true;
        claimBtn.textContent = `Claimed +${earned} 🪙 ✓`;

        APP.state.coins += earned;
        APP.state.quizStats.answered += 1;
        APP.state.quizStats.essaysCompleted += 1;
        APP.quiz.sessionCoins += earned;
        APP.quiz.essaysDone += 1;

        await saveState();
        document.getElementById('quizScorePill').textContent = `Session: +${APP.quiz.sessionCoins} 🪙`;
        renderHud();
        renderBuildings();
        renderAcademyOverview();
        showToast(`Bar Essay completed! +${earned} 🪙`);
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
    document.getElementById('quizScorePill').textContent = `Session: +${APP.quiz.sessionCoins} 🪙`;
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
        streakNote = ` 🔥 ${APP.endless.streak}-Streak Bonus (+${bonus} 🪙)!`;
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
  renderBuildings();
  renderAcademyOverview();

  feedbackEl.className = `feedback-box ${isCorrect ? 'correct' : 'wrong'}`;
  feedbackEl.innerHTML = `
    <strong>${isCorrect ? `Correct! +${earned} 🪙` : `Not quite (+${earned} 🪙 participation)`}${escapeHtml(streakNote)}</strong>
    ${q.type === 'mcq' && !isCorrect ? `<p class="small"><strong>Correct Answer:</strong> ${escapeHtml(q.correctAnswer)}</p>` : ''}
    ${extraHtml}
    ${q.reference ? `<p class="small citation">${escapeHtml(q.reference)}</p>` : ''}
  `;
}

/* ---------- Phase 4: Endless Mode ---------- */
function getEndlessPool() {
  const subj = document.getElementById('endlessSubjectFilter').value;
  return getAllQuestions().filter(
    (q) => (q.type === 'mcq' || q.type === 'identification') && (subj === 'ALL' || q.subjectId === subj)
  );
}

function updateEndlessHud() {
  const interval = APP.config.rewards.endlessStreakInterval || 5;
  const bonus = APP.config.rewards.endlessStreakBonus || 5;
  const remaining = interval - (APP.endless.streak % interval);
  document.getElementById('endlessStreakPill').textContent = `🔥 Streak: ${APP.endless.streak}`;
  document.getElementById('endlessBestPill').textContent = `🏆 Best: ${APP.state.quizStats.bestEndlessStreak}`;
  document.getElementById('endlessNextBonusHint').textContent =
    `${remaining} more correct for +${bonus} 🪙 bonus`;
}

function startEndlessMode() {
  const pool = getEndlessPool();
  if (!pool.length) {
    showToast('No MCQ or Identification questions in this subject yet.');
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
  showToast(`Endless run ended! Earned +${earned} 🪙.`);
}

/* ---------- Phase 4: Flashcards ---------- */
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
    textEl.textContent = 'No flashcards in this subject yet. Add one in Manage Bank!';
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
  faceBadge.textContent = flipped ? 'BACK · ANSWER' : 'FRONT · PROMPT';
  subjBadge.textContent = `${card.subjectId} · ${mastery.toUpperCase()}`;
  textEl.textContent = flipped ? card.back : card.front;

  if (flipped && card.citation) {
    citEl.textContent = card.citation;
    citEl.classList.remove('hidden');
  } else {
    citEl.classList.add('hidden');
  }

  hintEl.textContent = flipped ? 'Rate your recall below to log progress' : 'Tap card or press Flip to reveal answer';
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
    showToast(`10 flashcards reviewed! +${reward} 🪙 earned!`);
  }

  // If marked "Again", push it 2 slots ahead for quick re-review
  if (level === 'learning' && APP.fc.cards.length > 2) {
    const insertAt = Math.min(APP.fc.cards.length, APP.fc.index + 3);
    APP.fc.cards.splice(insertAt, 0, card);
  }

  APP.fc.index = (APP.fc.index + 1) % APP.fc.cards.length;
  APP.fc.flipped = false;

  await saveState();
  renderHud();
  renderBuildings();
  renderAcademyOverview();
  renderFlashcard();
}

/* ---------- Phase 4: Private Bank Manager ---------- */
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
        <button class="btn btn-ghost btn-sm" data-del-cq="${escapeHtml(q.id)}" title="Delete">✕</button>
      </li>
    `).join('');

    qList.querySelectorAll('[data-del-cq]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        APP.state.customQuestions = APP.state.customQuestions.filter((x) => x.id !== btn.dataset.delCq);
        await saveState();
        renderAcademyOverview();
        renderCustomBankLists();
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
        <button class="btn btn-ghost btn-sm" data-del-cfc="${escapeHtml(c.id)}" title="Delete">✕</button>
      </li>
    `).join('');

    fcList.querySelectorAll('[data-del-cfc]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        APP.state.customFlashcards = APP.state.customFlashcards.filter((x) => x.id !== btn.dataset.delCfc);
        await saveState();
        renderAcademyOverview();
        renderCustomBankLists();
        loadFlashcardDeck(false);
        showToast('Custom flashcard deleted.');
      });
    });
  }
}

/* ---------- Village & Study Hub Actions ---------- */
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
    version: 'v2',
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
    showToast('Backup restored successfully!');
  } catch {
    showToast('Could not read that backup file.');
  }
}

/* ---------- Events & Bootstrap ---------- */
function switchAcademySubtab(subtabId) {
  document.querySelectorAll('.subtab-btn').forEach((b) => {
    b.classList.toggle('active', b.dataset.subtab === subtabId);
  });
  document.querySelectorAll('.subtab-panel').forEach((p) => {
    p.classList.toggle('active', p.id === `acad-${subtabId}`);
  });
  if (subtabId === 'flashcards' && !APP.fc.cards.length) {
    loadFlashcardDeck(false);
  }
}

function populateSubjectDropdowns() {
  const subjectOptions = APP.subjects.subjects
    .map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.id)} — ${escapeHtml(s.name)}</option>`)
    .join('');

  document.getElementById('examSubjectInput').innerHTML = `${subjectOptions}<option value="OTHER">OTHER</option>`;
  document.getElementById('addQSubject').innerHTML = subjectOptions;
  document.getElementById('addFcSubject').innerHTML = subjectOptions;

  const filterOptions = `<option value="ALL">All 2027 Bar Subjects</option>${subjectOptions}`;
  document.getElementById('quizSubjectFilter').innerHTML = filterOptions;
  document.getElementById('endlessSubjectFilter').innerHTML = filterOptions;
  document.getElementById('fcSubjectFilter').innerHTML = filterOptions;
}

function wireEvents() {
  // Primary tabs
  document.querySelectorAll('.tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
      document.querySelectorAll('.tab-panel').forEach((p) => p.classList.remove('active'));
      btn.classList.add('active');
      document.getElementById(`tab-${btn.dataset.tab}`).classList.add('active');
    });
  });

  // Academy sub-tabs
  document.querySelectorAll('.subtab-btn').forEach((btn) => {
    btn.addEventListener('click', () => switchAcademySubtab(btn.dataset.subtab));
  });

  // Clocktower & manual log
  document.getElementById('btnClockToggle').addEventListener('click', toggleClock);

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

  // Exam calendar form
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
    showToast('Exam added to calendar.');
  });

  // Backup export/import
  document.getElementById('btnExportBackup').addEventListener('click', exportBackup);
  document.getElementById('inputImportBackup').addEventListener('change', (e) => {
    const file = e.target.files?.[0];
    if (file) importBackup(file);
    e.target.value = '';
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

  // Endless mode controls
  document.getElementById('btnStartEndless').addEventListener('click', startEndlessMode);
  document.getElementById('btnStopEndless').addEventListener('click', stopEndlessMode);
  document.getElementById('btnNextEndless').addEventListener('click', nextEndlessQuestion);
  document.getElementById('endlessSubjectFilter').addEventListener('change', () => {
    if (APP.endless.active) startEndlessMode();
  });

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

  // Bank Manager: toggle type-specific fields
  const syncAddQFields = () => {
    const t = document.getElementById('addQType').value;
    document.getElementById('addQChoicesWrap').classList.toggle('hidden', t !== 'mcq');
    document.getElementById('addQAcceptedWrap').classList.toggle('hidden', t !== 'identification');
    document.getElementById('addQDoctrineWrap').classList.toggle('hidden', t !== 'bar_essay');
  };
  document.getElementById('addQType').addEventListener('change', syncAddQFields);
  syncAddQFields();

  // Save custom question
  document.getElementById('addQuestionForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const type = document.getElementById('addQType').value;
    const subjectId = document.getElementById('addQSubject').value;
    const topic = document.getElementById('addQTopic').value.trim();
    const difficulty = document.getElementById('addQDifficulty').value;
    const prompt = document.getElementById('addQPrompt').value.trim();
    const reference = document.getElementById('addQReference').value.trim();

    const newQ = {
      id: `CUST-Q-${Date.now()}`,
      subjectId,
      topic,
      type,
      difficulty,
      prompt,
      reference
    };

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
      const accepted = document
        .getElementById('addQAccepted')
        .value.split(',')
        .map((s) => s.trim())
        .filter(Boolean);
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
    showToast('Question saved privately on your iPad!');
  });

  // Save custom flashcard
  document.getElementById('addFlashcardForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const subjectId = document.getElementById('addFcSubject').value;
    const front = document.getElementById('addFcFront').value.trim();
    const back = document.getElementById('addFcBack').value.trim();
    const citation = document.getElementById('addFcCitation').value.trim();
    if (!front || !back) return;

    APP.state.customFlashcards.push({
      id: `CUST-FC-${Date.now()}`,
      subjectId,
      front,
      back,
      citation
    });
    await saveState();
    e.target.reset();
    renderAcademyOverview();
    renderCustomBankLists();
    loadFlashcardDeck(false);
    showToast('Flashcard saved privately on your iPad!');
  });

  // Online/offline badge updates
  window.addEventListener('online', updateOfflineBadge);
  window.addEventListener('offline', updateOfflineBadge);
}

/* Bug Fix #3: Immediately reflect cached state when SW activates */
function updateOfflineBadge() {
  const el = document.getElementById('offlineBadge');
  if (!navigator.onLine) {
    el.textContent = 'Offline Mode · Running locally';
    el.style.color = '#fcd34d';
  } else if (APP.swReady || ('serviceWorker' in navigator && navigator.serviceWorker.controller)) {
    el.textContent = 'Online · Cached for offline use';
    el.style.color = '#10b981';
  } else {
    el.textContent = 'Online · Caching files…';
    el.style.color = '#94a3b8';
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
    });
    navigator.serviceWorker
      .register('./sw.js')
      .then((reg) => {
        if (reg.active) {
          APP.swReady = true;
          updateOfflineBadge();
        }
        return navigator.serviceWorker.ready;
      })
      .then(() => {
        APP.swReady = true;
        updateOfflineBadge();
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