/* JurisKeep — Ancient Multi-Armed Demon Lord Barracks Canvas Engine (v7)
 * Procedural 8-armed Ancient Demon Lord vs. marching PNG mob waves
 * Features: Keystroke Arcane Bolts, Obsidian Ground Spikes, Hellfire Volley,
 * Abyssal Void Laser, Lifesteal Soul Wisps, Endless Siege, Zen Mode & Web Audio SFX.
 * Includes offscreen sprite downscaling & Safari-safe hit flashes for smooth iPad 60 FPS.
 */

(function initAncientDemonLordBarracks() {
  const VIRTUAL_W = 960;
  const VIRTUAL_H = 360;
  const FLOOR_Y = 308;
  const DEMON_X = 148;
  const DEMON_BASE_Y = 200;
  const MELEE_STOP_X = 252;

  const TIER_WAVE_CONFIG = {
    skirmish: {
      id: 'skirmish',
      label: 'Skirmish Siege',
      subtitle: 'Vanguard Wave',
      totalMobs: 6,
      maxConcurrent: 3,
      spawnInterval: 2.35,
      mobSpeedScale: 0.92,
      mobHpScale: 0.85,
      mobDmgScale: 0.85,
      difficulties: ['easy', 'medium'],
      rewardKey: 'raidWinSkirmish',
      isEndless: false,
      roster: ['minion', 'minion', 'knight'],
      hasFinalBoss: false
    },
    standard: {
      id: 'standard',
      label: 'Standard Siege',
      subtitle: 'Crusader Assault',
      totalMobs: 9,
      maxConcurrent: 4,
      spawnInterval: 2.1,
      mobSpeedScale: 1.0,
      mobHpScale: 1.05,
      mobDmgScale: 1.0,
      difficulties: ['easy', 'medium', 'hard'],
      rewardKey: 'raidWinStandard',
      isEndless: false,
      roster: ['minion', 'knight', 'knight', 'darkknight'],
      hasFinalBoss: false
    },
    boss: {
      id: 'boss',
      label: 'Boss Siege',
      subtitle: 'Grand Inquisition',
      totalMobs: 11,
      maxConcurrent: 4,
      spawnInterval: 1.95,
      mobSpeedScale: 1.06,
      mobHpScale: 1.18,
      mobDmgScale: 1.1,
      difficulties: ['medium', 'hard', 'boss'],
      rewardKey: 'raidWinBoss',
      isEndless: false,
      roster: ['knight', 'darkknight', 'darkknight', 'minion'],
      hasFinalBoss: true
    },
    endless: {
      id: 'endless',
      label: 'Endless Siege',
      subtitle: 'Infinite Crusade',
      totalMobs: 7,
      maxConcurrent: 5,
      spawnInterval: 1.95,
      mobSpeedScale: 1.0,
      mobHpScale: 1.0,
      mobDmgScale: 0.95,
      difficulties: ['easy', 'medium', 'hard', 'boss'],
      rewardKey: null,
      isEndless: true,
      roster: ['minion', 'knight', 'darkknight'],
      hasFinalBoss: true
    }
  };

  const MOB_SPECS = {
    minion: {
      name: 'Goblin Clerk',
      prefix: 'enemy_minion',
      emoji: '👺',
      flipX: false,
      baseHp: 40,
      speed: 54,
      damage: 7,
      attackCd: 2.2,
      size: 76,
      bobAmp: 7,
      bobFreq: 9.0,
      isBoss: false
    },
    knight: {
      name: 'Juris Knight',
      prefix: 'knight',
      emoji: '⚔',
      flipX: true,
      baseHp: 64,
      speed: 44,
      damage: 10,
      attackCd: 2.0,
      size: 92,
      bobAmp: 6,
      bobFreq: 7.4,
      isBoss: false
    },
    darkknight: {
      name: 'Dark Champion',
      prefix: 'enemy_darkknight',
      emoji: '🛡️',
      flipX: false,
      baseHp: 90,
      speed: 37,
      damage: 13,
      attackCd: 2.1,
      size: 98,
      bobAmp: 5,
      bobFreq: 6.4,
      isBoss: false
    },
    warlord: {
      name: 'Inquisition Warlord',
      prefix: 'boss_demonlord',
      emoji: '👹',
      flipX: false,
      baseHp: 210,
      speed: 28,
      damage: 18,
      attackCd: 2.25,
      size: 134,
      bobAmp: 5,
      bobFreq: 5.0,
      isBoss: true
    }
  };

  // 8 articulated ancient arms: 4 shadow rear arms, 4 armored foreground arms
  const ARM_SLOTS = [
    { side: -1, sx: -18, sy: -44, len1: 42, len2: 46, restAng: -2.25, phase: 0.0, back: true },
    { side: -1, sx: -24, sy: -22, len1: 46, len2: 48, restAng: -2.72, phase: 1.1, back: true },
    { side: -1, sx: -24, sy:  2,  len1: 46, len2: 46, restAng:  2.92, phase: 2.2, back: true },
    { side: -1, sx: -18, sy: 24,  len1: 42, len2: 44, restAng:  2.42, phase: 3.3, back: true },
    { side:  1, sx:  20, sy: -44, len1: 46, len2: 50, restAng: -0.92, phase: 0.5, back: false },
    { side:  1, sx:  28, sy: -20, len1: 50, len2: 54, restAng: -0.42, phase: 1.7, back: false },
    { side:  1, sx:  28, sy:  4,  len1: 50, len2: 52, restAng:  0.12, phase: 2.9, back: false },
    { side:  1, sx:  20, sy: 26,  len1: 46, len2: 48, restAng:  0.62, phase: 4.1, back: false }
  ];

  const ARENA = {
    canvas: null,
    ctx: null,
    rafId: null,
    lastTs: 0,
    time: 0,
    sfxEnabled: true,
    zenMode: false,
    audioCtx: null,
    images: {},
    sprites: {},
    bgImage: null,
    bgCanvas: null,
    mobs: [],
    projectiles: [],
    spikes: [],
    lasers: [],
    rings: [],
    particles: [],
    floats: [],
    wisps: [],
    spawnQueue: [],
    spawnTimer: 0,
    passiveTimer: 0,
    totalWaveMobs: 0,
    mobsDefeatedInWave: 0,
    totalKills: 0,
    spellRotation: 0,
    shakeMag: 0,
    shakeTime: 0,
    hitstop: 0,
    hurtFlash: 0,
    healFlash: 0,
    demon: {
      x: DEMON_X,
      y: DEMON_BASE_Y,
      recoil: 0,
      castType: 'idle',
      castTimer: 0,
      castDuration: 0.48,
      eyeFlare: 0,
      haloAngle: 0,
      armKick: [0, 0, 0, 0, 0, 0, 0, 0],
      nextKickArm: 4
    }
  };

  /* ---------- Scoped CSS for the Canvas Arena ---------- */
  function injectArenaStyles() {
    if (document.getElementById('barracksCanvasStyles')) return;
    const style = document.createElement('style');
    style.id = 'barracksCanvasStyles';
    style.textContent = `
      .raid-canvas-stage {
        position: relative;
        width: 100%;
        border-radius: 10px;
        border: 1px solid var(--border-gold);
        background: #080b12;
        overflow: hidden;
        margin-bottom: 14px;
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.55);
      }
      .raid-canvas-el {
        display: block;
        width: 100%;
        height: auto;
        aspect-ratio: 960 / 360;
        background: #080b12;
        cursor: text;
      }
      .raid-canvas-hud {
        position: absolute;
        top: 10px;
        left: 12px;
        right: 12px;
        display: grid;
        grid-template-columns: 1fr auto 1fr;
        align-items: start;
        gap: 10px;
        pointer-events: none;
        z-index: 4;
      }
      .arena-hud-box {
        background: rgba(9, 13, 21, 0.78);
        backdrop-filter: blur(6px);
        border: 1px solid rgba(255, 255, 255, 0.12);
        border-radius: 8px;
        padding: 7px 10px;
        max-width: 245px;
      }
      .arena-hud-box.right {
        justify-self: end;
        text-align: right;
      }
      .arena-hud-title {
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        font-family: var(--font-serif);
        font-size: 0.72rem;
        letter-spacing: 0.08em;
        color: var(--gold-bright);
        margin-bottom: 4px;
      }
      .arena-hud-bar {
        width: 100%;
        height: 8px;
        background: rgba(5, 8, 14, 0.92);
        border: 1px solid rgba(255, 255, 255, 0.14);
        border-radius: 999px;
        overflow: hidden;
      }
      .arena-hud-fill-demon {
        height: 100%;
        background: linear-gradient(90deg, #991b1b, #ef4444, #d4a656);
        transition: width 0.2s ease;
      }
      .arena-hud-fill-wave {
        height: 100%;
        background: linear-gradient(90deg, #d4a656, #fde68a);
        transition: width 0.25s ease;
      }
      .arena-hud-sub {
        margin-top: 3px;
        font-family: var(--font-mono);
        font-size: 0.69rem;
        color: #cbd5e1;
      }
      .arena-banner-pill {
        background: rgba(9, 13, 21, 0.8);
        backdrop-filter: blur(6px);
        border: 1px solid rgba(212, 166, 86, 0.44);
        border-radius: 999px;
        padding: 5px 14px;
        font-size: 0.78rem;
        font-weight: 700;
        color: #fde68a;
        text-align: center;
        text-shadow: 0 2px 6px rgba(0, 0, 0, 0.9);
        max-width: 390px;
      }
      .arena-spell-legend {
        position: absolute;
        bottom: 8px;
        left: 12px;
        right: 12px;
        display: flex;
        justify-content: space-between;
        align-items: center;
        gap: 8px;
        pointer-events: none;
        z-index: 4;
        font-size: 0.7rem;
        color: rgba(226, 232, 240, 0.88);
        text-shadow: 0 1px 4px rgba(0, 0, 0, 0.95);
      }
      .arena-spell-legend span {
        background: rgba(9, 13, 21, 0.7);
        border: 1px solid rgba(255, 255, 255, 0.08);
        border-radius: 5px;
        padding: 2px 7px;
      }
      .arena-header-actions {
        display: flex;
        align-items: center;
        gap: 6px;
        flex-wrap: wrap;
      }
      @media (max-width: 720px) {
        .raid-canvas-hud {
          position: static;
          grid-template-columns: 1fr 1fr;
          padding: 8px 10px;
          background: rgba(9, 13, 21, 0.92);
          border-bottom: 1px solid rgba(255, 255, 255, 0.08);
        }
        .arena-banner-pill {
          grid-column: 1 / -1;
          order: 3;
          justify-self: center;
          max-width: 100%;
        }
        .arena-hud-box {
          max-width: none;
        }
        .arena-spell-legend {
          display: none;
        }
      }
    `;
    document.head.appendChild(style);
  }

  /* ---------- Web Audio Zero-Asset Synth SFX ---------- */
  function ensureAudio() {
    if (!ARENA.sfxEnabled) return null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ARENA.audioCtx) ARENA.audioCtx = new AC();
      if (ARENA.audioCtx.state === 'suspended') ARENA.audioCtx.resume();
      return ARENA.audioCtx;
    } catch {
      return null;
    }
  }

  function playSfx(kind) {
    const ctx = ensureAudio();
    if (!ctx) return;
    const now = ctx.currentTime;
    try {
      if (kind === 'key') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(520 + Math.random() * 140, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.045);
        gain.gain.setValueAtTime(0.055, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.055);
      } else if (kind === 'spikes') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(165, now);
        osc.frequency.exponentialRampToValueAtTime(48, now + 0.24);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.25);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.26);
      } else if (kind === 'fireball') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(82, now + 0.28);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.31);
      } else if (kind === 'laser') {
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        osc1.type = 'sawtooth';
        osc2.type = 'square';
        osc1.frequency.setValueAtTime(110, now);
        osc1.frequency.exponentialRampToValueAtTime(640, now + 0.14);
        osc1.frequency.exponentialRampToValueAtTime(72, now + 0.54);
        osc2.frequency.setValueAtTime(220, now);
        osc2.frequency.exponentialRampToValueAtTime(108, now + 0.54);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.56);
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);
        osc1.start(now);
        osc2.start(now);
        osc1.stop(now + 0.57);
        osc2.stop(now + 0.57);
      } else if (kind === 'hurt') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(135, now);
        osc.frequency.exponentialRampToValueAtTime(46, now + 0.18);
        gain.gain.setValueAtTime(0.1, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.2);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.21);
      } else if (kind === 'kill') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(440, now);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.14);
        gain.gain.setValueAtTime(0.075, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.17);
      } else if (kind === 'phase') {
        [330, 440, 660].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * 0.07);
          gain.gain.setValueAtTime(0.09, now + idx * 0.07);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.07 + 0.22);
          osc.connect(gain).connect(ctx.destination);
          osc.start(now + idx * 0.07);
          osc.stop(now + idx * 0.07 + 0.24);
        });
      }
    } catch {
      // Ignore audio errors on restricted devices
    }
  }

  /* ---------- Preload & Offscreen-Cache Uploaded Sprites for 60 FPS on iPad ---------- */
  function bakeSpriteThumbnail(img, maxDim = 256) {
    try {
      const nw = img.naturalWidth;
      const nh = img.naturalHeight;
      if (!nw || !nh) return null;
      const scale = Math.min(1, maxDim / Math.max(nw, nh));
      const w = Math.max(1, Math.round(nw * scale));
      const h = Math.max(1, Math.round(nh * scale));
      const off = document.createElement('canvas');
      off.width = w;
      off.height = h;
      const octx = off.getContext('2d');
      octx.drawImage(img, 0, 0, w, h);
      return off;
    } catch {
      return img;
    }
  }

  function bakeBackgroundCanvas(img) {
    try {
      const nw = img.naturalWidth;
      const nh = img.naturalHeight;
      if (!nw || !nh) return null;
      const off = document.createElement('canvas');
      off.width = VIRTUAL_W;
      off.height = VIRTUAL_H;
      const octx = off.getContext('2d');
      const scale = Math.max(VIRTUAL_W / nw, VIRTUAL_H / nh);
      const dw = nw * scale;
      const dh = nh * scale;
      octx.drawImage(img, (VIRTUAL_W - dw) / 2, (VIRTUAL_H - dh) / 2, dw, dh);
      return off;
    } catch {
      return null;
    }
  }

  function preloadArenaSprites() {
    const loadImg = (key, src) => {
      if (ARENA.images[key]) return;
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => {
        ARENA.sprites[key] = bakeSpriteThumbnail(img, 256);
      };
      img.src = src;
      ARENA.images[key] = img;
    };

    if (!ARENA.bgImage) {
      const bg = new Image();
      bg.decoding = 'async';
      bg.onload = () => {
        ARENA.bgCanvas = bakeBackgroundCanvas(bg);
      };
      bg.src = './sprites/bg_raid_arena.jpeg';
      ARENA.bgImage = bg;
    }

    Object.values(MOB_SPECS).forEach((spec) => {
      ['idle', 'hit', 'attack', 'defeat'].forEach((pose) => {
        const key = `${spec.prefix}_${pose}`;
        loadImg(key, `./sprites/${key}.png`);
      });
    });
  }

  /* ---------- Upgrade Barracks Setup Cards & Arena Stage DOM ---------- */
  function upgradeBarracksDom() {
    injectArenaStyles();
    preloadArenaSprites();

    const setupHeader = document.querySelector('#raidSetupCard .card-header p');
    if (setupHeader) {
      setupHeader.textContent =
        'Command the 8-Armed Ancient Demon Lord against marching PNG mob waves. Every keystroke fires Arcane Bolts; completed phrases unleash Ground Spikes, Hellfire Fireballs, and Abyssal Void Lasers with Lifesteal.';
    }

    const tierCards = document.querySelectorAll('#raidSetupCard .raid-tier-card');
    const copyMap = [
      {
        title: 'Skirmish — Vanguard Wave',
        desc: '6 marching mobs (Goblin Clerks & Foot Knights) · Spikes, Fireballs & Lasers · Lifesteal active',
        btn: 'Launch Skirmish'
      },
      {
        title: 'Standard — Crusader Assault',
        desc: '9 marching mobs (Knights & Dark Champions) · Harder maxims · Full ancient spell arsenal',
        btn: 'Unleash Demon Lord'
      },
      {
        title: 'Boss — Grand Inquisition',
        desc: '11-mob siege ending with a Giant Warlord Boss · Heavy codal phrases · Spikes, Fireballs & Lasers',
        btn: 'Defend the Throne'
      },
      {
        title: 'Endless — Infinite Crusade',
        desc: 'Unending scaling waves & Warlord mini-bosses · +25 Gold per Phase · +3 Gold per cast · Lifesteal survival',
        btn: 'Enter Endless Siege'
      }
    ];
    tierCards.forEach((card, i) => {
      const info = copyMap[i];
      if (!info) return;
      const h4 = card.querySelector('h4');
      const p = card.querySelector('p');
      const b = card.querySelector('[data-start-raid]');
      if (h4) h4.textContent = info.title;
      if (p) p.textContent = info.desc;
      if (b) b.textContent = info.btn;
    });

    const retreatBtn = document.getElementById('btnRetreatRaid');
    if (retreatBtn && !document.getElementById('btnToggleRaidSfx')) {
      const wrap = document.createElement('div');
      wrap.className = 'arena-header-actions';
      retreatBtn.parentNode.insertBefore(wrap, retreatBtn);

      const sfxBtn = document.createElement('button');
      sfxBtn.type = 'button';
      sfxBtn.id = 'btnToggleRaidSfx';
      sfxBtn.className = 'btn btn-surface btn-xs';
      sfxBtn.textContent = '🔊 SFX: ON';
      sfxBtn.addEventListener('click', () => {
        ARENA.sfxEnabled = !ARENA.sfxEnabled;
        sfxBtn.textContent = ARENA.sfxEnabled ? '🔊 SFX: ON' : '🔇 SFX: OFF';
        sfxBtn.className = `btn btn-xs ${ARENA.sfxEnabled ? 'btn-surface' : 'btn-ghost'}`;
        if (ARENA.sfxEnabled) playSfx('key');
      });

      const zenBtn = document.createElement('button');
      zenBtn.type = 'button';
      zenBtn.id = 'btnToggleRaidZen';
      zenBtn.className = 'btn btn-ghost btn-xs';
      zenBtn.title = 'Practice typing with full Demon Lord spells and zero damage taken';
      zenBtn.textContent = '🛡 Zen: OFF';
      zenBtn.addEventListener('click', () => {
        ARENA.zenMode = !ARENA.zenMode;
        zenBtn.textContent = ARENA.zenMode ? '🛡 Zen: ON' : '🛡 Zen: OFF';
        zenBtn.className = `btn btn-xs ${ARENA.zenMode ? 'btn-gold' : 'btn-ghost'}`;
        showToast(ARENA.zenMode ? 'Zen Mode ON — Demon Lord takes no damage.' : 'Zen Mode OFF — Mobs deal normal damage.');
      });

      wrap.appendChild(sfxBtn);
      wrap.appendChild(zenBtn);
      wrap.appendChild(retreatBtn);
    }

    const stage = document.getElementById('raidStage');
    if (stage && !document.getElementById('raidBattleCanvas')) {
      stage.className = 'raid-canvas-stage';
      stage.innerHTML = `
        <div class="raid-canvas-hud">
          <div class="arena-hud-box">
            <div class="arena-hud-title">
              <span>ANCIENT DEMON LORD</span>
              <span id="demonHpValue">120 / 120</span>
            </div>
            <div class="arena-hud-bar">
              <div id="demonHpFill" class="arena-hud-fill-demon" style="width:100%"></div>
            </div>
            <div id="demonSubStatus" class="arena-hud-sub">8-Armed Sovereign · Lifesteal Active</div>
          </div>

          <div id="raidBattleBanner" class="arena-banner-pill">Type to unleash Spikes, Fireballs &amp; Void Lasers!</div>

          <div class="arena-hud-box right">
            <div class="arena-hud-title">
              <span id="waveTitleLabel">MARCHING WAVE</span>
              <span id="waveProgressValue">0 / 6</span>
            </div>
            <div class="arena-hud-bar">
              <div id="waveProgressFill" class="arena-hud-fill-wave" style="width:0%"></div>
            </div>
            <div id="waveSubStatus" class="arena-hud-sub">Mobs advancing from the east</div>
          </div>
        </div>
        <canvas id="raidBattleCanvas" class="raid-canvas-el" width="${VIRTUAL_W}" height="${VIRTUAL_H}"></canvas>
        <div class="arena-spell-legend">
          <span>Keys: Arcane Bolts</span>
          <span>Phrases: 🌋 Ground Spikes &amp; 🔥 Hellfire Volley</span>
          <span>Combo ×3 / Crits / Hard: ⚡ Abyssal Void Laser</span>
        </div>
      `;
      ARENA.canvas = document.getElementById('raidBattleCanvas');
      ARENA.ctx = ARENA.canvas.getContext('2d');
      ARENA.canvas.addEventListener('click', () => {
        const inp = document.getElementById('raidTypingInput');
        if (inp && !inp.disabled) inp.focus();
      });
      sizeArenaCanvas();
      window.addEventListener('resize', sizeArenaCanvas);
    }
  }

  function sizeArenaCanvas() {
    if (!ARENA.canvas) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const targetW = Math.round(VIRTUAL_W * dpr);
    const targetH = Math.round(VIRTUAL_H * dpr);
    if (ARENA.canvas.width !== targetW || ARENA.canvas.height !== targetH) {
      ARENA.canvas.width = targetW;
      ARENA.canvas.height = targetH;
    }
  }

  /* ---------- Wave Queue & Mob Spawning ---------- */
  function buildWaveQueue(tierCfg, phase) {
    const count = tierCfg.isEndless ? Math.min(18, tierCfg.totalMobs + (phase - 1) * 2) : tierCfg.totalMobs;
    const queue = [];
    for (let i = 0; i < count; i++) {
      if (tierCfg.hasFinalBoss && i === count - 1) {
        queue.push('warlord');
      } else {
        queue.push(tierCfg.roster[i % tierCfg.roster.length]);
      }
    }
    return queue;
  }

  function spawnMob(typeKey) {
    const spec = MOB_SPECS[typeKey] || MOB_SPECS.minion;
    const tierCfg = APP.raid.tierCfg;
    const phase = APP.raid.phase || 1;
    const phaseHpMult = tierCfg.isEndless ? 1 + (phase - 1) * 0.18 : 1;
    const phaseSpdMult = tierCfg.isEndless ? Math.min(1.42, 1 + (phase - 1) * 0.05) : 1;
    const phaseDmgMult = tierCfg.isEndless ? 1 + Math.floor((phase - 1) / 2) * 0.14 : 1;

    const maxHp = Math.round(spec.baseHp * tierCfg.mobHpScale * phaseHpMult);
    const laneOffset = (Math.random() - 0.5) * 32;

    ARENA.mobs.push({
      id: `mob-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      typeKey,
      spec,
      x: VIRTUAL_W + 46 + Math.random() * 28,
      y: FLOOR_Y + laneOffset,
      hp: maxHp,
      maxHp,
      speed: spec.speed * tierCfg.mobSpeedScale * phaseSpdMult * (0.94 + Math.random() * 0.12),
      damage: Math.max(4, Math.round(spec.damage * tierCfg.mobDmgScale * phaseDmgMult)),
      attackCd: spec.attackCd,
      attackTimer: 0.7,
      walkPhase: Math.random() * Math.PI * 2,
      pose: 'idle',
      hitFlash: 0,
      attackAnim: 0,
      dying: false,
      deathTimer: 0,
      knockVel: 0,
      lungeX: 0
    });
  }

  function getAliveMobsSorted() {
    return ARENA.mobs
      .filter((m) => !m.dying && m.hp > 0)
      .sort((a, b) => a.x - b.x);
  }

  /* ---------- Particles, Shockwave Rings, Floating Numbers & Lifesteal Wisps ---------- */
  function spawnFloat(x, y, text, color, scale = 1) {
    ARENA.floats.push({
      x,
      y,
      vy: -48,
      text,
      color,
      scale,
      life: 0.92,
      maxLife: 0.92
    });
  }

  function spawnRing(x, y, maxR, color) {
    ARENA.rings.push({
      x,
      y,
      r: 8,
      maxR,
      color,
      life: 0.34,
      maxLife: 0.34
    });
  }

  function spawnBurst(x, y, color, count = 10, speed = 130) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.35 + Math.random() * 0.85) * speed;
      ARENA.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 35,
        r: 2 + Math.random() * 3.5,
        color,
        life: 0.38 + Math.random() * 0.32,
        maxLife: 0.7,
        gravity: 220
      });
    }
  }

  function spawnLifestealWisps(fromX, fromY, healAmount) {
    const count = healAmount >= 15 ? 3 : 2;
    for (let i = 0; i < count; i++) {
      ARENA.wisps.push({
        x: fromX + (Math.random() - 0.5) * 26,
        y: fromY - 30 + (Math.random() - 0.5) * 24,
        ctrlX: (fromX + DEMON_X) * 0.5,
        ctrlY: Math.min(fromY, DEMON_BASE_Y) - 65 - Math.random() * 45,
        startX: fromX,
        startY: fromY - 28,
        t: 0,
        dur: 0.45 + i * 0.08
      });
    }
  }

  function triggerShake(mag, dur = 0.24) {
    ARENA.shakeMag = Math.max(ARENA.shakeMag, mag);
    ARENA.shakeTime = Math.max(ARENA.shakeTime, dur);
  }

  /* ---------- Damage Application ---------- */
  function damageMob(mob, dmg, knockback = 18, isCrit = false, colorOverride = null) {
    if (!mob || mob.dying) return false;
    const actual = Math.max(1, Math.round(dmg));
    mob.hp = Math.max(0, mob.hp - actual);
    mob.hitFlash = 0.22;
    mob.pose = 'hit';
    mob.knockVel = Math.max(mob.knockVel, knockback * (mob.spec.isBoss ? 0.35 : 1));
    APP.raid.damageDealt += actual;

    spawnFloat(
      mob.x + (Math.random() - 0.5) * 18,
      mob.y - mob.spec.size * 0.85,
      isCrit ? `CRIT -${actual}!` : `-${actual}`,
      colorOverride || (isCrit ? '#fbbf24' : '#fde68a'),
      isCrit ? 1.24 : 1.0
    );

    if (mob.hp <= 0) {
      mob.dying = true;
      mob.deathTimer = 0.52;
      mob.pose = 'defeat';
      ARENA.mobsDefeatedInWave += 1;
      ARENA.totalKills += 1;
      playSfx('kill');
      spawnRing(mob.x, mob.y - mob.spec.size * 0.42, mob.spec.isBoss ? 92 : 52, '#fbbf24');
      spawnBurst(mob.x, mob.y - mob.spec.size * 0.45, '#f59e0b', 16, 175);
      spawnBurst(mob.x, mob.y - mob.spec.size * 0.45, '#ef4444', 10, 120);
      spawnLifestealWisps(mob.x, mob.y, 8);
      if (mob.spec.isBoss) {
        triggerShake(10, 0.35);
        spawnFloat(mob.x, mob.y - mob.spec.size - 12, 'WARLORD SLAIN!', '#fbbf24', 1.35);
      }
      return true;
    }
    return false;
  }

  function healDemonLord(rawHeal, sourceX = 420, sourceY = FLOOR_Y - 40) {
    const before = APP.raid.knightHp;
    APP.raid.knightHp = Math.min(APP.raid.knightMaxHp, APP.raid.knightHp + rawHeal);
    const actual = APP.raid.knightHp - before;
    APP.raid.totalHealed += actual;
    ARENA.healFlash = 0.36;
    spawnLifestealWisps(sourceX, sourceY, rawHeal);
    if (actual > 0) {
      spawnFloat(DEMON_X, DEMON_BASE_Y - 96, `+${actual} HP`, '#4ade80', 1.08);
    }
    return actual;
  }

  function damageDemonLord(dmg, attackerName) {
    if (!APP.raid.active) return;
    if (ARENA.zenMode) {
      spawnRing(DEMON_X + 20, DEMON_BASE_Y, 54, '#60a5fa');
      spawnFloat(DEMON_X, DEMON_BASE_Y - 82, 'ZEN WARD', '#93c5fd', 0.95);
      return;
    }
    APP.raid.knightHp = Math.max(0, APP.raid.knightHp - dmg);
    APP.raid.combo = 0;
    ARENA.hurtFlash = 0.36;
    ARENA.demon.recoil = 14;
    triggerShake(9, 0.28);
    playSfx('hurt');
    spawnBurst(DEMON_X + 26, DEMON_BASE_Y, '#ef4444', 12, 140);
    spawnFloat(DEMON_X, DEMON_BASE_Y - 92, `-${dmg} HP`, '#f87171', 1.15);
    setBanner(`${attackerName} breached the barrier for -${dmg} HP!`);
    updateArenaHudDom();

    if (APP.raid.knightHp <= 0) {
      finishRaid(false, false);
    }
  }

  /* ---------- Demon Lord Spell Casts (Bolts, Spikes, Fireballs, Void Laser) ---------- */
  function fireKeystrokeBolt() {
    const targets = getAliveMobsSorted();
    if (!targets.length) return;
    const target = targets[0];
    const armIdx = ARENA.demon.nextKickArm % ARM_SLOTS.length;
    ARENA.demon.nextKickArm += 1;
    ARENA.demon.armKick[armIdx] = 1.0;

    const hand = getArmHandPosition(armIdx);
    const chipDmg = 4 + Math.min(5, Math.floor(APP.raid.combo / 3));

    ARENA.projectiles.push({
      kind: 'bolt',
      x: hand.x,
      y: hand.y,
      targetId: target.id,
      dmg: chipDmg,
      radius: 5.5,
      trail: [],
      life: 1.2
    });
    playSfx('key');
  }

  function castGroundSpikes(dmg, isCrit, isAmbient = false) {
    const targets = getAliveMobsSorted();
    if (!targets.length) return;

    if (!isAmbient) {
      ARENA.demon.castType = 'spikes';
      ARENA.demon.castTimer = 0.5;
      ARENA.demon.castDuration = 0.5;
      ARENA.demon.eyeFlare = 0.55;
      playSfx('spikes');
      triggerShake(isCrit ? 8 : 5, 0.24);
    }

    const hitTargets = isAmbient ? targets.slice(0, 1) : targets.slice(0, 4);
    const startX = Math.max(MELEE_STOP_X + 10, hitTargets[0].x - 24);
    const spikeCount = isAmbient ? 2 : (isCrit ? 7 : 5);

    for (let i = 0; i < spikeCount; i++) {
      const targetMob = hitTargets[Math.min(i, hitTargets.length - 1)];
      const sx = i < hitTargets.length ? targetMob.x + (Math.random() - 0.5) * 18 : startX + i * 74;
      ARENA.spikes.push({
        x: Math.min(VIRTUAL_W - 26, Math.max(MELEE_STOP_X - 10, sx)),
        y: FLOOR_Y + 6,
        delay: i * 0.045,
        age: 0,
        dur: 0.58,
        maxH: isAmbient ? 68 : (isCrit ? 128 : 104) + Math.random() * 22,
        width: isAmbient ? 20 : 28,
        dmg: isAmbient ? dmg : Math.round(dmg * (i === 0 ? 1.0 : 0.72)),
        isCrit,
        struck: false
      });
    }
  }

  function castFireballVolley(dmg, isCrit, isAmbient = false) {
    const targets = getAliveMobsSorted();
    if (!targets.length) return;

    if (!isAmbient) {
      ARENA.demon.castType = 'fireball';
      ARENA.demon.castTimer = 0.54;
      ARENA.demon.castDuration = 0.54;
      ARENA.demon.eyeFlare = 0.68;
      playSfx('fireball');
      triggerShake(isCrit ? 7 : 4, 0.22);
    }

    const orbCount = isAmbient ? 1 : (isCrit ? 5 : 3);
    const perOrbDmg = isAmbient ? dmg : Math.max(12, Math.round((dmg * 1.18) / orbCount));

    for (let i = 0; i < orbCount; i++) {
      const armIdx = 4 + (i % 4);
      ARENA.demon.armKick[armIdx] = 1.0;
      const hand = getArmHandPosition(armIdx);
      const mob = targets[i % targets.length];
      ARENA.projectiles.push({
        kind: 'fireball',
        x: hand.x,
        y: hand.y,
        startX: hand.x,
        startY: hand.y,
        targetId: mob.id,
        targetX: mob.x,
        targetY: mob.y - mob.spec.size * 0.45,
        t: -i * 0.06,
        dur: 0.42 + i * 0.04,
        arcH: 52 + (i % 3) * 26,
        dmg: perOrbDmg,
        splashR: isAmbient ? 45 : (isCrit ? 96 : 74),
        isCrit,
        radius: isAmbient ? 8 : (isCrit ? 14 : 11),
        trail: []
      });
    }
  }

  function castVoidLaser(dmg, isCrit) {
    ARENA.demon.castType = 'laser';
    ARENA.demon.castTimer = 0.7;
    ARENA.demon.castDuration = 0.7;
    ARENA.demon.eyeFlare = 1.0;
    ARENA.hitstop = 0.06;
    triggerShake(isCrit ? 13 : 9, 0.42);
    playSfx('laser');

    const beamY = DEMON_BASE_Y + 4;
    ARENA.lasers.push({
      x: DEMON_X + 46,
      y: beamY,
      age: 0,
      chargeDur: 0.14,
      fireDur: 0.46,
      width: isCrit ? 48 : 34,
      dmg,
      isCrit,
      hasHit: false
    });

    spawnBurst(DEMON_X + 48, beamY, '#fbbf24', 18, 160);
  }

  /* ---------- Arm Kinematics (8 Articulated Eldritch Arms) ---------- */
  function getArmPose(idx) {
    const slot = ARM_SLOTS[idx];
    const t = ARENA.time;
    const d = ARENA.demon;
    const bobY = Math.sin(t * 2.2) * 7;
    const cx = d.x - d.recoil;
    const cy = d.y + bobY;

    const castProg = d.castTimer > 0 ? 1 - d.castTimer / Math.max(0.01, d.castDuration) : 0;
    const castEnv = d.castTimer > 0 ? Math.sin(castProg * Math.PI) : 0;
    const kick = d.armKick[idx] || 0;

    let a1 = slot.restAng + Math.sin(t * 2.1 + slot.phase) * 0.17;
    let a2 = a1 + Math.sin(t * 2.7 + slot.phase + 1.1) * 0.25;

    if (d.castType === 'spikes' && d.castTimer > 0) {
      a1 += (slot.side > 0 ? 0.62 : -0.45) * castEnv;
      a2 = (slot.side > 0 ? 1.05 : 2.1) * castEnv + a2 * (1 - castEnv);
    } else if (d.castType === 'fireball' && d.castTimer > 0) {
      const localIdx = idx % 4;
      const forward = slot.side > 0 ? -0.28 + localIdx * 0.19 : -0.42;
      a1 = a1 * (1 - castEnv * 0.68) + forward * (castEnv * 0.68);
      a2 = a2 * (1 - castEnv * 0.85) + forward * 0.5 * (castEnv * 0.85);
    } else if (d.castType === 'laser' && d.castTimer > 0) {
      const localIdx = idx % 4;
      const spread = (localIdx - 1.5) * 0.34;
      const target = slot.side > 0 ? spread : Math.PI - spread;
      a1 = a1 * (1 - castEnv * 0.84) + target * (castEnv * 0.84);
      a2 = (slot.side > 0 ? spread * 0.3 : target) * castEnv + a2 * (1 - castEnv);
    }

    const kickOffset = kick * (slot.side > 0 ? 20 : 10);
    const sx = cx + slot.sx;
    const sy = cy + slot.sy;
    const ex = sx + Math.cos(a1) * slot.len1;
    const ey = sy + Math.sin(a1) * slot.len1;
    const hx = ex + Math.cos(a2) * slot.len2 + kickOffset;
    const hy = ey + Math.sin(a2) * slot.len2;

    return { sx, sy, ex, ey, hx, hy, back: slot.back, glow: Math.max(castEnv, kick) };
  }

  function getArmHandPosition(idx) {
    const p = getArmPose(idx);
    return { x: p.hx, y: p.hy };
  }

  /* ---------- Simulation Step (60 FPS) ---------- */
  function updateArena(dt) {
    ARENA.time += dt;

    if (ARENA.hitstop > 0) {
      ARENA.hitstop = Math.max(0, ARENA.hitstop - dt);
      return;
    }

    if (ARENA.shakeTime > 0) {
      ARENA.shakeTime = Math.max(0, ARENA.shakeTime - dt);
      if (ARENA.shakeTime <= 0) ARENA.shakeMag = 0;
    }
    if (ARENA.hurtFlash > 0) ARENA.hurtFlash = Math.max(0, ARENA.hurtFlash - dt);
    if (ARENA.healFlash > 0) ARENA.healFlash = Math.max(0, ARENA.healFlash - dt);

    const d = ARENA.demon;
    d.haloAngle += dt * (0.55 + Math.min(2.4, APP.raid.combo * 0.16));
    d.recoil = Math.max(0, d.recoil - dt * 55);
    if (d.castTimer > 0) {
      d.castTimer = Math.max(0, d.castTimer - dt);
      if (d.castTimer <= 0) d.castType = 'idle';
    }
    d.eyeFlare = Math.max(0, d.eyeFlare - dt * 1.6);
    for (let i = 0; i < ARM_SLOTS.length; i++) {
      d.armKick[i] = Math.max(0, d.armKick[i] - dt * 5.2);
    }

    // Ambient dark embers around Demon Lord
    if (Math.random() < dt * 15) {
      ARENA.particles.push({
        x: DEMON_X + (Math.random() - 0.5) * 96,
        y: FLOOR_Y - Math.random() * 148,
        vx: (Math.random() - 0.5) * 20,
        vy: -28 - Math.random() * 35,
        r: 1.5 + Math.random() * 2.3,
        color: Math.random() < 0.55 ? '#d4a656' : '#ef4444',
        life: 0.7 + Math.random() * 0.6,
        maxLife: 1.3,
        gravity: -12
      });
    }

    // Wave Spawner
    const alive = getAliveMobsSorted();
    if (APP.raid.active && ARENA.spawnQueue.length > 0 && alive.length < APP.raid.tierCfg.maxConcurrent) {
      ARENA.spawnTimer -= dt;
      if (ARENA.spawnTimer <= 0 || alive.length === 0) {
        spawnMob(ARENA.spawnQueue.shift());
        ARENA.spawnTimer = APP.raid.tierCfg.spawnInterval;
      }
    }

    // Passive Ancient Demon Lord pressure while reading long phrases
    if (APP.raid.active && alive.length > 0) {
      ARENA.passiveTimer += dt;
      if (ARENA.passiveTimer >= 3.2) {
        ARENA.passiveTimer = 0;
        if (Math.random() < 0.5) castGroundSpikes(8, false, true);
        else castFireballVolley(9, false, true);
      }
    }

    // Update Mobs
    for (let i = ARENA.mobs.length - 1; i >= 0; i--) {
      const m = ARENA.mobs[i];
      if (m.dying) {
        m.deathTimer -= dt;
        if (m.deathTimer <= 0) ARENA.mobs.splice(i, 1);
        continue;
      }

      if (m.hitFlash > 0) {
        m.hitFlash = Math.max(0, m.hitFlash - dt);
        if (m.hitFlash <= 0 && m.attackAnim <= 0) m.pose = 'idle';
      }

      if (m.knockVel > 0.5) {
        m.x = Math.min(VIRTUAL_W - 24, m.x + m.knockVel * dt * 7);
        m.knockVel *= Math.pow(0.08, dt);
      } else {
        m.knockVel = 0;
      }

      if (m.attackAnim > 0) {
        m.attackAnim = Math.max(0, m.attackAnim - dt);
        m.lungeX = -Math.sin((m.attackAnim / 0.32) * Math.PI) * 26;
        if (m.attackAnim <= 0) {
          m.lungeX = 0;
          if (m.hitFlash <= 0) m.pose = 'idle';
        }
      }

      if (m.x > MELEE_STOP_X) {
        m.x -= m.speed * dt;
        m.walkPhase += dt * m.spec.bobFreq;
      } else {
        m.x = MELEE_STOP_X;
        m.attackTimer -= dt;
        if (m.attackTimer <= 0 && APP.raid.active) {
          m.attackTimer = m.attackCd;
          m.pose = 'attack';
          m.attackAnim = 0.32;
          damageDemonLord(m.damage, m.spec.name);
        }
      }
    }

    // Update Projectiles (Keystroke Arcane Bolts & Hellfire Fireballs)
    for (let i = ARENA.projectiles.length - 1; i >= 0; i--) {
      const p = ARENA.projectiles[i];
      if (p.kind === 'bolt') {
        p.life -= dt;
        const target = ARENA.mobs.find((m) => m.id === p.targetId && !m.dying) || getAliveMobsSorted()[0];
        if (!target || p.life <= 0) {
          ARENA.projectiles.splice(i, 1);
          continue;
        }
        const tx = target.x;
        const ty = target.y - target.spec.size * 0.48;
        const dx = tx - p.x;
        const dy = ty - p.y;
        const dist = Math.hypot(dx, dy) || 1;
        const step = 900 * dt;
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 6) p.trail.shift();

        if (dist <= step + 14) {
          damageMob(target, p.dmg, 8, false, '#e7c078');
          spawnBurst(tx, ty, '#fbbf24', 5, 85);
          ARENA.projectiles.splice(i, 1);
        } else {
          p.x += (dx / dist) * step;
          p.y += (dy / dist) * step;
        }
      } else if (p.kind === 'fireball') {
        p.t += dt / p.dur;
        if (p.t < 0) continue;
        const target = ARENA.mobs.find((m) => m.id === p.targetId && !m.dying) || getAliveMobsSorted()[0];
        if (target) {
          p.targetX = target.x;
          p.targetY = target.y - target.spec.size * 0.45;
        }
        const u = Math.min(1, p.t);
        p.x = p.startX + (p.targetX - p.startX) * u;
        p.y = p.startY + (p.targetY - p.startY) * u - Math.sin(u * Math.PI) * p.arcH;
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 10) p.trail.shift();

        if (Math.random() < 0.72) {
          ARENA.particles.push({
            x: p.x,
            y: p.y,
            vx: -30 + (Math.random() - 0.5) * 40,
            vy: -15 + (Math.random() - 0.5) * 30,
            r: 2.5 + Math.random() * 3,
            color: Math.random() < 0.5 ? '#f97316' : '#fbbf24',
            life: 0.24,
            maxLife: 0.24,
            gravity: -20
          });
        }

        if (p.t >= 1) {
          const liveMobs = getAliveMobsSorted();
          let hitPrimary = false;
          liveMobs.forEach((m) => {
            const dMob = Math.abs(m.x - p.targetX);
            if (dMob <= p.splashR) {
              const mult = dMob < 34 && !hitPrimary ? 1.0 : 0.62;
              if (dMob < 34) hitPrimary = true;
              damageMob(m, p.dmg * mult, 22, p.isCrit, '#fb923c');
            }
          });
          spawnRing(p.targetX, p.targetY, p.splashR * 0.85, '#f97316');
          spawnBurst(p.targetX, p.targetY, '#f97316', 16, 175);
          spawnBurst(p.targetX, p.targetY, '#fde047', 10, 120);
          ARENA.projectiles.splice(i, 1);
        }
      }
    }

    // Update Obsidian Ground Spikes
    for (let i = ARENA.spikes.length - 1; i >= 0; i--) {
      const s = ARENA.spikes[i];
      if (s.delay > 0) {
        s.delay -= dt;
        continue;
      }
      s.age += dt;
      if (!s.struck && s.age >= 0.08) {
        s.struck = true;
        spawnRing(s.x, FLOOR_Y, 38, '#ef4444');
        spawnBurst(s.x, FLOOR_Y, '#dc2626', 8, 130);
        spawnBurst(s.x, FLOOR_Y, '#d4a656', 6, 110);
        getAliveMobsSorted().forEach((m) => {
          if (Math.abs(m.x - s.x) <= 46) {
            damageMob(m, s.dmg, 24, s.isCrit, '#f87171');
          }
        });
      }
      if (s.age >= s.dur) ARENA.spikes.splice(i, 1);
    }

    // Update Abyssal Void Lasers
    for (let i = ARENA.lasers.length - 1; i >= 0; i--) {
      const l = ARENA.lasers[i];
      l.age += dt;
      if (!l.hasHit && l.age >= l.chargeDur) {
        l.hasHit = true;
        getAliveMobsSorted().forEach((m) => {
          damageMob(m, l.dmg, 36, l.isCrit, '#fbbf24');
          spawnRing(m.x, m.y - m.spec.size * 0.45, 52, '#fde047');
          spawnBurst(m.x, m.y - m.spec.size * 0.45, '#fde047', 10, 160);
        });
      }
      if (l.age >= l.chargeDur + l.fireDur) ARENA.lasers.splice(i, 1);
    }

    // Update Shockwave Rings
    for (let i = ARENA.rings.length - 1; i >= 0; i--) {
      const rg = ARENA.rings[i];
      rg.life -= dt;
      const p = 1 - Math.max(0, rg.life / rg.maxLife);
      rg.r = 8 + (rg.maxR - 8) * (1 - Math.pow(1 - p, 2));
      if (rg.life <= 0) ARENA.rings.splice(i, 1);
    }

    // Update Lifesteal Wisps
    for (let i = ARENA.wisps.length - 1; i >= 0; i--) {
      const w = ARENA.wisps[i];
      w.t += dt / w.dur;
      const u = Math.min(1, w.t);
      const inv = 1 - u;
      w.x = inv * inv * w.startX + 2 * inv * u * w.ctrlX + u * u * DEMON_X;
      w.y = inv * inv * w.startY + 2 * inv * u * w.ctrlY + u * u * DEMON_BASE_Y;
      if (w.t >= 1) {
        spawnBurst(DEMON_X, DEMON_BASE_Y, '#4ade80', 5, 65);
        ARENA.wisps.splice(i, 1);
      }
    }

    // Update Particles & Floats
    for (let i = ARENA.particles.length - 1; i >= 0; i--) {
      const pt = ARENA.particles[i];
      pt.life -= dt;
      pt.x += pt.vx * dt;
      pt.y += pt.vy * dt;
      pt.vy += pt.gravity * dt;
      if (pt.life <= 0) ARENA.particles.splice(i, 1);
    }

    for (let i = ARENA.floats.length - 1; i >= 0; i--) {
      const fl = ARENA.floats[i];
      fl.life -= dt;
      fl.y += fl.vy * dt;
      fl.vy *= Math.pow(0.25, dt);
      if (fl.life <= 0) ARENA.floats.splice(i, 1);
    }

    // Check Wave Cleared
    if (APP.raid.active && ARENA.spawnQueue.length === 0 && getAliveMobsSorted().length === 0) {
      if (APP.raid.isEndless) {
        const clearedPhase = APP.raid.phase;
        APP.raid.phase += 1;
        APP.raid.endlessCoinsEarned += 25;
        healDemonLord(24, VIRTUAL_W * 0.55, FLOOR_Y - 40);
        ARENA.spawnQueue = buildWaveQueue(APP.raid.tierCfg, APP.raid.phase);
        ARENA.totalWaveMobs = ARENA.spawnQueue.length;
        ARENA.mobsDefeatedInWave = 0;
        ARENA.spawnTimer = 0.6;
        playSfx('phase');
        triggerShake(8, 0.3);
        setBanner(`PHASE ${clearedPhase} CLEARED! +25 Gold · Phase ${APP.raid.phase} Crusade Approaches!`);
        showToast(`Phase ${clearedPhase} shattered! +25 Gold banked.`);
      } else {
        finishRaid(true, false);
      }
    }

    updateArenaHudDom();
  }

  /* ---------- Canvas 2D Renderer (60 FPS) ---------- */
  function drawArena() {
    const ctx = ARENA.ctx;
    if (!ctx || !ARENA.canvas) return;
    const dpr = ARENA.canvas.width / VIRTUAL_W;

    ctx.save();
    ctx.scale(dpr, dpr);

    if (ARENA.shakeTime > 0 && ARENA.shakeMag > 0) {
      const sx = (Math.random() - 0.5) * 2 * ARENA.shakeMag;
      const sy = (Math.random() - 0.5) * 2 * ARENA.shakeMag;
      ctx.translate(sx, sy);
    }

    // 1. Cached Arena Backdrop
    if (ARENA.bgCanvas) {
      ctx.drawImage(ARENA.bgCanvas, 0, 0);
    } else if (ARENA.bgImage && ARENA.bgImage.complete && ARENA.bgImage.naturalWidth > 0) {
      const img = ARENA.bgImage;
      const scale = Math.max(VIRTUAL_W / img.naturalWidth, VIRTUAL_H / img.naturalHeight);
      const dw = img.naturalWidth * scale;
      const dh = img.naturalHeight * scale;
      ctx.drawImage(img, (VIRTUAL_W - dw) / 2, (VIRTUAL_H - dh) / 2, dw, dh);
    } else {
      const bgGrad = ctx.createLinearGradient(0, 0, 0, VIRTUAL_H);
      bgGrad.addColorStop(0, '#0b101d');
      bgGrad.addColorStop(1, '#141928');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);
    }

    const veil = ctx.createLinearGradient(0, 0, VIRTUAL_W, 0);
    veil.addColorStop(0, 'rgba(6, 8, 16, 0.74)');
    veil.addColorStop(0.35, 'rgba(8, 11, 20, 0.44)');
    veil.addColorStop(1, 'rgba(6, 8, 16, 0.66)');
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);

    const floorGrad = ctx.createLinearGradient(0, FLOOR_Y - 26, 0, VIRTUAL_H);
    floorGrad.addColorStop(0, 'rgba(10, 14, 24, 0)');
    floorGrad.addColorStop(0.45, 'rgba(10, 14, 24, 0.68)');
    floorGrad.addColorStop(1, 'rgba(6, 9, 16, 0.94)');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(0, FLOOR_Y - 26, VIRTUAL_W, VIRTUAL_H - FLOOR_Y + 26);

    // Defensive rune barrier line
    ctx.save();
    ctx.strokeStyle = ARENA.zenMode ? 'rgba(96, 165, 250, 0.5)' : 'rgba(212, 166, 86, 0.36)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(MELEE_STOP_X - 20, FLOOR_Y - 22);
    ctx.lineTo(MELEE_STOP_X - 20, FLOOR_Y + 28);
    ctx.stroke();
    ctx.restore();

    // 2. Ground Spikes
    drawGroundSpikes(ctx);

    // 3. Procedural 8-Armed Ancient Demon Lord
    drawAncientDemonLord(ctx);

    // 4. Marching PNG Mobs (back-to-front by Y)
    const sortedMobs = [...ARENA.mobs].sort((a, b) => a.y - b.y);
    sortedMobs.forEach((m) => drawMob(ctx, m));

    // 5. Projectiles, Lasers, Rings, Wisps
    drawProjectiles(ctx);
    drawVoidLasers(ctx);
    drawRings(ctx);
    drawLifestealWisps(ctx);

    // 6. Particles
    ARENA.particles.forEach((pt) => {
      const alpha = Math.max(0, pt.life / pt.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.fillStyle = pt.color;
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, pt.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });

    // 7. Floating Combat Text
    ARENA.floats.forEach((fl) => {
      const alpha = Math.max(0, Math.min(1, (fl.life / fl.maxLife) * 1.4));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `800 ${Math.round(16 * fl.scale)}px ui-monospace, Menlo, monospace`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.9)';
      ctx.strokeText(fl.text, fl.x, fl.y);
      ctx.fillStyle = fl.color;
      ctx.fillText(fl.text, fl.x, fl.y);
      ctx.restore();
    });

    // 8. Hurt / Heal Screen Flash
    if (ARENA.hurtFlash > 0) {
      ctx.fillStyle = `rgba(239, 68, 68, ${ARENA.hurtFlash * 0.4})`;
      ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);
    }
    if (ARENA.healFlash > 0) {
      ctx.fillStyle = `rgba(74, 222, 128, ${ARENA.healFlash * 0.16})`;
      ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);
    }

    ctx.restore();
  }

  /* ---------- Procedural 8-Armed Ancient Demon Lord Renderer ---------- */
  function drawArm(ctx, pose, isBack) {
    ctx.save();
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    // Outer eldritch shadow limb
    ctx.strokeStyle = isBack ? '#1a1024' : '#281836';
    ctx.lineWidth = isBack ? 10.5 : 12.5;
    ctx.beginPath();
    ctx.moveTo(pose.sx, pose.sy);
    ctx.lineTo(pose.ex, pose.ey);
    ctx.lineTo(pose.hx, pose.hy);
    ctx.stroke();

    // Inner obsidian sheen
    ctx.strokeStyle = isBack ? '#3d2552' : '#563166';
    ctx.lineWidth = isBack ? 4 : 5;
    ctx.beginPath();
    ctx.moveTo(pose.sx, pose.sy);
    ctx.lineTo(pose.ex, pose.ey);
    ctx.lineTo(pose.hx, pose.hy);
    ctx.stroke();

    // Shoulder / Elbow golden rune rings
    ctx.fillStyle = pose.glow > 0.25 ? '#fde047' : '#d4a656';
    ctx.beginPath();
    ctx.arc(pose.sx, pose.sy, isBack ? 3.5 : 4.5, 0, Math.PI * 2);
    ctx.arc(pose.ex, pose.ey, isBack ? 4 : 5, 0, Math.PI * 2);
    ctx.fill();

    // Glowing arcane palm sigil
    const handR = (isBack ? 6 : 7.5) + pose.glow * 5;
    const grad = ctx.createRadialGradient(pose.hx, pose.hy, 1, pose.hx, pose.hy, handR * 2.1);
    grad.addColorStop(0, pose.glow > 0.2 ? '#fef08a' : '#fbbf24');
    grad.addColorStop(0.45, pose.glow > 0.2 ? 'rgba(239, 68, 68, 0.85)' : 'rgba(185, 28, 28, 0.52)');
    grad.addColorStop(1, 'rgba(185, 28, 28, 0)');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(pose.hx, pose.hy, handR * 2.1, 0, Math.PI * 2);
    ctx.fill();

    // Clawed eldritch fingertips
    ctx.strokeStyle = '#e7c078';
    ctx.lineWidth = 1.7;
    const baseAng = Math.atan2(pose.hy - pose.ey, pose.hx - pose.ex);
    [-0.48, 0, 0.48].forEach((offset) => {
      ctx.beginPath();
      ctx.moveTo(pose.hx, pose.hy);
      ctx.lineTo(
        pose.hx + Math.cos(baseAng + offset) * (isBack ? 9 : 11.5),
        pose.hy + Math.sin(baseAng + offset) * (isBack ? 9 : 11.5)
      );
      ctx.stroke();
    });

    ctx.restore();
  }

  function drawAncientDemonLord(ctx) {
    const t = ARENA.time;
    const d = ARENA.demon;
    const bobY = Math.sin(t * 2.2) * 7;
    const cx = d.x - d.recoil;
    const cy = d.y + bobY;

    // Ground levitation shadow
    ctx.save();
    const shadowScale = 1 - (bobY + 7) * 0.012;
    ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
    ctx.beginPath();
    ctx.ellipse(cx, FLOOR_Y + 6, 58 * shadowScale, 13 * shadowScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Abyssal aura
    ctx.save();
    const auraR = 96 + Math.sin(t * 3.1) * 8 + d.eyeFlare * 30;
    const aura = ctx.createRadialGradient(cx, cy - 6, 12, cx, cy - 6, auraR);
    aura.addColorStop(0, d.castType === 'laser' ? 'rgba(251, 191, 36, 0.48)' : 'rgba(185, 28, 28, 0.36)');
    aura.addColorStop(0.55, 'rgba(88, 28, 135, 0.24)');
    aura.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy - 6, auraR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Rotating Ancient Runic Twin Halo
    ctx.save();
    ctx.translate(cx, cy - 26);
    ctx.rotate(d.haloAngle);
    ctx.strokeStyle = 'rgba(212, 166, 86, 0.58)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, 0, 58, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(239, 68, 68, 0.48)';
    ctx.setLineDash([7, 7]);
    ctx.beginPath();
    ctx.arc(0, 0, 72, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);

    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.fillStyle = i % 2 === 0 ? '#fde68a' : '#f87171';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 58, Math.sin(a) * 58, 2.8, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // Rear 4 Ancient Arms
    for (let i = 0; i < 4; i++) {
      drawArm(ctx, getArmPose(i), true);
    }

    // Flowing Shadow Mantle & Tattered Void Tendrils
    ctx.save();
    const cloakGrad = ctx.createLinearGradient(cx, cy - 45, cx, cy + 96);
    cloakGrad.addColorStop(0, '#170f24');
    cloakGrad.addColorStop(0.65, '#1e1029');
    cloakGrad.addColorStop(1, 'rgba(11, 15, 23, 0.05)');
    ctx.fillStyle = cloakGrad;
    ctx.beginPath();
    ctx.moveTo(cx - 34, cy - 36);
    ctx.quadraticCurveTo(cx - 50, cy + 28, cx - 44 + Math.sin(t * 3) * 8, cy + 92);
    ctx.lineTo(cx - 18 + Math.sin(t * 3.4 + 1) * 7, cy + 78);
    ctx.lineTo(cx + Math.sin(t * 2.8 + 2) * 7, cy + 96);
    ctx.lineTo(cx + 22 + Math.sin(t * 3.6 + 3) * 6, cy + 76);
    ctx.lineTo(cx + 42 + Math.sin(t * 3.1 + 4) * 8, cy + 88);
    ctx.quadraticCurveTo(cx + 46, cy + 24, cx + 34, cy - 36);
    ctx.closePath();
    ctx.fill();

    // Regal Ancient Armored Torso & Pauldron Trim
    ctx.fillStyle = '#120d1c';
    ctx.strokeStyle = '#d4a656';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx - 30, cy - 44);
    ctx.lineTo(cx + 30, cy - 44);
    ctx.lineTo(cx + 21, cy + 24);
    ctx.lineTo(cx, cy + 38);
    ctx.lineTo(cx - 21, cy + 24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pulsing Abyssal Core Gem in Chest
    const coreR = 10 + Math.sin(t * 4.5) * 2 + d.eyeFlare * 5;
    const coreGrad = ctx.createRadialGradient(cx, cy - 10, 1, cx, cy - 10, coreR * 2);
    coreGrad.addColorStop(0, '#fef08a');
    coreGrad.addColorStop(0.4, '#ef4444');
    coreGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(cx, cy - 10, coreR * 2, 0, Math.PI * 2);
    ctx.fill();

    // Ancient Hooded Head & Sweeping Obsidian Horns
    ctx.fillStyle = '#0d0914';
    ctx.strokeStyle = '#d4a656';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(cx, cy - 60, 20, 23, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#1f162b';
    ctx.strokeStyle = '#e7c078';
    ctx.lineWidth = 1.8;
    [-1, 1].forEach((dir) => {
      ctx.beginPath();
      ctx.moveTo(cx + dir * 14, cy - 72);
      ctx.quadraticCurveTo(cx + dir * 36, cy - 92, cx + dir * 28, cy - 115);
      ctx.quadraticCurveTo(cx + dir * 20, cy - 94, cx + dir * 7, cy - 78);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Floating Golden Crown Shard
    const crownBob = Math.sin(t * 4) * 2.5;
    ctx.fillStyle = '#fde68a';
    ctx.beginPath();
    ctx.moveTo(cx, cy - 99 + crownBob);
    ctx.lineTo(cx + 6, cy - 86 + crownBob);
    ctx.lineTo(cx, cy - 81 + crownBob);
    ctx.lineTo(cx - 6, cy - 86 + crownBob);
    ctx.closePath();
    ctx.fill();

    // Three Glowing Sovereign Eyes
    ctx.shadowColor = '#fbbf24';
    ctx.shadowBlur = 10 + d.eyeFlare * 12;
    ctx.fillStyle = d.eyeFlare > 0.35 ? '#fef08a' : '#f87171';
    ctx.beginPath();
    ctx.ellipse(cx - 6, cy - 58, 4.5, 2.2, 0.25, 0, Math.PI * 2);
    ctx.ellipse(cx + 8, cy - 58, 4.5, 2.2, -0.25, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fde047';
    ctx.beginPath();
    ctx.ellipse(cx + 1, cy - 68, 2.6 + d.eyeFlare * 2, 4 + d.eyeFlare * 2, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Foreground 4 Ancient Arms
    for (let i = 4; i < 8; i++) {
      drawArm(ctx, getArmPose(i), false);
    }
  }

  /* ---------- Marching PNG Mob Renderer (Aspect-Safe + Safari-Safe Hit Flash) ---------- */
  function drawMob(ctx, m) {
    const poseKey = `${m.spec.prefix}_${m.pose}`;
    const idleKey = `${m.spec.prefix}_idle`;
    const sprite = ARENA.sprites[poseKey] || ARENA.sprites[idleKey] || null;
    const rawImg = ARENA.images[poseKey]?.complete && ARENA.images[poseKey]?.naturalWidth > 0
      ? ARENA.images[poseKey]
      : (ARENA.images[idleKey]?.complete && ARENA.images[idleKey]?.naturalWidth > 0 ? ARENA.images[idleKey] : null);
    const drawable = sprite || rawImg;

    const bob = m.dying ? 0 : Math.abs(Math.sin(m.walkPhase)) * m.spec.bobAmp;
    const tilt = m.dying ? 0.35 : Math.sin(m.walkPhase) * 0.06;
    const drawX = m.x + m.lungeX;
    const drawY = m.y - bob;
    const size = m.spec.size;

    ctx.save();
    if (m.dying) {
      ctx.globalAlpha = Math.max(0, m.deathTimer / 0.52);
    }

    // Contact ground shadow
    const shScale = Math.max(0.65, 1 - bob * 0.03);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
    ctx.beginPath();
    ctx.ellipse(drawX, m.y + 4, size * 0.34 * shScale, 8 * shScale, 0, 0, Math.PI * 2);
    ctx.fill();

    if (m.spec.isBoss && !m.dying) {
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.65)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(drawX, m.y + 4, size * 0.44, 11, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(drawX, drawY - size * 0.46);
    ctx.rotate(tilt);
    if (m.hitFlash > 0) {
      ctx.scale(1.08, 0.92);
    }
    if (m.spec.flipX) ctx.scale(-1, 1);

    if (drawable) {
      const dwSrc = drawable.width || drawable.naturalWidth || 1;
      const dhSrc = drawable.height || drawable.naturalHeight || 1;
      const ratio = dwSrc / dhSrc;
      const drawW = ratio >= 1 ? size : size * ratio;
      const drawH = ratio >= 1 ? size / ratio : size;
      ctx.drawImage(drawable, -drawW / 2, -drawH / 2, drawW, drawH);

      // Safari-safe additive impact flash (no expensive ctx.filter)
      if (m.hitFlash > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.min(0.8, m.hitFlash * 3.2);
        ctx.drawImage(drawable, -drawW / 2, -drawH / 2, drawW, drawH);
        ctx.restore();
      }
    } else {
      ctx.fillStyle = m.spec.isBoss ? '#7f1d1d' : '#1e293b';
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.36, 0, Math.PI * 2);
      ctx.fill();
      ctx.font = `${Math.round(size * 0.48)}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(m.spec.emoji, 0, 2);
    }
    ctx.restore();

    if (!m.dying) {
      const barW = m.spec.isBoss ? 88 : 54;
      const barH = m.spec.isBoss ? 7 : 5;
      const bx = drawX - barW / 2;
      const by = drawY - size - 6;
      const pct = Math.max(0, m.hp / m.maxHp);

      ctx.fillStyle = 'rgba(8, 12, 20, 0.88)';
      ctx.fillRect(bx - 1, by - 1, barW + 2, barH + 2);
      ctx.fillStyle = m.spec.isBoss ? '#fbbf24' : '#ef4444';
      ctx.fillRect(bx, by, barW * pct, barH);

      if (m.spec.isBoss) {
        ctx.font = '700 10px ui-monospace, Menlo, monospace';
        ctx.textAlign = 'center';
        ctx.fillStyle = '#fde68a';
        ctx.fillText(`WARLORD · ${m.hp}`, drawX, by - 4);
      }
    }

    ctx.restore();
  }

  /* ---------- Spell Renderers ---------- */
  function drawGroundSpikes(ctx) {
    ARENA.spikes.forEach((s) => {
      if (s.delay > 0) return;
      const p = s.age / s.dur;
      let hFrac = 1;
      if (p < 0.16) hFrac = p / 0.16;
      else if (p > 0.65) hFrac = Math.max(0, 1 - (p - 0.65) / 0.35);

      const h = s.maxH * hFrac;
      const w = s.width;
      if (h < 2) return;

      ctx.save();
      ctx.globalAlpha = p > 0.7 ? Math.max(0, 1 - (p - 0.7) / 0.3) : 1;

      ctx.fillStyle = 'rgba(239, 68, 68, 0.55)';
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, w * 0.9, 5, 0, 0, Math.PI * 2);
      ctx.fill();

      const grad = ctx.createLinearGradient(s.x, s.y - h, s.x, s.y);
      grad.addColorStop(0, s.isCrit ? '#fef08a' : '#f87171');
      grad.addColorStop(0.35, '#991b1b');
      grad.addColorStop(1, '#181024');
      ctx.fillStyle = grad;
      ctx.strokeStyle = s.isCrit ? '#fbbf24' : '#ef4444';
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.moveTo(s.x - w / 2, s.y);
      ctx.lineTo(s.x - w * 0.16, s.y - h * 0.65);
      ctx.lineTo(s.x, s.y - h);
      ctx.lineTo(s.x + w * 0.22, s.y - h * 0.58);
      ctx.lineTo(s.x + w / 2, s.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.beginPath();
      ctx.moveTo(s.x + w * 0.2, s.y);
      ctx.lineTo(s.x + w * 0.68, s.y - h * 0.48);
      ctx.lineTo(s.x + w * 0.72, s.y);
      ctx.closePath();
      ctx.fill();

      ctx.restore();
    });
  }

  function drawProjectiles(ctx) {
    ARENA.projectiles.forEach((p) => {
      if (p.kind === 'fireball' && p.t < 0) return;
      ctx.save();
      if (p.trail.length > 1) {
        for (let i = 0; i < p.trail.length - 1; i++) {
          const frac = (i + 1) / p.trail.length;
          ctx.strokeStyle = p.kind === 'fireball'
            ? `rgba(249, 115, 22, ${frac * 0.72})`
            : `rgba(231, 192, 120, ${frac * 0.68})`;
          ctx.lineWidth = p.radius * frac * 1.4;
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.trail[i].x, p.trail[i].y);
          ctx.lineTo(p.trail[i + 1].x, p.trail[i + 1].y);
          ctx.stroke();
        }
      }
      const r = p.radius;
      const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, r * 2.1);
      if (p.kind === 'fireball') {
        g.addColorStop(0, '#fef9c3');
        g.addColorStop(0.4, '#f97316');
        g.addColorStop(0.75, 'rgba(220, 38, 38, 0.72)');
        g.addColorStop(1, 'rgba(220, 38, 38, 0)');
      } else {
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.45, '#fde68a');
        g.addColorStop(1, 'rgba(212, 166, 86, 0)');
      }
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(p.x, p.y, r * 2.1, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function drawVoidLasers(ctx) {
    ARENA.lasers.forEach((l) => {
      ctx.save();
      if (l.age < l.chargeDur) {
        const p = l.age / l.chargeDur;
        const r = 36 * (1 - p * 0.55);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(l.x, l.y, r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.fillStyle = 'rgba(251, 191, 36, 0.65)';
        ctx.beginPath();
        ctx.arc(l.x, l.y, 10 + p * 10, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        return;
      }

      const fireAge = l.age - l.chargeDur;
      const fade = Math.max(0, 1 - fireAge / l.fireDur);
      const beamH = l.width * (0.65 + fade * 0.6);

      ctx.globalAlpha = fade * 0.75;
      ctx.fillStyle = l.isCrit ? '#f59e0b' : '#dc2626';
      ctx.fillRect(l.x, l.y - beamH * 0.9, VIRTUAL_W - l.x, beamH * 1.8);

      ctx.globalAlpha = Math.min(1, fade * 1.2);
      ctx.fillStyle = '#090710';
      ctx.fillRect(l.x, l.y - beamH * 0.42, VIRTUAL_W - l.x, beamH * 0.84);

      ctx.fillStyle = '#fef08a';
      ctx.fillRect(l.x, l.y - beamH * 0.16, VIRTUAL_W - l.x, beamH * 0.32);

      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(l.x, l.y);
      for (let bx = l.x + 28; bx < VIRTUAL_W; bx += 36) {
        ctx.lineTo(bx, l.y + (Math.random() - 0.5) * beamH * 1.5);
      }
      ctx.stroke();

      const flare = ctx.createRadialGradient(l.x, l.y, 4, l.x, l.y, beamH * 1.5);
      flare.addColorStop(0, '#ffffff');
      flare.addColorStop(0.4, '#fbbf24');
      flare.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = flare;
      ctx.beginPath();
      ctx.arc(l.x, l.y, beamH * 1.5, 0, Math.PI * 2);
      ctx.fill();

      ctx.restore();
    });
  }

  function drawRings(ctx) {
    ARENA.rings.forEach((rg) => {
      const alpha = Math.max(0, rg.life / rg.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha * 0.85;
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = 3 * alpha + 1;
      ctx.beginPath();
      ctx.arc(rg.x, rg.y, rg.r, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawLifestealWisps(ctx) {
    ARENA.wisps.forEach((w) => {
      ctx.save();
      const g = ctx.createRadialGradient(w.x, w.y, 1, w.x, w.y, 13);
      g.addColorStop(0, '#dcfce7');
      g.addColorStop(0.45, '#4ade80');
      g.addColorStop(1, 'rgba(34, 197, 94, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(w.x, w.y, 13, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  /* ---------- HUD & Loop Control ---------- */
  function setBanner(text) {
    const el = document.getElementById('raidBattleBanner');
    if (el) el.textContent = text;
  }

  function updateArenaHudDom() {
    const hpPct = Math.max(0, (APP.raid.knightHp / Math.max(1, APP.raid.knightMaxHp)) * 100);
    const hpFill = document.getElementById('demonHpFill');
    const hpVal = document.getElementById('demonHpValue');
    if (hpFill) hpFill.style.width = `${hpPct}%`;
    if (hpVal) hpVal.textContent = `${Math.max(0, APP.raid.knightHp)} / ${APP.raid.knightMaxHp} HP`;

    const waveTitle = document.getElementById('waveTitleLabel');
    const waveVal = document.getElementById('waveProgressValue');
    const waveFill = document.getElementById('waveProgressFill');
    const waveSub = document.getElementById('waveSubStatus');

    const total = Math.max(1, ARENA.totalWaveMobs);
    const pct = Math.min(100, (ARENA.mobsDefeatedInWave / total) * 100);
    if (waveFill) waveFill.style.width = `${pct}%`;

    const activeCount = getAliveMobsSorted().length;
    if (APP.raid.isEndless) {
      if (waveTitle) waveTitle.textContent = `PHASE ${APP.raid.phase} CRUSADE`;
      if (waveVal) waveVal.textContent = `${ARENA.mobsDefeatedInWave} / ${total} (∞)`;
      if (waveSub) waveSub.textContent = `${ARENA.totalKills} total slain · ${activeCount} marching`;
      const endPill = document.getElementById('raidEndlessScorePill');
      if (endPill) {
        endPill.textContent = `Phase ${APP.raid.phase} · ${APP.raid.hitsLanded} Casts · +${APP.raid.endlessCoinsEarned} Gold`;
      }
    } else {
      if (waveTitle) waveTitle.textContent = (APP.raid.tierCfg?.subtitle || 'MARCHING WAVE').toUpperCase();
      if (waveVal) waveVal.textContent = `${ARENA.mobsDefeatedInWave} / ${total} Slain`;
      if (waveSub) waveSub.textContent = `${activeCount} advancing · ${ARENA.spawnQueue.length} in reserve`;
    }

    const comboEl = document.getElementById('raidComboPill');
    const critEl = document.getElementById('raidCritPill');
    if (comboEl) comboEl.textContent = `Combo x${APP.raid.combo}`;
    if (critEl) critEl.textContent = `Crits: +${APP.raid.critCoinsEarned} Gold`;

    if (APP.raid.active) {
      updateRaidWpmOnly();
    }
  }

  function loop(ts) {
    if (!ARENA.lastTs) ARENA.lastTs = ts;
    const dt = Math.min(0.05, Math.max(0.001, (ts - ARENA.lastTs) / 1000));
    ARENA.lastTs = ts;

    updateArena(dt);
    drawArena();

    if (APP.raid.active || ARENA.particles.length > 0 || ARENA.lasers.length > 0 || ARENA.rings.length > 0) {
      ARENA.rafId = requestAnimationFrame(loop);
    } else {
      ARENA.rafId = null;
    }
  }

  function stopCanvasLoop() {
    if (ARENA.rafId) {
      cancelAnimationFrame(ARENA.rafId);
      ARENA.rafId = null;
    }
    if (APP.raid.tickInterval) {
      clearInterval(APP.raid.tickInterval);
      APP.raid.tickInterval = null;
    }
    if (APP.raid.poseTimeout) {
      clearTimeout(APP.raid.poseTimeout);
      APP.raid.poseTimeout = null;
    }
  }

  /* ---------- Override Global Barracks Combat Functions ---------- */
  window.stopRaidLoop = stopCanvasLoop;

  window.startRaid = function startAncientDemonLordRaid(tierId) {
    upgradeBarracksDom();
    const tierCfg = TIER_WAVE_CONFIG[tierId];
    if (!tierCfg) return;

    const subjFilter = document.getElementById('raidSubjectFilter').value;
    const all = getAllRaidWords();
    if (!all.length) {
      showToast('No Barracks phrases available. Add or bulk import phrases first.');
      return;
    }

    let pool = all.filter((p) => {
      const matchSubj = subjFilter === 'ALL' || p.subjectId === subjFilter;
      const matchDiff = tierCfg.difficulties.includes(p.difficulty);
      return matchSubj && matchDiff;
    });
    if (pool.length < 3) {
      pool = all.filter((p) => subjFilter === 'ALL' || p.subjectId === subjFilter);
    }
    if (!pool.length) pool = all;

    stopCanvasLoop();
    ensureAudio();

    APP.raid = {
      active: true,
      tier: RAID_TIERS[tierId] || { id: tierId, label: tierCfg.label, enemyName: tierCfg.subtitle, rewardKey: tierCfg.rewardKey, difficulties: tierCfg.difficulties },
      tierCfg,
      isEndless: Boolean(tierCfg.isEndless),
      phase: 1,
      hitsLanded: 0,
      totalHealed: 0,
      endlessCoinsEarned: 0,
      knightHp: 120,
      knightMaxHp: 120,
      enemyHp: 100,
      enemyMaxHp: 100,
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

    ARENA.mobs = [];
    ARENA.projectiles = [];
    ARENA.spikes = [];
    ARENA.lasers = [];
    ARENA.rings = [];
    ARENA.particles = [];
    ARENA.floats = [];
    ARENA.wisps = [];
    ARENA.spawnQueue = buildWaveQueue(tierCfg, 1);
    ARENA.totalWaveMobs = ARENA.spawnQueue.length;
    ARENA.mobsDefeatedInWave = 0;
    ARENA.totalKills = 0;
    ARENA.spellRotation = 0;
    ARENA.spawnTimer = 0.25;
    ARENA.passiveTimer = 0;
    ARENA.shakeMag = 0;
    ARENA.shakeTime = 0;
    ARENA.hitstop = 0;
    ARENA.hurtFlash = 0;
    ARENA.healFlash = 0;
    ARENA.lastTs = 0;

    if (ARENA.spawnQueue.length > 0) spawnMob(ARENA.spawnQueue.shift());
    if (ARENA.spawnQueue.length > 0) {
      spawnMob(ARENA.spawnQueue.shift());
      if (ARENA.mobs[1]) ARENA.mobs[1].x += 95;
    }

    document.getElementById('raidSetupCard').classList.add('hidden');
    document.getElementById('raidArenaCard').classList.remove('hidden');
    document.getElementById('raidResultBox').classList.add('hidden');
    document.getElementById('raidTierBadge').textContent = `${tierCfg.label} · ${tierCfg.subtitle}`;
    document.getElementById('raidEndlessScorePill').classList.toggle('hidden', !APP.raid.isEndless);
    document.getElementById('btnRetreatRaid').textContent = APP.raid.isEndless ? 'Retreat & Bank' : 'Retreat';

    setBanner(
      APP.raid.isEndless
        ? 'Endless Crusade begun! Type to rain Spikes, Fireballs & Void Lasers!'
        : 'Mobs advancing! Type legal phrases to unleash ancient magic.'
    );

    const input = document.getElementById('raidTypingInput');
    input.disabled = false;
    input.value = '';

    sizeArenaCanvas();
    loadNextRaidPhrase();
    updateArenaHudDom();

    ARENA.rafId = requestAnimationFrame(loop);
    setTimeout(() => input.focus(), 60);
  };

  window.handleRaidTyping = function handleAncientDemonLordTyping(e) {
    if (!APP.raid.active || !APP.raid.currentPhrase) return;
    const typed = e.target.value;
    const target = APP.raid.currentPhrase.text;

    if (typed.length > APP.raid.prevInputLen) {
      const idx = typed.length - 1;
      APP.raid.totalTypedChars += 1;
      if (idx < target.length && typed[idx].toLowerCase() === target[idx].toLowerCase()) {
        APP.raid.correctTypedChars += 1;
        fireKeystrokeBolt();
      } else {
        APP.raid.phraseHadMistake = true;
        APP.raid.combo = 0;
      }
    }
    APP.raid.prevInputLen = typed.length;

    renderRaidPhraseDisplay(typed);
    updateArenaHudDom();

    if (typed.length === target.length && typed.toLowerCase() === target.toLowerCase()) {
      unleashDemonLordSpell();
    }
  };

  function unleashDemonLordSpell() {
    const p = APP.raid.currentPhrase;
    APP.raid.combo += 1;
    APP.raid.hitsLanded += 1;

    const comboBonus = Math.min(24, APP.raid.combo * 2);
    let dmg = (p.baseDamage || 20) + comboBonus;
    const isCritEligible = p.critBonusCoins > 0 || p.difficulty === 'hard' || p.difficulty === 'boss';
    const isCrit = !APP.raid.phraseHadMistake && isCritEligible;

    let critCoins = 0;
    if (isCrit) {
      critCoins = p.critBonusCoins || APP.config.rewards.raidCritPhraseBonus || 2;
      dmg = Math.round(dmg * 1.35);
      APP.raid.critCoinsEarned += critCoins;
    }

    if (APP.raid.isEndless) {
      APP.raid.endlessCoinsEarned += 3;
    }

    if (getAliveMobsSorted().length === 0 && ARENA.spawnQueue.length > 0) {
      spawnMob(ARENA.spawnQueue.shift());
      if (ARENA.mobs[ARENA.mobs.length - 1]) {
        ARENA.mobs[ARENA.mobs.length - 1].x = VIRTUAL_W - 70;
      }
    }

    const frontMob = getAliveMobsSorted()[0];
    const healSrcX = frontMob ? frontMob.x : VIRTUAL_W * 0.55;
    const healSrcY = frontMob ? frontMob.y : FLOOR_Y - 30;
    const rawHeal = Math.max(5, Math.round(dmg * (isCrit ? 0.32 : 0.25)));
    const healed = healDemonLord(rawHeal, healSrcX, healSrcY);
    const healTag = healed > 0 ? ` · +${healed} HP` : '';

    let spellName = '';
    if (isCrit || p.difficulty === 'hard' || p.difficulty === 'boss' || APP.raid.combo % 3 === 0) {
      castVoidLaser(dmg, isCrit);
      spellName = isCrit ? `ABYSSAL VOID LASER CRIT (+${critCoins} Gold)` : 'ABYSSAL VOID LASER';
    } else if (ARENA.spellRotation % 2 === 0) {
      castGroundSpikes(dmg, isCrit, false);
      spellName = 'OBSIDIAN GROUND SPIKES';
    } else {
      castFireballVolley(dmg, isCrit, false);
      spellName = 'HELLFIRE VOLLEY';
    }
    ARENA.spellRotation += 1;

    setBanner(`${spellName} · ${dmg} DMG${healTag}`);
    updateArenaHudDom();
    loadNextRaidPhrase();
  }

  window.finishRaid = async function finishAncientDemonLordRaid(victory, retreated = false) {
    if (!APP.raid.active && !victory && !retreated) return;
    const finalWpm = updateRaidWpmOnly();
    APP.raid.active = false;
    document.getElementById('raidTypingInput').disabled = true;

    const tierCfg = APP.raid.tierCfg || TIER_WAVE_CONFIG.skirmish;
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

      setBanner(
        retreated
          ? `RETREATED · Banked +${totalCoins} Gold (${ARENA.totalKills} mobs slain)`
          : `FALLEN IN PHASE ${APP.raid.phase} · ${ARENA.totalKills} mobs slain`
      );
      headline = `Endless Siege Ended · Earned +${totalCoins} Gold (${APP.raid.endlessCoinsEarned} siege + ${APP.raid.critCoinsEarned} crit)`;
    } else {
      const baseReward = APP.config.rewards[tierCfg.rewardKey] || 40;
      if (victory) {
        totalCoins = baseReward + APP.raid.critCoinsEarned;
        APP.state.coins += totalCoins;
        APP.state.raidStats.wins += 1;
        if (tierCfg.id === 'boss') APP.state.raidStats.bossesDefeated += 1;
        if (finalWpm > APP.state.raidStats.bestWpm) APP.state.raidStats.bestWpm = finalWpm;
        playSfx('phase');
        setBanner(`VICTORY · ${tierCfg.subtitle} Annihilated!`);
        headline = `Victory · Earned +${totalCoins} Gold (${baseReward} base + ${APP.raid.critCoinsEarned} crit)`;
      } else {
        totalCoins = APP.raid.damageDealt > 0 ? 5 + APP.raid.critCoinsEarned : 0;
        APP.state.coins += totalCoins;
        setBanner('THRONE BREACHED · Regroup & unleash your wrath again.');
        headline = `Siege Failed${totalCoins > 0 ? ` (+${totalCoins} Gold training reward)` : ''}`;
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
        Speed: ${finalWpm} WPM · Spells Cast: ${APP.raid.hitsLanded} · Mobs Slain: ${ARENA.totalKills} · Damage: ${APP.raid.damageDealt} · Lifesteal Healed: +${APP.raid.totalHealed} HP${APP.raid.isEndless ? ` · Phases Cleared: ${Math.max(0, APP.raid.phase - 1)}` : ''}
      </p>
      <div class="btn-row">
        <button type="button" class="btn btn-gold btn-sm" id="btnRetryRaid">${APP.raid.isEndless ? 'Run Endless Again' : 'Fight Again'}</button>
        <button type="button" class="btn btn-surface btn-sm" id="btnBackToBarracks">Back to Barracks</button>
      </div>
    `;

    document.getElementById('btnRetryRaid').addEventListener('click', () => startRaid(tierCfg.id));
    document.getElementById('btnBackToBarracks').addEventListener('click', exitRaidArena);
  };

  window.exitRaidArena = function exitAncientDemonLordArena() {
    stopCanvasLoop();
    APP.raid.active = false;
    document.getElementById('raidArenaCard').classList.add('hidden');
    document.getElementById('raidSetupCard').classList.remove('hidden');
  };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', upgradeBarracksDom);
  } else {
    upgradeBarracksDom();
  }
})();
