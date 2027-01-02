/* JurisKeep — Royal Chambers Edition (Phase 6B/7 Master Vault, Editable Barracks & Subjects, Deletable Samples, Full-Size Art & No-Zoom) */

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
  customSubjects: [],
  deletedSubjectIds: [],
  editedSubjects: {},
  customQuestions: [],
  deletedQuestionIds: [],
  editedQuestions: {},
  customFlashcards: [],
  deletedFlashcardIds: [],
  editedFlashcards: {},
  flashcardReviewedCounter: 0,
  flashcardMastery: {},
  quizStats: {
    answered: 0,
    correct: 0,
    bestEndlessStreak: 0,
    essaysCompleted: 0
  },
  customRaidWords: [],
  deletedRaidWordIds: [],
  editedRaidWords: {},
  customDigests: [],
  deletedDigestIds: [],
  editedDigests: {},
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
  activeVaultSubtab: 'questions',

  edit: {
    questionId: null,
    flashcardId: null,
    raidWordId: null,
    mvRaidWordId: null,
    libDigestId: null,
    mvDigestId: null,
    subjectId: null
  },

  quiz: {
    active: false,
    items: [],
    responses: [],
    index: 0,
    answeredCurrent: false,
    graded: false,
    sessionCoins: 0,
    correctCount: 0,
    essaysDone: 0,
    startedAt: 0,
    elapsedSeconds: 0,
    timerSecondsLeft: 0,
    timerInterval: null,
    advanceTimeout: null,
    reviewFilter: 'missed',
    isRetakeMissed: false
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
  const safeArr = (val) => (Array.isArray(val) ? val : []);
  const safeObj = (val) => (val && typeof val === 'object' && !Array.isArray(val) ? val : {});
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
    customExams: safeArr(saved?.customExams),
    studyLog: safeArr(saved?.studyLog),
    customSubjects: safeArr(saved?.customSubjects),
    deletedSubjectIds: safeArr(saved?.deletedSubjectIds),
    editedSubjects: safeObj(saved?.editedSubjects),
    customQuestions: safeArr(saved?.customQuestions),
    deletedQuestionIds: safeArr(saved?.deletedQuestionIds),
    editedQuestions: safeObj(saved?.editedQuestions),
    customFlashcards: safeArr(saved?.customFlashcards),
    deletedFlashcardIds: safeArr(saved?.deletedFlashcardIds),
    editedFlashcards: safeObj(saved?.editedFlashcards),
    flashcardMastery: safeObj(saved?.flashcardMastery),
    customRaidWords: safeArr(saved?.customRaidWords),
    deletedRaidWordIds: safeArr(saved?.deletedRaidWordIds),
    editedRaidWords: safeObj(saved?.editedRaidWords),
    customDigests: safeArr(saved?.customDigests),
    deletedDigestIds: safeArr(saved?.deletedDigestIds),
    editedDigests: safeObj(saved?.editedDigests),
    digestAnnotations: safeObj(saved?.digestAnnotations)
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

/* ---------- Master Data Accessors (Built-In + Overrides - Deletions + Custom) ---------- */
function getAllSubjects() {
  const deleted = new Set(APP.state.deletedSubjectIds || []);
  const edited = APP.state.editedSubjects || {};
  const builtins = (APP.subjects?.subjects || [])
    .filter((s) => !deleted.has(s.id))
    .map((s) => ({ ...s, ...(edited[s.id] || {}), isBuiltIn: true }));
  const customs = (APP.state.customSubjects || []).map((s) => ({ ...s, isCustom: true }));
  return [...builtins, ...customs];
}

function getAllQuestions() {
  const deleted = new Set(APP.state.deletedQuestionIds || []);
  const edited = APP.state.editedQuestions || {};
  const builtins = (APP.questions?.questions || [])
    .filter((q) => !deleted.has(q.id))
    .map((q) => ({ ...q, ...(edited[q.id] || {}), isBuiltIn: true }));
  const customs = (APP.state.customQuestions || []).map((q) => ({ ...q, isCustom: true }));
  return [...builtins, ...customs];
}

function getAllFlashcards() {
  const deleted = new Set(APP.state.deletedFlashcardIds || []);
  const edited = APP.state.editedFlashcards || {};
  const builtins = (APP.flashcards?.cards || [])
    .filter((c) => !deleted.has(c.id))
    .map((c) => ({ ...c, ...(edited[c.id] || {}), isBuiltIn: true }));
  const customs = (APP.state.customFlashcards || []).map((c) => ({ ...c, isCustom: true }));
  return [...builtins, ...customs];
}

function getAllRaidWords() {
  const deleted = new Set(APP.state.deletedRaidWordIds || []);
  const edited = APP.state.editedRaidWords || {};
  const builtins = (APP.raidWords?.phrases || [])
    .filter((p) => !deleted.has(p.id))
    .map((p) => ({ ...p, ...(edited[p.id] || {}), isBuiltIn: true }));
  const customs = (APP.state.customRaidWords || []).map((p) => ({ ...p, isCustom: true }));
  return [...builtins, ...customs];
}

function getAllDigests() {
  const deleted = new Set(APP.state.deletedDigestIds || []);
  const edited = APP.state.editedDigests || {};
  const builtins = (APP.digests?.digests || [])
    .filter((d) => !deleted.has(d.id))
    .map((d) => ({ ...d, ...(edited[d.id] || {}), isBuiltIn: true }));
  const customs = (APP.state.customDigests || []).map((d) => ({ ...d, isCustom: true }));
  return [...customs, ...builtins];
}

function getSubjectColor(subjectId) {
  const found = getAllSubjects().find((s) => s.id === subjectId);
  return found ? (found.colorHex || '#d4a656') : '#d4a656';
}

function getDefaultSubjectCode() {
  const list = getAllSubjects();
  return list.length ? list[0].id : 'GEN';
}

function ensureSubjectOptionExists(selectEl, value) {
  if (!selectEl || !value) return;
  const exists = Array.from(selectEl.options).some((opt) => opt.value === value);
  if (!exists) {
    const opt = document.createElement('option');
    opt.value = value;
    opt.textContent = value;
    selectEl.appendChild(opt);
  }
  selectEl.value = value;
}

/* ---------- Master CRUD Helpers (Delete & Save Any Built-In or Custom Item) ---------- */
async function deleteSubjectById(subjectId) {
  const isCustom = (APP.state.customSubjects || []).some((s) => s.id === subjectId);
  if (isCustom) {
    APP.state.customSubjects = APP.state.customSubjects.filter((s) => s.id !== subjectId);
  } else {
    if (!APP.state.deletedSubjectIds.includes(subjectId)) {
      APP.state.deletedSubjectIds.push(subjectId);
    }
    delete APP.state.editedSubjects[subjectId];
  }
  if (APP.edit.subjectId === subjectId) cancelSubjectEdit();
  await saveState();
  populateSubjectDropdowns();
  renderAll();
  showToast(`Subject "${subjectId}" deleted.`);
}

async function saveSubjectEntry(entry, editingId = null) {
  const cleanCode = entry.id.trim().toUpperCase().replace(/\s+/g, '_').slice(0, 16);
  const cleanName = entry.name.trim();
  if (!cleanCode || !cleanName) {
    showToast('Enter both a subject code and name.');
    return false;
  }

  const record = {
    id: cleanCode,
    name: cleanName,
    colorHex: entry.colorHex || '#d4a656',
    weightPercent: Number(entry.weightPercent) || 0,
    examDate: entry.examDate || '',
    session: entry.session || 'Custom Subject'
  };

  if (editingId) {
    const customIdx = APP.state.customSubjects.findIndex((s) => s.id === editingId);
    if (customIdx >= 0) {
      APP.state.customSubjects[customIdx] = { ...record, isCustom: true };
    } else {
      APP.state.editedSubjects[editingId] = { ...record, id: editingId };
    }
    showToast(`Subject "${cleanName}" updated.`);
  } else {
    // If re-adding a previously deleted built-in subject, un-delete & override it
    const isBuiltIn = (APP.subjects?.subjects || []).some((s) => s.id === cleanCode);
    const alreadyActive = getAllSubjects().some((s) => s.id === cleanCode);
    if (alreadyActive) {
      showToast(`Subject code "${cleanCode}" already exists.`);
      return false;
    }
    if (isBuiltIn) {
      APP.state.deletedSubjectIds = APP.state.deletedSubjectIds.filter((x) => x !== cleanCode);
      APP.state.editedSubjects[cleanCode] = record;
    } else {
      APP.state.customSubjects.push({ ...record, isCustom: true });
    }
    showToast(`Subject "${cleanCode} — ${cleanName}" added.`);
  }

  await saveState();
  populateSubjectDropdowns();
  renderAll();
  return true;
}

async function deleteQuestionById(id) {
  const isCustom = APP.state.customQuestions.some((q) => q.id === id);
  if (isCustom) {
    APP.state.customQuestions = APP.state.customQuestions.filter((q) => q.id !== id);
  } else {
    if (!APP.state.deletedQuestionIds.includes(id)) APP.state.deletedQuestionIds.push(id);
    delete APP.state.editedQuestions[id];
  }
  if (APP.edit.questionId === id) cancelQuestionEdit();
  await saveState();
  renderAll();
  showToast('Question deleted.');
}

async function deleteFlashcardById(id) {
  const isCustom = APP.state.customFlashcards.some((c) => c.id === id);
  if (isCustom) {
    APP.state.customFlashcards = APP.state.customFlashcards.filter((c) => c.id !== id);
  } else {
    if (!APP.state.deletedFlashcardIds.includes(id)) APP.state.deletedFlashcardIds.push(id);
    delete APP.state.editedFlashcards[id];
  }
  if (APP.edit.flashcardId === id) cancelFlashcardEdit();
  await saveState();
  loadFlashcardDeck(false);
  renderAll();
  showToast('Flashcard deleted.');
}

async function deleteRaidWordById(id) {
  const isCustom = APP.state.customRaidWords.some((p) => p.id === id);
  if (isCustom) {
    APP.state.customRaidWords = APP.state.customRaidWords.filter((p) => p.id !== id);
  } else {
    if (!APP.state.deletedRaidWordIds.includes(id)) APP.state.deletedRaidWordIds.push(id);
    delete APP.state.editedRaidWords[id];
  }
  if (APP.edit.raidWordId === id) cancelBarracksRaidEdit();
  if (APP.edit.mvRaidWordId === id) cancelMvRaidEdit();
  await saveState();
  renderAll();
  showToast('Barracks phrase deleted.');
}

async function deleteDigestById(id) {
  const isCustom = APP.state.customDigests.some((d) => d.id === id);
  if (isCustom) {
    APP.state.customDigests = APP.state.customDigests.filter((d) => d.id !== id);
  } else {
    if (!APP.state.deletedDigestIds.includes(id)) APP.state.deletedDigestIds.push(id);
    delete APP.state.editedDigests[id];
  }
  delete APP.state.digestAnnotations[id];
  if (APP.library.activeDigestId === id) APP.library.activeDigestId = null;
  if (APP.edit.libDigestId === id) cancelLibDigestEdit();
  if (APP.edit.mvDigestId === id) cancelMvDigestEdit();
  await saveState();
  renderAll();
  showToast('Digest deleted.');
}

function buildRaidWordObject(text, subjectId, difficulty, customDmg = null, customCrit = null, existingId = null) {
  const diff = ['easy', 'medium', 'hard', 'boss'].includes(difficulty) ? difficulty : 'medium';
  const dmgMap = { easy: 12, medium: 22, hard: 36, boss: 50 };
  const critMap = { easy: 0, medium: 0, hard: 2, boss: 2 };
  const dmgNum = Number(customDmg);
  const critNum = Number(customCrit);
  return {
    id: existingId || `CUST-RW-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    text: text.trim(),
    subjectId: subjectId || getDefaultSubjectCode(),
    difficulty: diff,
    baseDamage: Number.isFinite(dmgNum) && dmgNum >= 5 ? dmgNum : dmgMap[diff],
    critBonusCoins: Number.isFinite(critNum) && critNum >= 0 && customCrit !== '' && customCrit !== null ? critNum : critMap[diff]
  };
}

async function saveRaidWordRecord(record, editingId = null) {
  if (editingId) {
    const idx = APP.state.customRaidWords.findIndex((p) => p.id === editingId);
    if (idx >= 0) {
      APP.state.customRaidWords[idx] = { ...record, id: editingId, isCustom: true };
    } else {
      APP.state.editedRaidWords[editingId] = { ...record, id: editingId };
    }
  } else {
    APP.state.customRaidWords.unshift({ ...record, isCustom: true });
  }
  await saveState();
  renderAll();
}

async function saveDigestRecord(record, editingId = null) {
  if (editingId) {
    const idx = APP.state.customDigests.findIndex((d) => d.id === editingId);
    if (idx >= 0) {
      APP.state.customDigests[idx] = { ...record, id: editingId, isCustom: true };
    } else {
      APP.state.editedDigests[editingId] = { ...record, id: editingId };
    }
    APP.library.activeDigestId = editingId;
  } else {
    const newId = `CUST-DIG-${Date.now()}-${Math.floor(Math.random() * 10000)}`;
    APP.state.customDigests.unshift({ ...record, id: newId, isCustom: true });
    APP.library.activeDigestId = newId;
  }
  await saveState();
  renderAll();
}

async function clearStarters(kind) {
  if (kind === 'digests' || kind === 'all') {
    const ids = (APP.digests?.digests || []).map((d) => d.id);
    APP.state.deletedDigestIds = Array.from(new Set([...APP.state.deletedDigestIds, ...ids]));
    ids.forEach((id) => {
      delete APP.state.editedDigests[id];
      if (APP.library.activeDigestId === id) APP.library.activeDigestId = null;
    });
  }
  if (kind === 'raidwords' || kind === 'all') {
    const ids = (APP.raidWords?.phrases || []).map((p) => p.id);
    APP.state.deletedRaidWordIds = Array.from(new Set([...APP.state.deletedRaidWordIds, ...ids]));
    ids.forEach((id) => delete APP.state.editedRaidWords[id]);
  }
  if (kind === 'questions' || kind === 'all') {
    const ids = (APP.questions?.questions || []).map((q) => q.id);
    APP.state.deletedQuestionIds = Array.from(new Set([...APP.state.deletedQuestionIds, ...ids]));
    ids.forEach((id) => delete APP.state.editedQuestions[id]);
  }
  if (kind === 'flashcards' || kind === 'all') {
    const ids = (APP.flashcards?.cards || []).map((c) => c.id);
    APP.state.deletedFlashcardIds = Array.from(new Set([...APP.state.deletedFlashcardIds, ...ids]));
    ids.forEach((id) => delete APP.state.editedFlashcards[id]);
  }
  await saveState();
  loadFlashcardDeck(false);
  renderAll();
  const labels = {
    digests: 'Sample digests deleted.',
    raidwords: 'Starter Barracks phrases deleted.',
    questions: 'Starter questions deleted.',
    flashcards: 'Starter flashcards deleted.',
    all: 'All built-in sample content cleared.'
  };
  showToast(labels[kind] || 'Starter content cleared.');
}

async function restoreBuiltInDefaults() {
  APP.state.deletedSubjectIds = [];
  APP.state.editedSubjects = {};
  APP.state.deletedQuestionIds = [];
  APP.state.editedQuestions = {};
  APP.state.deletedFlashcardIds = [];
  APP.state.editedFlashcards = {};
  APP.state.deletedRaidWordIds = [];
  APP.state.editedRaidWords = {};
  APP.state.deletedDigestIds = [];
  APP.state.editedDigests = {};
  await saveState();
  populateSubjectDropdowns();
  loadFlashcardDeck(false);
  renderAll();
  showToast('Built-in defaults restored (your custom items were kept).');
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

function switchVaultSubtab(subtabId) {
  APP.activeVaultSubtab = subtabId;
  document.querySelectorAll('[data-vault-subtab]').forEach((b) => {
    b.classList.toggle('active', b.dataset.vaultSubtab === subtabId);
  });
  document.querySelectorAll('.vault-subtab-panel').forEach((p) => {
    p.classList.toggle('active', p.id === `vault-${subtabId}`);
  });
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
  if (tabId === 'vault' && subtabId) {
    switchVaultSubtab(subtabId);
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
    } else if (tabId === 'vault') {
      isActive = matchTab;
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
  renderBarracksOverview();
  renderDigestVault();
  renderMasterVault();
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
  const barDates = getAllSubjects()
    .filter((s) => s.examDate)
    .map((s) => ({
      id: `bar-${s.id}`,
      title: `2027 Bar: ${s.name}${s.session ? ` (${s.session})` : ''}`,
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
  if (!combined.length) {
    list.innerHTML = '<li class="small muted">No upcoming exam dates. Click + Event to add one.</li>';
    return;
  }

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

  for (const rw of getAllRaidWords()) {
    const hay = `${rw.text} ${rw.subjectId || ''}`.toLowerCase();
    if (hay.includes(q)) {
      hits.push({ kind: 'BARRACKS', title: rw.text, sub: `${rw.subjectId} · ${(rw.difficulty || 'medium').toUpperCase()}`, action: () => {
        navigateTo('vault', 'raidwords');
        document.getElementById('mvRwSearch').value = rw.text;
        renderMasterRaidWordsList();
      }});
    }
  }

  if (!hits.length) {
    dropdown.innerHTML = '<div class="search-result-item"><span class="small muted">No matching digests, questions, flashcards, or barracks phrases.</span></div>';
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

  const subjects = getAllSubjects();
  document.getElementById('subjectsWeightList').innerHTML = subjects.length
    ? subjects.map((s) => `
      <div class="subject-card" style="border-left-color: ${escapeHtml(s.colorHex || '#d4a656')}">
        <strong>${escapeHtml(s.id)} — ${escapeHtml(s.name)}</strong>
        <div class="small muted">${s.weightPercent ? `${s.weightPercent}% weight` : 'Custom Subject'}${s.examDate ? ` · ${escapeHtml(s.examDate)}` : ''}${s.session ? ` (${escapeHtml(s.session)})` : ''}</div>
      </div>
    `).join('')
    : '<p class="small muted">No subjects configured. Add subjects in Master Vault → Subjects.</p>';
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

function injectArenaExamStyles() {
  if (document.getElementById('arenaExamReviewStyles')) return;
  const style = document.createElement('style');
  style.id = 'arenaExamReviewStyles';
  style.textContent = `
    .choice-btn.selected {
      background: var(--gold-soft);
      border-color: var(--gold-bright);
      color: var(--text);
      box-shadow: 0 0 0 1px rgba(231, 192, 120, 0.45);
    }
    .exam-verdict-banner {
      margin-top: 16px;
      padding: 14px 16px;
      border-radius: 9px;
      border: 1px solid var(--border-gold);
      background: var(--bg-input);
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 12px;
    }
    .exam-verdict-banner.pass {
      border-color: rgba(34, 197, 94, 0.5);
      background: rgba(34, 197, 94, 0.08);
    }
    .exam-verdict-banner.borderline {
      border-color: var(--border-gold);
      background: rgba(212, 166, 86, 0.09);
    }
    .exam-verdict-banner.fail {
      border-color: rgba(239, 68, 68, 0.5);
      background: rgba(239, 68, 68, 0.08);
    }
    .exam-diag-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(290px, 1fr));
      gap: 14px;
      margin-top: 16px;
    }
    .exam-diag-card {
      background: var(--bg-input);
      border: 1px solid var(--border);
      border-radius: 9px;
      padding: 14px 16px;
    }
    .exam-diag-card h4 {
      margin: 0 0 10px;
      font-family: var(--font-serif);
      font-size: 0.84rem;
      letter-spacing: 0.07em;
      color: var(--gold-bright);
    }
    .diag-row {
      margin-bottom: 10px;
    }
    .diag-row:last-child {
      margin-bottom: 0;
    }
    .diag-row-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 8px;
      font-size: 0.81rem;
      margin-bottom: 4px;
    }
    .diag-bar-track {
      width: 100%;
      height: 7px;
      border-radius: 999px;
      background: rgba(255, 255, 255, 0.06);
      overflow: hidden;
    }
    .diag-bar-fill {
      height: 100%;
      border-radius: 999px;
      transition: width 0.25s ease;
    }
    .diag-bar-fill.strong { background: linear-gradient(90deg, #16a34a, #4ade80); }
    .diag-bar-fill.mid { background: linear-gradient(90deg, #d4a656, #fde68a); }
    .diag-bar-fill.weak { background: linear-gradient(90deg, #b91c1c, #f87171); }
    .weak-topic-list {
      list-style: none;
      margin: 0;
      padding: 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .weak-topic-item {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 10px;
      padding: 8px 10px;
      border-radius: 7px;
      background: var(--bg-card);
      border: 1px solid var(--border);
      font-size: 0.81rem;
    }
    .review-section {
      margin-top: 18px;
    }
    .review-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 10px;
      margin-bottom: 12px;
    }
    .review-filter-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
    }
    .review-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .review-card {
      background: var(--bg-input);
      border: 1px solid var(--border);
      border-left: 4px solid var(--border-strong);
      border-radius: 9px;
      padding: 14px 16px;
    }
    .review-card.is-wrong {
      border-left-color: var(--red);
      background: rgba(239, 68, 68, 0.05);
    }
    .review-card.is-correct {
      border-left-color: var(--green);
      background: rgba(34, 197, 94, 0.05);
    }
    .review-card.is-essay {
      border-left-color: var(--gold);
      background: rgba(212, 166, 86, 0.05);
    }
    .review-card-top {
      display: flex;
      justify-content: space-between;
      align-items: center;
      flex-wrap: wrap;
      gap: 8px;
      margin-bottom: 8px;
    }
    .review-prompt {
      font-family: var(--font-serif);
      font-size: 0.98rem;
      line-height: 1.55;
      margin: 0 0 10px;
      color: var(--text);
    }
    .review-answer-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 8px;
      margin-bottom: 8px;
    }
    .review-ans-box {
      padding: 9px 11px;
      border-radius: 7px;
      background: var(--bg-card);
      border: 1px solid var(--border);
      font-size: 0.84rem;
      white-space: pre-wrap;
      word-break: break-word;
    }
    .review-ans-box.yours-wrong {
      border-color: rgba(239, 68, 68, 0.45);
      background: rgba(239, 68, 68, 0.09);
    }
    .review-ans-box.yours-correct,
    .review-ans-box.expected {
      border-color: rgba(34, 197, 94, 0.45);
      background: rgba(34, 197, 94, 0.09);
    }
    .review-ans-label {
      display: block;
      font-size: 0.68rem;
      font-weight: 700;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      color: var(--muted);
      margin-bottom: 3px;
    }
  `;
  document.head.appendChild(style);
}

function stopQuizTimer() {
  if (APP.quiz.timerInterval) {
    clearInterval(APP.quiz.timerInterval);
    APP.quiz.timerInterval = null;
  }
  if (APP.quiz.advanceTimeout) {
    clearTimeout(APP.quiz.advanceTimeout);
    APP.quiz.advanceTimeout = null;
  }
}

function startQuizSession(customItems = null, isRetakeMissed = false) {
  injectArenaExamStyles();
  const pool = Array.isArray(customItems) && customItems.length
    ? shuffleArray(customItems)
    : shuffleArray(getFilteredQuizPool());

  if (!pool.length) {
    showToast('No questions match that filter. Add or bulk import items in Master Vault.');
    return;
  }

  const countSel = document.getElementById('quizCountFilter').value;
  const items = Array.isArray(customItems) && customItems.length
    ? pool
    : (countSel === 'ALL' ? pool : pool.slice(0, Number(countSel)));
  const timerMins = isRetakeMissed ? 0 : Number(document.getElementById('quizTimerFilter').value);

  stopQuizTimer();
  APP.quiz = {
    active: true,
    items,
    responses: [],
    index: 0,
    answeredCurrent: false,
    graded: false,
    sessionCoins: 0,
    correctCount: 0,
    essaysDone: 0,
    startedAt: Date.now(),
    elapsedSeconds: 0,
    timerSecondsLeft: timerMins * 60,
    timerInterval: null,
    advanceTimeout: null,
    reviewFilter: 'missed',
    isRetakeMissed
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
        showToast('Time is up! Grading examination…');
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

function advanceQuizQuestion(responseRecord) {
  if (!APP.quiz.active) return;
  APP.quiz.responses[APP.quiz.index] = responseRecord;
  const isLast = APP.quiz.index >= APP.quiz.items.length - 1;
  if (isLast) {
    finishQuizSession();
  } else {
    APP.quiz.index += 1;
    renderQuizQuestion();
  }
}

function renderQuizQuestion() {
  const q = APP.quiz.items[APP.quiz.index];
  APP.quiz.answeredCurrent = false;

  const total = APP.quiz.items.length;
  const answeredSoFar = APP.quiz.responses.filter(Boolean).length;
  const isLast = APP.quiz.index >= total - 1;

  document.getElementById('quizProgressLabel').textContent = `Question ${APP.quiz.index + 1} of ${total}`;
  document.getElementById('quizScorePill').textContent = `${APP.quiz.isRetakeMissed ? 'Missed Drill' : 'Exam Mode'} · ${answeredSoFar} / ${total}`;
  document.getElementById('quizProgressBar').style.width = `${((APP.quiz.index + 1) / total) * 100}%`;

  document.getElementById('quizMetaRow').innerHTML = renderQuestionBadges(q);
  document.getElementById('quizPrompt').textContent = q.prompt;

  const feedback = document.getElementById('quizFeedbackBox');
  feedback.className = 'feedback-box hidden';
  feedback.innerHTML = '';

  const actions = document.getElementById('quizActionRow');
  actions.innerHTML = `
    <button type="button" id="btnQuizSkip" class="btn btn-ghost btn-sm">${isLast ? 'Skip &amp; Finish Exam' : 'Skip Question →'}</button>
  `;
  document.getElementById('btnQuizSkip').addEventListener('click', () => {
    if (APP.quiz.answeredCurrent || !APP.quiz.active) return;
    APP.quiz.answeredCurrent = true;
    advanceQuizQuestion({
      index: APP.quiz.index,
      q,
      userAnswer: null,
      isCorrect: false,
      skipped: true,
      earned: 0,
      essayBonusClaimed: false
    });
  });

  renderQuestionInputUI({
    q,
    container: document.getElementById('quizInputArea'),
    feedbackEl: feedback,
    mode: 'quiz',
    onComplete: (record) => {
      advanceQuizQuestion(record);
    }
  });
}

async function finishQuizSession() {
  stopQuizTimer();
  APP.quiz.active = false;
  APP.quiz.elapsedSeconds = Math.max(1, Math.round((Date.now() - (APP.quiz.startedAt || Date.now())) / 1000));

  // Ensure every item in the exam has a response entry (e.g., if timer ran out mid-exam)
  for (let i = 0; i < APP.quiz.items.length; i++) {
    if (!APP.quiz.responses[i]) {
      APP.quiz.responses[i] = {
        index: i,
        q: APP.quiz.items[i],
        userAnswer: null,
        isCorrect: false,
        skipped: true,
        earned: 0,
        essayBonusClaimed: false
      };
    }
  }

  // Grade & award Gold once for the entire non-endless exam session
  if (!APP.quiz.graded) {
    APP.quiz.graded = true;
    const rewards = APP.config.rewards;
    let totalCoins = 0;
    let correctCount = 0;
    let essaysDone = 0;

    for (const r of APP.quiz.responses) {
      if (r.skipped) {
        r.earned = 0;
        continue;
      }
      if (r.q.type === 'mcq') {
        APP.state.quizStats.answered += 1;
        if (r.isCorrect) {
          APP.state.quizStats.correct += 1;
          correctCount += 1;
          r.earned = rewards.mcqCorrect || 10;
        } else {
          r.earned = rewards.mcqParticipation || 2;
        }
        totalCoins += r.earned;
      } else if (r.q.type === 'identification') {
        APP.state.quizStats.answered += 1;
        if (r.isCorrect) {
          APP.state.quizStats.correct += 1;
          correctCount += 1;
          r.earned = rewards.identificationCorrect || 20;
        } else {
          r.earned = rewards.mcqParticipation || 2;
        }
        totalCoins += r.earned;
      } else if (r.q.type === 'bar_essay') {
        APP.state.quizStats.answered += 1;
        APP.state.quizStats.essaysCompleted += 1;
        essaysDone += 1;
        r.earned = rewards.barEssayCompleted || 75;
        totalCoins += r.earned;
      }
    }

    APP.quiz.correctCount = correctCount;
    APP.quiz.essaysDone = essaysDone;
    APP.quiz.sessionCoins = totalCoins;
    APP.state.coins += totalCoins;
    await saveState();
  }

  const objectiveResponses = APP.quiz.responses.filter((r) => r.q.type !== 'bar_essay');
  const missedCount = objectiveResponses.filter((r) => !r.isCorrect).length;
  APP.quiz.reviewFilter = missedCount > 0 ? 'missed' : 'all';

  document.getElementById('quizRunnerCard').classList.add('hidden');
  document.getElementById('quizSummaryCard').classList.remove('hidden');

  renderQuizSummary();
  renderAll();
}

function getSubjectDisplayName(subjectId) {
  const found = getAllSubjects().find((s) => s.id === subjectId);
  return found ? `${found.id} — ${found.name}` : (subjectId || 'General');
}

function renderQuizSummary() {
  injectArenaExamStyles();
  const responses = APP.quiz.responses || [];
  const objective = responses.filter((r) => r.q.type !== 'bar_essay');
  const essays = responses.filter((r) => r.q.type === 'bar_essay');
  const correctObj = objective.filter((r) => r.isCorrect);
  const missedObj = objective.filter((r) => !r.isCorrect);
  const pct = objective.length ? Math.round((correctObj.length / objective.length) * 100) : null;

  // 1. KPI Summary Cards
  const scoreDisplay = pct !== null ? `${correctObj.length} / ${objective.length}` : `${essays.length} Essays`;
  const scoreSub = pct !== null
    ? `${pct}% · ${pct >= 75 ? 'Bar-Ready (≥75%)' : pct >= 60 ? 'Borderline (60–74%)' : 'Needs Focus (<60%)'}`
    : 'Self-grade ALAC essays below';

  document.getElementById('quizSummaryStats').innerHTML = `
    <div class="kpi-card">
      <div class="kpi-label">FINAL SCORE</div>
      <div class="kpi-value">${escapeHtml(scoreDisplay)}</div>
      <div class="kpi-sub">${escapeHtml(scoreSub)}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">MISSED / SKIPPED</div>
      <div class="kpi-value" style="color:${missedObj.length ? '#fca5a5' : '#4ade80'};">${missedObj.length}</div>
      <div class="kpi-sub">${objective.length ? `${objective.length} objective item${objective.length === 1 ? '' : 's'}` : 'No objective items'}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">ALAC ESSAYS</div>
      <div class="kpi-value">${essays.filter((e) => !e.skipped).length}</div>
      <div class="kpi-sub">${essays.length ? 'Check rubrics below' : 'None in this set'}</div>
    </div>
    <div class="kpi-card">
      <div class="kpi-label">GOLD EARNED</div>
      <div class="kpi-value">+${APP.quiz.sessionCoins}</div>
      <div class="kpi-sub">Time: ${formatMS(APP.quiz.elapsedSeconds || 0)}</div>
    </div>
  `;

  // 2. Mount or reuse diagnostics container inside #quizSummaryCard
  const summaryCard = document.getElementById('quizSummaryCard');
  let diagRoot = document.getElementById('quizSummaryDiagnostics');
  if (!diagRoot) {
    diagRoot = document.createElement('div');
    diagRoot.id = 'quizSummaryDiagnostics';
    const actionRow = document.getElementById('btnQuizAgain')?.closest('.btn-row');
    if (actionRow) summaryCard.insertBefore(diagRoot, actionRow);
    else summaryCard.appendChild(diagRoot);
  }

  // Compute Subject Breakdown & Weak Topics (for objective items)
  const subjectMap = {};
  const topicMap = {};
  for (const r of objective) {
    const sid = r.q.subjectId || 'GEN';
    if (!subjectMap[sid]) subjectMap[sid] = { id: sid, total: 0, correct: 0, missed: 0 };
    subjectMap[sid].total += 1;
    if (r.isCorrect) subjectMap[sid].correct += 1;
    else subjectMap[sid].missed += 1;

    const topicName = (r.q.topic || 'General').trim() || 'General';
    const tKey = `${sid}::${topicName}`;
    if (!topicMap[tKey]) topicMap[tKey] = { subjectId: sid, topic: topicName, total: 0, correct: 0, missed: 0 };
    topicMap[tKey].total += 1;
    if (r.isCorrect) topicMap[tKey].correct += 1;
    else topicMap[tKey].missed += 1;
  }

  const subjectRows = Object.values(subjectMap)
    .map((s) => ({ ...s, pct: Math.round((s.correct / s.total) * 100) }))
    .sort((a, b) => a.pct - b.pct || b.missed - a.missed);

  const weakTopics = Object.values(topicMap)
    .filter((t) => t.missed > 0)
    .map((t) => ({ ...t, pct: Math.round((t.correct / t.total) * 100) }))
    .sort((a, b) => a.pct - b.pct || b.missed - a.missed);

  // Verdict Banner
  let verdictClass = 'borderline';
  let verdictTitle = 'Examination Logged';
  let verdictBody = 'Review your responses below.';

  if (pct !== null) {
    if (missedObj.length === 0) {
      verdictClass = 'pass';
      verdictTitle = 'Clean Sweep — 100% Accuracy!';
      verdictBody = 'Every objective item answered accurately. Push difficulty higher or mix in timed Bar Essays next.';
    } else if (pct >= 75) {
      verdictClass = 'pass';
      verdictTitle = `Above Bar Threshold (${pct}%) — Tighten Weak Spots`;
      const topTopics = weakTopics.slice(0, 3).map((t) => `${t.subjectId}: ${t.topic}`).join(', ');
      verdictBody = `Strong overall showing, but drill these missed topics before moving on: ${topTopics}.`;
    } else if (pct >= 60) {
      verdictClass = 'borderline';
      verdictTitle = `Borderline (${pct}%) — Close to the 75% Bar Target`;
      const weakSubj = subjectRows.filter((s) => s.pct < 75).slice(0, 2).map((s) => `${s.id} (${s.pct}%)`).join(' & ');
      const topTopics = weakTopics.slice(0, 3).map((t) => t.topic).join(', ');
      verdictBody = `Prioritize ${weakSubj || 'missed items'} — specifically ${topTopics}. Use "Retake Missed Questions" below to lock in recall.`;
    } else {
      verdictClass = 'fail';
      verdictTitle = `Priority Review Needed (${pct}%)`;
      const weakSubj = subjectRows.slice(0, 2).map((s) => `${s.id} (${s.pct}%)`).join(' & ');
      const topTopics = weakTopics.slice(0, 4).map((t) => `${t.subjectId}: ${t.topic}`).join(', ');
      verdictBody = `Revisit codal provisions & digests for ${weakSubj}, focusing first on: ${topTopics}.`;
    }
  } else if (essays.length) {
    verdictClass = 'borderline';
    verdictTitle = 'ALAC Essay Set Complete — Self-Grade Below';
    verdictBody = 'Compare each draft against the Suggested Doctrine and check off your ALAC rubric items to claim up to +25 bonus Gold per essay.';
  }

  const subjectBarsHtml = subjectRows.length
    ? subjectRows.map((s) => {
        const cls = s.pct >= 75 ? 'strong' : s.pct >= 60 ? 'mid' : 'weak';
        const tag = s.pct >= 75 ? 'BAR-READY' : s.pct >= 60 ? 'BORDERLINE' : 'NEEDS FOCUS';
        const badgeCls = s.pct >= 75 ? 'badge-live' : s.pct >= 60 ? 'badge-gold' : 'badge-danger';
        return `
          <div class="diag-row">
            <div class="diag-row-top">
              <strong>${escapeHtml(getSubjectDisplayName(s.id))}</strong>
              <span style="display:flex; align-items:center; gap:6px;">
                <span class="small muted">${s.correct}/${s.total} (${s.pct}%)</span>
                <span class="badge ${badgeCls}">${tag}</span>
              </span>
            </div>
            <div class="diag-bar-track">
              <div class="diag-bar-fill ${cls}" style="width:${s.pct}%"></div>
            </div>
          </div>
        `;
      }).join('')
    : '<p class="small muted" style="margin:0;">No objective questions in this session.</p>';

  const weakTopicsHtml = weakTopics.length
    ? `<ul class="weak-topic-list">${weakTopics.map((t) => `
        <li class="weak-topic-item">
          <div>
            <span class="badge" style="border-color:${escapeHtml(getSubjectColor(t.subjectId))}; margin-right:6px;">${escapeHtml(t.subjectId)}</span>
            <strong>${escapeHtml(t.topic)}</strong>
          </div>
          <span class="badge badge-danger">Missed ${t.missed}/${t.total} (${t.pct}%)</span>
        </li>
      `).join('')}</ul>`
    : `<p class="small" style="margin:0; color:#86efac;">No weak topics detected in this set.</p>`;

  // Filter items for Item-by-Item Review
  const activeFilter = APP.quiz.reviewFilter || 'missed';
  const filteredResponses = responses.filter((r) => {
    if (activeFilter === 'missed') return r.q.type !== 'bar_essay' && !r.isCorrect;
    if (activeFilter === 'essays') return r.q.type === 'bar_essay';
    return true;
  });

  const reviewCardsHtml = filteredResponses.length
    ? filteredResponses.map((r) => renderReviewCardHtml(r)).join('')
    : `<div class="feedback-box correct"><strong>Nothing missed here!</strong><p class="small muted" style="margin:4px 0 0;">Switch to "All Questions" to review every answer and legal citation.</p></div>`;

  diagRoot.innerHTML = `
    <div class="exam-verdict-banner ${verdictClass}">
      <div style="flex:1; min-width:220px;">
        <strong style="display:block; font-size:0.96rem; margin-bottom:3px;">${escapeHtml(verdictTitle)}</strong>
        <span class="small muted">${escapeHtml(verdictBody)}</span>
      </div>
      ${missedObj.length > 0 ? `<button type="button" id="btnRetakeMissedTop" class="btn btn-gold btn-sm">↻ Retake Missed (${missedObj.length})</button>` : ''}
    </div>

    ${objective.length > 0 ? `
      <div class="exam-diag-grid">
        <div class="exam-diag-card">
          <h4>SUBJECT ACCURACY BREAKDOWN</h4>
          ${subjectBarsHtml}
        </div>
        <div class="exam-diag-card">
          <h4>WHERE YOU NEED IMPROVEMENT</h4>
          ${weakTopicsHtml}
        </div>
      </div>
    ` : ''}

    <div class="review-section">
      <div class="review-header">
        <h4 class="section-heading">ITEM-BY-ITEM REVIEW</h4>
        <div class="review-filter-bar">
          ${objective.length > 0 ? `<button type="button" class="btn btn-xs ${activeFilter === 'missed' ? 'btn-danger' : 'btn-surface'}" data-review-filter="missed">Missed &amp; Skipped (${missedObj.length})</button>` : ''}
          <button type="button" class="btn btn-xs ${activeFilter === 'all' ? 'btn-gold' : 'btn-surface'}" data-review-filter="all">All Questions (${responses.length})</button>
          ${essays.length > 0 ? `<button type="button" class="btn btn-xs ${activeFilter === 'essays' ? 'btn-gold' : 'btn-surface'}" data-review-filter="essays">ALAC Essays (${essays.length})</button>` : ''}
        </div>
      </div>
      <div class="review-list">${reviewCardsHtml}</div>
    </div>
  `;

  // Wire filter pills
  diagRoot.querySelectorAll('[data-review-filter]').forEach((btn) => {
    btn.addEventListener('click', () => {
      APP.quiz.reviewFilter = btn.dataset.reviewFilter;
      renderQuizSummary();
    });
  });

  // Wire Retake Missed buttons (top banner + bottom bar)
  const triggerRetakeMissed = () => {
    const missedQuestions = (APP.quiz.responses || [])
      .filter((r) => r.q.type !== 'bar_essay' && !r.isCorrect)
      .map((r) => r.q);
    if (!missedQuestions.length) {
      showToast('No missed questions left to retake!');
      return;
    }
    showToast(`Drilling ${missedQuestions.length} missed question${missedQuestions.length === 1 ? '' : 's'}!`);
    startQuizSession(missedQuestions, true);
  };

  document.getElementById('btnRetakeMissedTop')?.addEventListener('click', triggerRetakeMissed);

  // Sync a bottom "Retake Missed Questions" button next to #btnQuizAgain
  const bottomRow = document.getElementById('btnQuizAgain')?.closest('.btn-row');
  if (bottomRow) {
    let bottomRetake = document.getElementById('btnRetakeMissedBottom');
    if (missedObj.length > 0) {
      if (!bottomRetake) {
        bottomRetake = document.createElement('button');
        bottomRetake.type = 'button';
        bottomRetake.id = 'btnRetakeMissedBottom';
        bottomRetake.className = 'btn btn-surface';
        bottomRow.appendChild(bottomRetake);
      }
      bottomRetake.textContent = `↻ Retake Missed Questions (${missedObj.length})`;
      bottomRetake.onclick = triggerRetakeMissed;
    } else if (bottomRetake) {
      bottomRetake.remove();
    }
  }

  // Wire Identification "My substance matched — Mark Correct" overrides inside review cards
  diagRoot.querySelectorAll('[data-summary-override]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const idx = Number(btn.dataset.summaryOverride);
      const r = APP.quiz.responses[idx];
      if (!r || r.isCorrect || r.skipped) return;

      const rewardDiff = (APP.config.rewards.identificationCorrect || 20) - (APP.config.rewards.mcqParticipation || 2);
      r.isCorrect = true;
      r.earned += rewardDiff;
      APP.quiz.correctCount += 1;
      APP.quiz.sessionCoins += rewardDiff;
      APP.state.coins += rewardDiff;
      APP.state.quizStats.correct += 1;

      await saveState();
      showToast(`Substantial match credited (+${rewardDiff} Gold). Score updated.`);
      renderQuizSummary();
      renderAll();
    });
  });

  // Wire Bar Essay ALAC Rubric Bonus claims inside review cards
  diagRoot.querySelectorAll('[data-essay-card-idx]').forEach((card) => {
    const idx = Number(card.dataset.essayCardIdx);
    const r = APP.quiz.responses[idx];
    const claimBtn = card.querySelector('.summary-essay-claim-btn');
    const checks = card.querySelectorAll('.summary-alac-check');
    if (!claimBtn || !r || r.essayBonusClaimed) return;

    const calcBonus = () => {
      let bonus = 0;
      checks.forEach((c) => {
        if (c.checked) bonus += Number(c.value);
      });
      return bonus;
    };

    checks.forEach((c) => {
      c.addEventListener('change', () => {
        const b = calcBonus();
        claimBtn.textContent = b > 0 ? `Claim +${b} ALAC Bonus Gold` : 'Check Rubric Items Above';
      });
    });

    claimBtn.addEventListener('click', async () => {
      if (r.essayBonusClaimed) return;
      const bonus = calcBonus();
      if (bonus <= 0) {
        showToast('Check at least one ALAC rubric item you met to claim bonus Gold.');
        return;
      }
      r.essayBonusClaimed = true;
      r.earned += bonus;
      APP.quiz.sessionCoins += bonus;
      APP.state.coins += bonus;
      await saveState();
      showToast(`ALAC rubric bonus claimed (+${bonus} Gold).`);
      renderQuizSummary();
      renderAll();
    });
  });
}

function renderReviewCardHtml(r) {
  const q = r.q;
  const qNum = r.index + 1;

  if (q.type === 'bar_essay') {
    const baseCoins = APP.config.rewards.barEssayCompleted || 75;
    return `
      <div class="review-card is-essay" data-essay-card-idx="${r.index}">
        <div class="review-card-top">
          <div class="meta-badges" style="margin:0;">
            <span class="badge badge-muted">#${qNum}</span>
            ${renderQuestionBadges(q)}
          </div>
          <span class="badge ${r.skipped ? 'badge-danger' : 'badge-gold'}">${r.skipped ? 'SKIPPED' : `SUBMITTED (+${r.earned} GOLD)`}</span>
        </div>
        <p class="review-prompt">${escapeHtml(q.prompt)}</p>
        <div class="review-answer-grid">
          <div class="review-ans-box">
            <span class="review-ans-label">Your ALAC Draft</span>
            ${r.userAnswer ? escapeHtml(r.userAnswer) : '<span class="muted">No answer submitted.</span>'}
          </div>
          <div class="review-ans-box expected">
            <span class="review-ans-label">Suggested Doctrine / Model Rule</span>
            ${escapeHtml(q.suggestedDoctrine || 'No model doctrine saved.')}
          </div>
        </div>
        ${q.reference ? `<p class="small citation" style="margin:6px 0 8px;">${escapeHtml(q.reference)}</p>` : ''}
        ${!r.skipped ? (
          r.essayBonusClaimed
            ? `<span class="badge badge-live">ALAC Rubric Bonus Claimed ✓</span>`
            : `
              <div style="margin-top:8px;">
                <p class="small muted" style="margin:0 0 6px;">Base +${baseCoins} Gold already credited. Check ALAC elements met for up to +25 bonus Gold:</p>
                <div class="rubric-grid">
                  <label class="rubric-item"><input type="checkbox" class="summary-alac-check" value="6" /> Clear categorical Answer (+6)</label>
                  <label class="rubric-item"><input type="checkbox" class="summary-alac-check" value="7" /> Accurate Legal Basis (+7)</label>
                  <label class="rubric-item"><input type="checkbox" class="summary-alac-check" value="6" /> Applied Rule to Facts (+6)</label>
                  <label class="rubric-item"><input type="checkbox" class="summary-alac-check" value="6" /> Crisp Conclusion (+6)</label>
                </div>
                <button type="button" class="btn btn-gold btn-xs summary-essay-claim-btn">Check Rubric Items Above</button>
              </div>
            `
        ) : ''}
      </div>
    `;
  }

  const cardClass = r.isCorrect ? 'is-correct' : 'is-wrong';
  const statusBadge = r.skipped
    ? '<span class="badge badge-danger">SKIPPED / UNANSWERED</span>'
    : (r.isCorrect
        ? `<span class="badge badge-live">CORRECT (+${r.earned} GOLD)</span>`
        : `<span class="badge badge-danger">WRONG (+${r.earned} GOLD)</span>`);

  const expectedText = q.type === 'mcq'
    ? (q.correctAnswer || '')
    : (q.acceptedAnswers || []).join(' / ');

  const yoursClass = r.isCorrect ? 'yours-correct' : 'yours-wrong';
  const yoursText = r.userAnswer ? escapeHtml(r.userAnswer) : '<span class="muted">No answer selected</span>';

  const overrideBtn = (q.type === 'identification' && !r.isCorrect && !r.skipped)
    ? `<div class="btn-row" style="margin-top:8px;"><button type="button" class="btn btn-surface btn-xs" data-summary-override="${r.index}">My substance matched — Mark Correct</button></div>`
    : '';

  return `
    <div class="review-card ${cardClass}">
      <div class="review-card-top">
        <div class="meta-badges" style="margin:0;">
          <span class="badge badge-muted">#${qNum}</span>
          ${renderQuestionBadges(q)}
        </div>
        ${statusBadge}
      </div>
      <p class="review-prompt">${escapeHtml(q.prompt)}</p>
      <div class="review-answer-grid">
        <div class="review-ans-box ${yoursClass}">
          <span class="review-ans-label">Your Answer</span>
          ${yoursText}
        </div>
        ${!r.isCorrect ? `
          <div class="review-ans-box expected">
            <span class="review-ans-label">${q.type === 'mcq' ? 'Correct Answer' : 'Accepted Answer(s)'}</span>
            ${escapeHtml(expectedText)}
          </div>
        ` : ''}
      </div>
      ${q.reference ? `<p class="small citation" style="margin:4px 0 0;">${escapeHtml(q.reference)}</p>` : ''}
      ${overrideBtn}
    </div>
  `;
}

function renderQuestionInputUI({ q, container, feedbackEl, mode, onComplete }) {
  container.innerHTML = '';
  const isExamMode = mode === 'quiz';
  const isLastExamQ = isExamMode && APP.quiz.index >= APP.quiz.items.length - 1;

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
        const stateObj = isExamMode ? APP.quiz : APP.endless;
        if (stateObj.answeredCurrent) return;
        stateObj.answeredCurrent = true;

        const isCorrect = normalizeAnswer(choice) === normalizeAnswer(q.correctAnswer);

        if (isExamMode) {
          // Non-Endless Exam Mode: register selection cleanly and advance straight to next question
          wrap.querySelectorAll('.choice-btn').forEach((b, i) => {
            b.disabled = true;
            if (i === idx) b.classList.add('selected');
          });
          const record = {
            index: APP.quiz.index,
            q,
            userAnswer: choice,
            isCorrect,
            skipped: false,
            earned: 0,
            essayBonusClaimed: false
          };
          APP.quiz.advanceTimeout = setTimeout(() => {
            APP.quiz.advanceTimeout = null;
            onComplete(record);
          }, 180);
          return;
        }

        // Endless Mode: instant feedback per question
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
    const submitLabel = isExamMode
      ? (isLastExamQ ? 'Submit &amp; Finish →' : 'Submit &amp; Next →')
      : 'Check Answer';

    container.innerHTML = `
      <div class="id-input-row">
        <input type="text" class="id-answer-input" placeholder="Type your legal term or rule and press Enter…" autocomplete="off" />
        <button type="button" class="btn btn-gold id-submit-btn">${submitLabel}</button>
      </div>
    `;
    const input = container.querySelector('.id-answer-input');
    const submitBtn = container.querySelector('.id-submit-btn');

    const submitId = async () => {
      const stateObj = isExamMode ? APP.quiz : APP.endless;
      if (stateObj.answeredCurrent) return;
      const rawVal = input.value.trim();
      const userVal = normalizeAnswer(rawVal);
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

      if (isExamMode) {
        onComplete({
          index: APP.quiz.index,
          q,
          userAnswer: rawVal,
          isCorrect,
          skipped: false,
          earned: 0,
          essayBonusClaimed: false
        });
        return;
      }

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
          APP.endless.sessionCoins += rewardDiff;
          APP.endless.streak += 1;
          if (APP.endless.streak > APP.state.quizStats.bestEndlessStreak) {
            APP.state.quizStats.bestEndlessStreak = APP.endless.streak;
          }
          updateEndlessHud();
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
    const essayBtnLabel = isExamMode
      ? (isLastExamQ ? 'Submit Essay &amp; Finish →' : 'Submit Essay &amp; Next →')
      : 'Submit &amp; Reveal Doctrine';

    container.innerHTML = `
      <div class="essay-toolbar">
        <button type="button" class="btn btn-surface btn-xs essay-alac-btn">+ Insert ALAC Template</button>
        <span class="small muted essay-wc">0 words</span>
      </div>
      <textarea class="essay-textarea" placeholder="Draft your answer using ALAC (Answer, Legal Basis, Application, Conclusion)…"></textarea>
      <div class="btn-row">
        <button type="button" class="btn btn-gold essay-reveal-btn">${essayBtnLabel}</button>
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
      const stateObj = isExamMode ? APP.quiz : APP.endless;
      if (stateObj.answeredCurrent) return;
      if (textarea.value.trim().length < 10) {
        showToast('Write at least a brief ALAC answer before submitting.');
        return;
      }

      if (isExamMode) {
        stateObj.answeredCurrent = true;
        revealBtn.disabled = true;
        alacBtn.disabled = true;
        textarea.readOnly = true;
        onComplete({
          index: APP.quiz.index,
          q,
          userAnswer: textarea.value.trim(),
          isCorrect: null,
          skipped: false,
          earned: 0,
          essayBonusClaimed: false
        });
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
        if (APP.endless.answeredCurrent) return;
        APP.endless.answeredCurrent = true;

        let earned = calcTotal();
        let streakNote = '';

        checks.forEach((c) => (c.disabled = true));
        claimBtn.disabled = true;

        APP.state.quizStats.answered += 1;
        APP.state.quizStats.essaysCompleted += 1;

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

  if (mode === 'endless') {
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
    textEl.textContent = 'No flashcards in this subject yet. Add or bulk import cards in Master Vault.';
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

/* ---------- Barracks — Knight Typing Raids, Editable Words, Subjects, Lifesteal & Endless Boss ---------- */
function renderBarracksSubjectsList() {
  const container = document.getElementById('barracksSubjectsList');
  if (!container) return;
  const subjects = getAllSubjects();
  if (!subjects.length) {
    container.innerHTML = '<span class="small muted">No subjects yet. Add one above.</span>';
    return;
  }
  container.innerHTML = subjects.map((s) => `
    <span class="subject-pill" style="border-left-color:${escapeHtml(s.colorHex || '#d4a656')}">
      <strong>${escapeHtml(s.id)}</strong>
      <span class="muted">${escapeHtml(s.name)}</span>
      <button type="button" class="word-chip-btn del" data-del-barracks-subj="${escapeHtml(s.id)}" title="Delete subject">✕</button>
    </span>
  `).join('');

  container.querySelectorAll('[data-del-barracks-subj]').forEach((btn) => {
    btn.addEventListener('click', () => deleteSubjectById(btn.dataset.delBarracksSubj));
  });
}

function startBarracksRaidEdit(id) {
  const p = getAllRaidWords().find((item) => item.id === id);
  if (!p) return;
  APP.edit.raidWordId = id;
  const form = document.getElementById('raidPhraseForm');
  form.classList.remove('hidden');
  document.getElementById('raidBulkForm').classList.add('hidden');
  document.getElementById('raidPhraseEditBanner').classList.remove('hidden');
  document.getElementById('btnSaveRaidPhrase').textContent = 'Update Phrase';
  document.getElementById('raidPhraseTextInput').value = p.text || '';
  ensureSubjectOptionExists(document.getElementById('raidPhraseSubjectInput'), p.subjectId);
  document.getElementById('raidPhraseDiffInput').value = p.difficulty || 'medium';
  form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  document.getElementById('raidPhraseTextInput').focus();
}

function cancelBarracksRaidEdit() {
  APP.edit.raidWordId = null;
  document.getElementById('raidPhraseEditBanner').classList.add('hidden');
  document.getElementById('btnSaveRaidPhrase').textContent = 'Save Phrase';
  document.getElementById('raidPhraseForm').reset();
}

function renderBarracksOverview() {
  const rs = APP.state.raidStats;
  const bestHits = rs.bestEndlessHits || 0;
  const bestPhases = rs.bestEndlessPhases || 0;
  document.getElementById('raidStatsBadge').textContent =
    `${rs.wins} Wins (${rs.bossesDefeated} Bosses) · Best WPM: ${rs.bestWpm} · ∞ ${bestHits} Hits (P${bestPhases})`;

  renderBarracksSubjectsList();

  const allPhrases = getAllRaidWords();
  document.getElementById('raidPhraseTotalCount').textContent = allPhrases.length;

  const q = (document.getElementById('raidArsenalSearch')?.value || '').trim().toLowerCase();
  const subj = document.getElementById('raidArsenalSubjFilter')?.value || 'ALL';
  const filtered = allPhrases.filter((p) => {
    const matchSubj = subj === 'ALL' || p.subjectId === subj;
    const matchSearch = !q || `${p.text} ${p.subjectId} ${p.difficulty}`.toLowerCase().includes(q);
    return matchSubj && matchSearch;
  });

  const preview = document.getElementById('raidWordsPreview');
  if (!filtered.length) {
    preview.innerHTML = '<span class="small muted">No matching phrases. Add or bulk import your own above.</span>';
    return;
  }

  preview.innerHTML = filtered.map((p) => `
    <span class="word-chip-rich">
      <span>${escapeHtml(p.text)}</span>
      <span class="muted">(${escapeHtml(p.subjectId)} · ${escapeHtml(p.difficulty)})</span>
      <button type="button" class="word-chip-btn" data-edit-rw="${escapeHtml(p.id)}" title="Edit phrase">✎</button>
      <button type="button" class="word-chip-btn del" data-del-rw="${escapeHtml(p.id)}" title="Delete phrase">✕</button>
    </span>
  `).join('');

  preview.querySelectorAll('[data-edit-rw]').forEach((btn) => {
    btn.addEventListener('click', () => startBarracksRaidEdit(btn.dataset.editRw));
  });
  preview.querySelectorAll('[data-del-rw]').forEach((btn) => {
    btn.addEventListener('click', () => deleteRaidWordById(btn.dataset.delRw));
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
  return Math.max(7.0, APP.raid.tier.attackIntervalSec - (APP.raid.phase - 1) * 0.45);
}

function getCurrentEnemyAttackDamage() {
  if (!APP.raid.tier) return 16;
  if (!APP.raid.isEndless) return APP.raid.tier.enemyAttackDamage;
  return Math.min(28, APP.raid.tier.enemyAttackDamage + Math.floor((APP.raid.phase - 1) / 2) * 2);
}

function startRaid(tierId) {
  const tier = RAID_TIERS[tierId];
  if (!tier) return;

  const subjFilter = document.getElementById('raidSubjectFilter').value;
  const all = getAllRaidWords();
  if (!all.length) {
    showToast('No Barracks phrases available. Add or bulk import phrases first.');
    return;
  }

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

  const rawHeal = Math.max(4, Math.round(dmg * (isCrit ? 0.32 : 0.25)));
  const beforeHp = APP.raid.knightHp;
  APP.raid.knightHp = Math.min(APP.raid.knightMaxHp, APP.raid.knightHp + rawHeal);
  const actualHeal = APP.raid.knightHp - beforeHp;
  APP.raid.totalHealed += actualHeal;

  if (APP.raid.isEndless) {
    APP.raid.endlessCoinsEarned += 3;
  }

  APP.raid.enemyHp = Math.max(0, APP.raid.enemyHp - dmg);
  APP.raid.damageDealt += dmg;
  APP.raid.chargeElapsedMs = Math.max(0, APP.raid.chargeElapsedMs - 2200);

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

/* ---------- Library — Case Digests (Editable & Deletable Samples), Apple Pencil Pro & Ruler ---------- */
function startLibDigestEdit(id) {
  const d = getAllDigests().find((item) => item.id === id);
  if (!d) return;
  APP.edit.libDigestId = id;
  const form = document.getElementById('addDigestForm');
  form.classList.remove('hidden');
  document.getElementById('libDigestEditBanner').classList.remove('hidden');
  document.getElementById('libDigestFormTitle').textContent = 'EDIT DIGEST / NOTE';
  document.getElementById('btnSaveLibDigest').textContent = 'Update Digest';

  document.getElementById('addDigTitle').value = d.title || '';
  document.getElementById('addDigGR').value = d.grNumber || '';
  ensureSubjectOptionExists(document.getElementById('addDigSubject'), d.subjectId || 'NOTE');
  document.getElementById('addDigDate').value = d.date || '';
  document.getElementById('addDigPonente').value = d.ponente || '';
  document.getElementById('addDigFacts').value = d.facts || '';
  document.getElementById('addDigIssue').value = d.issue || '';
  document.getElementById('addDigRuling').value = d.ruling || '';
  document.getElementById('addDigDoctrine').value = d.doctrine || '';
  form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function cancelLibDigestEdit() {
  APP.edit.libDigestId = null;
  document.getElementById('libDigestEditBanner').classList.add('hidden');
  document.getElementById('libDigestFormTitle').textContent = 'ADD PRIVATE DIGEST / NOTE';
  document.getElementById('btnSaveLibDigest').textContent = 'Save Digest';
  document.getElementById('addDigestForm').reset();
}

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
    list.innerHTML = '<li class="small muted">No digests yet. Tap + New or Bulk to add your own.</li>';
  } else {
    list.innerHTML = filtered.map((d) => {
      const strokeCount = (APP.state.digestAnnotations[d.id] || []).length;
      const active = d.id === APP.library.activeDigestId;
      return `
        <li class="vault-item ${active ? 'active' : ''}" data-open-digest="${escapeHtml(d.id)}">
          <div style="min-width:0; flex:1;">
            <strong style="font-size:0.86rem; word-break:break-word;">${escapeHtml(d.title)}</strong>
            <div class="small muted">
              ${escapeHtml(d.subjectId || 'NOTE')}${d.grNumber ? ` · ${escapeHtml(d.grNumber)}` : ''}
              ${strokeCount > 0 ? ` · ${strokeCount} marks` : ''}
            </div>
          </div>
          <div class="vault-item-actions">
            <button type="button" class="btn btn-ghost btn-xs" data-edit-digest="${escapeHtml(d.id)}" title="Edit digest">✎</button>
            <button type="button" class="btn btn-ghost btn-xs" data-del-digest="${escapeHtml(d.id)}" title="Delete digest">✕</button>
          </div>
        </li>
      `;
    }).join('');

    list.querySelectorAll('[data-open-digest]').forEach((li) => {
      li.addEventListener('click', (e) => {
        if (e.target.closest('[data-del-digest]') || e.target.closest('[data-edit-digest]')) return;
        APP.library.activeDigestId = li.dataset.openDigest;
        renderDigestVault();
        renderActiveDigest();
      });
    });

    list.querySelectorAll('[data-edit-digest]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        startLibDigestEdit(btn.dataset.editDigest);
      });
    });

    list.querySelectorAll('[data-del-digest]').forEach((btn) => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        await deleteDigestById(btn.dataset.delDigest);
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
    APP.library.activeDigestId = null;
    content.innerHTML = '<p class="muted">Select or create a case digest / note to begin reading and highlighting with your Apple Pencil Pro.</p>';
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

/* ---------- MASTER VAULT — Renderers, Editors & Bulk Importers ---------- */
function renderMasterVault() {
  document.getElementById('mvCountQuestions').textContent = String(getAllQuestions().length);
  document.getElementById('mvCountNotes').textContent = String(getAllDigests().length);
  document.getElementById('mvCountFlashcards').textContent = String(getAllFlashcards().length);
  document.getElementById('mvCountRaidWords').textContent = String(getAllRaidWords().length);
  document.getElementById('mvCountSubjects').textContent = String(getAllSubjects().length);

  renderMasterQuestionsList();
  renderMasterDigestsList();
  renderMasterFlashcardsList();
  renderMasterRaidWordsList();
  renderMasterSubjectsList();
}

/* --- Master Vault: Questions --- */
function startQuestionEdit(id) {
  const q = getAllQuestions().find((item) => item.id === id);
  if (!q) return;
  APP.edit.questionId = id;
  document.getElementById('qEditBanner').classList.remove('hidden');
  document.getElementById('btnSaveQuestion').textContent = 'Update Question';

  document.getElementById('addQType').value = q.type || 'mcq';
  ensureSubjectOptionExists(document.getElementById('addQSubject'), q.subjectId);
  document.getElementById('addQTopic').value = q.topic || '';
  document.getElementById('addQDifficulty').value = q.difficulty || 'medium';
  document.getElementById('addQPrompt').value = q.prompt || '';
  document.getElementById('addQReference').value = q.reference || '';

  const type = q.type || 'mcq';
  document.getElementById('addQChoicesWrap').classList.toggle('hidden', type !== 'mcq');
  document.getElementById('addQAcceptedWrap').classList.toggle('hidden', type !== 'identification');
  document.getElementById('addQDoctrineWrap').classList.toggle('hidden', type !== 'bar_essay');

  if (type === 'mcq') {
    const ch = q.choices || [];
    document.getElementById('addQChoiceA').value = ch[0] || '';
    document.getElementById('addQChoiceB').value = ch[1] || '';
    document.getElementById('addQChoiceC').value = ch[2] || '';
    document.getElementById('addQChoiceD').value = ch[3] || '';
    const idx = Math.max(0, ch.findIndex((c) => normalizeAnswer(c) === normalizeAnswer(q.correctAnswer)));
    document.getElementById('addQCorrectIndex').value = String(idx);
  } else if (type === 'identification') {
    document.getElementById('addQAccepted').value = (q.acceptedAnswers || []).join(', ');
  } else {
    document.getElementById('addQDoctrine').value = q.suggestedDoctrine || '';
  }

  document.getElementById('addQuestionForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function cancelQuestionEdit() {
  APP.edit.questionId = null;
  document.getElementById('qEditBanner').classList.add('hidden');
  document.getElementById('btnSaveQuestion').textContent = 'Save Question to Vault';
  document.getElementById('addQuestionForm').reset();
  document.getElementById('addQChoicesWrap').classList.remove('hidden');
  document.getElementById('addQAcceptedWrap').classList.add('hidden');
  document.getElementById('addQDoctrineWrap').classList.add('hidden');
}

function renderMasterQuestionsList() {
  const q = (document.getElementById('mvQSearch')?.value || '').trim().toLowerCase();
  const subj = document.getElementById('mvQSubjFilter')?.value || 'ALL';
  const type = document.getElementById('mvQTypeFilter')?.value || 'ALL';

  const filtered = getAllQuestions().filter((item) => {
    const matchSubj = subj === 'ALL' || item.subjectId === subj;
    const matchType = type === 'ALL' || item.type === type;
    const hay = `${item.prompt} ${item.topic || ''} ${item.reference || ''} ${item.subjectId || ''}`.toLowerCase();
    return matchSubj && matchType && (!q || hay.includes(q));
  });

  document.getElementById('mvQCountBadge').textContent = `${filtered.length} item${filtered.length === 1 ? '' : 's'}`;
  const list = document.getElementById('masterQuestionsList');
  if (!filtered.length) {
    list.innerHTML = '<li class="small muted">No matching questions in Master Vault.</li>';
    return;
  }

  list.innerHTML = filtered.map((item) => `
    <li class="master-item ${APP.edit.questionId === item.id ? 'is-editing' : ''}">
      <div class="master-item-body">
        <div class="master-item-tags">
          <span class="badge" style="border-color:${escapeHtml(getSubjectColor(item.subjectId))}">${escapeHtml(item.subjectId)}</span>
          <span class="badge badge-gold">${escapeHtml((item.type || 'mcq').toUpperCase())}</span>
          <span class="badge badge-muted">${escapeHtml(item.topic || 'General')}</span>
          ${item.isBuiltIn ? '<span class="badge badge-muted">STARTER</span>' : ''}
        </div>
        <div class="master-item-title">${escapeHtml(item.prompt.slice(0, 150))}${item.prompt.length > 150 ? '…' : ''}</div>
        ${item.reference ? `<div class="master-item-sub citation">${escapeHtml(item.reference)}</div>` : ''}
      </div>
      <div class="master-item-actions">
        <button type="button" class="btn btn-surface btn-xs" data-mv-edit-q="${escapeHtml(item.id)}">Edit</button>
        <button type="button" class="btn btn-danger btn-xs" data-mv-del-q="${escapeHtml(item.id)}">✕</button>
      </div>
    </li>
  `).join('');

  list.querySelectorAll('[data-mv-edit-q]').forEach((btn) => {
    btn.addEventListener('click', () => startQuestionEdit(btn.dataset.mvEditQ));
  });
  list.querySelectorAll('[data-mv-del-q]').forEach((btn) => {
    btn.addEventListener('click', () => deleteQuestionById(btn.dataset.mvDelQ));
  });
}

/* --- Master Vault: Digests & Notes --- */
function startMvDigestEdit(id) {
  const d = getAllDigests().find((item) => item.id === id);
  if (!d) return;
  APP.edit.mvDigestId = id;
  document.getElementById('mvDigEditBanner').classList.remove('hidden');
  document.getElementById('btnSaveMvDigest').textContent = 'Update Digest / Note';

  document.getElementById('mvDigTitle').value = d.title || '';
  document.getElementById('mvDigGR').value = d.grNumber || '';
  ensureSubjectOptionExists(document.getElementById('mvDigSubject'), d.subjectId || 'NOTE');
  document.getElementById('mvDigDate').value = d.date || '';
  document.getElementById('mvDigPonente').value = d.ponente || '';
  document.getElementById('mvDigFacts').value = d.facts || '';
  document.getElementById('mvDigIssue').value = d.issue || '';
  document.getElementById('mvDigRuling').value = d.ruling || '';
  document.getElementById('mvDigDoctrine').value = d.doctrine || '';
  document.getElementById('mvDigestForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function cancelMvDigestEdit() {
  APP.edit.mvDigestId = null;
  document.getElementById('mvDigEditBanner').classList.add('hidden');
  document.getElementById('btnSaveMvDigest').textContent = 'Save Digest / Note';
  document.getElementById('mvDigestForm').reset();
}

function renderMasterDigestsList() {
  const q = (document.getElementById('mvDigSearch')?.value || '').trim().toLowerCase();
  const subj = document.getElementById('mvDigSubjFilter')?.value || 'ALL';

  const filtered = getAllDigests().filter((d) => {
    const matchSubj = subj === 'ALL' || d.subjectId === subj;
    const hay = `${d.title} ${d.grNumber || ''} ${d.doctrine || ''} ${d.facts || ''}`.toLowerCase();
    return matchSubj && (!q || hay.includes(q));
  });

  document.getElementById('mvDigCountBadge').textContent = `${filtered.length} item${filtered.length === 1 ? '' : 's'}`;
  const list = document.getElementById('masterDigestsList');
  if (!filtered.length) {
    list.innerHTML = '<li class="small muted">No digests or notes yet. Add or bulk import above.</li>';
    return;
  }

  list.innerHTML = filtered.map((d) => `
    <li class="master-item ${APP.edit.mvDigestId === d.id ? 'is-editing' : ''}">
      <div class="master-item-body">
        <div class="master-item-tags">
          <span class="badge" style="border-color:${escapeHtml(getSubjectColor(d.subjectId))}">${escapeHtml(d.subjectId || 'NOTE')}</span>
          ${d.grNumber ? `<span class="badge badge-muted">${escapeHtml(d.grNumber)}</span>` : ''}
          ${d.isBuiltIn ? '<span class="badge badge-muted">SAMPLE</span>' : ''}
        </div>
        <div class="master-item-title">${escapeHtml(d.title)}</div>
        ${d.doctrine || d.facts ? `<div class="master-item-sub">${escapeHtml((d.doctrine || d.facts).slice(0, 130))}${(d.doctrine || d.facts).length > 130 ? '…' : ''}</div>` : ''}
      </div>
      <div class="master-item-actions">
        <button type="button" class="btn btn-ghost btn-xs" data-mv-open-dig="${escapeHtml(d.id)}" title="Open in Library">Read</button>
        <button type="button" class="btn btn-surface btn-xs" data-mv-edit-dig="${escapeHtml(d.id)}">Edit</button>
        <button type="button" class="btn btn-danger btn-xs" data-mv-del-dig="${escapeHtml(d.id)}">✕</button>
      </div>
    </li>
  `).join('');

  list.querySelectorAll('[data-mv-open-dig]').forEach((btn) => {
    btn.addEventListener('click', () => {
      APP.library.activeDigestId = btn.dataset.mvOpenDig;
      navigateTo('library');
      renderDigestVault();
    });
  });
  list.querySelectorAll('[data-mv-edit-dig]').forEach((btn) => {
    btn.addEventListener('click', () => startMvDigestEdit(btn.dataset.mvEditDig));
  });
  list.querySelectorAll('[data-mv-del-dig]').forEach((btn) => {
    btn.addEventListener('click', () => deleteDigestById(btn.dataset.mvDelDig));
  });
}

/* --- Master Vault: Flashcards --- */
function startFlashcardEdit(id) {
  const c = getAllFlashcards().find((item) => item.id === id);
  if (!c) return;
  APP.edit.flashcardId = id;
  document.getElementById('fcEditBanner').classList.remove('hidden');
  document.getElementById('btnSaveFlashcard').textContent = 'Update Flashcard';
  ensureSubjectOptionExists(document.getElementById('addFcSubject'), c.subjectId);
  document.getElementById('addFcFront').value = c.front || '';
  document.getElementById('addFcBack').value = c.back || '';
  document.getElementById('addFcCitation').value = c.citation || '';
  document.getElementById('addFlashcardForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function cancelFlashcardEdit() {
  APP.edit.flashcardId = null;
  document.getElementById('fcEditBanner').classList.add('hidden');
  document.getElementById('btnSaveFlashcard').textContent = 'Save Flashcard to Vault';
  document.getElementById('addFlashcardForm').reset();
}

function renderMasterFlashcardsList() {
  const q = (document.getElementById('mvFcSearch')?.value || '').trim().toLowerCase();
  const subj = document.getElementById('mvFcSubjFilter')?.value || 'ALL';

  const filtered = getAllFlashcards().filter((c) => {
    const matchSubj = subj === 'ALL' || c.subjectId === subj;
    const hay = `${c.front} ${c.back} ${c.citation || ''}`.toLowerCase();
    return matchSubj && (!q || hay.includes(q));
  });

  document.getElementById('mvFcCountBadge').textContent = `${filtered.length} item${filtered.length === 1 ? '' : 's'}`;
  const list = document.getElementById('masterFlashcardsList');
  if (!filtered.length) {
    list.innerHTML = '<li class="small muted">No matching flashcards in Master Vault.</li>';
    return;
  }

  list.innerHTML = filtered.map((c) => `
    <li class="master-item ${APP.edit.flashcardId === c.id ? 'is-editing' : ''}">
      <div class="master-item-body">
        <div class="master-item-tags">
          <span class="badge" style="border-color:${escapeHtml(getSubjectColor(c.subjectId))}">${escapeHtml(c.subjectId)}</span>
          ${c.isBuiltIn ? '<span class="badge badge-muted">STARTER</span>' : ''}
        </div>
        <div class="master-item-title">${escapeHtml(c.front)}</div>
        <div class="master-item-sub">${escapeHtml(c.back.slice(0, 120))}${c.back.length > 120 ? '…' : ''}${c.citation ? ` · ${escapeHtml(c.citation)}` : ''}</div>
      </div>
      <div class="master-item-actions">
        <button type="button" class="btn btn-surface btn-xs" data-mv-edit-fc="${escapeHtml(c.id)}">Edit</button>
        <button type="button" class="btn btn-danger btn-xs" data-mv-del-fc="${escapeHtml(c.id)}">✕</button>
      </div>
    </li>
  `).join('');

  list.querySelectorAll('[data-mv-edit-fc]').forEach((btn) => {
    btn.addEventListener('click', () => startFlashcardEdit(btn.dataset.mvEditFc));
  });
  list.querySelectorAll('[data-mv-del-fc]').forEach((btn) => {
    btn.addEventListener('click', () => deleteFlashcardById(btn.dataset.mvDelFc));
  });
}

/* --- Master Vault: Barracks Words --- */
function startMvRaidEdit(id) {
  const p = getAllRaidWords().find((item) => item.id === id);
  if (!p) return;
  APP.edit.mvRaidWordId = id;
  document.getElementById('mvRwEditBanner').classList.remove('hidden');
  document.getElementById('btnSaveMvRaid').textContent = 'Update Barracks Phrase';
  document.getElementById('mvRwText').value = p.text || '';
  ensureSubjectOptionExists(document.getElementById('mvRwSubject'), p.subjectId);
  document.getElementById('mvRwDiff').value = p.difficulty || 'medium';
  document.getElementById('mvRwDamage').value = p.baseDamage ?? '';
  document.getElementById('mvRwCrit').value = p.critBonusCoins ?? '';
  document.getElementById('mvRaidForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function cancelMvRaidEdit() {
  APP.edit.mvRaidWordId = null;
  document.getElementById('mvRwEditBanner').classList.add('hidden');
  document.getElementById('btnSaveMvRaid').textContent = 'Save Barracks Phrase';
  document.getElementById('mvRaidForm').reset();
}

function renderMasterRaidWordsList() {
  const q = (document.getElementById('mvRwSearch')?.value || '').trim().toLowerCase();
  const subj = document.getElementById('mvRwSubjFilter')?.value || 'ALL';
  const diff = document.getElementById('mvRwDiffFilter')?.value || 'ALL';

  const filtered = getAllRaidWords().filter((p) => {
    const matchSubj = subj === 'ALL' || p.subjectId === subj;
    const matchDiff = diff === 'ALL' || p.difficulty === diff;
    const matchSearch = !q || `${p.text} ${p.subjectId} ${p.difficulty}`.toLowerCase().includes(q);
    return matchSubj && matchDiff && matchSearch;
  });

  document.getElementById('mvRwCountBadge').textContent = `${filtered.length} item${filtered.length === 1 ? '' : 's'}`;
  const list = document.getElementById('masterRaidWordsList');
  if (!filtered.length) {
    list.innerHTML = '<li class="small muted">No matching Barracks phrases.</li>';
    return;
  }

  list.innerHTML = filtered.map((p) => `
    <li class="master-item ${APP.edit.mvRaidWordId === p.id ? 'is-editing' : ''}">
      <div class="master-item-body">
        <div class="master-item-tags">
          <span class="badge" style="border-color:${escapeHtml(getSubjectColor(p.subjectId))}">${escapeHtml(p.subjectId)}</span>
          <span class="badge badge-gold">${escapeHtml((p.difficulty || 'medium').toUpperCase())}</span>
          <span class="badge badge-muted">${p.baseDamage || 20} DMG</span>
          ${p.isBuiltIn ? '<span class="badge badge-muted">STARTER</span>' : ''}
        </div>
        <div class="master-item-title" style="font-family:var(--font-mono);">${escapeHtml(p.text)}</div>
      </div>
      <div class="master-item-actions">
        <button type="button" class="btn btn-surface btn-xs" data-mv-edit-rw="${escapeHtml(p.id)}">Edit</button>
        <button type="button" class="btn btn-danger btn-xs" data-mv-del-rw="${escapeHtml(p.id)}">✕</button>
      </div>
    </li>
  `).join('');

  list.querySelectorAll('[data-mv-edit-rw]').forEach((btn) => {
    btn.addEventListener('click', () => startMvRaidEdit(btn.dataset.mvEditRw));
  });
  list.querySelectorAll('[data-mv-del-rw]').forEach((btn) => {
    btn.addEventListener('click', () => deleteRaidWordById(btn.dataset.mvDelRw));
  });
}

/* --- Master Vault: Subjects --- */
function startSubjectEdit(id) {
  const s = getAllSubjects().find((item) => item.id === id);
  if (!s) return;
  APP.edit.subjectId = id;
  document.getElementById('mvSubjEditBanner').classList.remove('hidden');
  document.getElementById('btnSaveMvSubject').textContent = 'Update Subject';
  const codeInput = document.getElementById('mvSubjCode');
  codeInput.value = s.id;
  codeInput.readOnly = true;
  document.getElementById('mvSubjName').value = s.name || '';
  document.getElementById('mvSubjColor').value = s.colorHex || '#d4a656';
  document.getElementById('mvSubjWeight').value = s.weightPercent || '';
  document.getElementById('mvSubjExamDate').value = s.examDate || '';
  document.getElementById('mvSubjSession').value = s.session || '';
  document.getElementById('mvSubjectForm').scrollIntoView({ behavior: 'smooth', block: 'start' });
}

function cancelSubjectEdit() {
  APP.edit.subjectId = null;
  document.getElementById('mvSubjEditBanner').classList.add('hidden');
  document.getElementById('btnSaveMvSubject').textContent = 'Save Subject';
  const codeInput = document.getElementById('mvSubjCode');
  if (codeInput) codeInput.readOnly = false;
  document.getElementById('mvSubjectForm').reset();
}

function renderMasterSubjectsList() {
  const subjects = getAllSubjects();
  document.getElementById('mvSubjCountBadge').textContent = `${subjects.length} subject${subjects.length === 1 ? '' : 's'}`;
  const list = document.getElementById('masterSubjectsList');
  if (!subjects.length) {
    list.innerHTML = '<li class="small muted">No subjects configured. Add one on the left.</li>';
    return;
  }

  list.innerHTML = subjects.map((s) => `
    <li class="master-item ${APP.edit.subjectId === s.id ? 'is-editing' : ''}" style="border-left: 4px solid ${escapeHtml(s.colorHex || '#d4a656')};">
      <div class="master-item-body">
        <div class="master-item-tags">
          <span class="badge badge-gold">${escapeHtml(s.id)}</span>
          ${s.weightPercent ? `<span class="badge badge-muted">${s.weightPercent}%</span>` : ''}
          ${s.isBuiltIn ? '<span class="badge badge-muted">BUILT-IN</span>' : '<span class="badge badge-live">CUSTOM</span>'}
        </div>
        <div class="master-item-title">${escapeHtml(s.name)}</div>
        ${s.examDate || s.session ? `<div class="master-item-sub">${escapeHtml([s.examDate, s.session].filter(Boolean).join(' · '))}</div>` : ''}
      </div>
      <div class="master-item-actions">
        <button type="button" class="btn btn-surface btn-xs" data-mv-edit-subj="${escapeHtml(s.id)}">Edit</button>
        <button type="button" class="btn btn-danger btn-xs" data-mv-del-subj="${escapeHtml(s.id)}">✕</button>
      </div>
    </li>
  `).join('');

  list.querySelectorAll('[data-mv-edit-subj]').forEach((btn) => {
    btn.addEventListener('click', () => startSubjectEdit(btn.dataset.mvEditSubj));
  });
  list.querySelectorAll('[data-mv-del-subj]').forEach((btn) => {
    btn.addEventListener('click', () => deleteSubjectById(btn.dataset.mvDelSubj));
  });
}

/* ---------- Bulk Importer Parsers ---------- */
function updateBulkQuestionHelp() {
  const type = document.getElementById('bulkQType').value;
  const help = document.getElementById('bulkQHelp');
  const map = {
    mcq: 'One MCQ per line: <code>Prompt | Choice A | Choice B | Choice C | Choice D | A/B/C/D | Topic (opt) | Reference (opt)</code>',
    identification: 'One Identification per line: <code>Prompt | Answer1, Answer2 | Topic (opt) | Reference (opt)</code>',
    bar_essay: 'One Bar Essay per line: <code>Fact Pattern Prompt | Suggested Doctrine / Model Answer | Topic (opt) | Reference (opt)</code>',
    json: 'Paste a JSON array of question objects: <code>[{"type":"mcq","subjectId":"CIV","topic":"...","prompt":"...","choices":[...],"correctAnswer":"..."}]</code>'
  };
  help.innerHTML = map[type] || map.mcq;
}

function updateBulkDigestHelp() {
  const fmt = document.getElementById('bulkDigFormat').value;
  const help = document.getElementById('bulkDigHelp');
  if (fmt === 'blocks') {
    help.innerHTML = 'Separate each note with <code>---</code>. First line = Title; optional prefixes <code>GR:</code>, <code>Date:</code>, <code>Ponente:</code>, <code>Facts:</code>, <code>Issue:</code>, <code>Ruling:</code>, <code>Doctrine:</code> (or plain text goes to Notes).';
  } else {
    help.innerHTML = 'One note per line: <code>Title | Facts or Notes | Controlling Doctrine (opt) | G.R. No. (opt)</code>';
  }
}

async function importBulkRaidLines(rawText, defaultSubj, defaultDiff) {
  const lines = rawText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  if (!lines.length) {
    showToast('Paste at least one phrase first.');
    return 0;
  }
  const added = [];
  for (const line of lines) {
    const parts = line.split('|').map((s) => s.trim());
    const text = parts[0];
    if (!text) continue;
    const subj = (parts[1] || defaultSubj || getDefaultSubjectCode()).toUpperCase();
    const diff = (parts[2] || defaultDiff || 'medium').toLowerCase();
    added.push({ ...buildRaidWordObject(text, subj, diff), isCustom: true });
  }
  if (!added.length) {
    showToast('No valid phrases found.');
    return 0;
  }
  APP.state.customRaidWords = [...added, ...APP.state.customRaidWords];
  await saveState();
  renderAll();
  showToast(`Imported ${added.length} Barracks phrase${added.length === 1 ? '' : 's'}.`);
  return added.length;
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
    version: 'v6',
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
    populateSubjectDropdowns();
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
  document.querySelectorAll('.subtab-btn[data-subtab]').forEach((b) => {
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
  const subjects = getAllSubjects();
  const baseOptions = subjects.length
    ? subjects.map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(s.id)} — ${escapeHtml(s.name)}</option>`).join('')
    : '<option value="GEN">GEN — General Law</option>';

  const filterOptions = `<option value="ALL">All Subjects</option>${baseOptions}`;

  const setWithPreserve = (id, html) => {
    const el = document.getElementById(id);
    if (!el) return;
    const prev = el.value;
    el.innerHTML = html;
    if (prev && Array.from(el.options).some((o) => o.value === prev)) {
      el.value = prev;
    }
  };

  setWithPreserve('examSubjectInput', `${baseOptions}<option value="OTHER">OTHER</option>`);
  setWithPreserve('addQSubject', baseOptions);
  setWithPreserve('bulkQSubject', baseOptions);
  setWithPreserve('addFcSubject', baseOptions);
  setWithPreserve('bulkFcSubject', baseOptions);
  setWithPreserve('raidPhraseSubjectInput', baseOptions);
  setWithPreserve('raidBulkSubject', baseOptions);
  setWithPreserve('mvRwSubject', baseOptions);
  setWithPreserve('mvBulkRwSubject', baseOptions);
  setWithPreserve('addDigSubject', `${baseOptions}<option value="NOTE">NOTE — General Note</option>`);
  setWithPreserve('mvDigSubject', `${baseOptions}<option value="NOTE">NOTE — General Note</option>`);
  setWithPreserve('bulkDigSubject', `${baseOptions}<option value="NOTE">NOTE — General Note</option>`);

  setWithPreserve('quizSubjectFilter', filterOptions);
  setWithPreserve('endlessSubjectFilter', filterOptions);
  setWithPreserve('fcSubjectFilter', filterOptions);
  setWithPreserve('raidSubjectFilter', filterOptions);
  setWithPreserve('raidArsenalSubjFilter', filterOptions);
  setWithPreserve('digestSubjectFilter', `${filterOptions}<option value="NOTE">General Notes</option>`);
  setWithPreserve('mvQSubjFilter', filterOptions);
  setWithPreserve('mvDigSubjFilter', `${filterOptions}<option value="NOTE">General Notes</option>`);
  setWithPreserve('mvFcSubjFilter', filterOptions);
  setWithPreserve('mvRwSubjFilter', filterOptions);
}

function wireEvents() {
  // Sidebar navigation
  document.querySelectorAll('.nav-item').forEach((btn) => {
    btn.addEventListener('click', () => {
      navigateTo(btn.dataset.navTab, btn.dataset.navSubtab || null, btn.dataset.scrollTarget || null);
    });
  });

  // Quick shortcuts to Master Vault
  document.getElementById('btnAcadOpenVault').addEventListener('click', () => navigateTo('vault', 'questions'));
  document.getElementById('btnGoToAddFromQuiz').addEventListener('click', () => navigateTo('vault', 'questions'));
  document.getElementById('btnFcOpenVault').addEventListener('click', () => navigateTo('vault', 'flashcards'));
  document.getElementById('btnBarracksOpenVault').addEventListener('click', () => navigateTo('vault', 'raidwords'));
  document.getElementById('btnLibraryOpenVault').addEventListener('click', () => navigateTo('vault', 'notes'));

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
  document.querySelectorAll('.subtab-btn[data-subtab]').forEach((btn) => {
    btn.addEventListener('click', () => switchAcademySubtab(btn.dataset.subtab));
  });

  // Master Vault sub-tabs
  document.querySelectorAll('[data-vault-subtab]').forEach((btn) => {
    btn.addEventListener('click', () => switchVaultSubtab(btn.dataset.vaultSubtab));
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
  document.getElementById('btnStartQuiz').addEventListener('click', () => startQuizSession());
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

  // Barracks Raids & Inline Word / Subject Editors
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
  const raidBulkForm = document.getElementById('raidBulkForm');
  const barracksSubjPanel = document.getElementById('barracksSubjectsPanel');

  document.getElementById('btnToggleRaidPhraseForm').addEventListener('click', () => {
    raidBulkForm.classList.add('hidden');
    barracksSubjPanel.classList.add('hidden');
    raidForm.classList.toggle('hidden');
  });
  document.getElementById('btnCancelRaidPhrase').addEventListener('click', () => {
    cancelBarracksRaidEdit();
    raidForm.classList.add('hidden');
  });
  document.getElementById('btnCancelRaidEdit').addEventListener('click', cancelBarracksRaidEdit);

  raidForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = document.getElementById('raidPhraseTextInput').value.trim();
    const subjectId = document.getElementById('raidPhraseSubjectInput').value;
    const difficulty = document.getElementById('raidPhraseDiffInput').value;
    if (!text) return;

    const editingId = APP.edit.raidWordId;
    const record = buildRaidWordObject(text, subjectId, difficulty, null, null, editingId);
    await saveRaidWordRecord(record, editingId);
    cancelBarracksRaidEdit();
    raidForm.classList.add('hidden');
    showToast(editingId ? 'Barracks phrase updated.' : 'Barracks phrase added.');
  });

  document.getElementById('btnToggleRaidBulkForm').addEventListener('click', () => {
    raidForm.classList.add('hidden');
    barracksSubjPanel.classList.add('hidden');
    raidBulkForm.classList.toggle('hidden');
  });
  document.getElementById('btnCancelRaidBulk').addEventListener('click', () => raidBulkForm.classList.add('hidden'));
  document.getElementById('btnRaidBulkExample').addEventListener('click', () => {
    const subj = document.getElementById('raidBulkSubject').value || getDefaultSubjectCode();
    document.getElementById('raidBulkTextarea').value =
      `res ipsa loquitur\npacta sunt servanda | ${subj} | medium\nwrit of preliminary attachment | ${subj} | hard`;
  });
  raidBulkForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const count = await importBulkRaidLines(
      document.getElementById('raidBulkTextarea').value,
      document.getElementById('raidBulkSubject').value,
      document.getElementById('raidBulkDiff').value
    );
    if (count > 0) {
      document.getElementById('raidBulkTextarea').value = '';
      raidBulkForm.classList.add('hidden');
    }
  });

  document.getElementById('btnToggleBarracksSubjects').addEventListener('click', () => {
    raidForm.classList.add('hidden');
    raidBulkForm.classList.add('hidden');
    barracksSubjPanel.classList.toggle('hidden');
  });
  document.getElementById('btnCloseBarracksSubjects').addEventListener('click', () => {
    barracksSubjPanel.classList.add('hidden');
  });
  document.getElementById('barracksAddSubjectForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const ok = await saveSubjectEntry({
      id: document.getElementById('barracksSubjCode').value,
      name: document.getElementById('barracksSubjName').value,
      colorHex: document.getElementById('barracksSubjColor').value
    });
    if (ok) e.target.reset();
  });

  document.getElementById('raidArsenalSearch').addEventListener('input', renderBarracksOverview);
  document.getElementById('raidArsenalSubjFilter').addEventListener('change', renderBarracksOverview);
  document.getElementById('btnClearStarterRaidWords').addEventListener('click', () => clearStarters('raidwords'));

  // Library & Apple Pencil Studio
  document.getElementById('digestSearchInput').addEventListener('input', renderDigestVault);
  document.getElementById('digestSubjectFilter').addEventListener('change', renderDigestVault);

  const digForm = document.getElementById('addDigestForm');
  document.getElementById('btnToggleDigestForm').addEventListener('click', () => {
    if (APP.edit.libDigestId) cancelLibDigestEdit();
    digForm.classList.toggle('hidden');
  });
  document.getElementById('btnCancelDigestForm').addEventListener('click', () => {
    cancelLibDigestEdit();
    digForm.classList.add('hidden');
  });
  document.getElementById('btnCancelLibDigEdit').addEventListener('click', cancelLibDigestEdit);

  digForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('addDigTitle').value.trim();
    if (!title) return;
    const editingId = APP.edit.libDigestId;
    await saveDigestRecord({
      title,
      grNumber: document.getElementById('addDigGR').value.trim(),
      date: document.getElementById('addDigDate').value.trim(),
      ponente: document.getElementById('addDigPonente').value.trim(),
      subjectId: document.getElementById('addDigSubject').value,
      facts: document.getElementById('addDigFacts').value.trim(),
      issue: document.getElementById('addDigIssue').value.trim(),
      ruling: document.getElementById('addDigRuling').value.trim(),
      doctrine: document.getElementById('addDigDoctrine').value.trim()
    }, editingId);
    cancelLibDigestEdit();
    digForm.classList.add('hidden');
    showToast(editingId ? 'Digest updated.' : 'Case digest saved privately on your iPad.');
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

  /* ---------- Master Vault: Questions CRUD & Bulk Import ---------- */
  const syncAddQFields = () => {
    const t = document.getElementById('addQType').value;
    document.getElementById('addQChoicesWrap').classList.toggle('hidden', t !== 'mcq');
    document.getElementById('addQAcceptedWrap').classList.toggle('hidden', t !== 'identification');
    document.getElementById('addQDoctrineWrap').classList.toggle('hidden', t !== 'bar_essay');
  };
  document.getElementById('addQType').addEventListener('change', syncAddQFields);
  syncAddQFields();
  document.getElementById('btnCancelQEdit').addEventListener('click', cancelQuestionEdit);

  document.getElementById('addQuestionForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const type = document.getElementById('addQType').value;
    const subjectId = document.getElementById('addQSubject').value;
    const topic = document.getElementById('addQTopic').value.trim();
    const difficulty = document.getElementById('addQDifficulty').value;
    const prompt = document.getElementById('addQPrompt').value.trim();
    const reference = document.getElementById('addQReference').value.trim();

    const editingId = APP.edit.questionId;
    const newQ = {
      id: editingId || `CUST-Q-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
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

    if (editingId) {
      const idx = APP.state.customQuestions.findIndex((x) => x.id === editingId);
      if (idx >= 0) APP.state.customQuestions[idx] = { ...newQ, isCustom: true };
      else APP.state.editedQuestions[editingId] = newQ;
    } else {
      APP.state.customQuestions.unshift({ ...newQ, isCustom: true });
    }

    await saveState();
    cancelQuestionEdit();
    renderAll();
    showToast(editingId ? 'Question updated.' : 'Question saved to Master Vault.');
  });

  document.getElementById('bulkQType').addEventListener('change', updateBulkQuestionHelp);
  updateBulkQuestionHelp();
  document.getElementById('btnBulkQClear').addEventListener('click', () => {
    document.getElementById('bulkQTextarea').value = '';
  });
  document.getElementById('btnBulkQExample').addEventListener('click', () => {
    const type = document.getElementById('bulkQType').value;
    const subj = document.getElementById('bulkQSubject').value || getDefaultSubjectCode();
    const examples = {
      mcq: 'Which court has exclusive original jurisdiction over probate where gross estate exceeds PHP 2M? | MTC | RTC | Sandiganbayan | CA | B | Jurisdiction | BP 129 as amended by RA 11576',
      identification: 'What writ is issued to seize property at the start of an action as security for judgment? | preliminary attachment, writ of preliminary attachment | Provisional Remedies | Rule 57',
      bar_essay: 'X filed a petition for probate of a holographic will without witnesses. Y opposed. Should probate be allowed? | Yes. Under Art. 810 of the Civil Code, a holographic will need not be witnessed if entirely written, dated, and signed by the testator. | Succession | Civil Code, Art. 810',
      json: JSON.stringify([
        {
          type: 'mcq',
          subjectId: subj,
          topic: 'Obligations',
          difficulty: 'medium',
          prompt: 'Which is NOT a source of obligation under Art. 1157?',
          choices: ['Law', 'Contracts', 'Moral duty', 'Quasi-delicts'],
          correctAnswer: 'Moral duty',
          reference: 'Civil Code, Art. 1157'
        }
      ], null, 2)
    };
    document.getElementById('bulkQTextarea').value = examples[type] || examples.mcq;
  });

  document.getElementById('bulkQuestionsForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const type = document.getElementById('bulkQType').value;
    const subj = document.getElementById('bulkQSubject').value || getDefaultSubjectCode();
    const raw = document.getElementById('bulkQTextarea').value.trim();
    if (!raw) {
      showToast('Paste questions into the bulk box first.');
      return;
    }

    const imported = [];
    const letterMap = { A: 0, B: 1, C: 2, D: 3, E: 4 };

    if (type === 'json') {
      try {
        const arr = JSON.parse(raw);
        if (!Array.isArray(arr)) throw new Error('JSON must be an array');
        arr.forEach((item, i) => {
          if (!item || !item.prompt) return;
          imported.push({
            id: `CUST-Q-${Date.now()}-${i}`,
            subjectId: item.subjectId || subj,
            topic: item.topic || 'General',
            type: item.type || 'mcq',
            difficulty: item.difficulty || 'medium',
            prompt: String(item.prompt).trim(),
            choices: Array.isArray(item.choices) ? item.choices : undefined,
            correctAnswer: item.correctAnswer,
            acceptedAnswers: Array.isArray(item.acceptedAnswers) ? item.acceptedAnswers : undefined,
            suggestedDoctrine: item.suggestedDoctrine,
            reference: item.reference || '',
            isCustom: true
          });
        });
      } catch {
        showToast('Invalid JSON format. Check brackets and quotes.');
        return;
      }
    } else {
      const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      lines.forEach((line, i) => {
        const parts = line.split('|').map((p) => p.trim());
        if (type === 'mcq' && parts.length >= 6) {
          const choices = [parts[1], parts[2], parts[3], parts[4]].filter(Boolean);
          const ansRaw = parts[5];
          const idx = letterMap[ansRaw.toUpperCase()];
          const correctAnswer = idx !== undefined && choices[idx] ? choices[idx] : ansRaw;
          imported.push({
            id: `CUST-Q-${Date.now()}-${i}`,
            subjectId: subj,
            topic: parts[6] || 'General',
            type: 'mcq',
            difficulty: 'medium',
            prompt: parts[0],
            choices,
            correctAnswer,
            reference: parts[7] || '',
            coinReward: APP.config.rewards.mcqCorrect || 10,
            isCustom: true
          });
        } else if (type === 'identification' && parts.length >= 2) {
          const accepted = parts[1].split(',').map((s) => s.trim()).filter(Boolean);
          if (!accepted.length) return;
          imported.push({
            id: `CUST-Q-${Date.now()}-${i}`,
            subjectId: subj,
            topic: parts[2] || 'General',
            type: 'identification',
            difficulty: 'medium',
            prompt: parts[0],
            acceptedAnswers: accepted,
            reference: parts[3] || '',
            coinReward: APP.config.rewards.identificationCorrect || 20,
            isCustom: true
          });
        } else if (type === 'bar_essay' && parts.length >= 2) {
          imported.push({
            id: `CUST-Q-${Date.now()}-${i}`,
            subjectId: subj,
            topic: parts[2] || 'General',
            type: 'bar_essay',
            difficulty: 'hard',
            prompt: parts[0],
            suggestedDoctrine: parts[1],
            reference: parts[3] || '',
            coinReward: APP.config.rewards.barEssayCompleted || 75,
            isCustom: true
          });
        }
      });
    }

    if (!imported.length) {
      showToast('No valid lines matched the selected format.');
      return;
    }

    APP.state.customQuestions = [...imported, ...APP.state.customQuestions];
    await saveState();
    document.getElementById('bulkQTextarea').value = '';
    renderAll();
    showToast(`Imported ${imported.length} question${imported.length === 1 ? '' : 's'} into Master Vault.`);
  });

  document.getElementById('mvQSearch').addEventListener('input', renderMasterQuestionsList);
  document.getElementById('mvQSubjFilter').addEventListener('change', renderMasterQuestionsList);
  document.getElementById('mvQTypeFilter').addEventListener('change', renderMasterQuestionsList);
  document.getElementById('btnClearStarterQuestions').addEventListener('click', () => clearStarters('questions'));

  /* ---------- Master Vault: Digests & Notes CRUD & Bulk Import ---------- */
  document.getElementById('btnCancelMvDigEdit').addEventListener('click', cancelMvDigestEdit);
  document.getElementById('mvDigestForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = document.getElementById('mvDigTitle').value.trim();
    if (!title) return;
    const editingId = APP.edit.mvDigestId;
    await saveDigestRecord({
      title,
      grNumber: document.getElementById('mvDigGR').value.trim(),
      date: document.getElementById('mvDigDate').value.trim(),
      ponente: document.getElementById('mvDigPonente').value.trim(),
      subjectId: document.getElementById('mvDigSubject').value,
      facts: document.getElementById('mvDigFacts').value.trim(),
      issue: document.getElementById('mvDigIssue').value.trim(),
      ruling: document.getElementById('mvDigRuling').value.trim(),
      doctrine: document.getElementById('mvDigDoctrine').value.trim()
    }, editingId);
    cancelMvDigestEdit();
    showToast(editingId ? 'Digest / note updated.' : 'Digest / note saved to Master Vault.');
  });

  document.getElementById('bulkDigFormat').addEventListener('change', updateBulkDigestHelp);
  updateBulkDigestHelp();
  document.getElementById('btnBulkDigClear').addEventListener('click', () => {
    document.getElementById('bulkDigTextarea').value = '';
  });
  document.getElementById('btnBulkDigExample').addEventListener('click', () => {
    const fmt = document.getElementById('bulkDigFormat').value;
    if (fmt === 'blocks') {
      document.getElementById('bulkDigTextarea').value =
        'Rule 57 — Preliminary Attachment\nGR: Rules of Court, Rule 57\nFacts: Issued at commencement of action or any time before entry of judgment.\nDoctrine: Requires affidavit and bond to secure satisfaction of judgment.\n---\nChi Ming Tsoi v. CA\nGR: G.R. No. 119190\nDoctrine: Prolonged refusal to consummate marriage may constitute psychological incapacity.';
    } else {
      document.getElementById('bulkDigTextarea').value =
        'Rule 57 — Preliminary Attachment | Provisional remedy seizing property as security for judgment | Requires affidavit and bond | Rule 57, Sec. 1\nRepublic v. Molina | Guidelines on Art. 36 psychological incapacity | Modified by Tan-Andal v. Andal (2021) | G.R. No. 108763';
    }
  });

  document.getElementById('bulkDigestsForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const fmt = document.getElementById('bulkDigFormat').value;
    const subj = document.getElementById('bulkDigSubject').value || 'NOTE';
    const raw = document.getElementById('bulkDigTextarea').value.trim();
    if (!raw) {
      showToast('Paste notes or digests into the bulk box first.');
      return;
    }

    const added = [];
    if (fmt === 'blocks') {
      const blocks = raw.split(/\n\s*---\s*\n/).map((b) => b.trim()).filter(Boolean);
      blocks.forEach((block, idx) => {
        const lines = block.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
        if (!lines.length) return;
        const note = {
          id: `CUST-DIG-${Date.now()}-${idx}`,
          title: lines[0].replace(/^Title:\s*/i, ''),
          subjectId: subj,
          grNumber: '',
          date: '',
          ponente: '',
          facts: '',
          issue: '',
          ruling: '',
          doctrine: '',
          isCustom: true
        };
        const loose = [];
        for (let i = 1; i < lines.length; i++) {
          const l = lines[i];
          if (/^GR:/i.test(l)) note.grNumber = l.replace(/^GR:\s*/i, '');
          else if (/^Date:/i.test(l)) note.date = l.replace(/^Date:\s*/i, '');
          else if (/^Ponente:/i.test(l)) note.ponente = l.replace(/^Ponente:\s*/i, '');
          else if (/^Facts?:/i.test(l)) note.facts = l.replace(/^Facts?:\s*/i, '');
          else if (/^Issue:/i.test(l)) note.issue = l.replace(/^Issue:\s*/i, '');
          else if (/^Ruling:/i.test(l)) note.ruling = l.replace(/^Ruling:\s*/i, '');
          else if (/^Doctrine:/i.test(l)) note.doctrine = l.replace(/^Doctrine:\s*/i, '');
          else loose.push(l);
        }
        if (loose.length) {
          note.facts = note.facts ? `${note.facts}\n${loose.join('\n')}` : loose.join('\n');
        }
        added.push(note);
      });
    } else {
      const lines = raw.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
      lines.forEach((line, idx) => {
        const parts = line.split('|').map((p) => p.trim());
        if (!parts[0]) return;
        added.push({
          id: `CUST-DIG-${Date.now()}-${idx}`,
          title: parts[0],
          facts: parts[1] || '',
          doctrine: parts[2] || '',
          grNumber: parts[3] || '',
          date: '',
          ponente: '',
          issue: '',
          ruling: '',
          subjectId: subj,
          isCustom: true
        });
      });
    }

    if (!added.length) {
      showToast('No valid notes found.');
      return;
    }
    APP.state.customDigests = [...added, ...APP.state.customDigests];
    APP.library.activeDigestId = added[0].id;
    await saveState();
    document.getElementById('bulkDigTextarea').value = '';
    renderAll();
    showToast(`Imported ${added.length} digest${added.length === 1 ? '' : 's'} / note${added.length === 1 ? '' : 's'}.`);
  });

  document.getElementById('mvDigSearch').addEventListener('input', renderMasterDigestsList);
  document.getElementById('mvDigSubjFilter').addEventListener('change', renderMasterDigestsList);
  document.getElementById('btnClearStarterDigests').addEventListener('click', () => clearStarters('digests'));

  /* ---------- Master Vault: Flashcards CRUD & Bulk Import ---------- */
  document.getElementById('btnCancelFcEdit').addEventListener('click', cancelFlashcardEdit);
  document.getElementById('addFlashcardForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const subjectId = document.getElementById('addFcSubject').value;
    const front = document.getElementById('addFcFront').value.trim();
    const back = document.getElementById('addFcBack').value.trim();
    const citation = document.getElementById('addFcCitation').value.trim();
    if (!front || !back) return;

    const editingId = APP.edit.flashcardId;
    const record = {
      id: editingId || `CUST-FC-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
      subjectId,
      front,
      back,
      citation
    };

    if (editingId) {
      const idx = APP.state.customFlashcards.findIndex((c) => c.id === editingId);
      if (idx >= 0) APP.state.customFlashcards[idx] = { ...record, isCustom: true };
      else APP.state.editedFlashcards[editingId] = record;
    } else {
      APP.state.customFlashcards.unshift({ ...record, isCustom: true });
    }

    await saveState();
    cancelFlashcardEdit();
    loadFlashcardDeck(false);
    renderAll();
    showToast(editingId ? 'Flashcard updated.' : 'Flashcard saved to Master Vault.');
  });

  document.getElementById('btnBulkFcClear').addEventListener('click', () => {
    document.getElementById('bulkFcTextarea').value = '';
  });
  document.getElementById('btnBulkFcExample').addEventListener('click', () => {
    document.getElementById('bulkFcTextarea').value =
      'Prescriptive period for actions upon a written contract | 10 years | Civil Code, Art. 1144\nPrescriptive period for quasi-delicts | 4 years | Civil Code, Art. 1146';
  });
  document.getElementById('bulkFlashcardsForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const subj = document.getElementById('bulkFcSubject').value || getDefaultSubjectCode();
    const lines = document.getElementById('bulkFcTextarea').value.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const added = [];
    lines.forEach((line, idx) => {
      const parts = line.split('|').map((p) => p.trim());
      if (parts.length < 2 || !parts[0] || !parts[1]) return;
      added.push({
        id: `CUST-FC-${Date.now()}-${idx}`,
        subjectId: subj,
        front: parts[0],
        back: parts[1],
        citation: parts[2] || '',
        isCustom: true
      });
    });
    if (!added.length) {
      showToast('Use Front | Back | Citation (optional), one card per line.');
      return;
    }
    APP.state.customFlashcards = [...added, ...APP.state.customFlashcards];
    await saveState();
    document.getElementById('bulkFcTextarea').value = '';
    loadFlashcardDeck(false);
    renderAll();
    showToast(`Imported ${added.length} flashcard${added.length === 1 ? '' : 's'}.`);
  });

  document.getElementById('mvFcSearch').addEventListener('input', renderMasterFlashcardsList);
  document.getElementById('mvFcSubjFilter').addEventListener('change', renderMasterFlashcardsList);
  document.getElementById('btnClearStarterFlashcards').addEventListener('click', () => clearStarters('flashcards'));

  /* ---------- Master Vault: Barracks Words CRUD & Bulk Import ---------- */
  document.getElementById('btnCancelMvRwEdit').addEventListener('click', cancelMvRaidEdit);
  document.getElementById('mvRaidForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = document.getElementById('mvRwText').value.trim();
    if (!text) return;
    const editingId = APP.edit.mvRaidWordId;
    const record = buildRaidWordObject(
      text,
      document.getElementById('mvRwSubject').value,
      document.getElementById('mvRwDiff').value,
      document.getElementById('mvRwDamage').value,
      document.getElementById('mvRwCrit').value,
      editingId
    );
    await saveRaidWordRecord(record, editingId);
    cancelMvRaidEdit();
    showToast(editingId ? 'Barracks phrase updated.' : 'Barracks phrase saved.');
  });

  document.getElementById('btnMvBulkRwClear').addEventListener('click', () => {
    document.getElementById('mvBulkRwTextarea').value = '';
  });
  document.getElementById('btnMvBulkRwExample').addEventListener('click', () => {
    const subj = document.getElementById('mvBulkRwSubject').value || getDefaultSubjectCode();
    document.getElementById('mvBulkRwTextarea').value =
      `dura lex sed lex\nignorantia legis non excusat | ${subj} | medium\nwrit of preliminary injunction | ${subj} | hard`;
  });
  document.getElementById('mvBulkRaidForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const count = await importBulkRaidLines(
      document.getElementById('mvBulkRwTextarea').value,
      document.getElementById('mvBulkRwSubject').value,
      document.getElementById('mvBulkRwDiff').value
    );
    if (count > 0) document.getElementById('mvBulkRwTextarea').value = '';
  });

  document.getElementById('mvRwSearch').addEventListener('input', renderMasterRaidWordsList);
  document.getElementById('mvRwSubjFilter').addEventListener('change', renderMasterRaidWordsList);
  document.getElementById('mvRwDiffFilter').addEventListener('change', renderMasterRaidWordsList);
  document.getElementById('btnMvClearStarterRaid').addEventListener('click', () => clearStarters('raidwords'));

  /* ---------- Master Vault: Subjects & Starter Controls ---------- */
  document.getElementById('btnCancelSubjEdit').addEventListener('click', cancelSubjectEdit);
  document.getElementById('mvSubjectForm').addEventListener('submit', async (e) => {
    e.preventDefault();
    const ok = await saveSubjectEntry({
      id: document.getElementById('mvSubjCode').value,
      name: document.getElementById('mvSubjName').value,
      colorHex: document.getElementById('mvSubjColor').value,
      weightPercent: document.getElementById('mvSubjWeight').value,
      examDate: document.getElementById('mvSubjExamDate').value,
      session: document.getElementById('mvSubjSession').value.trim()
    }, APP.edit.subjectId);
    if (ok) cancelSubjectEdit();
  });

  document.getElementById('btnWipeSampleDigests').addEventListener('click', () => clearStarters('digests'));
  document.getElementById('btnWipeStarterRaid').addEventListener('click', () => clearStarters('raidwords'));
  document.getElementById('btnWipeStarterQuestions').addEventListener('click', () => clearStarters('questions'));
  document.getElementById('btnWipeStarterFlashcards').addEventListener('click', () => clearStarters('flashcards'));
  document.getElementById('btnWipeAllStarters').addEventListener('click', () => clearStarters('all'));
  document.getElementById('btnRestoreAllDefaults').addEventListener('click', restoreBuiltInDefaults);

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
