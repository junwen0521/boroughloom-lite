// BoroughLoom Lite v1.0.0 — Free browser edition UI (client-side only, zero external dependencies)
// Copyright (c) 2026 Zhang Jun Wen
(function () {
  'use strict';
  const E = window.BoroughLoomEngine;
  const PRO_URL = 'https://wuyoung.gumroad.com/';
  const SIZE = 32;
  const FREE_ARCH = [0, 1, 3, 5, 6, 7];      // Cottage, Timber House, Tavern Inn, Market Shop, Watchtower, Castle Keep
  const FREE_PAL = [0, 1, 2, 3];             // Medieval Village, Tudor Timber, Stone Keep, Snowy Winter
  const FREE_PRESETS = [
    { name: 'Village Cottage',       idx: 0,  palette: 0 },
    { name: 'Tudor Timber House',    idx: 1,  palette: 1 },
    { name: 'The Prancing Tavern',   idx: 3,  palette: 1 },
    { name: 'Market Square Shop',    idx: 5,  palette: 0 },
    { name: 'Stone Watchtower',      idx: 6,  palette: 2 },
    { name: 'Snowy Winter Cottage',  idx: 16, palette: 3 }
  ].map((x) => ({ name: x.name, p: Object.assign({}, E.PRESETS[x.idx], { palette: x.palette }) }));
  const LOCK_TEXT = {
    details: 'Building detail controls (stories 1–4, building width 1–4, detail extras, chimney smoke / lantern amount) are part of the BoroughLoom Full Version.',
    hd: '48×48 and 64×64 HD cell sizes are part of the BoroughLoom Full Version.',
    shadow: 'The separate ground shadow layer preview and PNG export are part of the BoroughLoom Full Version.',
    anim: 'The 4-frame chimney smoke / lantern animation player is part of the BoroughLoom Full Version.',
    strip: 'The 4-frame chimney smoke / lantern strip PNG export is part of the BoroughLoom Full Version.',
    emission: 'The night-window emission mask PNG export (for Unity NightGlow overlays and day/night cycles) is part of the BoroughLoom Full Version. The night glow preview is free.',
    atlas: 'Town block atlas sheet PNG export (4 / 9) is part of the BoroughLoom Full Version.',
    preset: 'Deterministic .boroughloom.json preset export is part of the BoroughLoom Full Version.',
    unity: 'The Unity 2022.3 LTS+ / Unity 6 Editor plugin with Y-Sort bottom-centre pivots and 1-Click Building Prefab (NightGlow overlay) is part of the BoroughLoom Full Version.',
    arch: 'This archetype is part of the BoroughLoom Full Version (16 archetypes).',
    palette: 'This town palette is part of the BoroughLoom Full Version (14 palettes).',
    presetLocked: 'The other 18 built-in presets are part of the BoroughLoom Full Version (24 presets).'
  };

  const $ = (id) => document.getElementById(id);
  const state = { params: null, name: '', zoom: 6, bg: 'meadow', view: 'day', frame: null, emission: null };

  function liteParams(src) {
    const p = E.normalizeParams(Object.assign({}, src, { size: SIZE, shadow: 0 }));
    if (FREE_ARCH.indexOf(p.archetype) < 0) p.archetype = FREE_ARCH[0];
    if (FREE_PAL.indexOf(p.palette) < 0) p.palette = FREE_PAL[0];
    return p;
  }
  state.params = liteParams(FREE_PRESETS[0].p);
  state.name = FREE_PRESETS[0].name;

  function hex(n) { return '#' + (n >>> 0).toString(16).padStart(6, '0'); }
  function setStatus(m) { $('status').textContent = m; }

  function bufCanvas(buf) {
    const oc = document.createElement('canvas');
    oc.width = SIZE; oc.height = SIZE;
    const octx = oc.getContext('2d');
    const id = octx.createImageData(SIZE, SIZE);
    id.data.set(buf);
    octx.putImageData(id, 0, 0);
    return oc;
  }

  // Day: building frame 0. Night: building darkened/tinted blue, then the night-window emission mask added on top.
  function composeFrame(night) {
    const oc = document.createElement('canvas');
    oc.width = SIZE; oc.height = SIZE;
    const ctx = oc.getContext('2d');
    ctx.drawImage(bufCanvas(state.frame), 0, 0);
    if (night) {
      ctx.globalCompositeOperation = 'multiply';
      ctx.fillStyle = '#5a6aa8';
      ctx.fillRect(0, 0, SIZE, SIZE);
      ctx.globalCompositeOperation = 'destination-in';
      ctx.drawImage(bufCanvas(state.frame), 0, 0);
      ctx.globalCompositeOperation = 'lighter';
      ctx.drawImage(bufCanvas(state.emission), 0, 0);
      ctx.globalCompositeOperation = 'source-over';
    }
    return oc;
  }

  function regenerate() {
    state.params = liteParams(state.params);
    state.frame = E.generateStrip(state.params).frames[0];
    state.emission = E.generateEmission(state.params).frames[0];
    render();
    syncUi();
  }

  function render() {
    const c = $('preview');
    const z = state.zoom;
    const night = state.view === 'night';
    c.width = SIZE * z; c.height = SIZE * z;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    if (night) {
      ctx.fillStyle = '#0b1024'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = '#e8ecff';
      for (let i = 0; i < 26; i++) ctx.fillRect(((i * 73 + 17) * 29) % c.width, ((i * 41 + 31) * 53) % (c.height / 3), 2, 2);
      ctx.fillStyle = '#111a36'; for (let y = 0; y < c.height; y += 24) ctx.fillRect(0, y, c.width, 1);
    } else if (state.bg === 'light') { ctx.fillStyle = '#e9e6df'; ctx.fillRect(0, 0, c.width, c.height); }
    else if (state.bg === 'checker') {
      const s = 12;
      for (let y = 0; y < c.height; y += s) for (let x = 0; x < c.width; x += s) {
        ctx.fillStyle = (((x / s + y / s) | 0) & 1) ? '#2c2f39' : '#3a3d48';
        ctx.fillRect(x, y, s, s);
      }
    } else {
      ctx.fillStyle = '#5b9a3c'; ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = '#4f8a33'; for (let y = 6; y < c.height; y += 18) for (let x = (y * 5) % 18; x < c.width; x += 26) { ctx.fillRect(x, y, 2, 4); ctx.fillRect(x + 2, y + 1, 2, 3); }
      ctx.fillStyle = '#6cab48'; for (let y = 12; y < c.height; y += 22) for (let x = (y * 3) % 20; x < c.width; x += 34) ctx.fillRect(x, y, 3, 2);
    }
    ctx.drawImage(composeFrame(night), 0, 0, c.width, c.height);
    $('previewWrap').className = 'canvasWrap bg-' + (night ? 'night' : state.bg);
  }

  function syncUi() {
    const p = state.params;
    document.querySelectorAll('#archGrid [data-arch]').forEach((b) => b.classList.toggle('active', Number(b.dataset.arch) === p.archetype && !b.classList.contains('locked')));
    document.querySelectorAll('#presetButtons [data-preset]').forEach((b) => b.classList.toggle('active', b.dataset.preset === state.name));
    document.querySelectorAll('#paletteButtons [data-pal]').forEach((b) => b.classList.toggle('active', Number(b.dataset.pal) === p.palette && !b.classList.contains('locked')));
    document.querySelectorAll('#outlineSeg [data-outline]').forEach((b) => b.classList.toggle('active', Number(b.dataset.outline) === p.outline));
    document.querySelectorAll('#viewSeg [data-view]').forEach((b) => b.classList.toggle('active', b.dataset.view === state.view));
    $('seedInput').value = String(p.seed);
    $('frameInfo').textContent = (state.view === 'night' ? 'Night glow preview (lit windows & lanterns)' : 'Day view') + ' · frame smoke0 · 32×32 · ' + E.ARCHETYPES[p.archetype];
    const kv = $('buildingKv');
    kv.textContent = '';
    [['Name', state.name], ['Archetype', E.ARCHETYPES[p.archetype]], ['Palette', E.PALETTES[p.palette].name], ['Outline', E.OUTLINE_MODES[p.outline]], ['Stories', String(p.stories)], ['Width', String(p.width)], ['Seed', String(p.seed)]].forEach((pair) => {
      const a = document.createElement('span'); a.textContent = pair[0];
      const b = document.createElement('span'); b.textContent = pair[1];
      kv.appendChild(a); kv.appendChild(b);
    });
  }

  function miniCanvas(params, scale) {
    const fr = E.generateStrip(E.normalizeParams(Object.assign({}, params, { size: SIZE, shadow: 0 }))).frames[0];
    const c = document.createElement('canvas');
    c.width = SIZE * scale; c.height = SIZE * scale;
    const ctx = c.getContext('2d');
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(bufCanvas(fr), 0, 0, c.width, c.height);
    return c;
  }

  function buildLists() {
    const ag = $('archGrid');
    E.ARCHETYPES.forEach((name, i) => {
      const b = document.createElement('button');
      const free = FREE_ARCH.indexOf(i) >= 0;
      b.dataset.arch = String(i);
      b.title = free ? name : name + ' (Full Version)';
      b.appendChild(miniCanvas(Object.assign({}, state.params, { archetype: i, palette: state.params.palette }), 2));
      const s = document.createElement('span'); s.textContent = name; b.appendChild(s);
      if (free) {
        b.addEventListener('click', () => { state.params.archetype = i; state.name = name; regenerate(); });
      } else {
        b.className = 'locked'; b.dataset.lock = 'arch';
        const l = document.createElement('span'); l.className = 'lk'; l.textContent = '🔒'; b.appendChild(l);
      }
      ag.appendChild(b);
    });
    const pb = $('presetButtons');
    FREE_PRESETS.forEach((pr) => {
      const b = document.createElement('button');
      b.textContent = pr.name;
      b.dataset.preset = pr.name;
      b.addEventListener('click', () => {
        state.params = liteParams(Object.assign({}, pr.p, { outline: state.params.outline }));
        state.name = pr.name;
        regenerate();
      });
      pb.appendChild(b);
    });
    const more = document.createElement('button');
    more.className = 'locked'; more.dataset.lock = 'presetLocked';
    more.innerHTML = '<span>+18 more presets</span> <span class="lock">🔒 PRO</span>';
    pb.appendChild(more);
    const pl = $('paletteButtons');
    E.PALETTES.forEach((pal, i) => {
      const b = document.createElement('button');
      b.dataset.pal = String(i);
      const sw = document.createElement('span');
      sw.className = 'sw';
      sw.style.background = hex(pal.rm);
      b.appendChild(sw);
      const t = document.createElement('span');
      t.textContent = pal.name;
      b.appendChild(t);
      if (FREE_PAL.indexOf(i) >= 0) {
        b.addEventListener('click', () => { state.params.palette = i; regenerate(); });
      } else {
        b.className = 'locked'; b.dataset.lock = 'palette';
        const l = document.createElement('span'); l.className = 'lock'; l.textContent = '🔒'; b.appendChild(l);
      }
      pl.appendChild(b);
    });
  }

  function openModal(key) {
    $('modalText').textContent = LOCK_TEXT[key] || 'This feature is part of the BoroughLoom Full Version.';
    $('modal').hidden = false;
  }
  function closeModal() { $('modal').hidden = true; }

  function wire() {
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-lock]');
      if (b && b.classList.contains('locked')) { e.preventDefault(); openModal(b.dataset.lock); }
    });
    $('modalClose').addEventListener('click', closeModal);
    $('modal').addEventListener('click', (e) => { if (e.target === $('modal')) closeModal(); });
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closeModal(); });
    document.querySelectorAll('#outlineSeg [data-outline]').forEach((b) => b.addEventListener('click', () => { state.params.outline = Number(b.dataset.outline); regenerate(); }));
    document.querySelectorAll('#viewSeg [data-view]').forEach((b) => b.addEventListener('click', () => { state.view = b.dataset.view; render(); syncUi(); }));
    document.querySelectorAll('#zoomSeg [data-zoom]').forEach((b) => b.addEventListener('click', () => {
      state.zoom = Number(b.dataset.zoom);
      document.querySelectorAll('#zoomSeg [data-zoom]').forEach((x) => x.classList.toggle('active', x === b));
      render();
    }));
    document.querySelectorAll('#bgSeg [data-bg]').forEach((b) => b.addEventListener('click', () => {
      state.bg = b.dataset.bg;
      if (state.view === 'night') state.view = 'day';
      document.querySelectorAll('#bgSeg [data-bg]').forEach((x) => x.classList.toggle('active', x === b));
      render(); syncUi();
    }));
    $('seedInput').addEventListener('change', (e) => {
      const v = parseInt(e.target.value, 10);
      state.params.seed = isNaN(v) ? 104729 : (v & 0x7fffffff);
      regenerate();
    });
    $('btnRandom').addEventListener('click', () => {
      state.params.seed = (Math.floor(Math.random() * 2147483646) + 1) | 0;
      regenerate();
      setStatus('New seed ' + state.params.seed);
    });
    $('btnExportPng').addEventListener('click', () => {
      bufCanvas(state.frame).toBlob((blob) => {
        if (!blob) return;
        const a = document.createElement('a');
        const url = URL.createObjectURL(blob);
        a.href = url;
        a.download = ('BoroughLoom_' + E.ARCHETYPES[state.params.archetype] + '_' + state.params.seed + '_32.png').replace(/[^A-Za-z0-9_.]+/g, '_');
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
        setStatus('Exported ' + a.download);
      }, 'image/png');
    });
  }

  buildLists();
  wire();
  regenerate();
  window.__boroughLoomLite = { state, PRO_URL, FREE_ARCH, FREE_PAL, FREE_PRESETS, composeFrame };
})();
