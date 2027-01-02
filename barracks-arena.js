/* JurisKeep — Ancient Multi-Armed Demon Lord Barracks Canvas Engine (v9: Hulking 3/4 Colossus + World-Breaker)
 * Bulky 3/4 side-facing 6-armed Ancient Demon Lord (looking RIGHT at enemies, dynamically striding & lunging)
 * Features:
 *   - 3/4 side-profile horned colossus with broad spiked pauldrons, muscular armored limbs, molten weapons & striding legs
 *   - Active prowling movement, weight shifts, stomp dust, forward attack lunges, laser recoil & live mob gaze tracking
 *   - Robust typing normalization (smart quotes/dashes/NBSP/extra spaces) + red overflow display + Enter fallback
 *   - World-Splitting Attacks:
 *       1. Keystroke Arcane Bolts (rapid arm-snap barrage)
 *       2. Tectonic Rift (ground-ripping magma fissure + obsidian spires + flying rock debris + knock-up)
 *       3. Apocalyptic Meteor Cataclysm (sky portals + diagonal blazing meteors + shockwave domes + craters)
 *       4. World-Split Void Laser (eclipse dimming + singularity suck-in + reality cracks + impact frame + horizon scar)
 *   - Preserves Skirmish, Standard, Boss, Endless Siege, Focus Subject, Lifesteal wisps, SFX toggle, and Zen Mode.
 */

(function initAncientDemonLordBarracks() {
  const VIRTUAL_W = 960;
  const VIRTUAL_H = 360;
  const FLOOR_Y = 308;
  const DEMON_HOME_X = 162;
  const DEMON_MIN_X = 104;
  const DEMON_MAX_X = 228;
  const DEMON_BASE_Y = 204;

  const MAX_PARTICLES = 240;
  const MAX_DEBRIS = 42;
  const MAX_SCARS = 12;
  const MAX_CRACKS = 10;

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
      mass: 0.85,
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
      mass: 1.0,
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
      mass: 1.25,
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
      mass: 2.4,
      isBoss: true
    }
  };

  // 6 bulky 3/4-profile arms: 3 far-side (depth rear) + 3 near-side (massive foreground)
  // Weapons on upper-rear (molten greatsword) and upper-front (jagged magma war-axe); mid & lower arms cast!
  const ARM_SLOTS = [
    // Far-side arms (behind torso, emerging on right/upper side toward enemies)
    { id: 0, back: true,  role: 'sword', sx: 22,  sy: -46, len1: 42, len2: 44, thick: 11.5, a1: -0.95, a2: -0.52, phase: 0.2 },
    { id: 1, back: true,  role: 'cast',  sx: 30,  sy: -20, len1: 44, len2: 46, thick: 11.0, a1: -0.25, a2: -0.05, phase: 1.4 },
    { id: 2, back: true,  role: 'slam',  sx: 26,  sy:  6,  len1: 42, len2: 44, thick: 11.0, a1:  0.42, a2:  0.18, phase: 2.7 },
    // Near-side arms (massive foreground armored limbs)
    { id: 3, back: false, role: 'axe',   sx: -24, sy: -42, len1: 48, len2: 50, thick: 14.5, a1: -2.25, a2: -1.42, phase: 0.9 },
    { id: 4, back: false, role: 'cast',  sx: -12, sy: -14, len1: 50, len2: 52, thick: 14.0, a1:  0.18, a2: -0.14, phase: 2.1 },
    { id: 5, back: false, role: 'slam',  sx: -18, sy:  14, len1: 46, len2: 48, thick: 13.5, a1:  0.74, a2:  0.22, phase: 3.5 }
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
    noiseBuffer: null,
    images: {},
    sprites: {},
    bgImage: null,
    bgCanvas: null,
    mobs: [],
    projectiles: [],
    spikes: [],
    lasers: [],
    portals: [],
    skyCracks: [],
    scars: [],
    debris: [],
    rings: [],
    bgBolts: [],
    particles: [],
    floats: [],
    wisps: [],
    riftWaves: [],
    spawnQueue: [],
    spawnTimer: 0,
    passiveTimer: 0,
    stormTimer: 0,
    totalWaveMobs: 0,
    mobsDefeatedInWave: 0,
    totalKills: 0,
    spellRotation: 0,
    shakeMag: 0,
    shakeTime: 0,
    shakeDirY: 0,
    hitstop: 0,
    dimmer: 0,
    dimmerTarget: 0,
    flashAlpha: 0,
    flashColor: '#ffffff',
    splitScar: 0,
    splitScarY: DEMON_BASE_Y - 4,
    hurtFlash: 0,
    healFlash: 0,
    demon: {
      x: DEMON_HOME_X,
      y: DEMON_BASE_Y,
      vx: 0,
      targetX: DEMON_HOME_X,
      stridePhase: 0,
      lastStompSign: 1,
      lungeX: 0,
      recoil: 0,
      bodyDrop: 0,
      lean: 0.08,
      aimAngle: 0,
      jawOpen: 0,
      castType: 'idle',
      castTimer: 0,
      castDuration: 0.5,
      eyeFlare: 0,
      haloAngle: 0,
      armKick: [0, 0, 0, 0, 0, 0],
      nextKickArm: 4
    }
  };

  function getMeleeStopX() {
    return Math.min(350, Math.max(228, ARENA.demon.x + ARENA.demon.lungeX + 114));
  }

  /* ---------- Text Normalization (Fixes Smart Punctuation / Extra Spaces) ---------- */
  function normalizeRaidChar(ch) {
    return String(ch ?? '')
      .replace(/\u00A0/g, ' ')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .replace(/[\u2013\u2014]/g, '-')
      .toLowerCase();
  }

  function normalizeRaidText(str) {
    return normalizeRaidChar(str).replace(/\s+/g, ' ').trim();
  }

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
        background: #06080f;
        overflow: hidden;
        margin-bottom: 14px;
        box-shadow: 0 16px 42px rgba(0, 0, 0, 0.65);
      }
      .raid-canvas-el {
        display: block;
        width: 100%;
        height: auto;
        aspect-ratio: 960 / 360;
        background: #06080f;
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
        background: rgba(9, 13, 21, 0.82);
        backdrop-filter: blur(6px);
        border: 1px solid rgba(212, 166, 86, 0.48);
        border-radius: 999px;
        padding: 5px 14px;
        font-size: 0.78rem;
        font-weight: 700;
        color: #fde68a;
        text-align: center;
        text-shadow: 0 2px 6px rgba(0, 0, 0, 0.92);
        max-width: 410px;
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
        color: rgba(226, 232, 240, 0.9);
        text-shadow: 0 1px 4px rgba(0, 0, 0, 0.95);
      }
      .arena-spell-legend span {
        background: rgba(9, 13, 21, 0.72);
        border: 1px solid rgba(255, 255, 255, 0.09);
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
          background: rgba(9, 13, 21, 0.94);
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

  /* ---------- Web Audio Zero-Asset Cataclysm Synth SFX ---------- */
  function ensureAudio() {
    if (!ARENA.sfxEnabled) return null;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      if (!ARENA.audioCtx) ARENA.audioCtx = new AC();
      if (ARENA.audioCtx.state === 'suspended') ARENA.audioCtx.resume();
      if (!ARENA.noiseBuffer && ARENA.audioCtx.createBuffer) {
        const len = ARENA.audioCtx.sampleRate * 1.2;
        const buf = ARENA.audioCtx.createBuffer(1, len, ARENA.audioCtx.sampleRate);
        const data = buf.getChannelData(0);
        for (let i = 0; i < len; i++) data[i] = Math.random() * 2 - 1;
        ARENA.noiseBuffer = buf;
      }
      return ARENA.audioCtx;
    } catch {
      return null;
    }
  }

  function playNoiseBurst(ctx, start, dur, filterFreq, endFreq, vol, type = 'lowpass') {
    if (!ARENA.noiseBuffer) return;
    const src = ctx.createBufferSource();
    src.buffer = ARENA.noiseBuffer;
    const filt = ctx.createBiquadFilter();
    filt.type = type;
    filt.frequency.setValueAtTime(filterFreq, start);
    filt.frequency.exponentialRampToValueAtTime(Math.max(40, endFreq), start + dur);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol, start);
    gain.gain.exponentialRampToValueAtTime(0.001, start + dur);
    src.connect(filt).connect(gain).connect(ctx.destination);
    src.start(start);
    src.stop(start + dur + 0.02);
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
        osc.frequency.setValueAtTime(520 + Math.random() * 170, now);
        osc.frequency.exponentialRampToValueAtTime(210, now + 0.045);
        gain.gain.setValueAtTime(0.055, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.05);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.055);
      } else if (kind === 'spikes') {
        const sub = ctx.createOscillator();
        const subGain = ctx.createGain();
        sub.type = 'sawtooth';
        sub.frequency.setValueAtTime(118, now);
        sub.frequency.exponentialRampToValueAtTime(36, now + 0.52);
        subGain.gain.setValueAtTime(0.16, now);
        subGain.gain.exponentialRampToValueAtTime(0.001, now + 0.54);
        sub.connect(subGain).connect(ctx.destination);
        sub.start(now);
        sub.stop(now + 0.56);
        playNoiseBurst(ctx, now, 0.45, 780, 95, 0.14, 'lowpass');
        playNoiseBurst(ctx, now + 0.04, 0.22, 1800, 420, 0.09, 'bandpass');
      } else if (kind === 'fireball') {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(420, now);
        osc.frequency.exponentialRampToValueAtTime(75, now + 0.36);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.4);
        playNoiseBurst(ctx, now, 0.55, 1100, 180, 0.11, 'bandpass');
      } else if (kind === 'boom') {
        const sub = ctx.createOscillator();
        const g = ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(125, now);
        sub.frequency.exponentialRampToValueAtTime(32, now + 0.28);
        g.gain.setValueAtTime(0.14, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.3);
        sub.connect(g).connect(ctx.destination);
        sub.start(now);
        sub.stop(now + 0.32);
        playNoiseBurst(ctx, now, 0.26, 620, 70, 0.11, 'lowpass');
      } else if (kind === 'laser') {
        const rise = ctx.createOscillator();
        const rg = ctx.createGain();
        rise.type = 'sine';
        rise.frequency.setValueAtTime(160, now);
        rise.frequency.exponentialRampToValueAtTime(980, now + 0.2);
        rg.gain.setValueAtTime(0.09, now);
        rg.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        rise.connect(rg).connect(ctx.destination);
        rise.start(now);
        rise.stop(now + 0.23);

        const beamStart = now + 0.19;
        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        osc1.type = 'sawtooth';
        osc2.type = 'square';
        osc1.frequency.setValueAtTime(195, beamStart);
        osc1.frequency.exponentialRampToValueAtTime(38, beamStart + 0.68);
        osc2.frequency.setValueAtTime(96, beamStart);
        osc2.frequency.exponentialRampToValueAtTime(28, beamStart + 0.68);
        gain.gain.setValueAtTime(0.15, beamStart);
        gain.gain.exponentialRampToValueAtTime(0.001, beamStart + 0.72);
        osc1.connect(gain);
        osc2.connect(gain);
        gain.connect(ctx.destination);
        osc1.start(beamStart);
        osc2.start(beamStart);
        osc1.stop(beamStart + 0.74);
        osc2.stop(beamStart + 0.74);
        playNoiseBurst(ctx, beamStart, 0.65, 2200, 120, 0.16, 'lowpass');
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
        [220, 330, 440, 660].forEach((freq, idx) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'triangle';
          osc.frequency.setValueAtTime(freq, now + idx * 0.065);
          gain.gain.setValueAtTime(0.09, now + idx * 0.065);
          gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.065 + 0.28);
          osc.connect(gain).connect(ctx.destination);
          osc.start(now + idx * 0.065);
          osc.stop(now + idx * 0.065 + 0.3);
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
        'Command the Hulking Multi-Armed Demon Lord against marching PNG mob waves. Keystrokes fire Arcane Bolts; completed phrases unleash Tectonic Rift Spikes, Apocalyptic Meteor Rain, and World-Splitting Void Lasers with Lifesteal.';
    }

    const tierCards = document.querySelectorAll('#raidSetupCard .raid-tier-card');
    const copyMap = [
      {
        title: 'Skirmish — Vanguard Wave',
        desc: '6 marching mobs (Goblin Clerks & Foot Knights) · Tectonic Rifts, Meteors & Void Lasers · Lifesteal active',
        btn: 'Launch Skirmish'
      },
      {
        title: 'Standard — Crusader Assault',
        desc: '9 marching mobs (Knights & Dark Champions) · Harder maxims · Full world-splitting arsenal',
        btn: 'Unleash Demon Lord'
      },
      {
        title: 'Boss — Grand Inquisition',
        desc: '11-mob siege ending with a Giant Warlord Boss · Heavy codal phrases · Sky-shattering cataclysms',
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
            <div id="demonSubStatus" class="arena-hud-sub">6-Armed Colossus · Lifesteal Active</div>
          </div>

          <div id="raidBattleBanner" class="arena-banner-pill">Type to split earth &amp; sky!</div>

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
          <span>Phrases: 🌋 Tectonic Rift &amp; ☄ Meteor Rain</span>
          <span>Combo ×3 / Crits / Hard: ⚡ World-Split Laser</span>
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
      if (tierCfg.hasFinalBoss && i === count - 1) queue.push('warlord');
      else queue.push(tierCfg.roster[i % tierCfg.roster.length]);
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
    const laneOffset = (Math.random() - 0.5) * 30;

    ARENA.mobs.push({
      id: `mob-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      typeKey,
      spec,
      x: VIRTUAL_W + 46 + Math.random() * 28,
      y: FLOOR_Y + laneOffset,
      liftY: 0,
      vy: 0,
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

  /* ---------- VFX Generators ---------- */
  function pushParticle(pt) {
    if (ARENA.particles.length >= MAX_PARTICLES) ARENA.particles.shift();
    ARENA.particles.push(pt);
  }

  function spawnFloat(x, y, text, color, scale = 1) {
    ARENA.floats.push({ x, y, vy: -52, text, color, scale, life: 0.96, maxLife: 0.96 });
  }

  function spawnRing(x, y, maxR, color, flatY = 1) {
    ARENA.rings.push({ x, y, r: 8, maxR, color, flatY, life: 0.42, maxLife: 0.42 });
  }

  function spawnBurst(x, y, color, count = 10, speed = 150, gravity = 220) {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = (0.3 + Math.random() * 0.9) * speed;
      pushParticle({
        x, y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 45,
        r: 2 + Math.random() * 3.8,
        color,
        life: 0.36 + Math.random() * 0.36,
        maxLife: 0.72,
        gravity
      });
    }
  }

  function spawnRockDebris(x, y, count = 6, power = 1.0) {
    for (let i = 0; i < count; i++) {
      if (ARENA.debris.length >= MAX_DEBRIS) ARENA.debris.shift();
      const s = 4 + Math.random() * 8;
      const pts = [];
      for (let v = 0; v < 5; v++) {
        const a = (v / 5) * Math.PI * 2;
        const rad = s * (0.65 + Math.random() * 0.45);
        pts.push({ x: Math.cos(a) * rad, y: Math.sin(a) * rad });
      }
      ARENA.debris.push({
        x: x + (Math.random() - 0.5) * 32,
        y: y - Math.random() * 10,
        vx: (Math.random() - 0.35) * 260 * power,
        vy: -(170 + Math.random() * 250) * power,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 14,
        pts,
        glow: Math.random() < 0.45,
        life: 1.0 + Math.random() * 0.55,
        maxLife: 1.55
      });
    }
  }

  function spawnRealityCrack(originX, originY, mainAngle, length, color = '#fbbf24', branches = 2, dur = 1.25) {
    if (ARENA.skyCracks.length >= MAX_CRACKS) ARENA.skyCracks.shift();
    const buildPath = (sx, sy, ang, len, segs) => {
      const pts = [{ x: sx, y: sy }];
      let cx = sx;
      let cy = sy;
      const step = len / segs;
      for (let i = 1; i <= segs; i++) {
        const jitter = (Math.random() - 0.5) * 0.58;
        cx += Math.cos(ang + jitter) * step;
        cy += Math.sin(ang + jitter) * step;
        pts.push({ x: cx, y: cy });
      }
      return pts;
    };
    const main = buildPath(originX, originY, mainAngle, length, 6);
    const subPaths = [];
    for (let b = 0; b < branches; b++) {
      const anchor = main[1 + Math.floor(Math.random() * Math.max(1, main.length - 2))];
      const side = b % 2 === 0 ? 1 : -1;
      subPaths.push(buildPath(anchor.x, anchor.y, mainAngle + side * (0.5 + Math.random() * 0.55), length * 0.48, 3));
    }
    ARENA.skyCracks.push({ main, subPaths, color, age: 0, dur });
  }

  function spawnGroundScar(x, width, kind = 'fissure') {
    if (ARENA.scars.length >= MAX_SCARS) ARENA.scars.shift();
    const cracks = [];
    const n = kind === 'crater' ? 6 : 4;
    for (let i = 0; i < n; i++) {
      const ang = (i / n) * Math.PI * 2 + (Math.random() - 0.5) * 0.4;
      const len = width * (0.55 + Math.random() * 0.65);
      cracks.push({
        x1: x, y1: FLOOR_Y + 4,
        x2: x + Math.cos(ang) * len,
        y2: FLOOR_Y + 4 + Math.sin(ang) * len * 0.24
      });
    }
    ARENA.scars.push({ x, width, kind, cracks, age: 0, dur: 6.5 });
  }

  function spawnStormBolt(color = '#f87171') {
    const startX = 90 + Math.random() * (VIRTUAL_W - 140);
    const pts = [{ x: startX, y: 0 }];
    let cx = startX;
    let cy = 0;
    for (let i = 1; i <= 6; i++) {
      cx += (Math.random() - 0.5) * 76;
      cy = (FLOOR_Y * 0.85 * i) / 6;
      pts.push({ x: cx, y: cy });
    }
    ARENA.bgBolts.push({ pts, color, life: 0.22, maxLife: 0.22 });
  }

  function spawnLifestealWisps(fromX, fromY, healAmount) {
    const count = healAmount >= 15 ? 4 : 2;
    const dx = ARENA.demon.x;
    const dy = ARENA.demon.y;
    for (let i = 0; i < count; i++) {
      ARENA.wisps.push({
        x: fromX + (Math.random() - 0.5) * 28,
        y: fromY - 30 + (Math.random() - 0.5) * 24,
        ctrlX: (fromX + dx) * 0.5,
        ctrlY: Math.min(fromY, dy) - 68 - Math.random() * 48,
        startX: fromX,
        startY: fromY - 28,
        t: 0,
        dur: 0.44 + i * 0.08
      });
    }
  }

  function triggerShake(mag, dur = 0.28, dirY = 0) {
    ARENA.shakeMag = Math.max(ARENA.shakeMag, mag);
    ARENA.shakeTime = Math.max(ARENA.shakeTime, dur);
    if (dirY) ARENA.shakeDirY = Math.max(ARENA.shakeDirY, dirY);
  }

  function triggerFlash(color, alpha = 0.55) {
    ARENA.flashColor = color;
    ARENA.flashAlpha = Math.max(ARENA.flashAlpha, alpha);
  }

  /* ---------- Damage & Physics Application ---------- */
  function damageMob(mob, dmg, knockback = 20, isCrit = false, colorOverride = null, liftImpulse = 0) {
    if (!mob || mob.dying) return false;
    const actual = Math.max(1, Math.round(dmg));
    mob.hp = Math.max(0, mob.hp - actual);
    mob.hitFlash = 0.22;
    mob.pose = 'hit';
    const invMass = 1 / (mob.spec.mass || 1);
    mob.knockVel = Math.max(mob.knockVel, knockback * invMass);
    if (liftImpulse > 0) mob.vy = Math.min(mob.vy, -liftImpulse * Math.min(1, invMass * 1.15));
    APP.raid.damageDealt += actual;

    spawnFloat(
      mob.x + (Math.random() - 0.5) * 20,
      mob.y - mob.liftY - mob.spec.size * 0.85,
      isCrit ? `CRIT -${actual}!` : `-${actual}`,
      colorOverride || (isCrit ? '#fbbf24' : '#fde68a'),
      isCrit ? 1.28 : 1.02
    );

    if (mob.hp <= 0) {
      mob.dying = true;
      mob.deathTimer = 0.56;
      mob.pose = 'defeat';
      ARENA.mobsDefeatedInWave += 1;
      ARENA.totalKills += 1;
      playSfx('kill');
      spawnRing(mob.x, mob.y - mob.spec.size * 0.42, mob.spec.isBoss ? 120 : 62, '#fbbf24', 1);
      spawnBurst(mob.x, mob.y - mob.spec.size * 0.45, '#f59e0b', 18, 195);
      spawnBurst(mob.x, mob.y - mob.spec.size * 0.45, '#ef4444', 12, 135);
      spawnRockDebris(mob.x, mob.y - 14, mob.spec.isBoss ? 10 : 4, mob.spec.isBoss ? 1.3 : 0.75);
      spawnLifestealWisps(mob.x, mob.y, 10);
      if (mob.spec.isBoss) {
        ARENA.hitstop = Math.max(ARENA.hitstop, 0.08);
        triggerFlash('#fde68a', 0.6);
        triggerShake(16, 0.48, 4);
        spawnRealityCrack(mob.x, mob.y - 70, -0.6, 220, '#fbbf24', 3, 1.4);
        spawnRealityCrack(mob.x, mob.y - 70, -2.5, 200, '#ef4444', 2, 1.4);
        spawnFloat(mob.x, mob.y - mob.spec.size - 16, 'WARLORD SHATTERED!', '#fef08a', 1.42);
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
    ARENA.healFlash = 0.38;
    spawnLifestealWisps(sourceX, sourceY, rawHeal);
    if (actual > 0) {
      spawnFloat(ARENA.demon.x + 10, ARENA.demon.y - 108, `+${actual} HP`, '#4ade80', 1.1);
    }
    return actual;
  }

  function damageDemonLord(dmg, attackerName) {
    if (!APP.raid.active) return;
    const dx = ARENA.demon.x;
    const dy = ARENA.demon.y;
    if (ARENA.zenMode) {
      spawnRing(dx + 32, dy, 68, '#60a5fa', 1);
      spawnFloat(dx + 12, dy - 92, 'ZEN WARD', '#93c5fd', 0.96);
      return;
    }
    APP.raid.knightHp = Math.max(0, APP.raid.knightHp - dmg);
    APP.raid.combo = 0;
    ARENA.hurtFlash = 0.42;
    ARENA.demon.recoil = 20;
    triggerShake(10, 0.3, 2);
    playSfx('hurt');
    spawnBurst(dx + 36, dy, '#ef4444', 14, 155);
    spawnFloat(dx + 10, dy - 104, `-${dmg} HP`, '#f87171', 1.16);
    setBanner(`${attackerName} breached the barrier for -${dmg} HP!`);
    updateArenaHudDom();

    if (APP.raid.knightHp <= 0) finishRaid(false, false);
  }

  /* ---------- World-Splitting Demon Lord Spell Casts ---------- */
  function fireKeystrokeBolt() {
    const targets = getAliveMobsSorted();
    if (!targets.length) return;
    const target = targets[0];
    // Alternate forward-facing casting & slamming arms (slots 1, 2, 4, 5)
    const castArms = [4, 1, 5, 2];
    const armIdx = castArms[ARENA.demon.nextKickArm % castArms.length];
    ARENA.demon.nextKickArm += 1;
    ARENA.demon.armKick[armIdx] = 1.0;
    ARENA.demon.lungeX = Math.min(18, ARENA.demon.lungeX + 4.5);

    const hand = getArmHandPosition(armIdx);
    const chipDmg = 4 + Math.min(6, Math.floor(APP.raid.combo / 2));

    ARENA.projectiles.push({
      kind: 'bolt',
      x: hand.x,
      y: hand.y,
      targetId: target.id,
      dmg: chipDmg,
      radius: 6.5,
      trail: [],
      life: 1.2
    });
    spawnBurst(hand.x, hand.y, '#fde68a', 4, 80, 40);
    playSfx('key');
  }

  // SPELL 1: TECTONIC RIFT
  function castGroundSpikes(dmg, isCrit, isAmbient = false) {
    const targets = getAliveMobsSorted();
    if (!targets.length) return;
    const d = ARENA.demon;
    const stopX = getMeleeStopX();

    if (!isAmbient) {
      d.castType = 'spikes';
      d.castTimer = 0.66;
      d.castDuration = 0.66;
      d.lungeX = Math.max(d.lungeX, 28);
      d.jawOpen = 1.0;
      d.eyeFlare = 0.82;
      ARENA.dimmerTarget = Math.max(ARENA.dimmerTarget, isCrit ? 0.5 : 0.36);
      ARENA.hitstop = Math.max(ARENA.hitstop, 0.035);
      triggerFlash('#f87171', isCrit ? 0.42 : 0.25);
      triggerShake(isCrit ? 15 : 11, 0.46, 8);
      playSfx('spikes');
      spawnStormBolt('#ef4444');
      spawnGroundScar(stopX + 165, 145, 'fissure');
      spawnGroundScar(Math.min(VIRTUAL_W - 110, targets[0].x + 40), 165, 'fissure');

      ARENA.riftWaves.push({
        x: d.x + 62,
        vx: 1180,
        age: 0,
        dur: 0.68,
        color: isCrit ? '#fde047' : '#f97316'
      });
      spawnRealityCrack(d.x + 68, FLOOR_Y, 0.04, 420, '#f97316', 3, 1.1);
    }

    const hitTargets = isAmbient ? targets.slice(0, 1) : targets.slice(0, 5);
    const startX = Math.max(stopX + 8, hitTargets[0].x - 32);
    const spikeCount = isAmbient ? 2 : (isCrit ? 10 : 7);

    for (let i = 0; i < spikeCount; i++) {
      const targetMob = hitTargets[Math.min(i, hitTargets.length - 1)];
      const sx = i < hitTargets.length
        ? targetMob.x + (Math.random() - 0.5) * 18
        : startX + (i - hitTargets.length + 1) * 76 + (Math.random() - 0.5) * 14;
      const clampedX = Math.min(VIRTUAL_W - 22, Math.max(stopX - 8, sx));
      ARENA.spikes.push({
        x: clampedX,
        y: FLOOR_Y + 8,
        delay: i * 0.042,
        age: 0,
        dur: isAmbient ? 0.56 : 0.84,
        maxH: isAmbient ? 72 : (isCrit ? 185 : 152) + Math.random() * 44,
        width: isAmbient ? 22 : (isCrit ? 42 : 34) + Math.random() * 10,
        dmg: isAmbient ? dmg : Math.round(dmg * (i === 0 ? 1.05 : 0.72)),
        isCrit,
        isAmbient,
        struck: false
      });
    }
  }

  // SPELL 2: APOCALYPTIC METEOR CATACLYSM
  function castFireballVolley(dmg, isCrit, isAmbient = false) {
    const targets = getAliveMobsSorted();
    if (!targets.length) return;
    const d = ARENA.demon;
    const stopX = getMeleeStopX();

    if (!isAmbient) {
      d.castType = 'fireball';
      d.castTimer = 0.68;
      d.castDuration = 0.68;
      d.lungeX = Math.max(d.lungeX, 16);
      d.jawOpen = 0.9;
      d.eyeFlare = 0.85;
      ARENA.dimmerTarget = Math.max(ARENA.dimmerTarget, isCrit ? 0.52 : 0.38);
      triggerFlash('#fb923c', isCrit ? 0.36 : 0.22);
      triggerShake(isCrit ? 11 : 8, 0.36, 4);
      playSfx('fireball');
      spawnStormBolt('#fb923c');
    }

    const orbCount = isAmbient ? 1 : (isCrit ? 6 : 4);
    const perOrbDmg = isAmbient ? dmg : Math.max(14, Math.round((dmg * 1.28) / orbCount));

    for (let i = 0; i < orbCount; i++) {
      const mob = targets[i % targets.length];
      const fromSky = !isAmbient && i >= 1;

      if (fromSky) {
        const landX = Math.min(VIRTUAL_W - 42, Math.max(stopX + 20, mob.x + (Math.random() - 0.5) * 90));
        const portalX = Math.max(210, landX - 180 - Math.random() * 70);
        const portalY = 26 + Math.random() * 34;
        const delay = i * 0.085;

        ARENA.portals.push({ x: portalX, y: portalY, r: isCrit ? 48 : 38, age: -delay * 0.5, dur: 0.72 });
        if (i === 1 || i === 3) spawnRealityCrack(portalX, portalY, 0.25 + Math.random() * 0.2, 175, '#fb923c', 2, 1.0);

        ARENA.projectiles.push({
          kind: 'meteor',
          x: portalX, y: portalY, startX: portalX, startY: portalY,
          targetId: mob.id, targetX: landX, targetY: FLOOR_Y + 4,
          t: -delay, dur: 0.36 + (i % 3) * 0.04,
          dmg: perOrbDmg, splashR: isCrit ? 115 : 92, isCrit,
          radius: isCrit ? 20 : 16, trail: []
        });
      } else {
        const armIdx = i % 2 === 0 ? 4 : 1;
        d.armKick[armIdx] = 1.0;
        const hand = getArmHandPosition(armIdx);
        ARENA.projectiles.push({
          kind: 'fireball',
          x: hand.x, y: hand.y, startX: hand.x, startY: hand.y,
          targetId: mob.id, targetX: mob.x, targetY: mob.y - mob.spec.size * 0.45,
          t: -i * 0.05, dur: 0.38, arcH: 60 + (i % 2) * 28,
          dmg: perOrbDmg, splashR: isAmbient ? 50 : (isCrit ? 110 : 86), isCrit,
          radius: isAmbient ? 9 : (isCrit ? 17 : 13), trail: []
        });
      }
    }
  }

  // SPELL 3: WORLD-SPLITTING VOID CLEAVE
  function castVoidLaser(dmg, isCrit) {
    const d = ARENA.demon;
    d.castType = 'laser';
    d.castTimer = 0.94;
    d.castDuration = 0.94;
    d.jawOpen = 1.0;
    d.eyeFlare = 1.0;
    ARENA.dimmerTarget = 0.72;
    playSfx('laser');

    const hand = getArmHandPosition(4);
    const originX = Math.max(d.x + 68, hand.x + 8);
    const beamY = d.y - 10;

    spawnRealityCrack(originX, beamY, -0.35, 340, '#fde047', 3, 1.5);
    spawnRealityCrack(originX, beamY, 0.28, 320, '#ef4444', 2, 1.5);
    spawnStormBolt('#fde047');

    ARENA.lasers.push({
      x: originX, y: beamY, age: 0, chargeDur: 0.21, fireDur: 0.56,
      width: isCrit ? 76 : 56, dmg, isCrit, hasHit: false
    });
    spawnBurst(originX, beamY, '#fbbf24', 22, 190, 0);
  }

  /* ---------- Hulking Colossus Kinematics (3/4 Profile Movement, Gaze & 6 Bulky Arms) ---------- */
  function getDemonAnchor() {
    const d = ARENA.demon;
    const strideBob = Math.abs(Math.sin(d.stridePhase)) * Math.min(1, Math.abs(d.vx) / 36) * 5;
    const breathe = Math.sin(ARENA.time * 2.5) * 3.2;
    const cx = d.x + d.lungeX - d.recoil;
    const cy = d.y + breathe - strideBob + d.bodyDrop;
    return { cx, cy, breathe, strideBob };
  }

  function getArmPose(idx) {
    const slot = ARM_SLOTS[idx];
    const t = ARENA.time;
    const d = ARENA.demon;
    const { cx, cy } = getDemonAnchor();

    const castProg = d.castTimer > 0 ? 1 - d.castTimer / Math.max(0.01, d.castDuration) : 0;
    const castEnv = d.castTimer > 0 ? Math.sin(castProg * Math.PI) : 0;
    const kick = d.armKick[idx] || 0;
    const strideSwing = Math.sin(d.stridePhase + slot.phase) * Math.min(1, Math.abs(d.vx) / 40) * 0.16;

    let a1 = slot.a1 + Math.sin(t * 2.1 + slot.phase) * 0.11 + strideSwing;
    let a2 = slot.a2 + Math.sin(t * 2.6 + slot.phase + 1.0) * 0.15;

    // Casting arms subtly aim toward the front mob's elevation
    if (slot.role === 'cast') {
      a1 += d.aimAngle * 0.45;
      a2 += d.aimAngle * 0.55;
    }

    if (d.castType === 'spikes' && d.castTimer > 0) {
      // Violent downward cleave/slam toward the floor on the right!
      const slamTarget1 = slot.role === 'axe' ? -0.45 : (slot.role === 'sword' ? -0.15 : 0.72);
      const slamTarget2 = slot.role === 'axe' ? 1.15 : (slot.role === 'sword' ? 0.92 : 1.18);
      a1 = a1 * (1 - castEnv) + slamTarget1 * castEnv;
      a2 = a2 * (1 - castEnv) + slamTarget2 * castEnv;
    } else if (d.castType === 'fireball' && d.castTimer > 0) {
      // Raise weapons & hands skyward toward right-top to rip open meteor portals
      const sky1 = slot.back ? -1.15 + idx * 0.2 : -1.35 + (idx - 3) * 0.28;
      const sky2 = sky1 + 0.22;
      a1 = a1 * (1 - castEnv * 0.85) + sky1 * (castEnv * 0.85);
      a2 = a2 * (1 - castEnv * 0.85) + sky2 * (castEnv * 0.85);
    } else if (d.castType === 'laser' && d.castTimer > 0) {
      // Thrust casting palms straight forward into the beam, sweep weapon arms back dramatically
      if (slot.role === 'cast') {
        a1 = a1 * (1 - castEnv * 0.9) + (-0.08 + (slot.back ? -0.14 : 0.08)) * (castEnv * 0.9);
        a2 = a2 * (1 - castEnv * 0.95) + 0.0 * (castEnv * 0.95);
      } else if (slot.role === 'axe') {
        a1 = a1 * (1 - castEnv * 0.85) + (-2.55) * (castEnv * 0.85);
        a2 = a2 * (1 - castEnv * 0.85) + (-1.95) * (castEnv * 0.85);
      } else if (slot.role === 'sword') {
        a1 = a1 * (1 - castEnv * 0.85) + (-1.38) * (castEnv * 0.85);
        a2 = a2 * (1 - castEnv * 0.85) + (-0.98) * (castEnv * 0.85);
      } else {
        a1 = a1 * (1 - castEnv * 0.8) + 0.45 * (castEnv * 0.8);
        a2 = a2 * (1 - castEnv * 0.8) + 0.08 * (castEnv * 0.8);
      }
    }

    const leanOffX = d.lean * 24;
    const sx = cx + slot.sx + leanOffX;
    const sy = cy + slot.sy;
    const ex = sx + Math.cos(a1) * slot.len1;
    const ey = sy + Math.sin(a1) * slot.len1;
    const hx = ex + Math.cos(a2) * slot.len2 + kick * 24;
    const hy = ey + Math.sin(a2) * slot.len2 - kick * 4;

    return {
      sx, sy, ex, ey, hx, hy,
      a1, a2,
      thick: slot.thick,
      role: slot.role,
      back: slot.back,
      glow: Math.max(castEnv, kick)
    };
  }

  function getArmHandPosition(idx) {
    const p = getArmPose(idx);
    return { x: p.hx, y: p.hy };
  }

  function updateDemonMovement(dt, aliveMobs) {
    const d = ARENA.demon;
    const t = ARENA.time;

    // 1. Pick active prowling target X based on battlefield pressure
    const front = aliveMobs[0];
    let desiredX = DEMON_HOME_X + Math.sin(t * 0.85) * 28;
    if (front) {
      if (front.x > 520) {
        // March menacingly forward to dominate the field
        desiredX = 205 + Math.sin(t * 1.1) * 18;
      } else if (front.x < d.x + 150) {
        // Hold strong ground with slight tactical sway
        desiredX = 128 + Math.sin(t * 1.35) * 16;
      } else {
        desiredX = 166 + Math.sin(t * 1.05) * 24;
      }
    }
    desiredX = Math.max(DEMON_MIN_X, Math.min(DEMON_MAX_X, desiredX));

    // Smooth heavy colossus inertia
    const dx = desiredX - d.x;
    const desiredVx = Math.max(-72, Math.min(72, dx * 2.4));
    d.vx += (desiredVx - d.vx) * Math.min(1, dt * 6);
    d.x = Math.max(DEMON_MIN_X, Math.min(DEMON_MAX_X, d.x + d.vx * dt));

    // Advance stride animation when prowling + slow idle weight shift
    const speedRatio = Math.abs(d.vx) / 55;
    d.stridePhase += dt * (1.8 + speedRatio * 5.2);

    // Subtle dust puff on heavy footsteps while striding
    const stompSign = Math.sin(d.stridePhase) >= 0 ? 1 : -1;
    if (stompSign !== d.lastStompSign && speedRatio > 0.32) {
      d.lastStompSign = stompSign;
      spawnBurst(d.x + (stompSign > 0 ? 22 : -18), FLOOR_Y + 4, '#a8a29e', 3, 45, 160);
    }

    // 2. Smoothly track closest mob with head/eyes/casting arms
    let targetAim = 0.04;
    if (front) {
      const targetY = front.y - front.liftY - front.spec.size * 0.52;
      const headY = d.y - 68;
      targetAim = Math.max(-0.34, Math.min(0.34, Math.atan2(targetY - headY, Math.max(60, front.x - d.x))));
    }
    d.aimAngle += (targetAim - d.aimAngle) * Math.min(1, dt * 7);

    // 3. Body lunge, drop, lean, recoil & roaring jaw decay
    d.lungeX *= Math.pow(0.03, dt);
    d.recoil = Math.max(0, d.recoil - dt * 58);
    d.jawOpen = Math.max(0, d.jawOpen - dt * 2.2);

    let targetDrop = 0;
    let targetLean = 0.08 + (d.vx / 90) * 0.1;
    if (d.castTimer > 0) {
      const env = Math.sin((1 - d.castTimer / Math.max(0.01, d.castDuration)) * Math.PI);
      if (d.castType === 'spikes') {
        targetDrop = 14 * env;
        targetLean = 0.24 * env;
      } else if (d.castType === 'fireball') {
        targetDrop = -10 * env;
        targetLean = -0.1 * env;
      } else if (d.castType === 'laser') {
        targetDrop = 6 * env;
        targetLean = 0.18 * env;
      }
    }
    d.bodyDrop += (targetDrop - d.bodyDrop) * Math.min(1, dt * 11);
    d.lean += (targetLean - d.lean) * Math.min(1, dt * 9);
  }

  /* ---------- Simulation Step (60 FPS) ---------- */
  function updateArena(dt) {
    ARENA.time += dt;

    ARENA.flashAlpha = Math.max(0, ARENA.flashAlpha - dt * 2.8);
    if (ARENA.hitstop > 0) {
      ARENA.hitstop = Math.max(0, ARENA.hitstop - dt);
      return;
    }

    if (ARENA.shakeTime > 0) {
      ARENA.shakeTime = Math.max(0, ARENA.shakeTime - dt);
      if (ARENA.shakeTime <= 0) {
        ARENA.shakeMag = 0;
        ARENA.shakeDirY = 0;
      }
    }

    ARENA.hurtFlash = Math.max(0, ARENA.hurtFlash - dt);
    ARENA.healFlash = Math.max(0, ARENA.healFlash - dt);
    ARENA.splitScar = Math.max(0, ARENA.splitScar - dt * 0.42);
    ARENA.dimmer += (ARENA.dimmerTarget - ARENA.dimmer) * Math.min(1, dt * 8);
    ARENA.dimmerTarget = Math.max(0, ARENA.dimmerTarget - dt * 1.15);

    const d = ARENA.demon;
    d.haloAngle += dt * (0.58 + Math.min(2.8, APP.raid.combo * 0.2));
    if (d.castTimer > 0) {
      d.castTimer = Math.max(0, d.castTimer - dt);
      if (d.castTimer <= 0) d.castType = 'idle';
    }
    d.eyeFlare = Math.max(0, d.eyeFlare - dt * 1.45);
    for (let i = 0; i < ARM_SLOTS.length; i++) {
      d.armKick[i] = Math.max(0, d.armKick[i] - dt * 5.2);
    }

    const alive = getAliveMobsSorted();
    updateDemonMovement(dt, alive);

    // Dynamic storm atmosphere as combo ramps up
    const stormIntensity = Math.min(1, APP.raid.combo / 6);
    if (APP.raid.active && stormIntensity > 0.2) {
      ARENA.stormTimer += dt;
      const interval = 2.6 - stormIntensity * 1.5;
      if (ARENA.stormTimer >= interval) {
        ARENA.stormTimer = 0;
        spawnStormBolt(stormIntensity > 0.65 ? '#fde047' : '#ef4444');
      }
    }

    // Ambient embers & ash
    if (Math.random() < dt * (15 + stormIntensity * 22)) {
      const blown = Math.random() < stormIntensity * 0.65;
      pushParticle({
        x: blown ? VIRTUAL_W - Math.random() * 40 : d.x + (Math.random() - 0.5) * 120,
        y: blown ? Math.random() * FLOOR_Y : FLOOR_Y - Math.random() * 165,
        vx: blown ? -220 - Math.random() * 140 : (Math.random() - 0.5) * 24,
        vy: blown ? -15 + Math.random() * 35 : -30 - Math.random() * 42,
        r: 1.4 + Math.random() * 2.4,
        color: Math.random() < 0.55 ? '#d4a656' : '#ef4444',
        life: 0.7 + Math.random() * 0.6,
        maxLife: 1.3,
        gravity: -10
      });
    }

    // Wave Spawner
    if (APP.raid.active && ARENA.spawnQueue.length > 0 && alive.length < APP.raid.tierCfg.maxConcurrent) {
      ARENA.spawnTimer -= dt;
      if (ARENA.spawnTimer <= 0 || alive.length === 0) {
        spawnMob(ARENA.spawnQueue.shift());
        ARENA.spawnTimer = APP.raid.tierCfg.spawnInterval;
      }
    }

    // Passive Ancient Demon Lord pressure while reading
    if (APP.raid.active && alive.length > 0) {
      ARENA.passiveTimer += dt;
      if (ARENA.passiveTimer >= 3.2) {
        ARENA.passiveTimer = 0;
        if (Math.random() < 0.5) castGroundSpikes(8, false, true);
        else castFireballVolley(9, false, true);
      }
    }

    // Tectonic Rift Waves
    for (let i = ARENA.riftWaves.length - 1; i >= 0; i--) {
      const rw = ARENA.riftWaves[i];
      rw.age += dt;
      rw.x += rw.vx * dt;
      if (Math.random() < 0.85 && rw.x < VIRTUAL_W) {
        spawnRockDebris(rw.x, FLOOR_Y + 4, 1, 0.9);
        pushParticle({
          x: rw.x, y: FLOOR_Y + 2,
          vx: (Math.random() - 0.5) * 90,
          vy: -130 - Math.random() * 140,
          r: 3 + Math.random() * 3.5,
          color: Math.random() < 0.5 ? '#f97316' : '#fde047',
          life: 0.35, maxLife: 0.35, gravity: 260
        });
      }
      if (rw.age >= rw.dur || rw.x > VIRTUAL_W + 40) ARENA.riftWaves.splice(i, 1);
    }

    // Update Mobs
    const stopX = getMeleeStopX();
    for (let i = ARENA.mobs.length - 1; i >= 0; i--) {
      const m = ARENA.mobs[i];
      if (m.dying) {
        m.deathTimer -= dt;
        m.liftY = Math.max(0, m.liftY - m.vy * dt);
        m.vy += 420 * dt;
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

      if (m.liftY > 0 || m.vy < 0) {
        m.liftY -= m.vy * dt;
        m.vy += 760 * dt;
        if (m.liftY <= 0) {
          m.liftY = 0;
          if (m.vy > 140) spawnBurst(m.x, m.y + 4, '#a8a29e', 4, 70, 180);
          m.vy = 0;
        }
      }

      if (m.attackAnim > 0) {
        m.attackAnim = Math.max(0, m.attackAnim - dt);
        m.lungeX = -Math.sin((m.attackAnim / 0.32) * Math.PI) * 26;
        if (m.attackAnim <= 0) {
          m.lungeX = 0;
          if (m.hitFlash <= 0) m.pose = 'idle';
        }
      }

      if (m.x > stopX) {
        m.x -= m.speed * dt;
        m.walkPhase += dt * m.spec.bobFreq;
      } else {
        m.x = stopX;
        m.attackTimer -= dt;
        if (m.attackTimer <= 0 && APP.raid.active) {
          m.attackTimer = m.attackCd;
          m.pose = 'attack';
          m.attackAnim = 0.32;
          damageDemonLord(m.damage, m.spec.name);
        }
      }
    }

    // Update Projectiles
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
        const ty = target.y - target.liftY - target.spec.size * 0.48;
        const dx = tx - p.x;
        const dy = ty - p.y;
        const dist = Math.hypot(dx, dy) || 1;
        const step = 940 * dt;
        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > 7) p.trail.shift();

        if (dist <= step + 14) {
          damageMob(target, p.dmg, 8, false, '#e7c078', 0);
          spawnBurst(tx, ty, '#fbbf24', 5, 95);
          ARENA.projectiles.splice(i, 1);
        } else {
          p.x += (dx / dist) * step;
          p.y += (dy / dist) * step;
        }
      } else if (p.kind === 'fireball' || p.kind === 'meteor') {
        p.t += dt / p.dur;
        if (p.t < 0) continue;

        const u = Math.min(1, p.t);
        if (p.kind === 'fireball') {
          const target = ARENA.mobs.find((m) => m.id === p.targetId && !m.dying) || getAliveMobsSorted()[0];
          if (target) {
            p.targetX = target.x;
            p.targetY = target.y - target.liftY - target.spec.size * 0.45;
          }
          p.x = p.startX + (p.targetX - p.startX) * u;
          p.y = p.startY + (p.targetY - p.startY) * u - Math.sin(u * Math.PI) * p.arcH;
        } else {
          const ease = u * u;
          p.x = p.startX + (p.targetX - p.startX) * ease;
          p.y = p.startY + (p.targetY - p.startY) * ease;
        }

        p.trail.push({ x: p.x, y: p.y });
        if (p.trail.length > (p.kind === 'meteor' ? 14 : 10)) p.trail.shift();

        if (Math.random() < 0.85) {
          pushParticle({
            x: p.x + (Math.random() - 0.5) * p.radius,
            y: p.y + (Math.random() - 0.5) * p.radius,
            vx: (Math.random() - 0.5) * 45,
            vy: -35 - Math.random() * 25,
            r: 2.5 + Math.random() * (p.kind === 'meteor' ? 5.5 : 3.2),
            color: Math.random() < 0.35 ? '#3f3f46' : (Math.random() < 0.55 ? '#f97316' : '#fef08a'),
            life: 0.32, maxLife: 0.32, gravity: -35
          });
        }

        if (p.t >= 1) {
          const liveMobs = getAliveMobsSorted();
          let hitPrimary = false;
          liveMobs.forEach((m) => {
            const dMob = Math.abs(m.x - p.targetX);
            if (dMob <= p.splashR) {
              const mult = dMob < 38 && !hitPrimary ? 1.0 : 0.65;
              if (dMob < 38) hitPrimary = true;
              damageMob(m, p.dmg * mult, 28, p.isCrit, '#fb923c', p.kind === 'meteor' ? 210 : 140);
            }
          });
          playSfx('boom');
          spawnGroundScar(p.targetX, p.kind === 'meteor' ? 68 : 48, 'crater');
          spawnRing(p.targetX, Math.min(FLOOR_Y, p.targetY), p.splashR * 0.95, '#f97316', 0.35);
          spawnRing(p.targetX, Math.min(FLOOR_Y, p.targetY), p.splashR * 0.72, '#fef08a', 1);
          spawnBurst(p.targetX, p.targetY, '#f97316', p.kind === 'meteor' ? 22 : 16, 220);
          spawnBurst(p.targetX, p.targetY, '#fde047', 12, 145);
          spawnRockDebris(p.targetX, FLOOR_Y, p.kind === 'meteor' ? 8 : 4, p.isCrit ? 1.25 : 0.95);
          if (p.kind === 'meteor') {
            triggerShake(p.isCrit ? 12 : 8, 0.28, 4);
            triggerFlash('#fed7aa', 0.22);
          }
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
        spawnRing(s.x, FLOOR_Y, s.isAmbient ? 40 : 66, '#ef4444', 0.3);
        spawnBurst(s.x, FLOOR_Y, '#dc2626', s.isAmbient ? 6 : 12, 165);
        spawnBurst(s.x, FLOOR_Y, '#fbbf24', s.isAmbient ? 4 : 8, 130);
        if (!s.isAmbient) spawnRockDebris(s.x, FLOOR_Y, s.isCrit ? 5 : 3, s.isCrit ? 1.25 : 1.0);
        getAliveMobsSorted().forEach((m) => {
          if (Math.abs(m.x - s.x) <= 52) {
            damageMob(m, s.dmg, 26, s.isCrit, '#f87171', s.isAmbient ? 95 : 225);
          }
        });
      }
      if (s.age >= s.dur) ARENA.spikes.splice(i, 1);
    }

    // Update World-Splitting Void Lasers (anchored live to Demon Lord's position!)
    for (let i = ARENA.lasers.length - 1; i >= 0; i--) {
      const l = ARENA.lasers[i];
      l.age += dt;
      const { cx, cy } = getDemonAnchor();
      l.x = cx + 68;
      l.y = cy - 10;

      if (l.age < l.chargeDur) {
        for (let k = 0; k < 2; k++) {
          const ang = Math.random() * Math.PI * 2;
          const dist = 55 + Math.random() * 55;
          pushParticle({
            x: l.x + Math.cos(ang) * dist,
            y: l.y + Math.sin(ang) * dist,
            vx: -Math.cos(ang) * 260,
            vy: -Math.sin(ang) * 260,
            r: 2.5 + Math.random() * 2.5,
            color: k === 0 ? '#fde047' : '#ef4444',
            life: 0.22, maxLife: 0.22, gravity: 0
          });
        }
      }

      if (!l.hasHit && l.age >= l.chargeDur) {
        l.hasHit = true;
        d.recoil = 24;
        ARENA.hitstop = 0.075;
        ARENA.splitScar = 1.0;
        ARENA.splitScarY = l.y;
        triggerFlash('#fef9c3', 0.72);
        triggerShake(l.isCrit ? 22 : 16, 0.56, 6);

        spawnRealityCrack(l.x + 120, l.y - 10, -0.58, 290, '#fde047', 3, 1.6);
        spawnRealityCrack(l.x + 320, l.y + 8, 0.42, 300, '#ef4444', 3, 1.6);
        spawnRealityCrack(l.x + 560, l.y - 6, -0.32, 260, '#fef08a', 2, 1.5);
        spawnGroundScar(l.x + 260, 190, 'fissure');
        spawnGroundScar(l.x + 560, 210, 'fissure');
        spawnRockDebris(l.x + 240, FLOOR_Y, 10, 1.35);
        spawnRockDebris(l.x + 520, FLOOR_Y, 10, 1.35);
        spawnRing(l.x + 14, l.y, 165, '#fde047', 1);

        getAliveMobsSorted().forEach((m) => {
          damageMob(m, l.dmg, 48, l.isCrit, '#fef08a', 195);
          spawnRing(m.x, m.y - m.spec.size * 0.45, 76, '#fde047', 1);
          spawnBurst(m.x, m.y - m.spec.size * 0.45, '#fde047', 14, 210);
        });
      }

      if (l.age >= l.chargeDur && l.age < l.chargeDur + l.fireDur && Math.random() < 0.85) {
        const bx = l.x + Math.random() * (VIRTUAL_W - l.x);
        const dir = Math.random() < 0.5 ? -1 : 1;
        pushParticle({
          x: bx, y: l.y + dir * l.width * 0.35,
          vx: (Math.random() - 0.3) * 140,
          vy: dir * (160 + Math.random() * 190),
          r: 2 + Math.random() * 3.5,
          color: Math.random() < 0.5 ? '#fef08a' : '#ef4444',
          life: 0.3, maxLife: 0.3, gravity: 120
        });
      }

      if (l.age >= l.chargeDur + l.fireDur) ARENA.lasers.splice(i, 1);
    }

    // Update Secondary FX
    for (let i = ARENA.portals.length - 1; i >= 0; i--) {
      ARENA.portals[i].age += dt;
      if (ARENA.portals[i].age >= ARENA.portals[i].dur) ARENA.portals.splice(i, 1);
    }
    for (let i = ARENA.skyCracks.length - 1; i >= 0; i--) {
      ARENA.skyCracks[i].age += dt;
      if (ARENA.skyCracks[i].age >= ARENA.skyCracks[i].dur) ARENA.skyCracks.splice(i, 1);
    }
    for (let i = ARENA.scars.length - 1; i >= 0; i--) {
      ARENA.scars[i].age += dt;
      if (ARENA.scars[i].age >= ARENA.scars[i].dur) ARENA.scars.splice(i, 1);
    }
    for (let i = ARENA.debris.length - 1; i >= 0; i--) {
      const db = ARENA.debris[i];
      db.life -= dt;
      db.x += db.vx * dt;
      db.y += db.vy * dt;
      db.vy += 680 * dt;
      db.rot += db.vrot * dt;
      if (db.y >= FLOOR_Y + 8 && db.vy > 0) {
        db.y = FLOOR_Y + 8;
        db.vy *= -0.34;
        db.vx *= 0.68;
      }
      if (db.life <= 0) ARENA.debris.splice(i, 1);
    }
    for (let i = ARENA.rings.length - 1; i >= 0; i--) {
      const rg = ARENA.rings[i];
      rg.life -= dt;
      const p = 1 - Math.max(0, rg.life / rg.maxLife);
      rg.r = 8 + (rg.maxR - 8) * (1 - Math.pow(1 - p, 2));
      if (rg.life <= 0) ARENA.rings.splice(i, 1);
    }
    for (let i = ARENA.bgBolts.length - 1; i >= 0; i--) {
      ARENA.bgBolts[i].life -= dt;
      if (ARENA.bgBolts[i].life <= 0) ARENA.bgBolts.splice(i, 1);
    }
    for (let i = ARENA.wisps.length - 1; i >= 0; i--) {
      const w = ARENA.wisps[i];
      w.t += dt / w.dur;
      const u = Math.min(1, w.t);
      const inv = 1 - u;
      w.x = inv * inv * w.startX + 2 * inv * u * w.ctrlX + u * u * d.x;
      w.y = inv * inv * w.startY + 2 * inv * u * w.ctrlY + u * u * d.y;
      if (w.t >= 1) {
        spawnBurst(d.x + 12, d.y - 8, '#4ade80', 5, 70);
        ARENA.wisps.splice(i, 1);
      }
    }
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
      fl.vy *= Math.pow(0.22, dt);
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
        triggerFlash('#fde68a', 0.48);
        triggerShake(12, 0.4, 4);
        spawnStormBolt('#fde047');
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
      const sy = (Math.random() - 0.5) * 2 * ARENA.shakeMag + (Math.random() < 0.5 ? -1 : 1) * ARENA.shakeDirY;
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
    veil.addColorStop(0.35, 'rgba(8, 11, 20, 0.42)');
    veil.addColorStop(1, 'rgba(6, 8, 16, 0.68)');
    ctx.fillStyle = veil;
    ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H);

    const storm = Math.min(1, APP.raid.combo / 6);
    if (storm > 0.1) {
      const stormGrad = ctx.createLinearGradient(0, 0, 0, VIRTUAL_H * 0.7);
      stormGrad.addColorStop(0, `rgba(127, 29, 29, ${storm * 0.42})`);
      stormGrad.addColorStop(1, 'rgba(127, 29, 29, 0)');
      ctx.fillStyle = stormGrad;
      ctx.fillRect(0, 0, VIRTUAL_W, VIRTUAL_H * 0.7);
    }

    if (ARENA.dimmer > 0.01) {
      ctx.fillStyle = `rgba(3, 2, 10, ${Math.min(0.76, ARENA.dimmer)})`;
      ctx.fillRect(-30, -30, VIRTUAL_W + 60, VIRTUAL_H + 60);
    }

    drawBackgroundBolts(ctx);
    drawRealityCracks(ctx);
    drawHorizonSplitScar(ctx);
    drawSkyPortals(ctx);

    const floorGrad = ctx.createLinearGradient(0, FLOOR_Y - 26, 0, VIRTUAL_H);
    floorGrad.addColorStop(0, 'rgba(10, 14, 24, 0)');
    floorGrad.addColorStop(0.45, 'rgba(10, 14, 24, 0.72)');
    floorGrad.addColorStop(1, 'rgba(6, 9, 16, 0.96)');
    ctx.fillStyle = floorGrad;
    ctx.fillRect(-20, FLOOR_Y - 26, VIRTUAL_W + 40, VIRTUAL_H - FLOOR_Y + 56);

    drawGroundScars(ctx);

    // Dynamic defensive barrier glyph ahead of the prowling Boss
    const stopX = getMeleeStopX();
    ctx.save();
    ctx.strokeStyle = ARENA.zenMode ? 'rgba(96, 165, 250, 0.52)' : 'rgba(212, 166, 86, 0.34)';
    ctx.lineWidth = 2;
    ctx.setLineDash([6, 6]);
    ctx.beginPath();
    ctx.moveTo(stopX - 18, FLOOR_Y - 22);
    ctx.lineTo(stopX - 18, FLOOR_Y + 28);
    ctx.stroke();
    ctx.restore();

    drawGroundSpikes(ctx);
    drawRiftWaves(ctx);

    // Hulking 3/4 Side-Facing Ancient Demon Lord
    drawAncientDemonLord(ctx);

    // Marching PNG Mobs
    const sortedMobs = [...ARENA.mobs].sort((a, b) => a.y - b.y);
    sortedMobs.forEach((m) => drawMob(ctx, m));

    drawDebris(ctx);
    drawProjectiles(ctx);
    drawVoidLasers(ctx);
    drawRings(ctx);
    drawLifestealWisps(ctx);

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

    ARENA.floats.forEach((fl) => {
      const alpha = Math.max(0, Math.min(1, (fl.life / fl.maxLife) * 1.4));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.font = `800 ${Math.round(16 * fl.scale)}px ui-monospace, Menlo, monospace`;
      ctx.textAlign = 'center';
      ctx.lineWidth = 4;
      ctx.strokeStyle = 'rgba(0, 0, 0, 0.92)';
      ctx.strokeText(fl.text, fl.x, fl.y);
      ctx.fillStyle = fl.color;
      ctx.fillText(fl.text, fl.x, fl.y);
      ctx.restore();
    });

    if (ARENA.flashAlpha > 0.01) {
      ctx.fillStyle = ARENA.flashColor;
      ctx.save();
      ctx.globalAlpha = Math.min(0.85, ARENA.flashAlpha);
      ctx.fillRect(-30, -30, VIRTUAL_W + 60, VIRTUAL_H + 60);
      ctx.restore();
    }
    if (ARENA.hurtFlash > 0) {
      ctx.fillStyle = `rgba(239, 68, 68, ${ARENA.hurtFlash * 0.42})`;
      ctx.fillRect(-30, -30, VIRTUAL_W + 60, VIRTUAL_H + 60);
    }
    if (ARENA.healFlash > 0) {
      ctx.fillStyle = `rgba(74, 222, 128, ${ARENA.healFlash * 0.16})`;
      ctx.fillRect(-30, -30, VIRTUAL_W + 60, VIRTUAL_H + 60);
    }

    ctx.restore();
  }

  /* ---------- Atmospheric & World-Split Renderers ---------- */
  function drawBackgroundBolts(ctx) {
    ARENA.bgBolts.forEach((b) => {
      const alpha = Math.max(0, b.life / b.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.strokeStyle = b.color;
      ctx.lineWidth = 6 * alpha;
      ctx.beginPath();
      b.pts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.stroke();
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 2 * alpha;
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawRealityCracks(ctx) {
    ARENA.skyCracks.forEach((cr) => {
      const p = cr.age / cr.dur;
      const alpha = p < 0.12 ? p / 0.12 : Math.max(0, 1 - (p - 0.12) / 0.88);
      const widthScale = p < 0.2 ? 1.3 : Math.max(0.25, 1 - p * 0.7);
      const drawStroke = (pts, lw) => {
        if (!pts.length) return;
        ctx.beginPath();
        pts.forEach((pt, i) => (i === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
        ctx.strokeStyle = cr.color;
        ctx.lineWidth = lw * 2.5 * widthScale;
        ctx.lineJoin = 'miter';
        ctx.stroke();
        ctx.strokeStyle = '#040208';
        ctx.lineWidth = lw * 0.9 * widthScale;
        ctx.stroke();
      };
      ctx.save();
      ctx.globalAlpha = alpha;
      drawStroke(cr.main, 3.6);
      cr.subPaths.forEach((sp) => drawStroke(sp, 2.0));
      ctx.restore();
    });
  }

  function drawHorizonSplitScar(ctx) {
    if (ARENA.splitScar <= 0.02) return;
    const a = ARENA.splitScar;
    const y = ARENA.splitScarY;
    const startX = ARENA.demon.x + 56;
    ctx.save();
    ctx.globalAlpha = a * 0.85;
    const h = 3 + a * 18;
    const g = ctx.createLinearGradient(0, y - h, 0, y + h);
    g.addColorStop(0, 'rgba(239, 68, 68, 0)');
    g.addColorStop(0.5, 'rgba(254, 240, 138, 0.9)');
    g.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(startX, y - h, VIRTUAL_W - startX + 20, h * 2);
    ctx.fillStyle = '#05020a';
    ctx.fillRect(startX, y - Math.max(1, h * 0.25), VIRTUAL_W - startX + 20, Math.max(2, h * 0.5));
    ctx.restore();
  }

  function drawSkyPortals(ctx) {
    ARENA.portals.forEach((pr) => {
      if (pr.age < 0) return;
      const p = pr.age / pr.dur;
      const scale = p < 0.18 ? p / 0.18 : (p > 0.72 ? Math.max(0, 1 - (p - 0.72) / 0.28) : 1);
      const rx = pr.r * scale;
      const ry = pr.r * 0.36 * scale;
      if (rx < 2) return;
      ctx.save();
      ctx.translate(pr.x, pr.y);
      ctx.rotate(-0.18);
      const g = ctx.createRadialGradient(0, 0, 2, 0, 0, rx * 1.4);
      g.addColorStop(0, '#fef08a');
      g.addColorStop(0.35, '#f97316');
      g.addColorStop(0.7, 'rgba(153, 27, 27, 0.75)');
      g.addColorStop(1, 'rgba(153, 27, 27, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx * 1.4, ry * 2.1, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#08020f';
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.ellipse(0, 0, rx, ry, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawGroundScars(ctx) {
    ARENA.scars.forEach((sc) => {
      const fade = Math.max(0, 1 - sc.age / sc.dur);
      ctx.save();
      ctx.globalAlpha = fade * 0.85;
      const g = ctx.createRadialGradient(sc.x, FLOOR_Y + 6, 4, sc.x, FLOOR_Y + 6, sc.width * 0.8);
      g.addColorStop(0, sc.kind === 'crater' ? 'rgba(249, 115, 22, 0.78)' : 'rgba(239, 68, 68, 0.65)');
      g.addColorStop(0.5, 'rgba(15, 5, 10, 0.82)');
      g.addColorStop(1, 'rgba(15, 5, 10, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.ellipse(sc.x, FLOOR_Y + 6, sc.width * 0.8, 16, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = sc.kind === 'crater' ? '#fb923c' : '#fde047';
      ctx.lineWidth = 1.6;
      sc.cracks.forEach((c) => {
        ctx.beginPath();
        ctx.moveTo(c.x1, c.y1);
        ctx.lineTo(c.x2, c.y2);
        ctx.stroke();
      });
      ctx.restore();
    });
  }

  function drawRiftWaves(ctx) {
    ARENA.riftWaves.forEach((rw) => {
      const fade = Math.max(0, 1 - rw.age / rw.dur);
      ctx.save();
      ctx.globalAlpha = fade;
      const g = ctx.createLinearGradient(rw.x - 160, FLOOR_Y, rw.x + 20, FLOOR_Y);
      g.addColorStop(0, 'rgba(239, 68, 68, 0)');
      g.addColorStop(0.75, rw.color);
      g.addColorStop(1, '#ffffff');
      ctx.strokeStyle = g;
      ctx.lineWidth = 8 * fade + 2;
      ctx.beginPath();
      ctx.moveTo(Math.max(ARENA.demon.x + 35, rw.x - 180), FLOOR_Y + 5);
      ctx.lineTo(rw.x, FLOOR_Y + 5);
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawDebris(ctx) {
    ARENA.debris.forEach((db) => {
      const alpha = Math.max(0, Math.min(1, db.life * 1.4));
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(db.x, db.y);
      ctx.rotate(db.rot);
      ctx.fillStyle = db.glow ? '#291518' : '#18131d';
      ctx.strokeStyle = db.glow ? '#f97316' : '#57534e';
      ctx.lineWidth = 1.3;
      ctx.beginPath();
      db.pts.forEach((pt, idx) => (idx === 0 ? ctx.moveTo(pt.x, pt.y) : ctx.lineTo(pt.x, pt.y)));
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.restore();
    });
  }

  /* ---------- Hulking 3/4-Profile Ancient Demon Lord Renderer ---------- */

  // Draws a thick, muscular/armored tapered limb segment (polygon + armor plate highlight + magma vein)
  function drawBulkySegment(ctx, x1, y1, x2, y2, r1, r2, isBack, glow) {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const midX = (x1 + x2) * 0.5;
    const midY = (y1 + y2) * 0.5;
    const bulge = Math.max(r1, r2) * 1.18;

    ctx.save();
    const grad = ctx.createLinearGradient(
      midX + nx * bulge, midY + ny * bulge,
      midX - nx * bulge, midY - ny * bulge
    );
    if (isBack) {
      grad.addColorStop(0, '#2a1826');
      grad.addColorStop(0.5, '#170d1a');
      grad.addColorStop(1, '#09050d');
    } else {
      grad.addColorStop(0, '#4a2b3f');
      grad.addColorStop(0.45, '#251526');
      grad.addColorStop(1, '#0e0713');
    }

    ctx.fillStyle = grad;
    ctx.strokeStyle = isBack ? '#7c5c30' : (glow > 0.35 ? '#fef08a' : '#d4a656');
    ctx.lineWidth = isBack ? 1.4 : 2.0;

    ctx.beginPath();
    ctx.moveTo(x1 + nx * r1, y1 + ny * r1);
    ctx.quadraticCurveTo(midX + nx * bulge, midY + ny * bulge, x2 + nx * r2, y2 + ny * r2);
    ctx.lineTo(x2 - nx * r2, y2 - ny * r2);
    ctx.quadraticCurveTo(midX - nx * (bulge * 0.85), midY - ny * (bulge * 0.85), x1 - nx * r1, y1 - ny * r1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing magma fissure vein coursing along the limb
    ctx.strokeStyle = glow > 0.3 ? '#fef08a' : (isBack ? 'rgba(239, 68, 68, 0.55)' : '#f97316');
    ctx.lineWidth = isBack ? 1.4 : 2.2;
    ctx.beginPath();
    ctx.moveTo(x1 + dx * 0.16, y1 + dy * 0.16);
    ctx.lineTo(midX + nx * (bulge * 0.22), midY + ny * (bulge * 0.22));
    ctx.lineTo(x1 + dx * 0.84, y1 + dy * 0.84);
    ctx.stroke();
    ctx.restore();
  }

  function drawMoltenWeapon(ctx, hx, hy, angle, type, glow) {
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(angle);

    if (type === 'axe') {
      // Heavy jagged volcanic war-axe
      ctx.strokeStyle = '#3f2a22';
      ctx.lineWidth = 6;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(-22, 0);
      ctx.lineTo(54, 0);
      ctx.stroke();
      ctx.strokeStyle = '#d4a656';
      ctx.lineWidth = 1.6;
      ctx.stroke();

      // Double-bearded obsidian-magma axe head
      const bg = ctx.createLinearGradient(24, -32, 56, 32);
      bg.addColorStop(0, '#fef08a');
      bg.addColorStop(0.35, '#f97316');
      bg.addColorStop(0.7, '#291015');
      bg.addColorStop(1, '#14080e');
      ctx.fillStyle = bg;
      ctx.strokeStyle = glow > 0.25 ? '#fef08a' : '#f97316';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(26, -6);
      ctx.quadraticCurveTo(36, -30, 56, -34);
      ctx.quadraticCurveTo(46, -12, 52, 0);
      ctx.quadraticCurveTo(46, 12, 56, 34);
      ctx.quadraticCurveTo(36, 30, 26, 6);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Top spear spike
      ctx.fillStyle = '#fde68a';
      ctx.beginPath();
      ctx.moveTo(50, -5);
      ctx.lineTo(68, 0);
      ctx.lineTo(50, 5);
      ctx.closePath();
      ctx.fill();
    } else if (type === 'sword') {
      // Colossal molten obsidian greatsword
      ctx.strokeStyle = '#523426';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(-16, 0);
      ctx.lineTo(8, 0);
      ctx.stroke();

      // Crossguard
      ctx.fillStyle = '#d4a656';
      ctx.beginPath();
      ctx.moveTo(6, -14);
      ctx.lineTo(13, -8);
      ctx.lineTo(13, 8);
      ctx.lineTo(6, 14);
      ctx.lineTo(2, 0);
      ctx.closePath();
      ctx.fill();

      // Jagged glowing blade
      const sg = ctx.createLinearGradient(12, 0, 82, 0);
      sg.addColorStop(0, '#1e0c16');
      sg.addColorStop(0.55, '#991b1b');
      sg.addColorStop(0.85, '#f97316');
      sg.addColorStop(1, '#fef08a');
      ctx.fillStyle = sg;
      ctx.strokeStyle = glow > 0.25 ? '#fef08a' : '#fb923c';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(12, -7);
      ctx.lineTo(54, -9);
      ctx.lineTo(84, 0);
      ctx.lineTo(54, 9);
      ctx.lineTo(12, 7);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      // Molten fuller line
      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.8;
      ctx.beginPath();
      ctx.moveTo(16, 0);
      ctx.lineTo(70, 0);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawBulkyArm(ctx, pose) {
    const isBack = pose.back;
    const t = pose.thick;

    // Upper muscular arm (deltoid -> elbow)
    drawBulkySegment(ctx, pose.sx, pose.sy, pose.ex, pose.ey, t * 1.1, t * 0.85, isBack, pose.glow);

    // Spiked armored elbow guard
    ctx.save();
    ctx.translate(pose.ex, pose.ey);
    ctx.rotate(pose.a1);
    ctx.fillStyle = isBack ? '#241428' : '#351d36';
    ctx.strokeStyle = pose.glow > 0.25 ? '#fde047' : '#d4a656';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(-6, -t * 0.9);
    ctx.lineTo(10, -t * 0.45);
    ctx.lineTo(4, t * 0.95);
    ctx.lineTo(-12, t * 0.35);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // Thick armored bracer/forearm (elbow -> gauntlet)
    drawBulkySegment(ctx, pose.ex, pose.ey, pose.hx, pose.hy, t * 0.92, t * 0.72, isBack, pose.glow);

    // 3/4 tilted golden spell ring around casting wrists
    if (pose.role === 'cast') {
      ctx.save();
      ctx.translate(pose.hx - Math.cos(pose.a2) * 10, pose.hy - Math.sin(pose.a2) * 10);
      ctx.rotate(pose.a2);
      ctx.scale(0.42, 1);
      ctx.strokeStyle = pose.glow > 0.2 ? '#fef08a' : 'rgba(212, 166, 86, 0.75)';
      ctx.lineWidth = 2.2 + pose.glow * 1.6;
      ctx.beginPath();
      ctx.arc(0, 0, 19 + pose.glow * 6, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Weapon held in weapon arms
    if (pose.role === 'axe' || pose.role === 'sword') {
      drawMoltenWeapon(ctx, pose.hx, pose.hy, pose.a2 + (pose.role === 'axe' ? 0.35 : -0.15), pose.role, pose.glow);
    }

    // Heavy clawed gauntlet + glowing magma/arcane palm
    ctx.save();
    const handR = (isBack ? 8.5 : 10.5) + pose.glow * 5;
    const g = ctx.createRadialGradient(pose.hx, pose.hy, 1, pose.hx, pose.hy, handR * 2.1);
    g.addColorStop(0, pose.glow > 0.2 ? '#fef9c3' : '#fbbf24');
    g.addColorStop(0.45, pose.glow > 0.2 ? 'rgba(239, 68, 68, 0.88)' : 'rgba(185, 28, 28, 0.5)');
    g.addColorStop(1, 'rgba(185, 28, 28, 0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(pose.hx, pose.hy, handR * 2.1, 0, Math.PI * 2);
    ctx.fill();

    // Armored fist knuckle plate
    ctx.fillStyle = isBack ? '#1c1022' : '#2c1830';
    ctx.strokeStyle = '#e7c078';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.arc(pose.hx, pose.hy, isBack ? 6.5 : 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Sharp armored claws pointing along forearm
    ctx.strokeStyle = pose.glow > 0.25 ? '#fef08a' : '#e7c078';
    ctx.lineWidth = 2.0;
    [-0.48, -0.14, 0.2, 0.52].forEach((off) => {
      ctx.beginPath();
      ctx.moveTo(pose.hx + Math.cos(pose.a2 + off) * 5, pose.hy + Math.sin(pose.a2 + off) * 5);
      ctx.lineTo(pose.hx + Math.cos(pose.a2 + off) * (isBack ? 14 : 17), pose.hy + Math.sin(pose.a2 + off) * (isBack ? 14 : 17));
      ctx.stroke();
    });
    ctx.restore();
  }

  function drawBulkyLeg(ctx, hipX, hipY, footX, footY, isBack) {
    // Simple forward-bent armored knee solver for 3/4 colossus stance facing RIGHT
    const midX = (hipX + footX) * 0.5 + 16;
    const midY = (hipY + footY) * 0.5 - 4;
    const thighR = isBack ? 16 : 19;
    const shinR = isBack ? 12.5 : 15;

    // Massive armored thigh
    drawBulkySegment(ctx, hipX, hipY, midX, midY, thighR, shinR * 0.95, isBack, 0.15);
    // Massive armored shin/greave
    drawBulkySegment(ctx, midX, midY, footX, footY - 8, shinR * 1.05, shinR * 0.8, isBack, 0.15);

    // Spiked knee guard facing right
    ctx.save();
    ctx.fillStyle = isBack ? '#1c1020' : '#301a32';
    ctx.strokeStyle = isBack ? '#8a6938' : '#e7c078';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(midX - 6, midY - 12);
    ctx.lineTo(midX + 14, midY - 4);
    ctx.lineTo(midX + 6, midY + 12);
    ctx.lineTo(midX - 10, midY + 4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Heavy clawed demonic sabaton boot facing RIGHT
    ctx.fillStyle = isBack ? '#120a18' : '#1f1124';
    ctx.strokeStyle = isBack ? '#7c5c30' : '#d4a656';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(footX - 14, footY - 10);
    ctx.lineTo(footX + 14, footY - 10);
    ctx.lineTo(footX + 28, footY + 2);
    ctx.lineTo(footX - 16, footY + 2);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  }

  function drawAncientDemonLord(ctx) {
    const t = ARENA.time;
    const d = ARENA.demon;
    const { cx, cy } = getDemonAnchor();
    const comboPower = Math.min(1, APP.raid.combo / 6);
    const moveFactor = Math.min(1, Math.abs(d.vx) / 38);

    // 1. Massive Ground Contact Shadow
    ctx.save();
    ctx.fillStyle = 'rgba(0, 0, 0, 0.62)';
    ctx.beginPath();
    ctx.ellipse(cx + 8, FLOOR_Y + 7, 82, 17, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 2. Pulsing Abyssal Colossus Aura
    ctx.save();
    const auraR = 116 + comboPower * 30 + Math.sin(t * 3.0) * 8 + d.eyeFlare * 44;
    const aura = ctx.createRadialGradient(cx + 8, cy - 12, 14, cx + 8, cy - 12, auraR);
    aura.addColorStop(0, d.castType === 'laser' ? 'rgba(254, 240, 138, 0.55)' : 'rgba(220, 38, 38, 0.42)');
    aura.addColorStop(0.55, 'rgba(88, 28, 135, 0.28)');
    aura.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx + 8, cy - 12, auraR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 3. 3/4 Perspective-Tilted Runic Halo behind his broad back
    ctx.save();
    ctx.translate(cx - 10, cy - 42);
    ctx.rotate(-0.18 + d.lean * 0.4);
    ctx.scale(0.62, 1);

    ctx.save();
    ctx.rotate(d.haloAngle);
    ctx.strokeStyle = 'rgba(212, 166, 86, 0.68)';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.arc(0, 0, 68, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.fillStyle = i % 2 === 0 ? '#fde68a' : '#f87171';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 68, Math.sin(a) * 68, 3.6 + comboPower * 1.3, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.save();
    ctx.rotate(-d.haloAngle * 0.72);
    ctx.strokeStyle = 'rgba(239, 68, 68, 0.55)';
    ctx.lineWidth = 2.2;
    ctx.setLineDash([9, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, 84, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();

    ctx.restore();

    // 4. Far-Side (Rear) 3 Bulky Arms
    for (let i = 0; i < 3; i++) {
      drawBulkyArm(ctx, getArmPose(i));
    }

    // 5. Heavy Billowing War-Cloak flowing backward to the LEFT
    const wind = 16 + Math.max(0, d.vx * 0.25) + d.lungeX * 0.6;
    ctx.save();
    const cloakGrad = ctx.createLinearGradient(cx - 86, cy - 30, cx + 10, FLOOR_Y);
    cloakGrad.addColorStop(0, '#2a0f28');
    cloakGrad.addColorStop(0.55, '#190b22');
    cloakGrad.addColorStop(1, 'rgba(11, 15, 23, 0.25)');
    ctx.fillStyle = cloakGrad;
    ctx.strokeStyle = 'rgba(212, 166, 86, 0.35)';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(cx - 26, cy - 48);
    ctx.quadraticCurveTo(cx - 66 - wind * 0.4, cy + 8, cx - 78 - wind * 0.5 + Math.sin(t * 3.2) * 8, FLOOR_Y - 12);
    ctx.lineTo(cx - 52 + Math.sin(t * 3.6 + 1) * 7, FLOOR_Y - 22);
    ctx.lineTo(cx - 34 + Math.sin(t * 2.9 + 2) * 6, FLOOR_Y - 6);
    ctx.lineTo(cx - 6, cy + 36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 6. Grounded Striding Bulky Armored Legs
    const strideR = Math.sin(d.stridePhase) * 20 * (0.28 + moveFactor * 0.72);
    const liftR = Math.max(0, Math.cos(d.stridePhase)) * 12 * moveFactor;
    const strideL = -strideR;
    const liftL = Math.max(0, -Math.cos(d.stridePhase)) * 12 * moveFactor;

    // Far-side (right-forward) leg behind waist
    drawBulkyLeg(ctx, cx + 18, cy + 28, cx + 28 + strideR, FLOOR_Y - liftR, true);
    // Near-side (left-planted) leg in foreground
    drawBulkyLeg(ctx, cx - 16, cy + 30, cx - 22 + strideL, FLOOR_Y - liftL, false);

    // 7. Massive Bulky 3/4-Angled Armored Torso (Facing RIGHT)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(d.lean);

    // Jagged dorsal obsidian spine spikes along the back (left edge)
    ctx.fillStyle = '#1b0f22';
    ctx.strokeStyle = '#d4a656';
    ctx.lineWidth = 1.6;
    [
      [-34, -44, -56, -62, -26, -24],
      [-38, -22, -58, -32, -30, -4],
      [-34, -2,  -50, -6,  -26, 14]
    ].forEach(([x1, y1, tx, ty, x2, y2]) => {
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(tx, ty);
      ctx.lineTo(x2, y2);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    });

    // Broad muscular obsidian chest plate (wider & projecting right!)
    const torsoGrad = ctx.createLinearGradient(-38, -56, 48, 38);
    torsoGrad.addColorStop(0, '#3a2236');
    torsoGrad.addColorStop(0.42, '#1d1024');
    torsoGrad.addColorStop(1, '#0b0612');
    ctx.fillStyle = torsoGrad;
    ctx.strokeStyle = d.eyeFlare > 0.4 ? '#fef08a' : '#d4a656';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(-36, -48);   // back shoulder
    ctx.lineTo(14, -56);    // upper collarbone
    ctx.lineTo(44, -36);    // protruding right chest
    ctx.lineTo(42, -2);     // broad lower pectoral
    ctx.lineTo(28, 32);     // armored front hip
    ctx.lineTo(-4, 42);     // armored belt point
    ctx.lineTo(-28, 28);    // rear hip
    ctx.lineTo(-38, -12);   // thick lat/back
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Segmented armored rib / abs plates & glowing magma cracks across the chest
    ctx.strokeStyle = d.eyeFlare > 0.3 ? '#fef08a' : '#f97316';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(16, -42); ctx.lineTo(20, -14); ctx.lineTo(14, 24);
    ctx.moveTo(-8, -28); ctx.lineTo(18, -14); ctx.lineTo(38, -20);
    ctx.moveTo(-12, -2); ctx.lineTo(16, 4);   ctx.lineTo(34, -2);
    ctx.moveTo(-8, 16);  ctx.lineTo(14, 20);  ctx.lineTo(28, 14);
    ctx.stroke();

    // Heavy armored war-belt & magma-trimmed tasset skirt
    ctx.fillStyle = '#140b1c';
    ctx.strokeStyle = '#e7c078';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-26, 22);
    ctx.lineTo(30, 22);
    ctx.lineTo(26, 36);
    ctx.lineTo(4, 48);
    ctx.lineTo(-22, 36);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Abyssal Furnace Chest Core shifted right for 3/4 rotation!
    const coreX = 20;
    const coreY = -18;
    const coreR = 12 + comboPower * 3.5 + Math.sin(t * 4.5) * 2.2 + d.eyeFlare * 6.5;
    const coreGrad = ctx.createRadialGradient(coreX, coreY, 1, coreX, coreY, coreR * 2.2);
    coreGrad.addColorStop(0, '#ffffff');
    coreGrad.addColorStop(0.28, '#fef08a');
    coreGrad.addColorStop(0.58, '#ef4444');
    coreGrad.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(coreX, coreY, coreR * 2.2, 0, Math.PI * 2);
    ctx.fill();

    // 8. Fierce 3/4 Side-Facing Horned Demon Head (Looking RIGHT at the Mobs!)
    ctx.save();
    ctx.translate(16, -66);
    ctx.rotate(d.aimAngle * 0.45);

    // Massive back-sweeping serrated horn (curving left & upward)
    ctx.fillStyle = '#1b1124';
    ctx.strokeStyle = '#e7c078';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-6, -12);
    ctx.quadraticCurveTo(-40, -28, -42, -62);
    ctx.quadraticCurveTo(-24, -40, 2, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Thick forward-sweeping demon horn (curving up & forward-right)
    ctx.beginPath();
    ctx.moveTo(8, -14);
    ctx.quadraticCurveTo(32, -32, 30, -60);
    ctx.quadraticCurveTo(16, -38, 0, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Floating Blazing Sovereign Crown above horned brow
    const crownBob = Math.sin(t * 4.2) * 2.6;
    ctx.fillStyle = '#f97316';
    ctx.strokeStyle = '#fef08a';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-14, -34 + crownBob);
    ctx.lineTo(-10, -48 + crownBob);
    ctx.lineTo(-2, -39 + crownBob);
    ctx.lineTo(6, -54 + crownBob);
    ctx.lineTo(14, -39 + crownBob);
    ctx.lineTo(22, -46 + crownBob);
    ctx.lineTo(18, -32 + crownBob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Sculpted 3/4 Armored Demon Skull / Helm facing RIGHT
    ctx.fillStyle = '#110a1a';
    ctx.strokeStyle = '#d4a656';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-18, -18);   // back cranium
    ctx.quadraticCurveTo(4, -28, 22, -14); // heavy brow crest facing right
    ctx.lineTo(28, -2);     // sharp nasal / visor ridge
    ctx.lineTo(22, 10);     // upper jaw
    ctx.lineTo(6, 14);      // cheek guard
    ctx.lineTo(-16, 10);    // heavy neck plate
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Roaring fiery lower jaw (opens dynamically during spells!)
    const jawDrop = 3 + d.jawOpen * 8;
    ctx.fillStyle = '#f97316';
    ctx.beginPath();
    ctx.moveTo(8, 7);
    ctx.lineTo(24, 6);
    ctx.lineTo(20, 8 + jawDrop);
    ctx.lineTo(8, 10 + jawDrop * 0.6);
    ctx.closePath();
    ctx.fill();

    ctx.fillStyle = '#150c1f';
    ctx.strokeStyle = '#d4a656';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(4, 10);
    ctx.lineTo(22, 10 + jawDrop);
    ctx.lineTo(12, 18 + jawDrop);
    ctx.lineTo(-4, 14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Fierce Glowing Molten Eyes looking RIGHT toward the advancing army!
    ctx.shadowColor = '#fbbf24';
    ctx.shadowBlur = 12 + d.eyeFlare * 16;
    ctx.fillStyle = d.eyeFlare > 0.35 ? '#ffffff' : '#fde047';
    // Main near-side fierce angled eye
    ctx.beginPath();
    ctx.moveTo(5, -6);
    ctx.lineTo(17, -9);
    ctx.lineTo(14, -2);
    ctx.lineTo(6, -2);
    ctx.closePath();
    ctx.fill();
    // Far-side eye glint along right cheek contour (reinforces 3/4 turn!)
    ctx.fillStyle = '#f87171';
    ctx.beginPath();
    ctx.ellipse(23, -7, 3.2, 1.8, -0.2, 0, Math.PI * 2);
    ctx.fill();
    // Forehead sovereign third eye rune
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.ellipse(15, -16, 2.2, 3.8, 0.2, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 9. Colossal Foreground Spiked Pauldron (anchoring the bulky upper shoulder!)
    ctx.fillStyle = '#241428';
    ctx.strokeStyle = '#e7c078';
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.moveTo(-42, -48);
    ctx.lineTo(-16, -62);
    ctx.lineTo(6, -42);
    ctx.lineTo(0, -18);
    ctx.lineTo(-34, -22);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Pauldron magma crest + spike
    ctx.fillStyle = '#1b0f22';
    ctx.beginPath();
    ctx.moveTo(-36, -46);
    ctx.lineTo(-50, -64);
    ctx.lineTo(-22, -56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    ctx.restore(); // end torso lean transform

    // 10. Foreground (Near-Side) 3 Massive Bulky Arms
    for (let i = 3; i < 6; i++) {
      drawBulkyArm(ctx, getArmPose(i));
    }
  }

  /* ---------- Marching PNG Mob Renderer ---------- */
  function drawMob(ctx, m) {
    const poseKey = `${m.spec.prefix}_${m.pose}`;
    const idleKey = `${m.spec.prefix}_idle`;
    const sprite = ARENA.sprites[poseKey] || ARENA.sprites[idleKey] || null;
    const rawImg = ARENA.images[poseKey]?.complete && ARENA.images[poseKey]?.naturalWidth > 0
      ? ARENA.images[poseKey]
      : (ARENA.images[idleKey]?.complete && ARENA.images[idleKey]?.naturalWidth > 0 ? ARENA.images[idleKey] : null);
    const drawable = sprite || rawImg;

    const bob = m.dying || m.liftY > 2 ? 0 : Math.abs(Math.sin(m.walkPhase)) * m.spec.bobAmp;
    const tilt = m.dying ? 0.38 : (m.liftY > 2 ? 0.22 : Math.sin(m.walkPhase) * 0.06);
    const drawX = m.x + m.lungeX;
    const drawY = m.y - bob - m.liftY;
    const size = m.spec.size;

    ctx.save();
    if (m.dying) ctx.globalAlpha = Math.max(0, m.deathTimer / 0.56);

    const shScale = Math.max(0.45, 1 - (bob + m.liftY) * 0.012);
    ctx.fillStyle = 'rgba(0, 0, 0, 0.52)';
    ctx.beginPath();
    ctx.ellipse(drawX, m.y + 4, size * 0.34 * shScale, 8 * shScale, 0, 0, Math.PI * 2);
    ctx.fill();

    if (m.spec.isBoss && !m.dying) {
      ctx.strokeStyle = 'rgba(239, 68, 68, 0.68)';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.ellipse(drawX, m.y + 4, size * 0.44, 11, 0, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.save();
    ctx.translate(drawX, drawY - size * 0.46);
    ctx.rotate(tilt);
    if (m.hitFlash > 0) ctx.scale(1.09, 0.91);
    if (m.spec.flipX) ctx.scale(-1, 1);

    if (drawable) {
      const dwSrc = drawable.width || drawable.naturalWidth || 1;
      const dhSrc = drawable.height || drawable.naturalHeight || 1;
      const ratio = dwSrc / dhSrc;
      const drawW = ratio >= 1 ? size : size * ratio;
      const drawH = ratio >= 1 ? size / ratio : size;
      ctx.drawImage(drawable, -drawW / 2, -drawH / 2, drawW, drawH);

      if (m.hitFlash > 0) {
        ctx.save();
        ctx.globalCompositeOperation = 'lighter';
        ctx.globalAlpha = Math.min(0.85, m.hitFlash * 3.5);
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
      const barW = m.spec.isBoss ? 92 : 54;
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
      if (p < 0.14) hFrac = p / 0.14;
      else if (p > 0.65) hFrac = Math.max(0, 1 - (p - 0.65) / 0.35);

      const h = s.maxH * hFrac;
      const w = s.width;
      if (h < 2) return;

      ctx.save();
      ctx.globalAlpha = p > 0.7 ? Math.max(0, 1 - (p - 0.7) / 0.3) : 1;

      if (p < 0.32 && !s.isAmbient) {
        const colGrad = ctx.createLinearGradient(s.x, s.y - h * 1.4, s.x, s.y);
        colGrad.addColorStop(0, 'rgba(254, 240, 138, 0)');
        colGrad.addColorStop(1, 'rgba(239, 68, 68, 0.42)');
        ctx.fillStyle = colGrad;
        ctx.fillRect(s.x - w * 0.72, s.y - h * 1.35, w * 1.44, h * 1.35);
      }

      ctx.fillStyle = 'rgba(249, 115, 22, 0.68)';
      ctx.beginPath();
      ctx.ellipse(s.x, s.y, w * 1.05, 6, 0, 0, Math.PI * 2);
      ctx.fill();

      const grad = ctx.createLinearGradient(s.x, s.y - h, s.x, s.y);
      grad.addColorStop(0, s.isCrit ? '#fef9c3' : '#fca5a5');
      grad.addColorStop(0.28, '#dc2626');
      grad.addColorStop(0.68, '#3b0c14');
      grad.addColorStop(1, '#120816');
      ctx.fillStyle = grad;
      ctx.strokeStyle = s.isCrit ? '#fde047' : '#f97316';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(s.x - w * 0.56, s.y);
      ctx.lineTo(s.x - w * 0.2, s.y - h * 0.65);
      ctx.lineTo(s.x, s.y - h);
      ctx.lineTo(s.x + w * 0.24, s.y - h * 0.56);
      ctx.lineTo(s.x + w * 0.56, s.y);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();

      ctx.strokeStyle = '#fef08a';
      ctx.lineWidth = 1.4;
      ctx.beginPath();
      ctx.moveTo(s.x, s.y - h * 0.92);
      ctx.lineTo(s.x - 2, s.y - h * 0.48);
      ctx.lineTo(s.x + 2, s.y - 4);
      ctx.stroke();

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(s.x + w * 0.22, s.y);
      ctx.lineTo(s.x + w * 0.78, s.y - h * 0.52);
      ctx.lineTo(s.x + w * 0.8, s.y);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    });
  }

  function drawProjectiles(ctx) {
    ARENA.projectiles.forEach((p) => {
      if ((p.kind === 'fireball' || p.kind === 'meteor') && p.t < 0) return;
      ctx.save();
      if (p.trail.length > 1) {
        for (let i = 0; i < p.trail.length - 1; i++) {
          const frac = (i + 1) / p.trail.length;
          ctx.strokeStyle = p.kind === 'bolt'
            ? `rgba(231, 192, 120, ${frac * 0.72})`
            : `rgba(249, 115, 22, ${frac * 0.82})`;
          ctx.lineWidth = p.radius * frac * (p.kind === 'meteor' ? 1.8 : 1.4);
          ctx.lineCap = 'round';
          ctx.beginPath();
          ctx.moveTo(p.trail[i].x, p.trail[i].y);
          ctx.lineTo(p.trail[i + 1].x, p.trail[i + 1].y);
          ctx.stroke();
        }
      }
      const r = p.radius;
      const g = ctx.createRadialGradient(p.x, p.y, 1, p.x, p.y, r * 2.3);
      if (p.kind === 'meteor') {
        g.addColorStop(0, '#ffffff');
        g.addColorStop(0.28, '#fef08a');
        g.addColorStop(0.58, '#f97316');
        g.addColorStop(0.85, 'rgba(185, 28, 28, 0.75)');
        g.addColorStop(1, 'rgba(185, 28, 28, 0)');
      } else if (p.kind === 'fireball') {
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
      ctx.arc(p.x, p.y, r * 2.3, 0, Math.PI * 2);
      ctx.fill();

      if (p.kind === 'meteor') {
        ctx.fillStyle = '#291518';
        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(p.x, p.y, r * 0.72, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    });
  }

  function drawVoidLasers(ctx) {
    ARENA.lasers.forEach((l) => {
      ctx.save();
      if (l.age < l.chargeDur) {
        const p = l.age / l.chargeDur;
        const outerR = 64 * (1 - p * 0.45);
        const g = ctx.createRadialGradient(l.x, l.y, 4, l.x, l.y, outerR);
        g.addColorStop(0, '#000000');
        g.addColorStop(0.32, '#09030f');
        g.addColorStop(0.58, '#fde047');
        g.addColorStop(0.82, 'rgba(239, 68, 68, 0.72)');
        g.addColorStop(1, 'rgba(239, 68, 68, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(l.x, l.y, outerR, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(l.x, l.y, 26 + Math.sin(p * Math.PI * 6) * 4, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(254, 240, 138, ${p * 0.75})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([12, 8]);
        ctx.beginPath();
        ctx.moveTo(l.x, l.y);
        ctx.lineTo(VIRTUAL_W, l.y);
        ctx.stroke();
        ctx.restore();
        return;
      }

      const fireAge = l.age - l.chargeDur;
      const fade = Math.max(0, 1 - fireAge / l.fireDur);
      const beamH = l.width * (0.58 + fade * 0.72);

      ctx.globalAlpha = fade * 0.65;
      ctx.fillStyle = l.isCrit ? '#f59e0b' : '#dc2626';
      ctx.fillRect(l.x, l.y - beamH * 1.15, VIRTUAL_W - l.x + 20, beamH * 2.3);

      ctx.globalAlpha = fade * 0.92;
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(l.x, l.y - beamH * 0.68, VIRTUAL_W - l.x + 20, beamH * 1.36);

      ctx.globalAlpha = Math.min(1, fade * 1.25);
      ctx.fillStyle = '#05020a';
      ctx.fillRect(l.x, l.y - beamH * 0.44, VIRTUAL_W - l.x + 20, beamH * 0.88);

      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(l.x, l.y - beamH * 0.14, VIRTUAL_W - l.x + 20, beamH * 0.28);

      for (let strand = 0; strand < 2; strand++) {
        ctx.strokeStyle = strand === 0 ? '#fde047' : '#ffffff';
        ctx.lineWidth = strand === 0 ? 3.2 : 1.8;
        ctx.beginPath();
        for (let bx = l.x; bx <= VIRTUAL_W + 20; bx += 22) {
          const wave = Math.sin(bx * 0.045 - ARENA.time * 42 + strand * Math.PI) * beamH * 0.72;
          const jitter = (Math.random() - 0.5) * 14;
          const py = l.y + wave + jitter;
          if (bx === l.x) ctx.moveTo(bx, py);
          else ctx.lineTo(bx, py);
        }
        ctx.stroke();
      }

      const flare = ctx.createRadialGradient(l.x, l.y, 4, l.x, l.y, beamH * 1.9);
      flare.addColorStop(0, '#ffffff');
      flare.addColorStop(0.35, '#fef08a');
      flare.addColorStop(0.65, 'rgba(239, 68, 68, 0.8)');
      flare.addColorStop(1, 'rgba(239, 68, 68, 0)');
      ctx.fillStyle = flare;
      ctx.beginPath();
      ctx.arc(l.x, l.y, beamH * 1.9, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    });
  }

  function drawRings(ctx) {
    ARENA.rings.forEach((rg) => {
      const alpha = Math.max(0, rg.life / rg.maxLife);
      ctx.save();
      ctx.globalAlpha = alpha * 0.9;
      ctx.strokeStyle = rg.color;
      ctx.lineWidth = 4 * alpha + 1;
      ctx.beginPath();
      ctx.ellipse(rg.x, rg.y, rg.r, rg.r * rg.flatY, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    });
  }

  function drawLifestealWisps(ctx) {
    ARENA.wisps.forEach((w) => {
      ctx.save();
      const g = ctx.createRadialGradient(w.x, w.y, 1, w.x, w.y, 14);
      g.addColorStop(0, '#dcfce7');
      g.addColorStop(0.45, '#4ade80');
      g.addColorStop(1, 'rgba(34, 197, 94, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(w.x, w.y, 14, 0, Math.PI * 2);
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

    if (APP.raid.active && typeof updateRaidWpmOnly === 'function') {
      updateRaidWpmOnly();
    }
  }

  function loop(ts) {
    if (!ARENA.lastTs) ARENA.lastTs = ts;
    const dt = Math.min(0.05, Math.max(0.001, (ts - ARENA.lastTs) / 1000));
    ARENA.lastTs = ts;

    updateArena(dt);
    drawArena();

    if (
      APP.raid.active ||
      ARENA.particles.length > 0 ||
      ARENA.lasers.length > 0 ||
      ARENA.rings.length > 0 ||
      ARENA.debris.length > 0 ||
      ARENA.skyCracks.length > 0
    ) {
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

  /* ---------- Override Legacy app.js Barracks Hooks Safely ---------- */
  window.stopRaidLoop = stopCanvasLoop;
  window.updateRaidHud = updateArenaHudDom;
  window.setCombatSprites = function () {};
  window.triggerEnemyAttack = function () {};

  window.renderRaidPhraseDisplay = function renderSafeRaidPhraseDisplay(typed) {
    const target = APP.raid.currentPhrase?.text || '';
    let html = '';
    for (let i = 0; i < target.length; i++) {
      const ch = escapeHtml(target[i]);
      if (i < typed.length) {
        const cls = normalizeRaidChar(typed[i]) === normalizeRaidChar(target[i]) ? 'char-correct' : 'char-wrong';
        html += `<span class="${cls}">${ch}</span>`;
      } else if (i === typed.length) {
        html += `<span class="char-current">${ch}</span>`;
      } else {
        html += `<span class="char-pending">${ch}</span>`;
      }
    }
    if (typed.length > target.length) {
      html += `<span class="char-wrong">${escapeHtml(typed.slice(target.length))}</span>`;
    }
    const el = document.getElementById('raidPhraseDisplay');
    if (el) el.innerHTML = html;
  };

  window.loadNextRaidPhrase = function loadSafeRaidPhrase() {
    if (!APP.raid.pool.length) {
      const subjFilter = document.getElementById('raidSubjectFilter').value;
      const all = getAllRaidWords().filter((p) => p && typeof p.text === 'string' && p.text.trim().length > 0);
      let refill = all.filter((p) => {
        const matchSubj = subjFilter === 'ALL' || p.subjectId === subjFilter;
        const matchDiff = APP.raid.tier?.difficulties?.includes(p.difficulty);
        return matchSubj && matchDiff;
      });
      if (refill.length < 3) {
        refill = all.filter((p) => subjFilter === 'ALL' || p.subjectId === subjFilter);
      }
      APP.raid.pool = shuffleArray(refill.length ? refill : all);
    }

    const next = APP.raid.pool.pop();
    if (!next) return;

    APP.raid.currentPhrase = {
      ...next,
      text: String(next.text || '').replace(/\u00A0/g, ' ').replace(/\s+/g, ' ').trim()
    };
    APP.raid.phraseHadMistake = false;
    APP.raid.prevInputLen = 0;

    const p = APP.raid.currentPhrase;
    const metaEl = document.getElementById('raidPhraseMeta');
    const hintEl = document.getElementById('raidPhraseDamageHint');
    if (metaEl) {
      metaEl.textContent = `${p.subjectId} · ${(p.difficulty || 'medium').toUpperCase()} · ${p.baseDamage || 15} BASE DMG`;
    }
    if (hintEl) {
      hintEl.textContent =
        p.critBonusCoins > 0 || p.difficulty === 'hard' || p.difficulty === 'boss'
          ? `Clean type = CRITICAL (+${p.critBonusCoins || 2} Gold & World-Split Laser)`
          : 'Every clean phrase unleashes Tectonic Spikes, Meteors, or Void Lasers';
    }

    const input = document.getElementById('raidTypingInput');
    if (input) {
      input.value = '';
      if (!input.dataset.jkEnterBound) {
        input.dataset.jkEnterBound = '1';
        input.addEventListener('keydown', (e) => {
          if (e.key !== 'Enter' || !APP.raid.active || !APP.raid.currentPhrase) return;
          e.preventDefault();
          if (normalizeRaidText(input.value) === normalizeRaidText(APP.raid.currentPhrase.text)) {
            unleashDemonLordSpell();
          }
        });
      }
    }
    renderRaidPhraseDisplay('');
  };

  window.startRaid = function startAncientDemonLordRaid(tierId) {
    upgradeBarracksDom();
    const tierCfg = TIER_WAVE_CONFIG[tierId];
    if (!tierCfg) return;

    const subjFilter = document.getElementById('raidSubjectFilter').value;
    const all = getAllRaidWords().filter((p) => p && typeof p.text === 'string' && p.text.trim().length > 0);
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
    ARENA.portals = [];
    ARENA.skyCracks = [];
    ARENA.scars = [];
    ARENA.debris = [];
    ARENA.rings = [];
    ARENA.bgBolts = [];
    ARENA.particles = [];
    ARENA.floats = [];
    ARENA.wisps = [];
    ARENA.riftWaves = [];
    ARENA.spawnQueue = buildWaveQueue(tierCfg, 1);
    ARENA.totalWaveMobs = ARENA.spawnQueue.length;
    ARENA.mobsDefeatedInWave = 0;
    ARENA.totalKills = 0;
    ARENA.spellRotation = 0;
    ARENA.spawnTimer = 0.25;
    ARENA.passiveTimer = 0;
    ARENA.stormTimer = 0;
    ARENA.shakeMag = 0;
    ARENA.shakeTime = 0;
    ARENA.shakeDirY = 0;
    ARENA.hitstop = 0;
    ARENA.dimmer = 0;
    ARENA.dimmerTarget = 0;
    ARENA.flashAlpha = 0;
    ARENA.splitScar = 0;
    ARENA.hurtFlash = 0;
    ARENA.healFlash = 0;
    ARENA.lastTs = 0;

    ARENA.demon.x = DEMON_HOME_X;
    ARENA.demon.vx = 0;
    ARENA.demon.lungeX = 0;
    ARENA.demon.recoil = 0;
    ARENA.demon.bodyDrop = 0;
    ARENA.demon.lean = 0.08;
    ARENA.demon.aimAngle = 0;
    ARENA.demon.jawOpen = 0;
    ARENA.demon.castType = 'idle';
    ARENA.demon.castTimer = 0;
    ARENA.demon.eyeFlare = 0;
    ARENA.demon.armKick = [0, 0, 0, 0, 0, 0];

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
        ? 'Endless Crusade begun! Type to shatter earth & sky!'
        : 'Mobs advancing! Type legal phrases to unleash cataclysmic magic.'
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
    if (e && e._jkRaidHandled) return;
    if (e) e._jkRaidHandled = true;

    const typed = e.target.value;
    const target = APP.raid.currentPhrase.text;

    if (typed.length > APP.raid.prevInputLen) {
      const idx = typed.length - 1;
      APP.raid.totalTypedChars += 1;
      if (idx < target.length && normalizeRaidChar(typed[idx]) === normalizeRaidChar(target[idx])) {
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

    if (target.trim().length > 0 && normalizeRaidText(typed) === normalizeRaidText(target)) {
      unleashDemonLordSpell();
    }
  };

  function unleashDemonLordSpell() {
    const p = APP.raid.currentPhrase;
    if (!p) return;
    APP.raid.combo += 1;
    APP.raid.hitsLanded += 1;

    const comboBonus = Math.min(26, APP.raid.combo * 2);
    let dmg = (p.baseDamage || 22) + comboBonus;
    const isCritEligible = p.critBonusCoins > 0 || p.difficulty === 'hard' || p.difficulty === 'boss';
    const isCrit = !APP.raid.phraseHadMistake && isCritEligible;

    let critCoins = 0;
    if (isCrit) {
      critCoins = p.critBonusCoins || APP.config.rewards.raidCritPhraseBonus || 2;
      dmg = Math.round(dmg * 1.38);
      APP.raid.critCoinsEarned += critCoins;
    }

    if (APP.raid.isEndless) APP.raid.endlessCoinsEarned += 3;

    if (getAliveMobsSorted().length === 0 && ARENA.spawnQueue.length > 0) {
      spawnMob(ARENA.spawnQueue.shift());
      if (ARENA.mobs[ARENA.mobs.length - 1]) ARENA.mobs[ARENA.mobs.length - 1].x = VIRTUAL_W - 70;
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
      spellName = isCrit ? `WORLD-SPLIT LASER CRIT (+${critCoins} Gold)` : 'WORLD-SPLIT VOID LASER';
    } else if (ARENA.spellRotation % 2 === 0) {
      castGroundSpikes(dmg, isCrit, false);
      spellName = 'TECTONIC RIFT';
    } else {
      castFireballVolley(dmg, isCrit, false);
      spellName = 'METEOR CATACLYSM';
    }
    ARENA.spellRotation += 1;

    setBanner(`${spellName} · ${dmg} DMG${healTag}`);
    updateArenaHudDom();
    loadNextRaidPhrase();
  }

  window.triggerKnightStrike = unleashDemonLordSpell;

  window.finishRaid = async function finishAncientDemonLordRaid(victory, retreated = false) {
    if (!APP.raid.active && !victory && !retreated) return;
    const finalWpm = typeof updateRaidWpmOnly === 'function' ? updateRaidWpmOnly() : 0;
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
