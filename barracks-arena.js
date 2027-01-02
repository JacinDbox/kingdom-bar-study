/* JurisKeep — Flying Demon Wizard & Sanctum Orb Guardian Barracks Engine (v11)
 * Levitating Arcane Demon Wizard protecting a glowing Sanctum Orb at the bottom-left
 * while marching PNG mob waves rush into the Orb.
 * Features:
 *   - Flying Demon Wizard with wide-brimmed pointed arcane hat, twin demon horns, flowing starry-void
 *     robes & billowing mantle, levitating crystal-crowned Arcane Staff, and 4 orbiting spell sigils
 *   - Seamless 2.5D facing rotation: glides freely through the air, smoothly turns to face YOU (front view)
 *     while patrolling, and seamlessly rotates to face RIGHT toward enemies when casting or intercepting
 *   - Bottom-left Sanctum Orb on an obsidian runic pedestal: enemies run directly into the Orb to damage it;
 *     Orb cracks & shifts color with HP, and Lifesteal Soul Wisps fly from struck mobs into the Orb to heal it
 *   - Robust typing normalization (smart quotes/dashes/NBSP/extra spaces) + red overflow display + Enter fallback
 *   - World-Splitting Attacks:
 *       1. Keystroke Arcane Bolts (fired from orbiting sigils & levitating wizard staff)
 *       2. Tectonic Rift (ground-ripping magma fissure + obsidian spires + flying rock debris + knock-up)
 *       3. Apocalyptic Meteor Cataclysm (sky portals + diagonal blazing meteors + shockwave domes + craters)
 *       4. World-Split Void Laser (angled from the flying wizard's staff straight through the enemy lane!)
 *   - Preserves Skirmish, Standard, Boss, Endless Siege, Focus Subject, SFX toggle, and Zen Mode.
 */

(function initAncientDemonLordBarracks() {
  const VIRTUAL_W = 960;
  const VIRTUAL_H = 360;
  const FLOOR_Y = 308;

  // Sanctum Orb positioned on the bottom-left arena floor
  const ORB_X = 128;
  const ORB_Y = FLOOR_Y - 30;
  const ORB_R = 28;
  const ORB_MELEE_STOP_X = ORB_X + 54;

  // Wizard aerial flight zone above & guarding the Sanctum Orb
  const WIZARD_HOME_X = 196;
  const WIZARD_HOME_Y = 148;
  const WIZARD_MIN_X = 96;
  const WIZARD_MAX_X = 330;
  const WIZARD_MIN_Y = 104;
  const WIZARD_MAX_Y = 194;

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

  // 4 floating arcane spell sigils orbiting the flying Demon Wizard
  const SIGIL_SLOTS = [
    { angleOff: 0.0,            rx: 56, ry: 22, oy: -28, r: 10 },
    { angleOff: Math.PI * 0.5,  rx: 60, ry: 24, oy:  -4, r: 12 },
    { angleOff: Math.PI,        rx: 56, ry: 22, oy:  20, r: 10 },
    { angleOff: Math.PI * 1.5,  rx: 52, ry: 20, oy: -48, r:  9 }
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
    splitScarX: WIZARD_HOME_X + 52,
    splitScarY: WIZARD_HOME_Y,
    splitScarAngle: 0.14,
    hurtFlash: 0,
    healFlash: 0,
    orb: {
      x: ORB_X,
      y: ORB_Y,
      r: ORB_R,
      hitFlash: 0,
      healPulse: 0,
      shake: 0,
      ringAngle: 0,
      tetherAlpha: 0
    },
    demon: {
      x: WIZARD_HOME_X,
      y: WIZARD_HOME_Y,
      vx: 0,
      vy: 0,
      flightPhase: 0,
      facing: 0.0,        // 0 = seamlessly facing viewer (front), 1 = facing right at enemies
      targetFacing: 0.85,
      engageTimer: 0,     // >0 keeps wizard locked on enemies while typing/casting/defending
      glanceTimer: 2.2,   // smooth periodic turn to face the player during idle gliding
      lungeX: 0,
      recoil: 0,
      lean: 0,
      aimAngle: 0.18,
      capeWhip: 0,
      castType: 'idle',
      castTimer: 0,
      castDuration: 0.5,
      eyeFlare: 0,
      haloAngle: 0,
      sigilPulse: [0, 0, 0, 0],
      nextSigil: 0
    }
  };

  function getMeleeStopX() {
    return ORB_MELEE_STOP_X;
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
        background: linear-gradient(90deg, #7c3aed, #38bdf8, #fde68a);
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
        osc.frequency.setValueAtTime(540 + Math.random() * 170, now);
        osc.frequency.exponentialRampToValueAtTime(220, now + 0.045);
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
        // Crystalline orb impact thud + crackle
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'square';
        osc.frequency.setValueAtTime(190, now);
        osc.frequency.exponentialRampToValueAtTime(52, now + 0.2);
        gain.gain.setValueAtTime(0.11, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.23);
        playNoiseBurst(ctx, now, 0.14, 2400, 480, 0.08, 'bandpass');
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
        'Command the Flying Demon Wizard to guard the Sanctum Orb against marching PNG mob waves. Keystrokes fire Arcane Bolts; completed phrases unleash Tectonic Rift Spikes, Apocalyptic Meteor Rain, and World-Splitting Void Lasers that restore the Orb via Lifesteal.';
    }

    const tierCards = document.querySelectorAll('#raidSetupCard .raid-tier-card');
    const copyMap = [
      {
        title: 'Skirmish — Vanguard Wave',
        desc: '6 marching mobs rushing the Sanctum Orb · Tectonic Rifts, Meteors & Void Lasers · Orb Lifesteal active',
        btn: 'Launch Skirmish'
      },
      {
        title: 'Standard — Crusader Assault',
        desc: '9 marching mobs (Knights & Dark Champions) · Harder maxims · Full world-splitting wizardry',
        btn: 'Guard the Orb'
      },
      {
        title: 'Boss — Grand Inquisition',
        desc: '11-mob siege ending with a Giant Warlord Boss · Heavy codal phrases · Sky-shattering cataclysms',
        btn: 'Defend the Sanctum'
      },
      {
        title: 'Endless — Infinite Crusade',
        desc: 'Unending scaling waves & Warlord mini-bosses · +25 Gold per Phase · +3 Gold per cast · Orb survival',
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
      zenBtn.title = 'Practice typing with full Demon Wizard spells and an invulnerable Sanctum Orb';
      zenBtn.textContent = '🛡 Zen: OFF';
      zenBtn.addEventListener('click', () => {
        ARENA.zenMode = !ARENA.zenMode;
        zenBtn.textContent = ARENA.zenMode ? '🛡 Zen: ON' : '🛡 Zen: OFF';
        zenBtn.className = `btn btn-xs ${ARENA.zenMode ? 'btn-gold' : 'btn-ghost'}`;
        showToast(ARENA.zenMode ? 'Zen Mode ON — Sanctum Orb takes no damage.' : 'Zen Mode OFF — Mobs damage the Sanctum Orb.');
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
              <span>SANCTUM ORB</span>
              <span id="demonHpValue">120 / 120</span>
            </div>
            <div class="arena-hud-bar">
              <div id="demonHpFill" class="arena-hud-fill-demon" style="width:100%"></div>
            </div>
            <div id="demonSubStatus" class="arena-hud-sub">Demon Wizard Guarding · Lifesteal Active</div>
          </div>

          <div id="raidBattleBanner" class="arena-banner-pill">Protect the Sanctum Orb — type to cast!</div>

          <div class="arena-hud-box right">
            <div class="arena-hud-title">
              <span id="waveTitleLabel">MARCHING WAVE</span>
              <span id="waveProgressValue">0 / 6</span>
            </div>
            <div class="arena-hud-bar">
              <div id="waveProgressFill" class="arena-hud-fill-wave" style="width:0%"></div>
            </div>
            <div id="waveSubStatus" class="arena-hud-sub">Enemies rushing the Sanctum Orb</div>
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
    const laneOffset = (Math.random() - 0.5) * 28;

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
      attackTimer: 0.65,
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

  // Lifesteal Soul Wisps now fly from struck enemies directly into the Sanctum Orb!
  function spawnLifestealWisps(fromX, fromY, healAmount) {
    const count = healAmount >= 15 ? 4 : 2;
    const ox = ARENA.orb.x;
    const oy = ARENA.orb.y;
    for (let i = 0; i < count; i++) {
      ARENA.wisps.push({
        x: fromX + (Math.random() - 0.5) * 28,
        y: fromY - 30 + (Math.random() - 0.5) * 24,
        ctrlX: (fromX + ox) * 0.5,
        ctrlY: Math.min(fromY, oy) - 72 - Math.random() * 52,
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

  function healSanctumOrb(rawHeal, sourceX = 420, sourceY = FLOOR_Y - 40) {
    const before = APP.raid.knightHp;
    APP.raid.knightHp = Math.min(APP.raid.knightMaxHp, APP.raid.knightHp + rawHeal);
    const actual = APP.raid.knightHp - before;
    APP.raid.totalHealed += actual;
    ARENA.healFlash = 0.34;
    ARENA.orb.healPulse = 0.55;
    ARENA.orb.tetherAlpha = Math.max(ARENA.orb.tetherAlpha, 0.85);
    spawnLifestealWisps(sourceX, sourceY, rawHeal);
    if (actual > 0) {
      spawnFloat(ARENA.orb.x, ARENA.orb.y - 46, `+${actual} ORB`, '#4ade80', 1.08);
    }
    return actual;
  }

  function damageSanctumOrb(dmg, attackerName) {
    if (!APP.raid.active) return;
    const ox = ARENA.orb.x;
    const oy = ARENA.orb.y;

    // Wizard immediately turns sharply toward the threat attacking the Orb!
    ARENA.demon.engageTimer = Math.max(ARENA.demon.engageTimer, 2.2);
    ARENA.demon.eyeFlare = Math.max(ARENA.demon.eyeFlare, 0.85);
    ARENA.demon.capeWhip = Math.max(ARENA.demon.capeWhip, 0.75);
    ARENA.orb.tetherAlpha = Math.max(ARENA.orb.tetherAlpha, 0.9);

    if (ARENA.zenMode) {
      spawnRing(ox, oy, 64, '#60a5fa', 1);
      spawnFloat(ox, oy - 44, 'ZEN WARD', '#93c5fd', 0.96);
      return;
    }

    APP.raid.knightHp = Math.max(0, APP.raid.knightHp - dmg);
    APP.raid.combo = 0;
    ARENA.hurtFlash = 0.42;
    ARENA.orb.hitFlash = 0.5;
    ARENA.orb.shake = 0.34;
    triggerShake(10, 0.3, 2);
    playSfx('hurt');
    spawnRing(ox, oy, 74, '#ef4444', 1);
    spawnBurst(ox + 18, oy, '#ef4444', 14, 165);
    spawnBurst(ox + 18, oy, '#38bdf8', 8, 120);
    spawnFloat(ox, oy - 48, `-${dmg} ORB`, '#f87171', 1.16);
    setBanner(`${attackerName} slammed into the Sanctum Orb for -${dmg} HP!`);
    updateArenaHudDom();

    if (APP.raid.knightHp <= 0) finishRaid(false, false);
  }

  /* ---------- Flying Wizard Anchor, Staff Tip & Orbiting Sigils ---------- */
  function getDemonAnchor() {
    const d = ARENA.demon;
    const hover = Math.sin(ARENA.time * 2.8) * 5.5;
    const cx = d.x + d.lungeX - d.recoil;
    const cy = d.y + hover;
    return { cx, cy, hover };
  }

  function getStaffTipPosition() {
    const d = ARENA.demon;
    const { cx, cy } = getDemonAnchor();
    const f = d.facing;
    const staffBaseX = cx + 34 + f * 18;
    const staffBaseY = cy + 2 - f * 4;
    const staffAngle = -0.32 * (1 - f) + (d.aimAngle * 0.55 - 0.12) * f;
    const tipDist = 48;
    return {
      x: staffBaseX + Math.sin(staffAngle) * tipDist + f * 16,
      y: staffBaseY - Math.cos(staffAngle) * tipDist + f * 22
    };
  }

  function getSigilPosition(idx) {
    const slot = SIGIL_SLOTS[idx % SIGIL_SLOTS.length];
    const d = ARENA.demon;
    const { cx, cy } = getDemonAnchor();
    const t = ARENA.time;
    const f = d.facing;
    const pulse = d.sigilPulse[idx % SIGIL_SLOTS.length] || 0;
    const ang = t * 1.35 + slot.angleOff;
    const orbitX = Math.cos(ang) * slot.rx * (1 - f * 0.25) + f * 38;
    const orbitY = Math.sin(ang) * slot.ry + slot.oy;
    return {
      x: cx + orbitX + pulse * 14,
      y: cy + orbitY,
      z: Math.sin(ang), // < 0 behind wizard, >= 0 in front
      r: slot.r + pulse * 5,
      pulse
    };
  }

  /* ---------- World-Splitting Demon Wizard Spell Casts ---------- */
  function fireKeystrokeBolt() {
    const targets = getAliveMobsSorted();
    if (!targets.length) return;
    const target = targets[0];
    const d = ARENA.demon;
    d.engageTimer = Math.max(d.engageTimer, 1.85);

    const idx = d.nextSigil % SIGIL_SLOTS.length;
    d.nextSigil += 1;
    d.sigilPulse[idx] = 1.0;
    d.eyeFlare = Math.max(d.eyeFlare, 0.42);
    d.capeWhip = Math.max(d.capeWhip, 0.32);
    d.lungeX = Math.min(18, d.lungeX + 3.6);

    const origin = idx % 2 === 0 ? getStaffTipPosition() : getSigilPosition(idx);
    const chipDmg = 4 + Math.min(6, Math.floor(APP.raid.combo / 2));

    ARENA.projectiles.push({
      kind: 'bolt',
      x: origin.x,
      y: origin.y,
      targetId: target.id,
      dmg: chipDmg,
      radius: 6.5,
      trail: [],
      life: 1.2
    });
    spawnBurst(origin.x, origin.y, '#fde68a', 4, 80, 40);
    playSfx('key');
  }

  // SPELL 1: TECTONIC RIFT (Swoop + Ground Fissure + Obsidian Spires)
  function castGroundSpikes(dmg, isCrit, isAmbient = false) {
    const targets = getAliveMobsSorted();
    if (!targets.length) return;
    const d = ARENA.demon;
    const stopX = getMeleeStopX();

    if (!isAmbient) {
      d.engageTimer = Math.max(d.engageTimer, 2.3);
      d.castType = 'spikes';
      d.castTimer = 0.68;
      d.castDuration = 0.68;
      d.lungeX = Math.max(d.lungeX, 24);
      d.capeWhip = 1.0;
      d.eyeFlare = 0.9;
      ARENA.dimmerTarget = Math.max(ARENA.dimmerTarget, isCrit ? 0.5 : 0.36);
      ARENA.hitstop = Math.max(ARENA.hitstop, 0.035);
      triggerFlash('#f87171', isCrit ? 0.42 : 0.25);
      triggerShake(isCrit ? 15 : 11, 0.46, 8);
      playSfx('spikes');
      spawnStormBolt('#ef4444');
      spawnRing(ORB_X + 46, FLOOR_Y + 4, 95, '#ef4444', 0.28);
      spawnGroundScar(stopX + 165, 145, 'fissure');
      spawnGroundScar(Math.min(VIRTUAL_W - 110, targets[0].x + 40), 165, 'fissure');

      ARENA.riftWaves.push({
        x: ORB_X + 42,
        vx: 1180,
        age: 0,
        dur: 0.68,
        color: isCrit ? '#fde047' : '#f97316'
      });
      spawnRealityCrack(ORB_X + 48, FLOOR_Y, 0.04, 420, '#f97316', 3, 1.1);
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

  // SPELL 2: APOCALYPTIC METEOR CATACLYSM (High Aerial Surge + Sky Portals + Falling Meteors)
  function castFireballVolley(dmg, isCrit, isAmbient = false) {
    const targets = getAliveMobsSorted();
    if (!targets.length) return;
    const d = ARENA.demon;
    const stopX = getMeleeStopX();

    if (!isAmbient) {
      d.engageTimer = Math.max(d.engageTimer, 2.3);
      d.castType = 'fireball';
      d.castTimer = 0.72;
      d.castDuration = 0.72;
      d.lungeX = Math.max(d.lungeX, 14);
      d.capeWhip = 1.0;
      d.eyeFlare = 0.92;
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
        const origin = getStaffTipPosition();
        ARENA.projectiles.push({
          kind: 'fireball',
          x: origin.x, y: origin.y, startX: origin.x, startY: origin.y,
          targetId: mob.id, targetX: mob.x, targetY: mob.y - mob.spec.size * 0.45,
          t: -i * 0.05, dur: 0.38, arcH: 48 + (i % 2) * 24,
          dmg: perOrbDmg, splashR: isAmbient ? 50 : (isCrit ? 110 : 86), isCrit,
          radius: isAmbient ? 9 : (isCrit ? 17 : 13), trail: []
        });
      }
    }
  }

  // SPELL 3: WORLD-SPLITTING VOID CLEAVE (Angled straight from Wizard's flying Staff through all mobs!)
  function castVoidLaser(dmg, isCrit) {
    const d = ARENA.demon;
    d.engageTimer = Math.max(d.engageTimer, 2.6);
    d.castType = 'laser';
    d.castTimer = 0.96;
    d.castDuration = 0.96;
    d.capeWhip = 1.3;
    d.eyeFlare = 1.0;
    for (let i = 0; i < SIGIL_SLOTS.length; i++) d.sigilPulse[i] = 1.0;
    ARENA.dimmerTarget = 0.72;
    playSfx('laser');

    const tip = getStaffTipPosition();
    const front = getAliveMobsSorted()[0];
    const aimX = front ? Math.max(tip.x + 180, front.x) : VIRTUAL_W - 80;
    const aimY = front ? (front.y - front.spec.size * 0.46) : (FLOOR_Y - 52);
    const beamAngle = Math.max(-0.12, Math.min(0.42, Math.atan2(aimY - tip.y, aimX - tip.x)));

    spawnRealityCrack(tip.x, tip.y, beamAngle - 0.38, 340, '#fde047', 3, 1.5);
    spawnRealityCrack(tip.x, tip.y, beamAngle + 0.32, 320, '#ef4444', 2, 1.5);
    spawnStormBolt('#fde047');

    ARENA.lasers.push({
      x: tip.x, y: tip.y, angle: beamAngle,
      age: 0, chargeDur: 0.21, fireDur: 0.56,
      width: isCrit ? 74 : 54, dmg, isCrit, hasHit: false
    });
    spawnBurst(tip.x, tip.y, '#fbbf24', 22, 190, 0);
  }

  /* ---------- Seamless Flying & Turn-to-Face-Player / Face-Enemy Kinematics ---------- */
  function updateDemonMovement(dt, aliveMobs) {
    const d = ARENA.demon;
    const t = ARENA.time;
    d.flightPhase += dt;

    const front = aliveMobs[0];
    const orbThreat = front && front.x < ORB_MELEE_STOP_X + 125;

    // 1. Choose smooth aerial flight target (gliding & swooping around the upper-left/mid sky above the Orb)
    let targetX = WIZARD_HOME_X + Math.sin(t * 0.78) * 78 + Math.cos(t * 0.42) * 26;
    let targetY = WIZARD_HOME_Y + Math.sin(t * 1.45) * 34;

    if (d.castTimer > 0) {
      if (d.castType === 'fireball') {
        // Soar upward to open sky portals
        targetX = Math.max(150, Math.min(255, d.x));
        targetY = 108;
      } else if (d.castType === 'spikes') {
        // Swoop lower to crack the ground
        targetX = 228;
        targetY = 178;
      } else if (d.castType === 'laser') {
        // Steady high-mid firing stance angled across the enemy lane
        targetX = 188;
        targetY = 152;
      }
    } else if (orbThreat) {
      // Swoop defensively right over the Sanctum Orb!
      targetX = ORB_X + 54 + Math.sin(t * 1.8) * 22;
      targetY = 166 + Math.cos(t * 2.1) * 14;
    } else if (front && front.x > 520) {
      // Glide further out across the arena with menacing freedom
      targetX = 236 + Math.sin(t * 0.92) * 76;
      targetY = 142 + Math.sin(t * 1.55) * 34;
    }

    targetX = Math.max(WIZARD_MIN_X, Math.min(WIZARD_MAX_X, targetX));
    targetY = Math.max(WIZARD_MIN_Y, Math.min(WIZARD_MAX_Y, targetY));

    // Smooth aerial steering with weightless momentum
    const desiredVx = Math.max(-135, Math.min(135, (targetX - d.x) * 2.6));
    const desiredVy = Math.max(-95, Math.min(95, (targetY - d.y) * 3.0));
    d.vx += (desiredVx - d.vx) * Math.min(1, dt * 4.8);
    d.vy += (desiredVy - d.vy) * Math.min(1, dt * 5.2);
    d.x = Math.max(WIZARD_MIN_X, Math.min(WIZARD_MAX_X, d.x + d.vx * dt));
    d.y = Math.max(WIZARD_MIN_Y, Math.min(WIZARD_MAX_Y, d.y + d.vy * dt));

    // 2. Seamless facing turn:
    //    - Facing = 1.0 (facing RIGHT toward enemies) whenever typing, casting, or mobs threaten the Orb
    //    - Facing = 0.0 (seamlessly turning to face YOU / camera) while gliding/taunting between bursts!
    if (d.engageTimer > 0) d.engageTimer = Math.max(0, d.engageTimer - dt);

    if (d.castTimer > 0 || d.engageTimer > 0 || orbThreat) {
      d.targetFacing = 1.0;
    } else {
      // Smoothly alternate between surveying the enemy wave and turning to face you mid-flight
      d.glanceTimer -= dt;
      if (d.glanceTimer <= 0) {
        d.targetFacing = d.targetFacing > 0.5 ? 0.0 : 0.92;
        d.glanceTimer = d.targetFacing < 0.5 ? (1.8 + Math.random() * 1.1) : (2.1 + Math.random() * 1.2);
      }
      // Also naturally turn slightly toward viewer when sweeping back left over the Orb
      if (d.vx < -32 && d.targetFacing > 0.5 && d.glanceTimer < 0.9) {
        d.targetFacing = 0.0;
      }
    }

    // Continuous smooth yaw interpolation (never snaps abruptly!)
    d.facing += (d.targetFacing - d.facing) * Math.min(1, dt * 5.8);

    // 3. Aim angle toward nearest mob
    let targetAim = 0.22;
    if (front) {
      const mobY = front.y - front.liftY - front.spec.size * 0.48;
      targetAim = Math.max(-0.22, Math.min(0.55, Math.atan2(mobY - d.y, Math.max(80, front.x - d.x))));
    }
    d.aimAngle += (targetAim - d.aimAngle) * Math.min(1, dt * 7);

    // 4. Flight banking lean, recoil, lunge & cape whip decay
    d.lungeX *= Math.pow(0.03, dt);
    d.recoil = Math.max(0, d.recoil - dt * 58);
    d.capeWhip = Math.max(0, d.capeWhip - dt * 1.85);

    const bankLean = Math.max(-0.22, Math.min(0.22, d.vx * 0.0021));
    let castLean = 0;
    if (d.castTimer > 0) {
      const env = Math.sin((1 - d.castTimer / Math.max(0.01, d.castDuration)) * Math.PI);
      if (d.castType === 'spikes') castLean = 0.18 * env;
      else if (d.castType === 'fireball') castLean = -0.1 * env;
      else if (d.castType === 'laser') castLean = 0.14 * env;
    }
    d.lean += ((bankLean + castLean) - d.lean) * Math.min(1, dt * 7.5);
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

    // Sanctum Orb animations
    const orb = ARENA.orb;
    orb.ringAngle += dt * (0.9 + Math.min(2.2, APP.raid.combo * 0.18));
    orb.hitFlash = Math.max(0, orb.hitFlash - dt);
    orb.healPulse = Math.max(0, orb.healPulse - dt);
    orb.shake = Math.max(0, orb.shake - dt);
    orb.tetherAlpha = Math.max(0.18, orb.tetherAlpha - dt * 0.85);

    const d = ARENA.demon;
    d.haloAngle += dt * (0.62 + Math.min(2.8, APP.raid.combo * 0.2));
    if (d.castTimer > 0) {
      d.castTimer = Math.max(0, d.castTimer - dt);
      if (d.castTimer <= 0) d.castType = 'idle';
    }
    d.eyeFlare = Math.max(0, d.eyeFlare - dt * 1.45);
    for (let i = 0; i < SIGIL_SLOTS.length; i++) {
      d.sigilPulse[i] = Math.max(0, d.sigilPulse[i] - dt * 5.0);
    }

    const alive = getAliveMobsSorted();
    updateDemonMovement(dt, alive);

    // Dynamic storm atmosphere
    const stormIntensity = Math.min(1, APP.raid.combo / 6);
    if (APP.raid.active && stormIntensity > 0.2) {
      ARENA.stormTimer += dt;
      const interval = 2.6 - stormIntensity * 1.5;
      if (ARENA.stormTimer >= interval) {
        ARENA.stormTimer = 0;
        spawnStormBolt(stormIntensity > 0.65 ? '#fde047' : '#ef4444');
      }
    }

    // Arcane flight dust trailing from the Wizard's floating robes & glowing particles around Orb
    if (Math.random() < dt * (22 + stormIntensity * 22)) {
      const r = Math.random();
      if (r < 0.45) {
        // Wizard robe levitation motes
        pushParticle({
          x: d.x + (Math.random() - 0.5) * 34,
          y: d.y + 34 + Math.random() * 24,
          vx: -d.vx * 0.25 + (Math.random() - 0.5) * 26,
          vy: 14 + Math.random() * 24,
          r: 1.5 + Math.random() * 2.5,
          color: Math.random() < 0.5 ? '#c084fc' : '#fde68a',
          life: 0.55 + Math.random() * 0.4,
          maxLife: 0.95,
          gravity: -18
        });
      } else if (r < 0.78) {
        // Orb rising energy motes
        pushParticle({
          x: orb.x + (Math.random() - 0.5) * 44,
          y: orb.y + 18 - Math.random() * 26,
          vx: (Math.random() - 0.5) * 18,
          vy: -24 - Math.random() * 34,
          r: 1.4 + Math.random() * 2.2,
          color: Math.random() < 0.55 ? '#38bdf8' : '#e7c078',
          life: 0.6 + Math.random() * 0.5,
          maxLife: 1.1,
          gravity: -8
        });
      } else {
        // Storm embers
        pushParticle({
          x: VIRTUAL_W - Math.random() * 40,
          y: Math.random() * FLOOR_Y,
          vx: -210 - Math.random() * 140,
          vy: -12 + Math.random() * 30,
          r: 1.4 + Math.random() * 2.2,
          color: Math.random() < 0.55 ? '#d4a656' : '#ef4444',
          life: 0.7 + Math.random() * 0.5,
          maxLife: 1.2,
          gravity: -10
        });
      }
    }

    // Wave Spawner
    if (APP.raid.active && ARENA.spawnQueue.length > 0 && alive.length < APP.raid.tierCfg.maxConcurrent) {
      ARENA.spawnTimer -= dt;
      if (ARENA.spawnTimer <= 0 || alive.length === 0) {
        spawnMob(ARENA.spawnQueue.shift());
        ARENA.spawnTimer = APP.raid.tierCfg.spawnInterval;
      }
    }

    // Passive Wizard defense while reading long phrases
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

    // Update Mobs (running directly into the Sanctum Orb!)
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
        m.lungeX = -Math.sin((m.attackAnim / 0.32) * Math.PI) * 28;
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
          damageSanctumOrb(m.damage, m.spec.name);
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

    // Update Angled World-Splitting Void Lasers (anchored live to flying Wizard's staff tip!)
    for (let i = ARENA.lasers.length - 1; i >= 0; i--) {
      const l = ARENA.lasers[i];
      l.age += dt;
      const tip = getStaffTipPosition();
      l.x = tip.x;
      l.y = tip.y;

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
            color: k === 0 ? '#fde047' : '#c084fc',
            life: 0.22, maxLife: 0.22, gravity: 0
          });
        }
      }

      if (!l.hasHit && l.age >= l.chargeDur) {
        l.hasHit = true;
        d.recoil = 24;
        d.capeWhip = 1.45;
        ARENA.hitstop = 0.075;
        ARENA.splitScar = 1.0;
        ARENA.splitScarX = l.x;
        ARENA.splitScarY = l.y;
        ARENA.splitScarAngle = l.angle;
        triggerFlash('#fef9c3', 0.72);
        triggerShake(l.isCrit ? 22 : 16, 0.56, 6);

        const c = Math.cos(l.angle);
        const s = Math.sin(l.angle);
        spawnRealityCrack(l.x + c * 150, l.y + s * 150, l.angle - 0.58, 290, '#fde047', 3, 1.6);
        spawnRealityCrack(l.x + c * 360, l.y + s * 360, l.angle + 0.42, 300, '#ef4444', 3, 1.6);
        spawnRealityCrack(l.x + c * 560, l.y + s * 560, l.angle - 0.32, 260, '#c084fc', 2, 1.5);
        spawnGroundScar(Math.min(VIRTUAL_W - 140, l.x + 260), 190, 'fissure');
        spawnGroundScar(Math.min(VIRTUAL_W - 80, l.x + 540), 210, 'fissure');
        spawnRockDebris(Math.min(VIRTUAL_W - 140, l.x + 240), FLOOR_Y, 10, 1.35);
        spawnRockDebris(Math.min(VIRTUAL_W - 80, l.x + 500), FLOOR_Y, 10, 1.35);
        spawnRing(l.x + 12, l.y, 165, '#fde047', 1);

        getAliveMobsSorted().forEach((m) => {
          damageMob(m, l.dmg, 48, l.isCrit, '#fef08a', 195);
          spawnRing(m.x, m.y - m.spec.size * 0.45, 76, '#fde047', 1);
          spawnBurst(m.x, m.y - m.spec.size * 0.45, '#fde047', 14, 210);
        });
      }

      if (l.age >= l.chargeDur && l.age < l.chargeDur + l.fireDur && Math.random() < 0.85) {
        const dist = 40 + Math.random() * (VIRTUAL_W - l.x);
        const bx = l.x + Math.cos(l.angle) * dist;
        const by = l.y + Math.sin(l.angle) * dist;
        const dir = Math.random() < 0.5 ? -1 : 1;
        pushParticle({
          x: bx, y: by + dir * l.width * 0.32,
          vx: (Math.random() - 0.3) * 140,
          vy: dir * (160 + Math.random() * 190),
          r: 2 + Math.random() * 3.5,
          color: Math.random() < 0.5 ? '#fef08a' : '#c084fc',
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
    // Lifesteal wisps arrive at the Sanctum Orb
    for (let i = ARENA.wisps.length - 1; i >= 0; i--) {
      const w = ARENA.wisps[i];
      w.t += dt / w.dur;
      const u = Math.min(1, w.t);
      const inv = 1 - u;
      w.x = inv * inv * w.startX + 2 * inv * u * w.ctrlX + u * u * orb.x;
      w.y = inv * inv * w.startY + 2 * inv * u * w.ctrlY + u * u * orb.y;
      if (w.t >= 1) {
        spawnBurst(orb.x, orb.y, '#4ade80', 6, 75, 40);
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
        healSanctumOrb(24, VIRTUAL_W * 0.55, FLOOR_Y - 40);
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
      stormGrad.addColorStop(0, `rgba(109, 40, 217, ${storm * 0.36})`);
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

    // Subtle guardian tether connecting the flying Demon Wizard to the Sanctum Orb below
    drawGuardianTether(ctx);

    // Bottom-Left Sanctum Orb that enemies are running into!
    drawSanctumOrb(ctx);

    drawGroundSpikes(ctx);
    drawRiftWaves(ctx);

    // Marching PNG Mobs rushing the Orb
    const sortedMobs = [...ARENA.mobs].sort((a, b) => a.y - b.y);
    sortedMobs.forEach((m) => drawMob(ctx, m));

    // Flying Demon Wizard soaring overhead, seamlessly turning between enemies & viewer
    drawFlyingDemonWizard(ctx);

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

  /* ---------- Sanctum Orb & Guardian Tether Renderers ---------- */
  function drawGuardianTether(ctx) {
    const orb = ARENA.orb;
    const { cx, cy } = getDemonAnchor();
    const t = ARENA.time;
    const alpha = Math.min(0.7, orb.tetherAlpha * 0.55);
    if (alpha <= 0.03) return;

    ctx.save();
    ctx.globalAlpha = alpha;
    const g = ctx.createLinearGradient(orb.x, orb.y, cx, cy);
    g.addColorStop(0, orb.hitFlash > 0 ? '#f87171' : '#38bdf8');
    g.addColorStop(0.5, '#c084fc');
    g.addColorStop(1, 'rgba(253, 230, 138, 0.2)');
    ctx.strokeStyle = g;
    ctx.lineWidth = 2.2 + orb.healPulse * 2.5;
    ctx.setLineDash([6, 6]);
    ctx.lineDashOffset = -t * 36;
    ctx.beginPath();
    ctx.moveTo(orb.x, orb.y - orb.r * 0.6);
    ctx.quadraticCurveTo(
      (orb.x + cx) * 0.5 - 24,
      (orb.y + cy) * 0.5 + Math.sin(t * 3) * 12,
      cx,
      cy + 26
    );
    ctx.stroke();
    ctx.restore();
  }

  function drawSanctumOrb(ctx) {
    const orb = ARENA.orb;
    const t = ARENA.time;
    const hpFrac = Math.max(0, Math.min(1, APP.raid.knightHp / Math.max(1, APP.raid.knightMaxHp)));
    const shakeX = orb.shake > 0 ? (Math.random() - 0.5) * 9 : 0;
    const shakeY = orb.shake > 0 ? (Math.random() - 0.5) * 6 : 0;
    const ox = orb.x + shakeX;
    const oy = orb.y + Math.sin(t * 3.1) * 3.5 + shakeY;
    const r = orb.r;

    // Color state shifts by Orb HP
    const isCritical = hpFrac < 0.32;
    const isDamaged = hpFrac < 0.62 && !isCritical;
    const coreLight = orb.hitFlash > 0 ? '#ffffff' : (isCritical ? '#fecaca' : (isDamaged ? '#fef08a' : '#e0f2fe'));
    const midCol = orb.hitFlash > 0 ? '#ef4444' : (isCritical ? '#ef4444' : (isDamaged ? '#f59e0b' : '#38bdf8'));
    const deepCol = isCritical ? '#450a0a' : (isDamaged ? '#451a03' : '#1e1b4b');

    // 1. Floor Runic Pedestal & Ambient Pool Light
    ctx.save();
    const floorGlow = ctx.createRadialGradient(orb.x, FLOOR_Y + 6, 6, orb.x, FLOOR_Y + 6, 78);
    floorGlow.addColorStop(0, orb.hitFlash > 0 ? 'rgba(239, 68, 68, 0.55)' : (ARENA.zenMode ? 'rgba(96, 165, 250, 0.55)' : 'rgba(56, 189, 248, 0.42)'));
    floorGlow.addColorStop(0.55, 'rgba(124, 58, 237, 0.2)');
    floorGlow.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = floorGlow;
    ctx.beginPath();
    ctx.ellipse(orb.x, FLOOR_Y + 6, 78, 17, 0, 0, Math.PI * 2);
    ctx.fill();

    // Sculpted obsidian-gold pedestal beneath Orb
    ctx.fillStyle = '#120d1f';
    ctx.strokeStyle = '#d4a656';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(orb.x - 36, FLOOR_Y + 6);
    ctx.lineTo(orb.x - 24, FLOOR_Y - 8);
    ctx.lineTo(orb.x + 24, FLOOR_Y - 8);
    ctx.lineTo(orb.x + 36, FLOOR_Y + 6);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Glowing rune band on pedestal
    ctx.strokeStyle = midCol;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(orb.x - 20, FLOOR_Y - 1);
    ctx.lineTo(orb.x + 20, FLOOR_Y - 1);
    ctx.stroke();
    ctx.restore();

    // 2. Back half of tilted orbiting runic ring
    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(-0.24);
    ctx.scale(1, 0.36);
    ctx.strokeStyle = 'rgba(212, 166, 86, 0.65)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r + 15, Math.PI, Math.PI * 2);
    ctx.stroke();
    ctx.restore();

    // 3. Outer Luminous Halo around the Orb
    ctx.save();
    const auraR = r * 2.15 + Math.sin(t * 4.2) * 4 + orb.healPulse * 14 + orb.hitFlash * 16;
    const aura = ctx.createRadialGradient(ox, oy, r * 0.4, ox, oy, auraR);
    aura.addColorStop(0, orb.healPulse > 0.1 ? 'rgba(74, 222, 128, 0.55)' : (orb.hitFlash > 0 ? 'rgba(239, 68, 68, 0.65)' : 'rgba(56, 189, 248, 0.46)'));
    aura.addColorStop(0.55, 'rgba(139, 92, 246, 0.22)');
    aura.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(ox, oy, auraR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 4. The Sanctum Orb Sphere itself
    ctx.save();
    const sphereGrad = ctx.createRadialGradient(ox - r * 0.28, oy - r * 0.3, r * 0.12, ox, oy, r);
    sphereGrad.addColorStop(0, coreLight);
    sphereGrad.addColorStop(0.36, midCol);
    sphereGrad.addColorStop(0.78, '#4c1d95');
    sphereGrad.addColorStop(1, deepCol);
    ctx.fillStyle = sphereGrad;
    ctx.beginPath();
    ctx.arc(ox, oy, r, 0, Math.PI * 2);
    ctx.fill();

    // Swirling arcane core ribbons clipped inside the glass Orb
    ctx.save();
    ctx.beginPath();
    ctx.arc(ox, oy, r - 1.5, 0, Math.PI * 2);
    ctx.clip();

    for (let k = 0; k < 2; k++) {
      ctx.save();
      ctx.translate(ox, oy);
      ctx.rotate(orb.ringAngle * (k === 0 ? 1.2 : -0.95) + k * 1.4);
      ctx.strokeStyle = k === 0 ? 'rgba(254, 240, 138, 0.65)' : 'rgba(224, 242, 254, 0.55)';
      ctx.lineWidth = 2.4;
      ctx.beginPath();
      ctx.ellipse(0, 0, r * 0.78, r * 0.32, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
    }

    // Cracks etched into the Orb when HP drops below 65%
    if (hpFrac < 0.65) {
      ctx.strokeStyle = isCritical ? '#fef08a' : '#fca5a5';
      ctx.lineWidth = isCritical ? 2.0 : 1.4;
      ctx.beginPath();
      ctx.moveTo(ox + 16, oy - 8);
      ctx.lineTo(ox + 4, oy - 2);
      ctx.lineTo(ox - 6, oy + 10);
      if (isCritical) {
        ctx.moveTo(ox + 4, oy - 2);
        ctx.lineTo(ox - 12, oy - 12);
        ctx.moveTo(ox + 2, oy + 4);
        ctx.lineTo(ox + 14, oy + 15);
      }
      ctx.stroke();
    }
    ctx.restore();

    // Crisp specular crystal rim
    ctx.strokeStyle = orb.hitFlash > 0 ? '#fca5a5' : (orb.healPulse > 0.1 ? '#86efac' : '#fde68a');
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.arc(ox, oy, r, 0, Math.PI * 2);
    ctx.stroke();

    // Glossy glass highlight crescent
    ctx.fillStyle = 'rgba(255, 255, 255, 0.38)';
    ctx.beginPath();
    ctx.ellipse(ox - r * 0.32, oy - r * 0.34, r * 0.28, r * 0.14, -0.65, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 5. Front half of tilted orbiting golden ring + orbiting jewel
    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(-0.24);
    ctx.scale(1, 0.36);
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(0, 0, r + 15, 0, Math.PI);
    ctx.stroke();
    const jewelAng = orb.ringAngle * 1.4;
    if (Math.sin(jewelAng) >= 0) {
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.arc(Math.cos(jewelAng) * (r + 15), Math.sin(jewelAng) * (r + 15), 4.5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    // 6. Protective Ward Dome (bright in Zen Mode or on hit impact)
    const domeAlpha = ARENA.zenMode ? 0.55 : (orb.hitFlash > 0 ? orb.hitFlash * 0.9 : 0.16);
    if (domeAlpha > 0.05) {
      ctx.save();
      ctx.strokeStyle = ARENA.zenMode
        ? `rgba(96, 165, 250, ${domeAlpha})`
        : (orb.hitFlash > 0 ? `rgba(248, 113, 113, ${domeAlpha})` : `rgba(212, 166, 86, ${domeAlpha})`);
      ctx.lineWidth = ARENA.zenMode ? 2.6 : 1.8;
      ctx.setLineDash(ARENA.zenMode ? [] : [5, 5]);
      ctx.beginPath();
      ctx.arc(orb.x, FLOOR_Y - 24, r + 24, Math.PI * 1.05, Math.PI * 1.95);
      ctx.stroke();
      ctx.restore();
    }

    // 7. Compact diegetic HP bar right under the pedestal
    const barW = 68;
    const barH = 5;
    const bx = orb.x - barW / 2;
    const by = FLOOR_Y + 12;
    ctx.save();
    ctx.fillStyle = 'rgba(8, 12, 20, 0.9)';
    ctx.fillRect(bx - 1, by - 1, barW + 2, barH + 2);
    ctx.fillStyle = isCritical ? '#ef4444' : (isDamaged ? '#f59e0b' : '#38bdf8');
    ctx.fillRect(bx, by, barW * hpFrac, barH);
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
    const h = 3 + a * 18;
    const beamLen = VIRTUAL_W + 140;
    ctx.save();
    ctx.translate(ARENA.splitScarX, ARENA.splitScarY);
    ctx.rotate(ARENA.splitScarAngle);
    ctx.globalAlpha = a * 0.85;
    const g = ctx.createLinearGradient(0, -h, 0, h);
    g.addColorStop(0, 'rgba(239, 68, 68, 0)');
    g.addColorStop(0.5, 'rgba(254, 240, 138, 0.9)');
    g.addColorStop(1, 'rgba(239, 68, 68, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, -h, beamLen, h * 2);
    ctx.fillStyle = '#05020a';
    ctx.fillRect(0, -Math.max(1, h * 0.25), beamLen, Math.max(2, h * 0.5));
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
      ctx.moveTo(Math.max(ORB_X + 35, rw.x - 180), FLOOR_Y + 5);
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

  /* ---------- Flying Arcane Demon Wizard Renderer (Seamless Front <-> Enemy Facing) ---------- */
  function drawSigilLayer(ctx, wantFront) {
    const t = ARENA.time;
    const d = ARENA.demon;
    const f = d.facing;
    for (let i = 0; i < SIGIL_SLOTS.length; i++) {
      const s = getSigilPosition(i);
      const isFront = s.z >= 0;
      if (isFront !== wantFront) continue;

      const glow = Math.max(s.pulse, d.eyeFlare * 0.65);
      ctx.save();
      ctx.translate(s.x, s.y);

      const g = ctx.createRadialGradient(0, 0, 1, 0, 0, s.r * 1.9);
      g.addColorStop(0, glow > 0.25 ? '#fef9c3' : 'rgba(251, 191, 36, 0.85)');
      g.addColorStop(0.45, glow > 0.25 ? 'rgba(192, 132, 252, 0.85)' : 'rgba(147, 51, 234, 0.42)');
      g.addColorStop(1, 'rgba(147, 51, 234, 0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.arc(0, 0, s.r * 1.9, 0, Math.PI * 2);
      ctx.fill();

      ctx.scale(1 - f * 0.48, 1);
      ctx.rotate(t * (i % 2 === 0 ? 2.2 : -2.2) + i);
      ctx.strokeStyle = glow > 0.25 ? '#fef08a' : '#d4a656';
      ctx.lineWidth = 1.8 + glow * 1.5;
      ctx.beginPath();
      ctx.arc(0, 0, s.r, 0, Math.PI * 2);
      ctx.stroke();

      ctx.fillStyle = glow > 0.25 ? '#ffffff' : '#fbbf24';
      ctx.beginPath();
      ctx.moveTo(0, -s.r * 0.42);
      ctx.lineTo(s.r * 0.42, 0);
      ctx.lineTo(0, s.r * 0.42);
      ctx.lineTo(-s.r * 0.42, 0);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }
  }

  function drawLevitatingWizardStaff(ctx, cx, cy, f, d, t) {
    const staffX = cx + 34 + f * 18;
    const staffY = cy + 2 - f * 4 + Math.sin(t * 3.4 + 0.7) * 4;
    const staffAngle = -0.32 * (1 - f) + (d.aimAngle * 0.55 - 0.12) * f;
    const glow = Math.max(d.eyeFlare, d.castTimer > 0 ? 0.85 : 0);

    ctx.save();
    ctx.translate(staffX, staffY);
    ctx.rotate(staffAngle);

    // Ornate dark obsidian-gold twisted wizard staff shaft
    const shaftGrad = ctx.createLinearGradient(0, -44, 0, 56);
    shaftGrad.addColorStop(0, '#fde68a');
    shaftGrad.addColorStop(0.25, '#4c1d95');
    shaftGrad.addColorStop(0.75, '#1e102b');
    shaftGrad.addColorStop(1, '#d4a656');
    ctx.strokeStyle = shaftGrad;
    ctx.lineWidth = 4.6;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(0, 54);
    ctx.quadraticCurveTo(-4, 10, 0, -42);
    ctx.stroke();

    // Gold spiral grip trim
    ctx.strokeStyle = '#e7c078';
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(-2, 18); ctx.lineTo(2, 10);
    ctx.moveTo(-2, 4);  ctx.lineTo(2, -4);
    ctx.moveTo(-2, -10); ctx.lineTo(2, -18);
    ctx.stroke();

    // Crescent-horned arcane crown at top of staff
    ctx.fillStyle = '#1d102a';
    ctx.strokeStyle = '#fde68a';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.moveTo(0, -34);
    ctx.quadraticCurveTo(-18, -42, -11, -60);
    ctx.quadraticCurveTo(-7, -46, 0, -43);
    ctx.quadraticCurveTo(7, -46, 11, -60);
    ctx.quadraticCurveTo(18, -42, 0, -34);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Blazing levitating Arcane Star Crystal inside the crescent
    const gemR = 8.5 + glow * 5.5;
    const gg = ctx.createRadialGradient(0, -50, 1, 0, -50, gemR * 2.4);
    gg.addColorStop(0, '#ffffff');
    gg.addColorStop(0.32, '#fef08a');
    gg.addColorStop(0.62, glow > 0.3 ? 'rgba(239, 68, 68, 0.85)' : 'rgba(168, 85, 247, 0.78)');
    gg.addColorStop(1, 'rgba(168, 85, 247, 0)');
    ctx.fillStyle = gg;
    ctx.beginPath();
    ctx.arc(0, -50, gemR * 2.4, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, -50 - gemR * 0.8);
    ctx.lineTo(gemR * 0.55, -50);
    ctx.lineTo(0, -50 + gemR * 0.8);
    ctx.lineTo(-gemR * 0.55, -50);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
  }

  function drawFlyingDemonWizard(ctx) {
    const t = ARENA.time;
    const d = ARENA.demon;
    const { cx, cy } = getDemonAnchor();
    const f = Math.max(0, Math.min(1, d.facing)); // 0 = facing YOU, 1 = facing RIGHT at enemies
    const comboPower = Math.min(1, APP.raid.combo / 6);
    const whip = 1 + d.capeWhip * 1.2 + comboPower * 0.4;
    const trailX = -d.vx * 0.24 - f * 26 - d.capeWhip * 24;

    // 1. Soft aerial shadow cast onto the arena floor directly below the flying wizard
    ctx.save();
    const altitude = Math.max(20, FLOOR_Y - cy);
    const shScale = Math.max(0.42, 1 - altitude * 0.0028);
    ctx.fillStyle = `rgba(0, 0, 0, ${0.42 * shScale})`;
    ctx.beginPath();
    ctx.ellipse(cx, FLOOR_Y + 6, 52 * shScale, 10 * shScale, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 2. Ethereal Arcane Wizard Aura
    ctx.save();
    const auraR = 88 + comboPower * 24 + Math.sin(t * 3.1) * 7 + d.eyeFlare * 36;
    const aura = ctx.createRadialGradient(cx, cy - 8, 12, cx, cy - 8, auraR);
    aura.addColorStop(0, d.castType === 'laser' ? 'rgba(254, 240, 138, 0.5)' : 'rgba(147, 51, 234, 0.36)');
    aura.addColorStop(0.5, 'rgba(185, 28, 28, 0.22)');
    aura.addColorStop(1, 'rgba(10, 14, 24, 0)');
    ctx.fillStyle = aura;
    ctx.beginPath();
    ctx.arc(cx, cy - 8, auraR, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // 3. Perspective-Morphing Ancient Arcane Halo behind the Wizard
    //    (Full circle when facing YOU [f=0], smoothly tilts to 3/4 ellipse as he turns toward enemies [f=1]!)
    ctx.save();
    ctx.translate(cx - f * 10, cy - 26);
    ctx.rotate(-f * 0.16 + d.lean * 0.4);
    ctx.scale(1 - f * 0.38, 1);

    ctx.save();
    ctx.rotate(d.haloAngle);
    ctx.strokeStyle = 'rgba(212, 166, 86, 0.65)';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.arc(0, 0, 56, 0, Math.PI * 2);
    ctx.stroke();
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      ctx.fillStyle = i % 2 === 0 ? '#fde68a' : '#c084fc';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 56, Math.sin(a) * 56, 2.8 + comboPower * 1.1, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.save();
    ctx.rotate(-d.haloAngle * 0.72);
    ctx.strokeStyle = 'rgba(192, 132, 252, 0.5)';
    ctx.lineWidth = 1.8;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, 68, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.restore();
    ctx.restore();

    // 4. Rear Orbiting Sigils (behind wizard)
    drawSigilLayer(ctx, false);

    // 5. Wizard Body Group (with smooth aerial banking tilt)
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(d.lean);

    const w1 = Math.sin(t * 3.6 * whip) * (6 + d.capeWhip * 8);
    const w2 = Math.sin(t * 4.2 * whip + 1.4) * (6 + d.capeWhip * 7);
    const w3 = Math.sin(t * 3.2 * whip + 2.7) * (7 + d.capeWhip * 8);

    // 5A. Billowing Outer Arcane Wizard Cape (smoothly shifts symmetrically when facing you -> sweeps left when facing right)
    ctx.save();
    const capeLeftX = -46 + trailX * 0.85 - f * 16;
    const capeRightX = 46 - f * 22 + trailX * 0.25;
    const capeGrad = ctx.createLinearGradient(capeLeftX, -36, capeRightX, 78);
    capeGrad.addColorStop(0, '#311044');
    capeGrad.addColorStop(0.5, '#190926');
    capeGrad.addColorStop(1, 'rgba(11, 7, 22, 0.35)');
    ctx.fillStyle = capeGrad;
    ctx.strokeStyle = 'rgba(212, 166, 86, 0.55)';
    ctx.lineWidth = 1.8;

    ctx.beginPath();
    ctx.moveTo(-26 - f * 6, -30);
    ctx.quadraticCurveTo(capeLeftX - 8, 12, capeLeftX + w1, 68);
    ctx.lineTo(-14 + trailX * 0.45 + w2, 58);
    ctx.lineTo(0 + trailX * 0.35 + w3, 74);
    ctx.lineTo(18 + trailX * 0.25 + w2 * 0.8, 58);
    ctx.lineTo(capeRightX + w1 * 0.6, 66);
    ctx.quadraticCurveTo(36 - f * 8, 12, 26 + f * 4, -30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 5B. Layered Starry-Void Wizard Robes (floating tapered silhouette — zero walking legs!)
    ctx.save();
    const robeGrad = ctx.createLinearGradient(-32, -34, 34, 68);
    robeGrad.addColorStop(0, '#2a123d');
    robeGrad.addColorStop(0.45, '#160b24');
    robeGrad.addColorStop(1, '#090512');
    ctx.fillStyle = robeGrad;
    ctx.strokeStyle = d.eyeFlare > 0.4 ? '#fef08a' : '#d4a656';
    ctx.lineWidth = 2.0;

    ctx.beginPath();
    ctx.moveTo(-24 - f * 4, -30);
    ctx.lineTo(24 + f * 4, -30);
    ctx.quadraticCurveTo(30 + f * 4, 10, 22 + trailX * 0.28 + w2 * 0.5, 58);
    ctx.lineTo(6 + trailX * 0.34 + w3 * 0.6, 68);
    ctx.lineTo(-12 + trailX * 0.42 + w1 * 0.6, 56);
    ctx.lineTo(-28 + trailX * 0.5 + w2 * 0.6, 64);
    ctx.quadraticCurveTo(-30, 12, -24 - f * 4, -30);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Golden Arcane Stole / Center Sash (smoothly slides from center x=0 to right x=+14 as he turns!)
    const centerShift = f * 14;
    ctx.strokeStyle = '#e7c078';
    ctx.lineWidth = 2.6;
    ctx.beginPath();
    ctx.moveTo(centerShift - 5, -28);
    ctx.quadraticCurveTo(centerShift - 2 + trailX * 0.12, 16, centerShift - 4 + trailX * 0.32 + w3 * 0.4, 62);
    ctx.moveTo(centerShift + 5, -28);
    ctx.quadraticCurveTo(centerShift + 7 + trailX * 0.12, 16, centerShift + 5 + trailX * 0.3 + w3 * 0.4, 60);
    ctx.stroke();

    // Pulsing Arcane Medallion / Focus Core on his wizard chest
    const coreX = centerShift;
    const coreY = -8;
    const coreR = 8.5 + comboPower * 2.5 + Math.sin(t * 4.5) * 1.8 + d.eyeFlare * 5;
    const coreGrad = ctx.createRadialGradient(coreX, coreY, 1, coreX, coreY, coreR * 2.1);
    coreGrad.addColorStop(0, '#ffffff');
    coreGrad.addColorStop(0.32, '#fef08a');
    coreGrad.addColorStop(0.62, '#a855f7');
    coreGrad.addColorStop(1, 'rgba(168, 85, 247, 0)');
    ctx.fillStyle = coreGrad;
    ctx.beginPath();
    ctx.arc(coreX, coreY, coreR * 2.1, 0, Math.PI * 2);
    ctx.fill();

    // High Ornate Wizard Shoulder Mantle / Spiked Collar
    const mantleGrad = ctx.createLinearGradient(-34, -40, 34, -14);
    mantleGrad.addColorStop(0, '#3b1552');
    mantleGrad.addColorStop(0.5, '#1e0d2e');
    mantleGrad.addColorStop(1, '#3b1552');
    ctx.fillStyle = mantleGrad;
    ctx.strokeStyle = '#e7c078';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-34 - f * 3, -24);
    ctx.quadraticCurveTo(-28, -44, -10 + centerShift * 0.3, -34);
    ctx.lineTo(centerShift, -20);
    ctx.lineTo(12 + centerShift * 0.4, -34);
    ctx.quadraticCurveTo(30, -44, 34 - f * 2, -24);
    ctx.quadraticCurveTo(centerShift, -12, -34 - f * 3, -24);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();

    // 5C. Demon Wizard Head, Seamless Turning Eyes & Iconic Wide-Brimmed Pointed Hat!
    ctx.save();
    ctx.translate(f * 5, -46);
    ctx.rotate(d.aimAngle * 0.25 * f);

    // Shadowed Wizard Face / Hooded Visage
    ctx.fillStyle = '#07030d';
    ctx.strokeStyle = '#c99b4e';
    ctx.lineWidth = 1.8;
    ctx.beginPath();
    ctx.ellipse(0, 2, 18 - f * 2, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Glowing Mystic Ethereal Beard / Void Energy Wisps beneath chin
    ctx.save();
    const wispGrad = ctx.createLinearGradient(0, 14, -f * 10, 38);
    wispGrad.addColorStop(0, 'rgba(192, 132, 252, 0.72)');
    wispGrad.addColorStop(0.5, 'rgba(253, 230, 138, 0.45)');
    wispGrad.addColorStop(1, 'rgba(147, 51, 234, 0)');
    ctx.fillStyle = wispGrad;
    ctx.beginPath();
    ctx.moveTo(-8 + f * 6, 14);
    ctx.quadraticCurveTo(f * 6 + Math.sin(t * 5) * 3, 30, -2 + f * 4 + Math.sin(t * 4.2) * 5, 38);
    ctx.quadraticCurveTo(8 + f * 6, 26, 10 + f * 5, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // SEAMLESSLY TURNING EYES:
    // f = 0 (facing YOU): symmetric fierce twin eyes at x = -7 & +7 + central arcane rune
    // f = 1 (facing RIGHT at enemies): eyes glide smoothly to x = +5 & +14 (far eye narrows along cheek) + trailing flame!
    const eyeL_X = -7 + f * 12;
    const eyeR_X =  7 + f * 7.5;
    const eyeY = 1;

    ctx.save();
    ctx.shadowColor = '#fbbf24';
    ctx.shadowBlur = 12 + d.eyeFlare * 16;

    // Eye flame ribbon trails behind when turning toward enemies
    if (f > 0.2) {
      const trGrad = ctx.createLinearGradient(eyeL_X, eyeY, eyeL_X - 18 * f, eyeY - 6);
      trGrad.addColorStop(0, `rgba(254, 240, 138, ${f * 0.8})`);
      trGrad.addColorStop(0.55, `rgba(192, 132, 252, ${f * 0.55})`);
      trGrad.addColorStop(1, 'rgba(192, 132, 252, 0)');
      ctx.strokeStyle = trGrad;
      ctx.lineWidth = (2.8 + d.eyeFlare * 2.5) * f;
      ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(eyeL_X, eyeY);
      ctx.quadraticCurveTo(eyeL_X - 9 * f, eyeY - 3 + Math.sin(t * 9) * 2, eyeL_X - (18 + d.eyeFlare * 8) * f, eyeY - 6);
      ctx.stroke();
    }

    // Near / Left Eye (bright & sharp across all angles)
    ctx.fillStyle = d.eyeFlare > 0.35 ? '#ffffff' : '#fde047';
    ctx.beginPath();
    ctx.ellipse(eyeL_X, eyeY, 4.4, 2.3 + d.eyeFlare * 0.7, 0.2 - f * 0.32, 0, Math.PI * 2);
    ctx.fill();

    // Far / Right Eye (full width when facing you, smoothly foreshortens in side profile!)
    const farEyeW = Math.max(1.8, 4.4 * (1 - f * 0.52));
    ctx.fillStyle = f > 0.65 ? '#f87171' : (d.eyeFlare > 0.35 ? '#ffffff' : '#fde047');
    ctx.beginPath();
    ctx.ellipse(eyeR_X, eyeY - f * 0.8, farEyeW, 2.2 + d.eyeFlare * 0.6, -0.2, 0, Math.PI * 2);
    ctx.fill();

    // Central Forehead Arcane Rune (slides smoothly with the brow!)
    ctx.fillStyle = '#c084fc';
    ctx.beginPath();
    ctx.ellipse(f * 10, -8, 2.0, 3.2 + d.eyeFlare * 1.4, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    // Curved Obsidian Demon Horns peeking out from under the Wizard Hat brim!
    ctx.fillStyle = '#1c1026';
    ctx.strokeStyle = '#e7c078';
    ctx.lineWidth = 1.7;
    // Left horn
    ctx.beginPath();
    ctx.moveTo(-13 + f * 3, -10);
    ctx.quadraticCurveTo(-32 - f * 4, -20, -24 - f * 10, -40);
    ctx.quadraticCurveTo(-18 - f * 2, -24, -7 + f * 3, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Right horn
    ctx.beginPath();
    ctx.moveTo(13 + f * 2, -10);
    ctx.quadraticCurveTo(32 + f * 6, -20, 24 + f * 10, -40);
    ctx.quadraticCurveTo(18 + f * 3, -24, 7 + f * 2, -14);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // ICONIC WIDE-BRIMMED POINTED ARCANE WIZARD HAT (Morphs smoothly with facing!)
    const brimShift = f * 5;
    // Wide Hat Brim
    const brimGrad = ctx.createLinearGradient(-40, -14, 42, -4);
    brimGrad.addColorStop(0, '#1e0b2e');
    brimGrad.addColorStop(0.5, '#3b1557');
    brimGrad.addColorStop(1, '#150824');
    ctx.fillStyle = brimGrad;
    ctx.strokeStyle = '#e7c078';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.ellipse(brimShift, -11, 37 + f * 3, 9.5, f * 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Tall Crooked Pointed Wizard Hat Cone (sweeps gracefully back-left as he faces right!)
    const hatTipX = -6 - f * 26 + Math.sin(t * 2.6) * 3;
    const hatTipY = -66 + Math.cos(t * 2.4) * 2;
    const coneGrad = ctx.createLinearGradient(hatTipX, hatTipY, 20, -10);
    coneGrad.addColorStop(0, '#4c1d95');
    coneGrad.addColorStop(0.45, '#250e3d');
    coneGrad.addColorStop(1, '#10071c');
    ctx.fillStyle = coneGrad;
    ctx.strokeStyle = '#e7c078';
    ctx.lineWidth = 2.0;
    ctx.beginPath();
    ctx.moveTo(-21 + brimShift * 0.4, -12);
    ctx.quadraticCurveTo(-18 - f * 8, -42, hatTipX, hatTipY);
    ctx.quadraticCurveTo(6 - f * 6, -42, 21 + brimShift * 0.4, -12);
    ctx.quadraticCurveTo(brimShift * 0.4, -5, -21 + brimShift * 0.4, -12);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Golden Runic Hat Band + Glowing Buckle Jewel (slides from center to right-front with f!)
    ctx.strokeStyle = '#fbbf24';
    ctx.lineWidth = 4.2;
    ctx.beginPath();
    ctx.moveTo(-19 + brimShift * 0.4, -15);
    ctx.quadraticCurveTo(brimShift * 0.4, -10, 19 + brimShift * 0.4, -15);
    ctx.stroke();

    const buckleX = f * 11;
    ctx.fillStyle = '#fef08a';
    ctx.strokeStyle = '#b45309';
    ctx.lineWidth = 1.4;
    ctx.beginPath();
    ctx.moveTo(buckleX, -20);
    ctx.lineTo(buckleX + 5.5, -14.5);
    ctx.lineTo(buckleX, -9);
    ctx.lineTo(buckleX - 5.5, -14.5);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Tiny glowing arcane star floating right off the pointed wizard hat tip!
    ctx.fillStyle = '#fef08a';
    ctx.beginPath();
    ctx.arc(hatTipX - 3, hatTipY - 2, 2.4 + Math.sin(t * 6) * 0.8, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore(); // end head transform
    ctx.restore(); // end wizard body transform

    // 6. Levitating Arcane Wizard Staff hovering dynamically beside him
    drawLevitatingWizardStaff(ctx, cx, cy, f, d, t);

    // 7. Foreground Orbiting Spell Sigils
    drawSigilLayer(ctx, true);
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
            ? `rgba(192, 132, 252, ${frac * 0.78})`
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
        g.addColorStop(0.4, '#fde68a');
        g.addColorStop(0.75, 'rgba(168, 85, 247, 0.72)');
        g.addColorStop(1, 'rgba(168, 85, 247, 0)');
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
    const beamLen = VIRTUAL_W + 140;
    ARENA.lasers.forEach((l) => {
      ctx.save();
      ctx.translate(l.x, l.y);
      ctx.rotate(l.angle);

      if (l.age < l.chargeDur) {
        const p = l.age / l.chargeDur;
        const outerR = 64 * (1 - p * 0.45);
        const g = ctx.createRadialGradient(0, 0, 4, 0, 0, outerR);
        g.addColorStop(0, '#000000');
        g.addColorStop(0.32, '#130524');
        g.addColorStop(0.58, '#fde047');
        g.addColorStop(0.82, 'rgba(168, 85, 247, 0.75)');
        g.addColorStop(1, 'rgba(168, 85, 247, 0)');
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(0, 0, outerR, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#fef08a';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.arc(0, 0, 26 + Math.sin(p * Math.PI * 6) * 4, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(254, 240, 138, ${p * 0.75})`;
        ctx.lineWidth = 2;
        ctx.setLineDash([12, 8]);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(beamLen, 0);
        ctx.stroke();
        ctx.restore();
        return;
      }

      const fireAge = l.age - l.chargeDur;
      const fade = Math.max(0, 1 - fireAge / l.fireDur);
      const beamH = l.width * (0.58 + fade * 0.72);

      ctx.globalAlpha = fade * 0.65;
      ctx.fillStyle = l.isCrit ? '#f59e0b' : '#9333ea';
      ctx.fillRect(0, -beamH * 1.15, beamLen, beamH * 2.3);

      ctx.globalAlpha = fade * 0.92;
      ctx.fillStyle = '#991b1b';
      ctx.fillRect(0, -beamH * 0.68, beamLen, beamH * 1.36);

      ctx.globalAlpha = Math.min(1, fade * 1.25);
      ctx.fillStyle = '#05020a';
      ctx.fillRect(0, -beamH * 0.44, beamLen, beamH * 0.88);

      ctx.fillStyle = '#fef9c3';
      ctx.fillRect(0, -beamH * 0.14, beamLen, beamH * 0.28);

      for (let strand = 0; strand < 2; strand++) {
        ctx.strokeStyle = strand === 0 ? '#fde047' : '#ffffff';
        ctx.lineWidth = strand === 0 ? 3.2 : 1.8;
        ctx.beginPath();
        for (let bx = 0; bx <= beamLen; bx += 22) {
          const wave = Math.sin(bx * 0.045 - ARENA.time * 42 + strand * Math.PI) * beamH * 0.72;
          const jitter = (Math.random() - 0.5) * 14;
          const py = wave + jitter;
          if (bx === 0) ctx.moveTo(bx, py);
          else ctx.lineTo(bx, py);
        }
        ctx.stroke();
      }

      const flare = ctx.createRadialGradient(0, 0, 4, 0, 0, beamH * 1.9);
      flare.addColorStop(0, '#ffffff');
      flare.addColorStop(0.35, '#fef08a');
      flare.addColorStop(0.65, 'rgba(168, 85, 247, 0.82)');
      flare.addColorStop(1, 'rgba(168, 85, 247, 0)');
      ctx.fillStyle = flare;
      ctx.beginPath();
      ctx.arc(0, 0, beamH * 1.9, 0, Math.PI * 2);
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
      if (waveSub) waveSub.textContent = `${ARENA.totalKills} total slain · ${activeCount} rushing Orb`;
      const endPill = document.getElementById('raidEndlessScorePill');
      if (endPill) {
        endPill.textContent = `Phase ${APP.raid.phase} · ${APP.raid.hitsLanded} Casts · +${APP.raid.endlessCoinsEarned} Gold`;
      }
    } else {
      if (waveTitle) waveTitle.textContent = (APP.raid.tierCfg?.subtitle || 'MARCHING WAVE').toUpperCase();
      if (waveVal) waveVal.textContent = `${ARENA.mobsDefeatedInWave} / ${total} Slain`;
      if (waveSub) waveSub.textContent = `${activeCount} rushing Orb · ${ARENA.spawnQueue.length} in reserve`;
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
          : 'Every clean phrase unleashes Wizard Spikes, Meteors, or Void Lasers to heal the Orb';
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

    ARENA.orb.hitFlash = 0;
    ARENA.orb.healPulse = 0;
    ARENA.orb.shake = 0;
    ARENA.orb.tetherAlpha = 0.45;

    ARENA.demon.x = WIZARD_HOME_X;
    ARENA.demon.y = WIZARD_HOME_Y;
    ARENA.demon.vx = 0;
    ARENA.demon.vy = 0;
    ARENA.demon.facing = 0.0;       // Opens facing you, then smoothly turns toward the arriving wave!
    ARENA.demon.targetFacing = 0.95;
    ARENA.demon.engageTimer = 0.8;
    ARENA.demon.glanceTimer = 2.4;
    ARENA.demon.lungeX = 0;
    ARENA.demon.recoil = 0;
    ARENA.demon.lean = 0;
    ARENA.demon.aimAngle = 0.2;
    ARENA.demon.capeWhip = 0;
    ARENA.demon.castType = 'idle';
    ARENA.demon.castTimer = 0;
    ARENA.demon.eyeFlare = 0;
    ARENA.demon.sigilPulse = [0, 0, 0, 0];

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
        ? 'Protect the Sanctum Orb! Type to shatter earth & sky!'
        : 'Enemies rushing the Orb! Type legal phrases to unleash wizardry.'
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
    const healed = healSanctumOrb(rawHeal, healSrcX, healSrcY);
    const healTag = healed > 0 ? ` · +${healed} Orb HP` : '';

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

    // On finish, smoothly turn the Demon Wizard to face you!
    ARENA.demon.engageTimer = 0;
    ARENA.demon.targetFacing = 0.0;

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
          : `ORB SHATTERED IN PHASE ${APP.raid.phase} · ${ARENA.totalKills} mobs slain`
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
        setBanner(`VICTORY · Sanctum Orb Protected!`);
        headline = `Victory · Earned +${totalCoins} Gold (${baseReward} base + ${APP.raid.critCoinsEarned} crit)`;
      } else {
        totalCoins = APP.raid.damageDealt > 0 ? 5 + APP.raid.critCoinsEarned : 0;
        APP.state.coins += totalCoins;
        setBanner('SANCTUM ORB SHATTERED · Regroup & defend again.');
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
        Speed: ${finalWpm} WPM · Spells Cast: ${APP.raid.hitsLanded} · Mobs Slain: ${ARENA.totalKills} · Damage: ${APP.raid.damageDealt} · Orb Restored: +${APP.raid.totalHealed} HP${APP.raid.isEndless ? ` · Phases Cleared: ${Math.max(0, APP.raid.phase - 1)}` : ''}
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
