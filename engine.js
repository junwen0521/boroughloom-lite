// BoroughLoom v1.0.0 — Deterministic 2D Pixel Art RPG Building & Town Structure Engine
// Copyright (c) 2026 Zhang Jun Wen
// 100% deterministic 32-bit integer math — bit-identical with BoroughLoomGenerator.cs
(function (root) {
  'use strict';

  const VERSION = '1.0.0';

  const ARCHETYPES = [
    'Cottage', 'Timber House', 'Townhouse', 'Tavern Inn', 'Blacksmith Forge',
    'Market Shop', 'Watchtower', 'Castle Keep', 'Castle Gatehouse', 'Chapel',
    'Windmill', 'Wizard Tower', 'Town Hall', 'Barn', 'Lighthouse', 'Stone Manor'
  ];
  const OUTLINE_MODES = ['Black', 'Darkened Tint', 'None'];
  const FRAME_NAMES = ['smoke0', 'smoke1', 'smoke2', 'smoke3'];
  const VALID_SIZES = [32, 48, 64];
  const ATLAS_COUNTS = [4, 9];

  // Palette keys: o outline, wd/wm/wl wall dark/mid/light, rd/rm/rl roof dark/mid/light,
  // td/tm/tl timber/wood dark/mid/light, sd/sm/sl stone dark/mid/light, wd2 door,
  // wg window glass (day), gl window glow (night), ac/ah accent & accent highlight,
  // sk/sh smoke & smoke highlight, mt metal, sn snow
  const PALETTES = [
    { name: 'Medieval Village',  o: 0x1c1410, wd: 0x9a8264, wm: 0xc4ab84, wl: 0xe2d0a8, rd: 0x6e2a1e, rm: 0x9a3e28, rl: 0xc4603c, td: 0x3e2818, tm: 0x5e3e24, tl: 0x845a36, sd: 0x4e4e54, sm: 0x74747c, sl: 0x9c9ca4, dr: 0x5a3820, wg: 0x2a3a55, gl: 0xffc860, ac: 0xb8302c, ah: 0xf07060, sk: 0xb8bcc4, sh: 0xe4e8ee, mt: 0x3a3e48, sn: 0xf2f6ff },
    { name: 'Tudor Timber',      o: 0x1a120c, wd: 0xb8a888, wm: 0xdcccaa, wl: 0xf2e6c8, rd: 0x4a3424, rm: 0x6a4c34, rl: 0x8e6a48, td: 0x2a1a10, tm: 0x422c1c, tl: 0x64462c, sd: 0x55504a, sm: 0x7a746c, sl: 0xa29a90, dr: 0x4a3018, wg: 0x26344e, gl: 0xffd070, ac: 0x2e5a3a, ah: 0x5a9a5a, sk: 0xc0c4cc, sh: 0xe8ecf2, mt: 0x34363c, sn: 0xf4f8ff },
    { name: 'Stone Keep',        o: 0x121418, wd: 0x5a5e66, wm: 0x7e838c, wl: 0xa4aab4, rd: 0x2e3a52, rm: 0x44567a, rl: 0x6278a2, td: 0x34261c, tm: 0x503a2a, tl: 0x72543c, sd: 0x44484f, sm: 0x666b74, sl: 0x8e949e, dr: 0x3e2c1e, wg: 0x1e2840, gl: 0xffc050, ac: 0x2a4aa0, ah: 0x6080e0, sk: 0xb0b6c0, sh: 0xdde2ea, mt: 0x2c3038, sn: 0xf0f4ff },
    { name: 'Snowy Winter',      o: 0x161a26, wd: 0x7a6a5c, wm: 0xa08c78, wl: 0xc4b098, rd: 0x3c4658, rm: 0x56627a, rl: 0x74829c, td: 0x30241c, tm: 0x4a382a, tl: 0x6a523c, sd: 0x4c5260, sm: 0x6c7484, sl: 0x929caa, dr: 0x4a3424, wg: 0x243250, gl: 0xffd890, ac: 0xb02838, ah: 0xe8606a, sk: 0xd0d8e4, sh: 0xf4f8ff, mt: 0x30343e, sn: 0xf6faff },
    { name: 'Autumn Harvest',    o: 0x221410, wd: 0xa07a50, wm: 0xc89c66, wl: 0xe6c28c, rd: 0x7a3418, rm: 0xa8501e, rl: 0xd0782c, td: 0x442a18, tm: 0x664026, tl: 0x8c5c36, sd: 0x565048, sm: 0x7c746a, sl: 0xa69c8e, dr: 0x5a3418, wg: 0x2c3450, gl: 0xffbe58, ac: 0xd8742a, ah: 0xf8b04a, sk: 0xc4beb6, sh: 0xece6dc, mt: 0x3a3634, sn: 0xf8f0e0 },
    { name: 'Desert Adobe',      o: 0x2a1a10, wd: 0xa8703e, wm: 0xcc9458, wl: 0xe8ba7c, rd: 0x8a4a2a, rm: 0xb06838, rl: 0xd49058, td: 0x5a3a20, tm: 0x7e5430, tl: 0xa67444, sd: 0x8a7050, sm: 0xb0926c, sl: 0xd4b890, dr: 0x5e3a1c, wg: 0x3a3450, gl: 0xffcc70, ac: 0x2a8a8a, ah: 0x5cc0b8, sk: 0xd8ccb8, sh: 0xf6eedc, mt: 0x4a4038, sn: 0xfff8e8 },
    { name: 'Coastal Harbor',    o: 0x101a24, wd: 0x8a9098, wm: 0xb2b8be, wl: 0xd6dce0, rd: 0x244a6a, rm: 0x346890, rl: 0x4c8ab6, td: 0x3c2e24, tm: 0x5a4636, tl: 0x7e644c, sd: 0x505a64, sm: 0x727e8a, sl: 0x9aa6b0, dr: 0x6a2a24, wg: 0x1e3450, gl: 0xffd070, ac: 0xd83a34, ah: 0xff7060, sk: 0xc8d0d8, sh: 0xf0f4f8, mt: 0x2a3038, sn: 0xf4faff },
    { name: 'Haunted Gothic',    o: 0x0a0a10, wd: 0x3a3a46, wm: 0x545466, wl: 0x74748a, rd: 0x241e34, rm: 0x36304c, rl: 0x4e4668, td: 0x221c1c, tm: 0x342c2a, tl: 0x4c403c, sd: 0x303038, sm: 0x464650, sl: 0x62626e, dr: 0x2a2020, wg: 0x1a1a30, gl: 0x9affb0, ac: 0x5a2a7a, ah: 0x9058c0, sk: 0x8a90a0, sh: 0xbcc2d0, mt: 0x22242c, sn: 0xd8e0f0 },
    { name: 'Royal Crimson',     o: 0x1c0e12, wd: 0xa89c90, wm: 0xcabcac, wl: 0xe6dacc, rd: 0x6a1428, rm: 0x94203a, rl: 0xc0384e, td: 0x3e2418, tm: 0x5e3a24, tl: 0x845434, sd: 0x5c5658, sm: 0x827a7c, sl: 0xaaa2a4, dr: 0x4e2c1a, wg: 0x2a2c4a, gl: 0xffd070, ac: 0xd4a020, ah: 0xffd860, sk: 0xc4c0c4, sh: 0xece8ec, mt: 0x34303a, sn: 0xfaf6f0 },
    { name: 'Elven Forest',      o: 0x10201a, wd: 0x8a9a78, wm: 0xaebe98, wl: 0xd2e0bc, rd: 0x1e5a3a, rm: 0x2e7e4e, rl: 0x4aa868, td: 0x3a3020, tm: 0x584830, tl: 0x7c6844, sd: 0x56625a, sm: 0x7a887e, sl: 0xa2b0a4, dr: 0x4a3824, wg: 0x1e3a44, gl: 0xc8ffd0, ac: 0xd8b840, ah: 0xffe888, sk: 0xc0d0c8, sh: 0xe8f4ec, mt: 0x30403a, sn: 0xf0fff8 },
    { name: 'Dwarven Forge',     o: 0x140e0c, wd: 0x4e4642, wm: 0x6e645e, wl: 0x928880, rd: 0x3a2a26, rm: 0x56403a, rl: 0x765a50, td: 0x3a2818, tm: 0x583c24, tl: 0x7c5834, sd: 0x3e3a3a, sm: 0x5c5654, sl: 0x807874, dr: 0x3a2a20, wg: 0x2a2030, gl: 0xff8a30, ac: 0xc87020, ah: 0xffb040, sk: 0x9a9490, sh: 0xcac4c0, mt: 0x2a2828, sn: 0xe8e0d8 },
    { name: 'Pixel GameBoy',     o: 0x0f380f, wd: 0x306230, wm: 0x8bac0f, wl: 0x9bbc0f, rd: 0x0f380f, rm: 0x306230, rl: 0x8bac0f, td: 0x0f380f, tm: 0x306230, tl: 0x8bac0f, sd: 0x0f380f, sm: 0x306230, sl: 0x8bac0f, dr: 0x0f380f, wg: 0x0f380f, gl: 0x9bbc0f, ac: 0x306230, ah: 0x9bbc0f, sk: 0x8bac0f, sh: 0x9bbc0f, mt: 0x0f380f, sn: 0x9bbc0f },
    { name: 'Pastel Cozy',       o: 0x4a3a4a, wd: 0xd8b8a8, wm: 0xecd0c0, wl: 0xfae6da, rd: 0xb06878, rm: 0xd08898, rl: 0xecb0bc, td: 0x8a6450, tm: 0xa8806a, tl: 0xc8a48c, sd: 0x9a9098, sm: 0xbab0b6, sl: 0xdcd4d8, dr: 0x9a7058, wg: 0x6a7a9a, gl: 0xfff0b0, ac: 0x88b8d8, ah: 0xc0e0f4, sk: 0xe0dce4, sh: 0xfaf8fc, mt: 0x7a7078, sn: 0xfffaff },
    { name: 'Twilight Arcane',   o: 0x140e26, wd: 0x5a4e78, wm: 0x7a6c9c, wl: 0x9e90c0, rd: 0x2e2460, rm: 0x463a88, rl: 0x6658b4, td: 0x342844, tm: 0x4c3c60, tl: 0x6a5680, sd: 0x403a58, sm: 0x5c5478, sl: 0x8078a0, dr: 0x3a2c4a, wg: 0x221e44, gl: 0x80e8ff, ac: 0xc060d0, ah: 0xf0a0f8, sk: 0xb0a8cc, sh: 0xe0dcf4, mt: 0x2c2840, sn: 0xf0e8ff }
  ];

  // 24 curated presets
  const PRESETS = [
    { name: 'Village Cottage',        archetype: 0,  palette: 0,  stories: 2, width: 2, extras: 2, smoke: 2, outline: 0, size: 48, shadow: 1, seed: 104729 },
    { name: 'Tudor Timber House',     archetype: 1,  palette: 1,  stories: 2, width: 3, extras: 2, smoke: 2, outline: 0, size: 48, shadow: 1, seed: 202613 },
    { name: 'Merchant Townhouse',     archetype: 2,  palette: 0,  stories: 3, width: 2, extras: 2, smoke: 2, outline: 0, size: 64, shadow: 1, seed: 318811 },
    { name: 'The Prancing Tavern',    archetype: 3,  palette: 1,  stories: 2, width: 3, extras: 3, smoke: 3, outline: 0, size: 64, shadow: 1, seed: 415337 },
    { name: 'Village Blacksmith',     archetype: 4,  palette: 10, stories: 1, width: 3, extras: 2, smoke: 3, outline: 0, size: 48, shadow: 1, seed: 529861 },
    { name: 'Market Square Shop',     archetype: 5,  palette: 4,  stories: 2, width: 3, extras: 3, smoke: 1, outline: 0, size: 48, shadow: 1, seed: 611953 },
    { name: 'Stone Watchtower',       archetype: 6,  palette: 2,  stories: 3, width: 2, extras: 2, smoke: 2, outline: 0, size: 64, shadow: 1, seed: 733121 },
    { name: 'Royal Castle Keep',      archetype: 7,  palette: 8,  stories: 3, width: 3, extras: 3, smoke: 1, outline: 0, size: 64, shadow: 1, seed: 842749 },
    { name: 'Castle Gatehouse',       archetype: 8,  palette: 2,  stories: 2, width: 3, extras: 2, smoke: 1, outline: 0, size: 64, shadow: 1, seed: 951203 },
    { name: 'Village Chapel',         archetype: 9,  palette: 0,  stories: 2, width: 2, extras: 2, smoke: 0, outline: 0, size: 64, shadow: 1, seed: 1063031 },
    { name: 'Countryside Windmill',   archetype: 10, palette: 4,  stories: 3, width: 2, extras: 2, smoke: 1, outline: 0, size: 64, shadow: 1, seed: 1171081 },
    { name: 'Arcane Wizard Tower',    archetype: 11, palette: 13, stories: 3, width: 2, extras: 3, smoke: 2, outline: 0, size: 64, shadow: 1, seed: 1280219 },
    { name: 'Town Hall Clocktower',   archetype: 12, palette: 8,  stories: 2, width: 3, extras: 3, smoke: 1, outline: 0, size: 64, shadow: 1, seed: 1399219 },
    { name: 'Harvest Barn',           archetype: 13, palette: 4,  stories: 2, width: 3, extras: 2, smoke: 0, outline: 0, size: 48, shadow: 1, seed: 1402033 },
    { name: 'Harbor Lighthouse',      archetype: 14, palette: 6,  stories: 3, width: 2, extras: 2, smoke: 2, outline: 0, size: 64, shadow: 1, seed: 1511093 },
    { name: 'Noble Stone Manor',      archetype: 15, palette: 0,  stories: 2, width: 3, extras: 3, smoke: 2, outline: 0, size: 64, shadow: 1, seed: 1620077 },
    { name: 'Snowy Winter Cottage',   archetype: 0,  palette: 3,  stories: 2, width: 2, extras: 2, smoke: 3, outline: 0, size: 48, shadow: 1, seed: 1738091 },
    { name: 'Desert Adobe Shop',      archetype: 5,  palette: 5,  stories: 1, width: 3, extras: 2, smoke: 1, outline: 0, size: 48, shadow: 1, seed: 1847117 },
    { name: 'Haunted Gothic Chapel',  archetype: 9,  palette: 7,  stories: 2, width: 2, extras: 2, smoke: 1, outline: 0, size: 64, shadow: 1, seed: 1956079 },
    { name: 'GameBoy Retro Cottage',  archetype: 0,  palette: 11, stories: 2, width: 2, extras: 1, smoke: 2, outline: 0, size: 32, shadow: 0, seed: 2064037 },
    { name: 'Pastel Cozy Cottage',    archetype: 0,  palette: 12, stories: 2, width: 3, extras: 3, smoke: 2, outline: 1, size: 48, shadow: 1, seed: 2173091 },
    { name: 'Elven Forest Inn',       archetype: 3,  palette: 9,  stories: 2, width: 3, extras: 3, smoke: 2, outline: 0, size: 64, shadow: 1, seed: 2282081 },
    { name: 'Coastal Harbor Tavern',  archetype: 3,  palette: 6,  stories: 2, width: 3, extras: 2, smoke: 3, outline: 0, size: 48, shadow: 1, seed: 2391053 },
    { name: 'Haunted Manor',          archetype: 15, palette: 7,  stories: 2, width: 3, extras: 2, smoke: 2, outline: 1, size: 64, shadow: 1, seed: 2500079 }
  ];

  // ---------------- integer utilities ----------------
  function createRng(seed) {
    let a = (seed >>> 0) || 1;
    return {
      nextU32() {
        a = (a + 0x6D2B79F5) >>> 0;
        let t = Math.imul(a ^ (a >>> 15), (1 | a) >>> 0) >>> 0;
        t = (t + Math.imul(t ^ (t >>> 7), (61 | t) >>> 0)) ^ t;
        return ((t ^ (t >>> 14)) >>> 0);
      },
      range(min, max) {
        if (max <= min) return min;
        return min + (this.nextU32() % (max - min + 1));
      },
      chance(pct) {
        return (this.nextU32() % 100) < pct;
      }
    };
  }

  function hash2D(x, y, seed) {
    let h = ((seed >>> 0) ^ Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263)) >>> 0;
    h = Math.imul(h ^ (h >>> 13), 1274126177) >>> 0;
    return (h ^ (h >>> 16)) >>> 0;
  }

  function clampInt(v, lo, hi) {
    v = v | 0;
    return v < lo ? lo : (v > hi ? hi : v);
  }

  // round-half-away-from-zero division (a, b integers, b > 0)
  function rdiv(a, b) {
    return a >= 0 ? (((2 * a + b) / (2 * b)) | 0) : -((((-2 * a) + b) / (2 * b)) | 0);
  }

  function normalizeParams(raw) {
    const p = raw || {};
    let sz = p.size | 0;
    if (sz !== 32 && sz !== 48 && sz !== 64) sz = 48;
    const dflt = (v, d) => (v === undefined || v === null) ? d : (v | 0);
    return {
      archetype: clampInt(dflt(p.archetype, 0), 0, ARCHETYPES.length - 1),
      palette: clampInt(dflt(p.palette, 0), 0, PALETTES.length - 1),
      stories: clampInt(dflt(p.stories, 2), 1, 4),
      width: clampInt(dflt(p.width, 2), 1, 4),
      extras: clampInt(dflt(p.extras, 2), 0, 3),
      smoke: clampInt(dflt(p.smoke, 2), 0, 4),
      outline: clampInt(dflt(p.outline, 0), 0, 2),
      size: sz,
      shadow: (p.shadow === undefined || p.shadow === null) ? 1 : (p.shadow ? 1 : 0),
      seed: ((p.seed === undefined || p.seed === null ? 104729 : (p.seed | 0)) & 0x7fffffff)
    };
  }

  function defaultParams() {
    return normalizeParams(PRESETS[0]);
  }

  function darkenColor(hex, pct) {
    const r = ((((hex >>> 16) & 255) * pct) / 100) | 0;
    const g = ((((hex >>> 8) & 255) * pct) / 100) | 0;
    const b = (((hex & 255) * pct) / 100) | 0;
    return (r << 16) | (g << 8) | b;
  }

  function lightenColor(hex, amt) {
    const r = clampInt(((hex >>> 16) & 255) + amt, 0, 255);
    const g = clampInt(((hex >>> 8) & 255) + amt, 0, 255);
    const b = clampInt((hex & 255) + amt, 0, 255);
    return (r << 16) | (g << 8) | b;
  }

  // ---------------- canvas (64-unit canonical space) ----------------
  const U = 64;
  const GROUND = 60; // canonical ground row (building base sits at row 59)

  // materials
  const M_NONE = 0, M_WALL = 1, M_ROOF = 2, M_TIMBER = 3, M_STONE = 4, M_WINDOW = 5, M_DOOR = 6,
    M_GLOW = 7, M_ACCENT = 8, M_SMOKE = 9, M_METAL = 10, M_SNOW = 11, M_TRIM = 12, M_LANTERN = 13;

  function createCanvas() {
    return {
      mat: new Uint8Array(U * U), tone: new Int8Array(U * U),
      baseHalfW: 10, chimX: -1, chimTop: -1, roofStyle: 0
    };
  }

  function inb(x, y) { return x >= 0 && y >= 0 && x < U && y < U; }

  function plot(c, x, y, m, t) {
    x = x | 0; y = y | 0;
    if (!inb(x, y)) return;
    const i = y * U + x;
    c.mat[i] = m; c.tone[i] = t;
  }

  function get(c, x, y) {
    if (!inb(x, y)) return 0;
    return c.mat[y * U + x];
  }

  function rect(c, x0, y0, x1, y1, m, t) {
    if (x1 < x0) { const s = x0; x0 = x1; x1 = s; }
    if (y1 < y0) { const s = y0; y0 = y1; y1 = s; }
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) plot(c, x, y, m, t);
  }

  // left-lit wall block: light left column, dark right column, mid fill, optional stone foundation row
  function wallBlock(c, x0, x1, yTop, yBot, m) {
    for (let y = yTop; y <= yBot; y++) {
      for (let x = x0; x <= x1; x++) {
        let t = 0;
        if (x === x0) t = 1; else if (x === x1) t = -1;
        plot(c, x, y, m, t);
      }
    }
  }

  // pitched (gable) roof: apex at top, eaves overhang by ov
  function gableRoof(c, cx, halfW, yEave, roofH, ov, m) {
    const hw = halfW + ov;
    for (let k = 0; k <= roofH; k++) {
      const y = yEave - roofH + k;
      const w = rdiv(hw * k, roofH);
      for (let x = cx - w; x <= cx + w; x++) {
        let t = 0;
        if (x < cx - rdiv(w, 3)) t = 1;           // lit left slope
        else if (x > cx + rdiv(w, 2)) t = -1;     // shaded right slope
        if (k === roofH) t = -2;                   // eave shadow line
        if ((k % 3) === 2 && t === 0) t = -1;      // shingle rows
        plot(c, x, y, m, t);
      }
    }
    // ridge highlight
    plot(c, cx, yEave - roofH, m, 2);
  }

  // hip / pyramid roof
  function hipRoof(c, cx, halfW, yEave, roofH, ov, m) {
    const hw = halfW + ov;
    for (let k = 0; k <= roofH; k++) {
      const y = yEave - roofH + k;
      const w = rdiv(hw * (k + 1), roofH + 1);
      for (let x = cx - w; x <= cx + w; x++) {
        let t = 0;
        if (x < cx - rdiv(w, 3)) t = 1; else if (x > cx + rdiv(w, 2)) t = -1;
        if (k === roofH) t = -2;
        plot(c, x, y, m, t);
      }
    }
  }

  // conical roof (towers)
  function coneRoof(c, cx, halfW, yEave, roofH, ov, m) {
    const hw = halfW + ov;
    for (let k = 0; k <= roofH; k++) {
      const y = yEave - roofH + k;
      // slightly curved profile
      const w = rdiv(hw * k * k, roofH * roofH) + (k > 0 ? 0 : 0);
      for (let x = cx - w; x <= cx + w; x++) {
        let t = 0;
        if (x < cx - rdiv(w, 3)) t = 1; else if (x > cx + rdiv(w, 2)) t = -1;
        if (k === roofH) t = -2;
        plot(c, x, y, m, t);
      }
    }
  }

  function crenels(c, x0, x1, yTop, m, step) {
    for (let x = x0; x <= x1; x++) {
      const on = (((x - x0) / step) | 0) % 2 === 0;
      for (let y = yTop - 2; y <= yTop; y++) {
        if (on || y === yTop) plot(c, x, y, m, x === x0 ? 1 : (x === x1 ? -1 : 0));
      }
    }
  }

  function windowRect(c, x0, y0, w, h, arched) {
    for (let y = y0; y < y0 + h; y++) {
      for (let x = x0; x < x0 + w; x++) {
        if (arched && y === y0 && (x === x0 || x === x0 + w - 1) && w >= 3) continue;
        plot(c, x, y, M_WINDOW, (x === x0 || y === y0) ? -1 : 0);
      }
    }
    // frame
    for (let x = x0 - 1; x <= x0 + w; x++) { if (get(c, x, y0 - 1) !== M_NONE) plot(c, x, y0 - 1, M_TRIM, 0); }
    for (let x = x0 - 1; x <= x0 + w; x++) { if (get(c, x, y0 + h) !== M_NONE) plot(c, x, y0 + h, M_TRIM, -1); }
  }

  function doorRect(c, cx, yBot, w, h, arched) {
    const x0 = cx - (w >> 1);
    for (let y = yBot - h + 1; y <= yBot; y++) {
      for (let x = x0; x < x0 + w; x++) {
        if (arched && y === yBot - h + 1 && (x === x0 || x === x0 + w - 1)) continue;
        let t = (x === x0) ? 1 : ((x === x0 + w - 1) ? -1 : 0);
        if (((x - x0) % 2) === 1 && t === 0) t = -1; // planks
        plot(c, x, y, M_DOOR, t);
      }
    }
    // handle
    plot(c, x0 + w - 2, yBot - (h >> 1) + 1, M_METAL, 1);
  }

  function chimney(c, x, yTop, yBot, w) {
    rect(c, x, yTop, x + w - 1, yBot, M_STONE, 0);
    rect(c, x, yTop, x, yBot, M_STONE, 1);
    rect(c, x + w - 1, yTop, x + w - 1, yBot, M_STONE, -1);
    rect(c, x - 1, yTop, x + w, yTop, M_STONE, 1); // cap
    plot(c, x + (w >> 1) - (w > 2 ? 1 : 0), yTop, M_NONE, 0);
    if (w > 2) plot(c, x + (w >> 1), yTop, M_NONE, 0);
    c.chimX = x + (w >> 1) - (w > 3 ? 1 : 0);
    c.chimTop = yTop - 1;
  }

  function timberFrame(c, x0, x1, yTop, yBot, rng, braces) {
    rect(c, x0, yTop, x1, yTop, M_TIMBER, 0);
    rect(c, x0, yBot, x1, yBot, M_TIMBER, -1);
    rect(c, x0, yTop, x0, yBot, M_TIMBER, 0);
    rect(c, x1, yTop, x1, yBot, M_TIMBER, -1);
    const span = x1 - x0;
    const posts = clampInt((span / 7) | 0, 1, 5);
    for (let i = 1; i <= posts; i++) {
      const x = x0 + rdiv(span * i, posts + 1);
      rect(c, x, yTop, x, yBot, M_TIMBER, 0);
    }
    if (braces) {
      for (let k = 1; k <= 3; k++) {
        plot(c, x0 + k, yTop + k, M_TIMBER, 0);
        plot(c, x1 - k, yTop + k, M_TIMBER, -1);
      }
    }
    void rng;
  }

  function stoneCourses(c, x0, x1, yTop, yBot, seed) {
    for (let y = yTop; y <= yBot; y++) {
      for (let x = x0; x <= x1; x++) {
        if (get(c, x, y) !== M_STONE && get(c, x, y) !== M_WALL) continue;
        if (((y - yTop) % 3) === 2) { plot(c, x, y, get(c, x, y), -1); continue; }
        const off = (((y - yTop) / 3) | 0) % 2 === 0 ? 0 : 2;
        if (((x - x0 + off) % 4) === 0) plot(c, x, y, get(c, x, y), -1);
        else if ((hash2D(x, y, seed) % 7) === 0) plot(c, x, y, get(c, x, y), 1);
      }
    }
  }

  function banner(c, x, y, h, flip) {
    rect(c, x, y, x + 2, y + h - 2, M_ACCENT, 0);
    rect(c, x, y, x, y + h - 2, M_ACCENT, 1);
    plot(c, x + 1, y + h - 1, M_ACCENT, -1);
    rect(c, x - 1, y - 1, x + 3, y - 1, M_METAL, 0);
    void flip;
  }

  // ---------------- archetypes ----------------
  // Layout helpers compute geometry from stories/width.
  function geom(p, baseHalf, maxHalf) {
    const hw = clampInt(baseHalf + (p.width - 2) * 3, 6, maxHalf);
    return hw;
  }

  function floors(p, base, per, maxTop) {
    const h = base + (p.stories - 1) * per;
    return h;
  }

  function buildCottage(c, p, rng) {
    const cx = 32;
    const hw = geom(p, 13, 21);
    const wallH = 11 + (p.stories - 1) * 6;
    const yBot = 59, yTop = yBot - wallH + 1;
    const roofH = 9 + ((p.stories >= 3) ? 2 : 0);
    wallBlock(c, cx - hw, cx + hw, yTop, yBot, M_WALL);
    rect(c, cx - hw, yBot, cx + hw, yBot, M_STONE, -1);
    gableRoof(c, cx, hw, yTop - 1, roofH, 2, M_ROOF);
    doorRect(c, cx, yBot - 1, 5, 8, true);
    const wy = yTop + 3;
    if (hw >= 10) { windowRect(c, cx - hw + 3, wy, 4, 4, false); windowRect(c, cx + hw - 6, wy, 4, 4, false); }
    if (p.stories >= 3) { windowRect(c, cx - 2, wy + 7, 4, 4, false); }
    if (p.extras >= 1) chimney(c, cx + rdiv(hw, 2) - 1, yTop - roofH + 3, yTop - 2, 3);
    c.baseHalfW = hw + 2;
    void rng;
  }

  function buildTimber(c, p, rng) {
    const cx = 32;
    const hw = geom(p, 14, 22);
    const storeyH = 9;
    const n = clampInt(p.stories, 1, 3);
    const yBot = 59;
    const yTop = yBot - n * storeyH + 1;
    const roofH = 10;
    wallBlock(c, cx - hw, cx + hw, yTop, yBot, M_WALL);
    for (let s = 0; s < n; s++) {
      const yb = yBot - s * storeyH;
      const yt = yb - storeyH + 1;
      // upper floors jetty out by 1
      if (s > 0) { rect(c, cx - hw - 1, yt, cx - hw, yb, M_WALL, 1); rect(c, cx + hw, yt, cx + hw + 1, yb, M_WALL, -1); }
      timberFrame(c, cx - hw - (s > 0 ? 1 : 0), cx + hw + (s > 0 ? 1 : 0), yt, yb, rng, s === n - 1);
    }
    gableRoof(c, cx, hw + 1, yTop - 1, roofH, 2, M_ROOF);
    doorRect(c, cx, yBot - 1, 5, 7, false);
    for (let s = 0; s < n; s++) {
      const yb = yBot - s * storeyH;
      const wy = yb - storeyH + 3;
      windowRect(c, cx - hw + 3, wy + (s === 0 ? 0 : 0), 4, 4, false);
      windowRect(c, cx + hw - 6, wy, 4, 4, false);
    }
    if (p.extras >= 1) chimney(c, cx - rdiv(hw, 2) - 1, yTop - roofH + 3, yTop - 2, 3);
    c.baseHalfW = hw + 3;
  }

  function buildTownhouse(c, p, rng) {
    const cx = 32;
    const hw = geom(p, 10, 16);
    const n = clampInt(p.stories + 1, 2, 4);
    const storeyH = 8;
    const yBot = 59;
    let yTop = yBot - n * storeyH + 1;
    if (yTop < 14) yTop = 14;
    wallBlock(c, cx - hw, cx + hw, yTop, yBot, M_WALL);
    stoneCourses(c, cx - hw, cx + hw, yTop, yBot, p.seed);
    // cornice lines between storeys
    for (let s = 1; s < n; s++) rect(c, cx - hw, yBot - s * storeyH + 1, cx + hw, yBot - s * storeyH + 1, M_TRIM, -1);
    hipRoof(c, cx, hw, yTop - 1, 8, 2, M_ROOF);
    doorRect(c, cx, yBot - 1, 4, 7, true);
    for (let s = 0; s < n; s++) {
      const wy = yBot - (s + 1) * storeyH + 3;
      if (wy < yTop + 1) continue;
      if (s === 0) { windowRect(c, cx - hw + 2, wy, 3, 4, true); windowRect(c, cx + hw - 4, wy, 3, 4, true); }
      else { windowRect(c, cx - hw + 2, wy, 3, 4, true); windowRect(c, cx - 1, wy, 3, 4, true); windowRect(c, cx + hw - 4, wy, 3, 4, true); }
    }
    if (p.extras >= 1) chimney(c, cx + hw - 4, yTop - 9, yTop - 3, 3);
    c.baseHalfW = hw + 2;
    void rng;
  }

  function buildTavern(c, p, rng) {
    const cx = 32;
    const hw = geom(p, 16, 24);
    const n = clampInt(p.stories, 1, 3);
    const yBot = 59;
    const yTop = yBot - (9 + n * 7) + 1;
    const roofH = 11;
    // stone ground floor, plaster upper
    wallBlock(c, cx - hw, cx + hw, yTop, yBot, M_WALL);
    rect(c, cx - hw, yBot - 8, cx + hw, yBot, M_STONE, 0);
    rect(c, cx - hw, yBot - 8, cx - hw, yBot, M_STONE, 1);
    rect(c, cx + hw, yBot - 8, cx + hw, yBot, M_STONE, -1);
    stoneCourses(c, cx - hw, cx + hw, yBot - 8, yBot, p.seed);
    timberFrame(c, cx - hw, cx + hw, yTop, yBot - 9, rng, false);
    rect(c, cx - hw - 1, yBot - 9, cx + hw + 1, yBot - 9, M_TIMBER, -1);
    gableRoof(c, cx, hw + 1, yTop - 1, roofH, 3, M_ROOF);
    doorRect(c, cx, yBot - 1, 6, 8, true);
    windowRect(c, cx - hw + 3, yBot - 6, 4, 4, false);
    windowRect(c, cx + hw - 6, yBot - 6, 4, 4, false);
    for (let s = 1; s <= n; s++) {
      const wy = yBot - 9 - s * 7 + 2;
      if (wy < yTop + 1) break;
      windowRect(c, cx - hw + 3, wy, 4, 4, false);
      windowRect(c, cx - 2, wy, 4, 4, false);
      windowRect(c, cx + hw - 6, wy, 4, 4, false);
    }
    // hanging sign on bracket
    if (p.extras >= 1) {
      const sx = cx + hw - 1;
      rect(c, sx, yBot - 12, sx + 4, yBot - 12, M_TIMBER, 0);
      rect(c, sx + 2, yBot - 11, sx + 2, yBot - 10, M_METAL, 0);
      rect(c, sx + 1, yBot - 9, sx + 4, yBot - 6, M_ACCENT, 0);
      plot(c, sx + 2, yBot - 8, M_ACCENT, 1);
    }
    // lantern by door
    plot(c, cx - 5, yBot - 7, M_LANTERN, 0);
    if (p.extras >= 1) chimney(c, cx - rdiv(hw, 2) - 2, yTop - roofH + 4, yTop - 3, 3);
    c.baseHalfW = hw + 3;
  }

  function buildForge(c, p, rng) {
    const cx = 32;
    const hw = geom(p, 15, 23);
    const yBot = 59;
    const wallH = 14 + (p.stories - 1) * 4;
    const yTop = yBot - wallH + 1;
    wallBlock(c, cx - hw, cx + hw, yTop, yBot, M_STONE);
    stoneCourses(c, cx - hw, cx + hw, yTop, yBot, p.seed);
    // sloped shed roof
    for (let k = 0; k <= 6; k++) {
      const y = yTop - 1 - k;
      const xa = cx - hw - 2 + rdiv(k, 2), xb = cx + hw + 2 - rdiv(k, 3);
      for (let x = xa; x <= xb; x++) plot(c, x, y, M_ROOF, k === 0 ? -2 : (x < cx - rdiv(hw, 2) ? 1 : 0));
    }
    // open forge mouth with glow
    const fx0 = cx - hw + 3, fx1 = cx - 2;
    rect(c, fx0, yBot - 8, fx1, yBot - 1, M_GLOW, -1);
    rect(c, fx0 + 1, yBot - 6, fx1 - 1, yBot - 1, M_GLOW, 1);
    rect(c, fx0 + 2, yBot - 4, fx1 - 2, yBot - 1, M_GLOW, 2);
    rect(c, fx0 - 1, yBot - 9, fx1 + 1, yBot - 9, M_STONE, -2 + 1);
    // anvil
    rect(c, cx + 3, yBot - 3, cx + 7, yBot - 3, M_METAL, 1);
    rect(c, cx + 4, yBot - 2, cx + 6, yBot - 1, M_METAL, -1);
    doorRect(c, cx + hw - 5, yBot - 1, 5, 8, false);
    if (p.stories >= 2) windowRect(c, cx + 2, yTop + 2, 4, 3, false);
    chimney(c, cx - hw + 4, yTop - 12, yTop - 4, 4);
    c.baseHalfW = hw + 2;
    void rng;
  }

  function buildShop(c, p, rng) {
    const cx = 32;
    const hw = geom(p, 14, 22);
    const n = clampInt(p.stories, 1, 3);
    const yBot = 59;
    const yTop = yBot - (12 + (n - 1) * 7) + 1;
    wallBlock(c, cx - hw, cx + hw, yTop, yBot, M_WALL);
    hipRoof(c, cx, hw, yTop - 1, 7, 2, M_ROOF);
    // striped awning
    const ay = yBot - 9;
    for (let x = cx - hw - 1; x <= cx + hw + 1; x++) {
      const stripe = ((((x - cx + hw) / 3) | 0) % 2) === 0;
      plot(c, x, ay, M_ACCENT, stripe ? 1 : -1);
      plot(c, x, ay + 1, M_ACCENT, stripe ? 0 : -1);
      if ((((x - cx + hw) / 3) | 0) % 2 === 1) plot(c, x, ay + 2, M_ACCENT, -1);
    }
    // shop window & door
    windowRect(c, cx - hw + 2, yBot - 6, hw - 3, 5, false);
    doorRect(c, cx + rdiv(hw, 2) + 1, yBot - 1, 4, 7, false);
    for (let s = 1; s < n; s++) {
      const wy = yTop + 2 + (s - 1) * 7;
      windowRect(c, cx - hw + 3, wy, 3, 4, false);
      windowRect(c, cx - 1, wy, 3, 4, false);
      windowRect(c, cx + hw - 5, wy, 3, 4, false);
    }
    if (p.extras >= 2) chimney(c, cx + hw - 4, yTop - 9, yTop - 3, 3);
    c.baseHalfW = hw + 2;
    void rng;
  }

  function buildWatchtower(c, p, rng) {
    const cx = 32;
    const hw = clampInt(6 + p.width * 2, 7, 13);
    const h = 26 + p.stories * 6;
    const yBot = 59;
    let yTop = yBot - h + 1;
    if (yTop < 12) yTop = 12;
    // slight taper
    for (let y = yTop; y <= yBot; y++) {
      const add = rdiv((y - yTop) * 1, 14);
      const a = hw + (add > 2 ? 2 : add);
      for (let x = cx - a; x <= cx + a; x++) plot(c, x, y, M_STONE, x === cx - a ? 1 : (x === cx + a ? -1 : 0));
    }
    stoneCourses(c, cx - hw - 2, cx + hw + 2, yTop, yBot, p.seed);
    // top platform wider
    rect(c, cx - hw - 3, yTop - 2, cx + hw + 3, yTop, M_STONE, 0);
    rect(c, cx - hw - 3, yTop - 2, cx - hw - 3, yTop, M_STONE, 1);
    rect(c, cx + hw + 3, yTop - 2, cx + hw + 3, yTop, M_STONE, -1);
    crenels(c, cx - hw - 3, cx + hw + 3, yTop - 3, M_STONE, 2);
    if (p.extras >= 2) coneRoofless(c);
    doorRect(c, cx, yBot - 1, 4, 7, true);
    for (let y = yTop + 4; y < yBot - 10; y += 8) windowRect(c, cx - 1, y, 2, 4, true);
    if (p.extras >= 1) banner(c, cx + hw + 1, yTop + 2, 7, false);
    // brazier glow on top
    plot(c, cx, yTop - 3, M_LANTERN, 1);
    c.chimX = -1;
    c.baseHalfW = hw + 4;
    void rng;
  }
  function coneRoofless(c) { void c; }

  function buildKeep(c, p, rng) {
    const cx = 32;
    const hw = geom(p, 12, 18);
    const tw = 5;
    const yBot = 59;
    const h = 22 + p.stories * 5;
    let yTop = yBot - h + 1;
    if (yTop < 16) yTop = 16;
    wallBlock(c, cx - hw, cx + hw, yTop, yBot, M_STONE);
    stoneCourses(c, cx - hw, cx + hw, yTop, yBot, p.seed);
    crenels(c, cx - hw, cx + hw, yTop - 1, M_STONE, 3);
    // side towers taller
    const sList = [-1, 1];
    for (let sIdx = 0; sIdx < sList.length; sIdx++) {
      const s = sList[sIdx];
      const tx0 = s < 0 ? cx - hw - tw + 1 : cx + hw, tx1 = s < 0 ? cx - hw : cx + hw + tw - 1;
      const ty = yTop - 5;
      wallBlock(c, tx0, tx1, ty, yBot, M_STONE);
      stoneCourses(c, tx0, tx1, ty, yBot, p.seed + 7);
      crenels(c, tx0, tx1, ty - 1, M_STONE, 2);
      windowRect(c, tx0 + 1, ty + 4, 2, 4, true);
      if (p.extras >= 2) { rect(c, tx0 + 2, ty - 9, tx0 + 2, ty - 3, M_TIMBER, 0); banner(c, tx0 + 3, ty - 9, 5, false); }
    }
    doorRect(c, cx, yBot - 1, 6, 9, true);
    windowRect(c, cx - hw + 3, yTop + 5, 2, 5, true);
    windowRect(c, cx + hw - 4, yTop + 5, 2, 5, true);
    if (p.stories >= 2) { windowRect(c, cx - 1, yTop + 6, 2, 5, true); }
    windowRect(c, cx - hw + 3, yBot - 14, 2, 4, true);
    windowRect(c, cx + hw - 4, yBot - 14, 2, 4, true);
    c.baseHalfW = hw + tw + 1;
    void rng;
  }

  function buildGatehouse(c, p, rng) {
    const cx = 32;
    const hw = geom(p, 10, 14);
    const tw = 6;
    const yBot = 59;
    const yTop = yBot - (20 + p.stories * 3) + 1;
    wallBlock(c, cx - hw, cx + hw, yTop, yBot, M_STONE);
    stoneCourses(c, cx - hw, cx + hw, yTop, yBot, p.seed);
    crenels(c, cx - hw, cx + hw, yTop - 1, M_STONE, 3);
    const sList = [-1, 1];
    for (let sIdx = 0; sIdx < sList.length; sIdx++) {
      const s = sList[sIdx];
      const tx0 = s < 0 ? cx - hw - tw : cx + hw + 1, tx1 = s < 0 ? cx - hw - 1 : cx + hw + tw;
      const ty = yTop - 3;
      wallBlock(c, tx0, tx1, ty, yBot, M_STONE);
      stoneCourses(c, tx0, tx1, ty, yBot, p.seed + 3);
      coneRoof(c, tx0 + (tw >> 1) - (s < 0 ? 0 : 1), (tw >> 1), ty - 1, 8, 1, M_ROOF);
      windowRect(c, tx0 + 2, ty + 4, 2, 4, true);
    }
    // arched gate
    const gw = 8, gh = 13;
    const gx0 = cx - (gw >> 1);
    for (let y = yBot - gh + 1; y <= yBot; y++) {
      for (let x = gx0; x < gx0 + gw; x++) {
        const dy = y - (yBot - gh + 4);
        if (y < yBot - gh + 4) {
          const dx = x - cx;
          if (dx * dx * 16 + (dy - 1) * (dy - 1) * 9 > 16 * 16) continue;
        }
        const portcullis = ((x - gx0) % 2) === 0 || ((yBot - y) % 3) === 0;
        plot(c, x, y, M_DOOR, portcullis ? -1 : -2 + 1);
      }
    }
    if (p.extras >= 1) { banner(c, cx - hw + 2, yTop + 3, 6, false); banner(c, cx + hw - 4, yTop + 3, 6, false); }
    c.baseHalfW = hw + tw + 1;
    void rng;
  }

  function buildChapel(c, p, rng) {
    const cx = 32;
    const hw = geom(p, 13, 19);
    const yBot = 59;
    const wallH = 15 + (p.stories - 1) * 3;
    const yTop = yBot - wallH + 1;
    wallBlock(c, cx - hw, cx + hw, yTop, yBot, M_STONE);
    stoneCourses(c, cx - hw, cx + hw, yTop, yBot, p.seed);
    gableRoof(c, cx, hw, yTop - 1, 12, 2, M_ROOF);
    // bell tower / steeple in front centre
    const sw = 5;
    const sy = yTop - 14;
    wallBlock(c, cx - sw, cx + sw, sy + 6, yBot - 0, M_STONE);
    stoneCourses(c, cx - sw, cx + sw, sy + 6, yTop, p.seed + 5);
    coneRoof(c, cx, sw, sy + 5, 12, 1, M_ROOF);
    // cross
    rect(c, cx, sy - 11, cx, sy - 6, M_METAL, 1);
    rect(c, cx - 2, sy - 10, cx + 2, sy - 10, M_METAL, 1);
    // bell opening
    windowRect(c, cx - 1, sy + 8, 3, 4, true);
    doorRect(c, cx, yBot - 1, 5, 8, true);
    windowRect(c, cx - hw + 3, yTop + 4, 3, 7, true);
    windowRect(c, cx + hw - 5, yTop + 4, 3, 7, true);
    // rose window
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 5) plot(c, cx + dx, yTop - 6 + dy, M_WINDOW, (dx + dy) < -1 ? 1 : 0);
    }
    c.chimX = -1;
    c.baseHalfW = hw + 2;
    void rng;
  }

  function buildWindmill(c, p, rng) {
    const cx = 32;
    const hwB = clampInt(8 + p.width * 2, 9, 15);
    const yBot = 59;
    const h = 28 + p.stories * 4;
    let yTop = yBot - h + 1;
    if (yTop < 16) yTop = 16;
    for (let y = yTop; y <= yBot; y++) {
      const a = hwB - rdiv((yBot - y) * 3, yBot - yTop);
      for (let x = cx - a; x <= cx + a; x++) plot(c, x, y, M_WALL, x === cx - a ? 1 : (x === cx + a ? -1 : 0));
    }
    coneRoof(c, cx, hwB - 3, yTop - 1, 8, 1, M_ROOF);
    doorRect(c, cx, yBot - 1, 4, 7, true);
    windowRect(c, cx - 1, yTop + 8, 3, 3, false);
    // sails (X) — static, kept inside canvas
    const hx = cx, hy = yTop + 2;
    const len = 13;
    for (let k = 2; k <= len; k++) {
      const dList = [[1, 1], [-1, -1], [1, -1], [-1, 1]];
      for (let dIdx = 0; dIdx < dList.length; dIdx++) {
        const d = dList[dIdx];
        const x = hx + d[0] * k, y = hy + d[1] * k;
        plot(c, x, y, M_TIMBER, 0);
        if (k > 4) plot(c, x + d[1], y - d[0], M_TRIM, 1);
      }
    }
    plot(c, hx, hy, M_METAL, 1);
    if (p.extras >= 2) windowRect(c, cx - 1, yBot - 14, 3, 3, false);
    c.chimX = -1;
    c.baseHalfW = hwB + 1;
    void rng;
  }

  function buildWizard(c, p, rng) {
    const cx = 32;
    const hw = clampInt(6 + p.width * 2, 7, 12);
    const yBot = 59;
    const h = 28 + p.stories * 5;
    let yTop = yBot - h + 1;
    if (yTop < 22) yTop = 22;
    wallBlock(c, cx - hw, cx + hw, yTop, yBot, M_STONE);
    stoneCourses(c, cx - hw, cx + hw, yTop, yBot, p.seed);
    // tall crooked-free conical roof with brim
    rect(c, cx - hw - 2, yTop - 1, cx + hw + 2, yTop - 1, M_ROOF, -2);
    coneRoof(c, cx, hw, yTop - 2, 16, 1, M_ROOF);
    // orb
    plot(c, cx, yTop - 19, M_GLOW, 2);
    doorRect(c, cx, yBot - 1, 4, 7, true);
    for (let y = yTop + 4; y < yBot - 9; y += 7) windowRect(c, cx - 1 + (Math.floor(y / 7) % 2 === 0 ? -2 : 2), y, 2, 4, true);
    windowRect(c, cx - 1, yTop + 2, 3, 4, true);
    c.chimX = -1;
    c.baseHalfW = hw + 3;
    void rng;
  }

  function buildTownHall(c, p, rng) {
    const cx = 32;
    const hw = geom(p, 16, 23);
    const yBot = 59;
    const wallH = 16 + (p.stories - 1) * 4;
    const yTop = yBot - wallH + 1;
    wallBlock(c, cx - hw, cx + hw, yTop, yBot, M_WALL);
    stoneCourses(c, cx - hw, cx + hw, yBot - 3, yBot, p.seed);
    hipRoof(c, cx, hw, yTop - 1, 8, 2, M_ROOF);
    // central clock tower
    const tw = 5;
    const ty = yTop - 16;
    wallBlock(c, cx - tw, cx + tw, ty + 4, yTop + 2, M_WALL);
    hipRoof(c, cx, tw, ty + 3, 7, 1, M_ROOF);
    // clock face
    for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
      if (dx * dx + dy * dy <= 5) plot(c, cx + dx, ty + 9 + dy, M_TRIM, 1);
    }
    plot(c, cx, ty + 9, M_METAL, -1); plot(c, cx, ty + 8, M_METAL, -1); plot(c, cx + 1, ty + 9, M_METAL, -1);
    // columns
    for (let x = cx - hw + 2; x <= cx + hw - 2; x += 4) {
      if ((x - cx <= 3) && (cx - x <= 3)) continue;
      rect(c, x, yBot - 8, x, yBot - 1, M_TRIM, 1);
    }
    rect(c, cx - hw, yBot - 9, cx + hw, yBot - 9, M_TRIM, 0);
    doorRect(c, cx, yBot - 1, 6, 8, true);
    windowRect(c, cx - hw + 3, yTop + 3, 3, 5, true);
    windowRect(c, cx + hw - 5, yTop + 3, 3, 5, true);
    if (p.extras >= 2) { banner(c, cx - tw - 3, yTop + 3, 6, false); banner(c, cx + tw + 1, yTop + 3, 6, false); }
    c.chimX = -1;
    c.baseHalfW = hw + 2;
    void rng;
  }

  function buildBarn(c, p, rng) {
    const cx = 32;
    const hw = geom(p, 17, 25);
    const yBot = 59;
    const wallH = 14 + (p.stories - 1) * 3;
    const yTop = yBot - wallH + 1;
    wallBlock(c, cx - hw, cx + hw, yTop, yBot, M_ACCENT);
    // plank lines
    for (let x = cx - hw + 2; x < cx + hw; x += 3) rect(c, x, yTop, x, yBot, M_ACCENT, -1);
    // gambrel roof
    const roofH = 13;
    for (let k = 0; k <= roofH; k++) {
      const y = yTop - 1 - roofH + k;
      const w = k < 6 ? rdiv((hw + 2) * k, 9) : rdiv((hw + 2) * 6, 9) + rdiv((hw + 2 - rdiv((hw + 2) * 6, 9)) * (k - 6), 7);
      for (let x = cx - w; x <= cx + w; x++) {
        let t = 0;
        if (x < cx - rdiv(w, 3)) t = 1; else if (x > cx + rdiv(w, 2)) t = -1;
        if (k === roofH) t = -2;
        plot(c, x, y, M_ROOF, t);
      }
    }
    // big barn doors with X braces
    const dw = 12, dh = 10;
    rect(c, cx - (dw >> 1), yBot - dh + 1, cx + (dw >> 1) - 1, yBot, M_DOOR, 0);
    rect(c, cx, yBot - dh + 1, cx, yBot, M_DOOR, -2 + 1);
    for (let k = 0; k < 5; k++) {
      plot(c, cx - 5 + k, yBot - dh + 1 + k * 2, M_TRIM, 1); plot(c, cx - 1 - k, yBot - dh + 1 + k * 2, M_TRIM, 1);
      plot(c, cx + 1 + k, yBot - dh + 1 + k * 2, M_TRIM, 1); plot(c, cx + 5 - k, yBot - dh + 1 + k * 2, M_TRIM, 1);
    }
    // hayloft door
    rect(c, cx - 2, yTop + 1, cx + 2, yTop + 5, M_DOOR, -1);
    windowRect(c, cx - hw + 3, yBot - 8, 3, 3, false);
    windowRect(c, cx + hw - 5, yBot - 8, 3, 3, false);
    c.chimX = -1;
    c.baseHalfW = hw + 2;
    void rng;
  }

  function buildLighthouse(c, p, rng) {
    const cx = 32;
    const hwB = clampInt(7 + p.width * 2, 8, 13);
    const yBot = 59;
    const h = 32 + p.stories * 4;
    let yTop = yBot - h + 1;
    if (yTop < 14) yTop = 14;
    for (let y = yTop; y <= yBot; y++) {
      const a = hwB - rdiv((yBot - y) * 3, yBot - yTop);
      for (let x = cx - a; x <= cx + a; x++) {
        const band = (((y - yTop) / 6) | 0) % 2 === 1;
        plot(c, x, y, band ? M_ACCENT : M_WALL, x === cx - a ? 1 : (x === cx + a ? -1 : 0));
      }
    }
    // lamp room
    rect(c, cx - 4, yTop - 1, cx + 4, yTop, M_METAL, 0);
    rect(c, cx - 3, yTop - 6, cx + 3, yTop - 2, M_GLOW, 1);
    rect(c, cx - 3, yTop - 6, cx - 3, yTop - 2, M_GLOW, 2);
    coneRoof(c, cx, 3, yTop - 7, 4, 1, M_ROOF);
    doorRect(c, cx, yBot - 1, 4, 6, true);
    windowRect(c, cx - 1, yBot - 16, 2, 3, false);
    windowRect(c, cx - 1, yBot - 26, 2, 3, false);
    c.chimX = -1;
    c.baseHalfW = hwB + 1;
    void rng;
  }

  function buildManor(c, p, rng) {
    const cx = 32;
    const hw = geom(p, 18, 25);
    const yBot = 59;
    const wallH = 14 + (p.stories - 1) * 5;
    const yTop = yBot - wallH + 1;
    wallBlock(c, cx - hw, cx + hw, yTop, yBot, M_STONE);
    stoneCourses(c, cx - hw, cx + hw, yTop, yBot, p.seed);
    hipRoof(c, cx, hw, yTop - 1, 10, 2, M_ROOF);
    // dormers
    const dxList = [-rdiv(hw, 2), rdiv(hw, 2)];
    for (let dxIdx = 0; dxIdx < dxList.length; dxIdx++) {
      const dx = dxList[dxIdx];
      rect(c, cx + dx - 2, yTop - 6, cx + dx + 2, yTop - 1, M_WALL, 0);
      gableRoof(c, cx + dx, 2, yTop - 6, 3, 1, M_ROOF);
      windowRect(c, cx + dx - 1, yTop - 5, 2, 3, false);
    }
    doorRect(c, cx, yBot - 1, 6, 8, false);
    rect(c, cx - 4, yBot - 9, cx + 4, yBot - 9, M_TRIM, 0);
    const dxList2 = [-hw + 3, -rdiv(hw, 2) - 1, rdiv(hw, 2) - 2, hw - 6];
    for (let dxIdx = 0; dxIdx < dxList2.length; dxIdx++) {
      const dx = dxList2[dxIdx];
      windowRect(c, cx + dx, yBot - 7, 3, 5, false);
      if (p.stories >= 2) windowRect(c, cx + dx, yTop + 3, 3, 4, false);
    }
    if (p.extras >= 1) { chimney(c, cx - hw + 3, yTop - 12, yTop - 4, 3); }
    // second chimney recorded? keep first
    if (p.extras >= 2) { rect(c, cx + hw - 5, yTop - 11, cx + hw - 3, yTop - 4, M_STONE, 0); rect(c, cx + hw - 6, yTop - 12, cx + hw - 2, yTop - 12, M_STONE, 1); }
    c.baseHalfW = hw + 2;
    void rng;
  }

  function buildBuilding(p) {
    const c = createCanvas();
    const rng = createRng(p.seed);
    switch (p.archetype) {
      case 0: buildCottage(c, p, rng); break;
      case 1: buildTimber(c, p, rng); break;
      case 2: buildTownhouse(c, p, rng); break;
      case 3: buildTavern(c, p, rng); break;
      case 4: buildForge(c, p, rng); break;
      case 5: buildShop(c, p, rng); break;
      case 6: buildWatchtower(c, p, rng); break;
      case 7: buildKeep(c, p, rng); break;
      case 8: buildGatehouse(c, p, rng); break;
      case 9: buildChapel(c, p, rng); break;
      case 10: buildWindmill(c, p, rng); break;
      case 11: buildWizard(c, p, rng); break;
      case 12: buildTownHall(c, p, rng); break;
      case 13: buildBarn(c, p, rng); break;
      case 14: buildLighthouse(c, p, rng); break;
      default: buildManor(c, p, rng); break;
    }
    applySnow(c, p);
    return c;
  }

  // Snow palette: snow caps on upward-facing roof edges.
  function applySnow(c, p) {
    if (p.palette !== 3) return;
    for (let y = 1; y < U; y++) {
      for (let x = 0; x < U; x++) {
        const i = y * U + x;
        if (c.mat[i] !== M_ROOF) continue;
        if (c.mat[i - U] !== M_NONE) continue;
        c.mat[i] = M_SNOW; c.tone[i] = 0;
        if (p.extras >= 2 && c.mat[i + U] === M_ROOF && (hash2D(x, y, p.seed) % 3) === 0) { c.mat[i + U] = M_SNOW; c.tone[i + U] = -1; }
      }
    }
  }

  // ---------------- colouring ----------------
  function materialColor(pal, m, t) {
    let base;
    switch (m) {
      case M_WALL: base = t <= -1 ? pal.wd : (t === 0 ? pal.wm : pal.wl); break;
      case M_ROOF: base = t <= -2 ? darkenColor(pal.rd, 70) : (t === -1 ? pal.rd : (t === 0 ? pal.rm : (t === 1 ? pal.rl : lightenColor(pal.rl, 24)))); break;
      case M_TIMBER: base = t <= -1 ? pal.td : (t === 0 ? pal.tm : pal.tl); break;
      case M_STONE: base = t <= -1 ? pal.sd : (t === 0 ? pal.sm : (t === 1 ? pal.sl : lightenColor(pal.sl, 20))); break;
      case M_WINDOW: base = t <= -1 ? darkenColor(pal.wg, 70) : pal.wg; break;
      case M_DOOR: base = t <= -1 ? darkenColor(pal.dr, 70) : (t === 0 ? pal.dr : lightenColor(pal.dr, 26)); break;
      case M_GLOW: base = t >= 2 ? lightenColor(pal.gl, 40) : (t === 1 ? pal.gl : darkenColor(pal.gl, 78)); break;
      case M_ACCENT: base = t <= -1 ? darkenColor(pal.ac, 72) : (t === 0 ? pal.ac : (t === 1 ? pal.ah : lightenColor(pal.ah, 20))); break;
      case M_SMOKE: base = t >= 1 ? pal.sh : pal.sk; break;
      case M_METAL: base = t >= 1 ? lightenColor(pal.mt, 70) : pal.mt; break;
      case M_SNOW: base = t <= -1 ? darkenColor(pal.sn, 86) : pal.sn; break;
      case M_TRIM: base = t <= -1 ? pal.td : (t === 0 ? pal.tl : lightenColor(pal.wl, 10)); break;
      case M_LANTERN: base = t >= 1 ? lightenColor(pal.gl, 30) : pal.gl; break;
      default: base = 0; break;
    }
    return base;
  }

  function isEmissive(m) { return m === M_WINDOW || m === M_GLOW || m === M_LANTERN; }

  // Rasterise canonical canvas into a size x size colour buffer (top-down), with outline.
  function rasterize(c, p) {
    const S = p.size;
    const pal = PALETTES[p.palette];
    const col = new Int32Array(S * S);
    const mat = new Uint8Array(S * S);
    for (let y = 0; y < S; y++) {
      const cy = ((y * U + (S >> 1)) / S) | 0;
      for (let x = 0; x < S; x++) {
        const cx = ((x * U + (S >> 1)) / S) | 0;
        const ci = cy * U + cx;
        const m = c.mat[ci];
        if (m === M_NONE) continue;
        const i = y * S + x;
        mat[i] = m;
        col[i] = materialColor(pal, m, c.tone[ci]);
      }
    }
    if (p.outline !== 2) {
      const src = mat.slice();
      const srcCol = col.slice();
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const i = y * S + x;
          if (src[i] !== M_NONE) continue;
          let nb = -1;
          if (x > 0 && src[i - 1] !== M_NONE) nb = i - 1;
          else if (x < S - 1 && src[i + 1] !== M_NONE) nb = i + 1;
          else if (y > 0 && src[i - S] !== M_NONE) nb = i - S;
          else if (y < S - 1 && src[i + S] !== M_NONE) nb = i + S;
          if (nb < 0) continue;
          mat[i] = 255; // outline marker
          col[i] = p.outline === 0 ? pal.o : darkenColor(srcCol[nb], 45);
        }
      }
    }
    return { col, mat };
  }

  // Smoke puff layout per frame: [dx, dy, radius] in canonical units relative to chimney mouth.
  const PUFFS = [
    [[0, -2, 1], [1, -5, 2]],
    [[1, -3, 2], [-1, -7, 2], [2, -10, 3]],
    [[0, -4, 2], [2, -8, 3], [-1, -12, 3]],
    [[1, -5, 2], [0, -9, 3], [3, -13, 2]]
  ];

  function drawSmoke(c, p, f) {
    const outPix = [];
    if (c.chimX < 0 || p.smoke === 0) return outPix;
    const drift = p.smoke - 2; // -2..2
    const list = PUFFS[f];
    const n = clampInt(p.smoke, 1, 3) + (f === 0 ? -1 : 0);
    for (let k = 0; k < list.length; k++) {
      if (k >= n + 1) break;
      const dx = list[k][0] + rdiv(drift * k, 2), dy = list[k][1] - (p.smoke >= 4 ? k : 0), r = list[k][2];
      const px = c.chimX + dx, py = c.chimTop + dy;
      for (let y = py - r; y <= py + r; y++) {
        for (let x = px - r; x <= px + r; x++) {
          const ex = x - px, ey = y - py;
          if (ex * ex + ey * ey > r * r + (r > 1 ? 1 : 0)) continue;
          if (!inb(x, y)) continue;
          if (c.mat[y * U + x] !== M_NONE) continue;
          outPix.push([x, y, (ex + ey) < 0 ? 1 : 0]);
        }
      }
    }
    return outPix;
  }

  // Night light level per frame for windows/lantern flicker (0..2)
  const FLICKER = [1, 2, 1, 0];

  function generateStrip(rawParams) {
    const p = normalizeParams(rawParams);
    const S = p.size;
    const pal = PALETTES[p.palette];
    const c = buildBuilding(p);
    const r = rasterize(c, p);
    const stripW = S * 4;
    const out = new Uint8Array(stripW * S * 4);
    const frames = [];
    for (let f = 0; f < 4; f++) {
      const fr = new Uint8Array(S * S * 4);
      const fm = new Uint8Array(S * S); // material per output pixel incl. smoke
      const fc = new Int32Array(S * S);
      for (let i = 0; i < S * S; i++) {
        fm[i] = r.mat[i];
        let rgb = r.col[i];
        if (r.mat[i] === M_WINDOW || r.mat[i] === M_LANTERN) {
          const fl = FLICKER[f];
          if (r.mat[i] === M_LANTERN) rgb = fl === 2 ? lightenColor(pal.gl, 30) : (fl === 0 ? darkenColor(pal.gl, 80) : pal.gl);
          else if (fl === 2) rgb = lightenColor(rgb, 14);
        }
        fc[i] = rgb;
      }
      // smoke overlay in canonical space mapped to output pixels
      const smokePix = drawSmoke(c, p, f);
      for (let y = 0; y < S; y++) {
        const cy = ((y * U + (S >> 1)) / S) | 0;
        for (let x = 0; x < S; x++) {
          const cx = ((x * U + (S >> 1)) / S) | 0;
          const i = y * S + x;
          if (fm[i] !== M_NONE && fm[i] !== 255) continue;
          for (let k = 0; k < smokePix.length; k++) {
            if (smokePix[k][0] === cx && smokePix[k][1] === cy) {
              fm[i] = M_SMOKE;
              fc[i] = materialColor(pal, M_SMOKE, smokePix[k][2]);
              break;
            }
          }
        }
      }
      for (let i = 0; i < S * S; i++) {
        if (fm[i] === M_NONE) continue;
        const rgb = fc[i];
        fr[i * 4] = (rgb >>> 16) & 255; fr[i * 4 + 1] = (rgb >>> 8) & 255; fr[i * 4 + 2] = rgb & 255;
        fr[i * 4 + 3] = fm[i] === M_SMOKE ? 215 : 255;
      }
      frames.push(fr);
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const si = (y * S + x) * 4;
          const di = (y * stripW + f * S + x) * 4;
          out[di] = fr[si]; out[di + 1] = fr[si + 1]; out[di + 2] = fr[si + 2]; out[di + 3] = fr[si + 3];
        }
      }
    }
    return { params: p, width: stripW, height: S, cellSize: S, rgba: out, frames, baseHalfW: c.baseHalfW };
  }

  // Night-window emission mask strip (4 frames): emissive pixels glow, flicker per frame, everything else transparent.
  function generateEmission(rawParams) {
    const p = normalizeParams(rawParams);
    const S = p.size;
    const pal = PALETTES[p.palette];
    const c = buildBuilding(p);
    const r = rasterize(c, p);
    const stripW = S * 4;
    const out = new Uint8Array(stripW * S * 4);
    const frames = [];
    for (let f = 0; f < 4; f++) {
      const fr = new Uint8Array(S * S * 4);
      for (let i = 0; i < S * S; i++) {
        const m = r.mat[i];
        if (!isEmissive(m)) continue;
        let rgb = m === M_WINDOW ? pal.gl : materialColor(pal, m, 1);
        let a = 255;
        const fl = FLICKER[f];
        if (fl === 2) rgb = lightenColor(rgb, 28);
        else if (fl === 0) { rgb = darkenColor(rgb, 82); a = 200; }
        fr[i * 4] = (rgb >>> 16) & 255; fr[i * 4 + 1] = (rgb >>> 8) & 255; fr[i * 4 + 2] = rgb & 255; fr[i * 4 + 3] = a;
      }
      frames.push(fr);
      for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
        const si = (y * S + x) * 4, di = (y * stripW + f * S + x) * 4;
        out[di] = fr[si]; out[di + 1] = fr[si + 1]; out[di + 2] = fr[si + 2]; out[di + 3] = fr[si + 3];
      }
    }
    return { params: p, width: stripW, height: S, cellSize: S, rgba: out, frames };
  }

  function generateShadow(rawParams) {
    const p = normalizeParams(rawParams);
    const S = p.size;
    const c = buildBuilding(p);
    const out = new Uint8Array(S * S * 4);
    if (!p.shadow) return { params: p, width: S, height: S, rgba: out };
    const groundRow = ((GROUND * S) / U) | 0;
    const cy = groundRow;
    let rx = rdiv(c.baseHalfW * S, U) + 2;
    if (rx > (S >> 1) - 1) rx = (S >> 1) - 1;
    let ry = rdiv(S, 16) + 1;
    const cx = S >> 1;
    for (let y = 0; y < S; y++) {
      for (let x = 0; x < S; x++) {
        const dx = x - cx, dy = y - cy;
        const v = rdiv(dx * dx * 1024, rx * rx) + rdiv(dy * dy * 1024, ry * ry);
        let a = 0;
        if (v <= 420) a = 120; else if (v <= 760) a = 84; else if (v <= 1024) a = 44;
        if (a === 0) continue;
        const i = (y * S + x) * 4;
        out[i] = 8; out[i + 1] = 10; out[i + 2] = 14; out[i + 3] = a;
      }
    }
    return { params: p, width: S, height: S, rgba: out };
  }

  function atlasVariant(p, i) {
    if (i === 0) return p;
    const subSeed = ((p.seed + Math.imul(i, 7919) + Math.imul(i + 1, 104729)) & 0x7fffffff);
    const rng = createRng(subSeed);
    return normalizeParams({
      archetype: p.archetype,
      palette: p.palette,
      stories: clampInt(p.stories + rng.range(-1, 1), 1, 4),
      width: clampInt(p.width + rng.range(-1, 1), 1, 4),
      extras: clampInt(p.extras + rng.range(-1, 1), 0, 3),
      smoke: p.smoke,
      outline: p.outline,
      size: p.size,
      shadow: p.shadow,
      seed: subSeed
    });
  }

  function generateAtlas(rawParams, count) {
    const p = normalizeParams(rawParams);
    const cols = count === 9 ? 3 : 2;
    const S = p.size;
    const W = cols * S;
    const out = new Uint8Array(W * W * 4);
    const shadow = new Uint8Array(W * W * 4);
    for (let i = 0; i < cols * cols; i++) {
      const vp = atlasVariant(p, i);
      const st = generateStrip(vp);
      const sh = generateShadow(vp);
      const ox = (i % cols) * S, oy = ((i / cols) | 0) * S;
      for (let y = 0; y < S; y++) {
        for (let x = 0; x < S; x++) {
          const si = (y * S + x) * 4;
          const di = ((oy + y) * W + ox + x) * 4;
          let br = sh.rgba[si], bg = sh.rgba[si + 1], bb = sh.rgba[si + 2], ba = sh.rgba[si + 3];
          if (st.frames[0][si + 3] !== 0) { br = st.frames[0][si]; bg = st.frames[0][si + 1]; bb = st.frames[0][si + 2]; ba = 255; }
          out[di] = br; out[di + 1] = bg; out[di + 2] = bb; out[di + 3] = ba;
          shadow[di] = sh.rgba[si]; shadow[di + 1] = sh.rgba[si + 1]; shadow[di + 2] = sh.rgba[si + 2]; shadow[di + 3] = sh.rgba[si + 3];
        }
      }
    }
    return { params: p, width: W, height: W, cols, count: cols * cols, cellSize: S, rgba: out, shadow };
  }

  function buildStripJson(rawParams, baseName) {
    const p = normalizeParams(rawParams);
    const sz = p.size;
    const prefix = baseName || 'boroughloom_building';
    const frames = {};
    for (let f = 0; f < 4; f++) {
      frames[prefix + '_' + FRAME_NAMES[f]] = { frame: { x: f * sz, y: 0, w: sz, h: sz }, pivot: { x: 0.5, y: 0.0 } };
    }
    return {
      meta: {
        app: 'BoroughLoom',
        version: VERSION,
        image: prefix + '_smoke_strip.png',
        emissionImage: prefix + '_emission_strip.png',
        shadowImage: prefix + '_shadow.png',
        size: { w: sz * 4, h: sz },
        cellSize: sz,
        frameCount: 4,
        archetype: ARCHETYPES[p.archetype],
        palette: PALETTES[p.palette].name,
        smoke: p.smoke,
        shadow: p.shadow
      },
      frames
    };
  }

  function buildPresetJson(rawParams, name) {
    const p = normalizeParams(rawParams);
    return {
      format: 'boroughloom-preset',
      version: VERSION,
      name: name || ARCHETYPES[p.archetype],
      params: p
    };
  }

  const API = {
    VERSION, ARCHETYPES, OUTLINE_MODES, FRAME_NAMES, VALID_SIZES, ATLAS_COUNTS, PALETTES, PRESETS,
    normalizeParams, defaultParams, generateStrip, generateEmission, generateShadow, generateAtlas, atlasVariant, buildStripJson, buildPresetJson
  };

  if (typeof module !== 'undefined' && module.exports) {
    module.exports = API;
  } else {
    root.BoroughLoomEngine = API;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this);
