// config.js: Millisecond-exact V10 Final Pass Choreography (24.059s zero-dip RMS-audited cut)
// 1. Interior Level 1 `(r2, c1)` (L2 `(r2, c3)`, L3 `(r3, c1)`) + DELETED persistent bottom stepper bar across ALL scenes!
// 2. Buttery smooth `0.32s` continuous tile-glide zoom from the spotlighted winning tile directly into the reveal!
// 3. Pure razor-sharp MakeMeAHanzi `Path2D` strokes (ZERO floating brackets, ZERO blurry smudge glow on `玉`, ZERO black ink tips!).
// 4. Single uncluttered `3.7s` Climax Finale (`20.336 -> 24.059s`, `<= 2` text blocks: `6 WORDS UNLOCKED` + 3-row Trophy Board + `BEAT LEVEL 3? / DROP 1, 2, OR 3`).

const W = 1080;
const H = 1920;
const FPS = 30;
const TAU = Math.PI * 2;

const SAFE = {
  left: 178,
  right: 902,
  top: 230,
  bottom: 1360,
  width: 724,
  height: 1130,
  cx: 540
};

const FONTS = {
  latin: '-apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif',
};

const PAL = {
  ivoryTop: '#FFFDF8',
  ivoryMid: '#F6EFE0',
  ivoryBot: '#E8DEC8',
  ivoryLipLight: '#E2D6BE',
  ivoryLipDark: '#BFB092',

  jadeTop: '#248E74',
  jadeMid: '#2FA98B',
  jadeBot: '#114539',

  ink: '#171B20',

  goldLight: '#FFE8A6',
  gold: '#F0BD56',
  goldWarm: '#D99B2E',
  goldMolten: '#C67600',

  cinnabarLight: '#FF6B57',
  cinnabar: '#E83C2B',
  cinnabarDeep: '#B82012',

  lacquerCardTop: '#0E262A',
  lacquerCardBot: '#071518',
  lacquerBossTop: '#2C0D14',
  lacquerBossBot: '#16060A',

  textCream: '#FFFDF8',
  warmIvoryGloss: '#F5EFE2',
  jadeMint: '#7EEAD0'
};

const PROJECT = {
  episodeId: 'spot_the_impostor_hanzi_3level',
  duration: 24.058776,
  audio: '../content/spot_the_impostor_hanzi_3level/audio/master_mix.mp3',

  levels: {
    1: {
      level: 1,
      isBoss: false,
      gridSize: 4,
      impostorRow: 2,           // Interior row 3, col 2 (0-indexed r2, c1)!
      impostorCol: 1,
      scanHeadline: 'SPOT THE 1 IMPOSTOR',
      scanSubPill: '90% FAIL LEVEL 3',
      scanFontSize: 49,
      compactHeadline: 'LVL 1 / 3  ✓',
      base: { hanzi: '木', pinyin: 'mù', gloss: 'TREE', titleGloss: 'Tree' },
      impostor: { hanzi: '本', pinyin: 'běn', gloss: 'ROOT', titleGloss: 'Root' },
      poisedBannerText: 'BASE CHARACTER  ·  TREE',
      insightText: '+1 ROOT STROKE',
      insightMode: 'cinnabar',
      scanStart: 0.000,
      flipWaveDur: 0.280,
      ticks: [1.3186, 1.8786, 2.4386], // Post-"Go!" ticks -> `0!` alive to `2.9986s`!
      zeroFlashStart: 2.920,
      revealStart: 2.9986,             // `0.42s` unclipped spotlight (`2.999–3.420s`)
      glideStart: 3.420,               // Smooth `0.32s` continuous tile-glide (`3.420–3.740s`; `3.55s` = mid-glide!)
      glideDur: 0.320,
      baseWordStart: 3.720,            // `mu` @ 3.72s
      rightSwitchTime: 4.740,          // `root_cue` @ 4.74s (`"One root stroke"`)!
      strokeStart: 4.740,
      strokeDur: 0.260,                // 100% razor-sharp lit by `5.00s` (verified @ `5.10s`)!
      impostorWord: 5.610,             // `ben` @ 5.61s
      revealEnd: 6.2499
    },
    2: {
      level: 2,
      isBoss: false,
      gridSize: 5,
      impostorRow: 2,           // Interior `(r2, c3)`!
      impostorCol: 3,
      scanHeadline: 'LEVEL 2  ·  25 TILES',
      scanSubPill: null,
      scanFontSize: 47,
      compactHeadline: 'LVL 2 / 3  ✓',
      base: { hanzi: '王', pinyin: 'wáng', gloss: 'KING', titleGloss: 'King' },
      impostor: { hanzi: '玉', pinyin: 'yù', gloss: 'JADE', titleGloss: 'Jade' },
      poisedBannerText: 'BASE CHARACTER  ·  KING',
      insightText: '+1 JEWEL DOT',
      insightMode: 'jade_ruby',
      scanStart: 6.2499,
      flipWaveDur: 0.280,
      ticks: [7.4906, 8.0506, 8.6106], // Post-"go!" ticks -> `0!` alive to `9.1706s`!
      zeroFlashStart: 9.090,
      revealStart: 9.1706,             // `0.42s` unclipped spotlight (`9.171–9.590s`)
      glideStart: 9.590,               // Smooth `0.32s` continuous tile-glide (`9.590–9.910s`)!
      glideDur: 0.320,
      baseWordStart: 9.900,            // `wang` @ 9.90s
      rightSwitchTime: 10.900,         // `jewel_cue` @ 10.90s (`"One jewel dot"`)!
      strokeStart: 10.900,
      strokeDur: 0.260,                // 100% razor-sharp lit by `11.16s` (verified @ `11.30s`)!
      impostorWord: 11.740,            // `yu` @ 11.74s
      revealEnd: 12.4375
    },
    3: {
      level: 3,
      isBoss: true,
      gridSize: 5,
      impostorRow: 3,           // Interior `(r3, c1)`!
      impostorCol: 1,
      scanHeadline: 'FINAL BOSS',
      scanSubPill: '90% MISS THIS',
      scanFontSize: 48,
      compactHeadline: 'BOSS 3 / 3  ✓',
      base: { hanzi: '土', pinyin: 'tǔ', gloss: 'EARTH', titleGloss: 'Earth' },
      impostor: { hanzi: '士', pinyin: 'shì', gloss: 'WARRIOR', titleGloss: 'Warrior' },
      poisedBannerText: 'WIDE BASE',
      insightTextEarly: 'WIDE BASE',
      insightTextFull: 'WIDE BASE  ·  WIDE SHOULDERS',
      insightMode: 'dual',
      scanStart: 12.4375,
      flipWaveDur: 0.280,
      ticks: [14.4200, 15.0400, 15.6600], // Post-"miss!" ticks -> `0!` alive to `16.2800s`!
      escalationStart: 15.640,
      zeroFlashStart: 16.200,
      revealStart: 16.2800,               // `0.44s` unclipped spotlight (`16.280–16.720s`)
      glideStart: 16.720,                 // Smooth `0.32s` continuous tile-glide (`16.720–17.040s`)!
      glideDur: 0.320,
      tuHighlightStart: 17.060,           // `tu` @ 17.06s -> `#C67600` burnished amber-gold (`100%` lit by `17.32s`, verified @ `17.50s`)!
      tuHighlightDur: 0.260,
      rightSwitchTime: 18.600,            // `shi` @ 18.64s -> `#E83C2B` cinnabar (`100%` lit by `18.90s`, verified @ `19.10s`)!
      strokeStart: 18.640,
      strokeDur: 0.260,
      impostorWord: 18.640,
      revealEnd: 20.3361
    }
  },

  payoff: {
    start: 20.3361,                       // Single uncluttered `3.7s` Climax Finale (`20.336 -> 24.059s`)!
    rowPopTimes: [20.3361, 20.5560, 20.7760], // 1:1 with the 3 staccato clacks!
    ctaPromptIn: 21.580,                  // `"Beat level three?"` (`21.70s`)
    dropPulses: [22.900, 23.220, 23.640], // `"Drop one, two, or three!"`
    end: 24.058776
  }
};

window.PROJECT = PROJECT;
window.DURATION = PROJECT.duration;

// Math & Easing Helpers
const clamp = (x, a = 0, b = 1) => Math.max(a, Math.min(b, x));
const lerp = (a, b, t) => a + (b - a) * t;
const seg = (t, a, b) => clamp((t - a) / Math.max(0.0001, b - a));
const easeOutCubic = x => { x = clamp(x); return 1 - Math.pow(1 - x, 3); };
const easeInCubic = x => { x = clamp(x); return x * x * x; };
const easeInOutCubic = x => {
  x = clamp(x);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
const easeSpring = (x, overshoot = 1.34) => {
  x = clamp(x);
  if (x === 0 || x === 1) return x;
  const c1 = overshoot;
  const c3 = c1 + 1;
  return 1 + c3 * Math.pow(x - 1, 3) + c1 * Math.pow(x - 1, 2);
};
const pulseDecay = (dt, attack = 0.030, decay = 0.34) => {
  if (dt < 0 || dt > attack + decay * 4.5) return 0;
  if (dt < attack) return dt / attack;
  return Math.exp(-(dt - attack) / decay);
};
