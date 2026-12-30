/* BePREPared – app logic. No dependencies. Data stays on the phone (localStorage). */
(function () {
  'use strict';

  const D = window.BP_DATA;
  const STORAGE_KEY = 'beprepared.v1'; // Keep this key the same, so saved data is never lost.
  /* Supply kinds. Water and drinks use volume units. Food and other use weight,
     volume or count units. */
  const KINDS = {
    water: { one: 'Water', many: 'Water', add: 'Add water', placeholder: 'e.g. Drinking water', unit: 'gallon' },
    drink: { one: 'Drink', many: 'Drinks', add: 'Add drink', placeholder: 'e.g. Juice', unit: 'floz' },
    food: { one: 'Food', many: 'Food', add: 'Add food', placeholder: 'e.g. Peas', unit: 'oz' },
    other: { one: 'Other', many: 'Other', add: 'Add other', placeholder: 'e.g. Taco seasoning', unit: 'oz' }
  };
  const KIND_ORDER = ['water', 'drink', 'food', 'other'];
  const PRESET_KEY = { water: 'WATER_PRESETS', drink: 'DRINK_PRESETS', food: 'FOOD_PRESETS', other: 'OTHER_PRESETS' };
  const SUGGEST_KEY = { water: 'WATER_SUGGESTIONS', drink: 'DRINK_SUGGESTIONS', food: 'FOOD_SUGGESTIONS', other: 'OTHER_SUGGESTIONS' };
  function presetsFor(kind) { return D[PRESET_KEY[kind]] || D.FOOD_PRESETS; }
  function suggestionsFor(kind) { return D[SUGGEST_KEY[kind]] || D.FOOD_SUGGESTIONS; }
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));
  const uid = () => Math.random().toString(36).slice(2, 9) + Date.now().toString(36).slice(-4);
  const round2 = (n) => Math.round(n * 100) / 100;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const ICON = {
    edit: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/><path d="m13.5 6.5 4 4"/></svg>',
    trash: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16"/><path d="M9 7V4.5h6V7"/><path d="M6.5 7 7.5 20h9L17.5 7"/><path d="M10 10.5v6M14 10.5v6"/></svg>',
    check: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>',
    plus: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    drop: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5S6 10.5 6 14.5a6 6 0 0 0 12 0C18 10.5 12 3.5 12 3.5Z"/></svg>',
    food: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 3.5h8v17l-4-2.5-4 2.5z"/><path d="M8 8h8M8 12h8"/></svg>'
  };

  /* ------------------------------------------------------------------ state */

  function defaultState() {
    const lists = {};
    Object.keys(D.LISTS).forEach((k) => { lists[k] = { checks: {}, custom: [] }; });
    return {
      v: 1,
      family: D.DEFAULT_FAMILY.map((p) => ({ ...p })),
      inventory: [],
      lists,
      homeTarget: '2w',
      planTarget: '3d'
    };
  }

  function mergeLists(base, saved) {
    const out = {};
    Object.keys(base).forEach((k) => {
      const s = (saved && saved[k]) || {};
      const checks = {};
      if (s.checks && typeof s.checks === 'object') {
        Object.keys(s.checks).forEach((id) => {
          const v = s.checks[id];
          if (v === true) checks[id] = true;
          else if (typeof v === 'number' && isFinite(v) && v > 0) checks[id] = Math.min(9999, Math.floor(v));
        });
      }
      const custom = Array.isArray(s.custom)
        ? s.custom.filter((c) => c && typeof c === 'object' && String(c.name || '').trim())
            .map((c) => ({ id: String(c.id || ('c_' + uid())), name: String(c.name).trim().slice(0, 120) }))
        : [];
      out[k] = { checks, custom };
    });
    return out;
  }

  function sanitizeInventory(arr) {
    const out = [];
    let skipped = 0;
    if (!Array.isArray(arr)) return { out, skipped };
    const seen = {};
    arr.forEach((it) => {
      if (!it || typeof it !== 'object') { skipped++; return; }
      const name = String(it.name == null ? '' : it.name).trim().replace(/\s+/g, ' ').slice(0, 80);
      const kind = String(it.kind || '');
      const unit = String(it.unit || '');
      const qty = Number(it.qty);
      if (!name || !KINDS[kind] || !D.UNITS[unit] || !isFinite(qty) || qty < 0 || allowedUnits(kind).indexOf(unit) === -1) {
        skipped++;
        return;
      }
      let id = String(it.id || '');
      if (!id || seen[id]) id = uid();
      seen[id] = true;
      const lastNum = Number(it.lastQty);
      const rec = {
        id, name, kind, qty: round2(qty), unit,
        lastQty: isFinite(lastNum) && lastNum > 0 ? round2(lastNum) : (qty > 0 ? round2(qty) : 1)
      };
      if (isFinite(Number(it.addedAt))) rec.addedAt = Number(it.addedAt);
      out.push(rec);
    });
    return { out, skipped };
  }

  /* Builds a safe state from saved or imported data. Old fields are kept and
     missing parts get their default values. */
  function sanitizeState(parsed) {
    const base = defaultState();
    const p = parsed && typeof parsed === 'object' ? parsed : {};
    const inv = sanitizeInventory(p.inventory);
    let family = base.family;
    if (Array.isArray(p.family) && p.family.length) {
      const fam = p.family.filter((x) => x && typeof x === 'object').map((x) => {
        const ageNum = x.age === null || x.age === undefined || x.age === '' ? NaN : Number(x.age);
        return {
          id: String(x.id || uid()),
          name: String(x.name || '').trim().slice(0, 40) || 'Person',
          age: isFinite(ageNum) && ageNum >= 0 && ageNum <= 120 ? ageNum : null
        };
      });
      if (fam.length) family = fam;
    }
    const tf = (v, fallback) => (D.TIMEFRAMES.some((t) => t.id === v) ? v : fallback);
    return {
      state: {
        ...base,
        family,
        inventory: inv.out,
        lists: mergeLists(base.lists, p.lists),
        homeTarget: tf(p.homeTarget, base.homeTarget),
        planTarget: tf(p.planTarget, base.planTarget)
      },
      skipped: inv.skipped
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      return sanitizeState(JSON.parse(raw)).state;
    } catch (e) {
      return defaultState();
    }
  }

  let state = load();
  const ui = { tab: 'home', foodFilter: 'all', listKey: 'firstaid', sheet: null };

  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); } catch (e) { /* storage full or blocked */ }
  }

  /* ---------------------------------------------------------------- numbers */

  function fmt(n, dec) {
    if (dec == null) dec = 1;
    if (!isFinite(n)) return '0';
    const f = Math.pow(10, dec);
    return String(Math.round(n * f) / f);
  }
  function unitLabel(unit, qty) {
    const u = D.UNITS[unit];
    if (!u) return unit;
    return Math.abs(Number(qty) - 1) < 1e-9 ? u.one : u.many;
  }
  function factorForAge(age) {
    if (age === null || age === undefined || age === '') return 1;
    const a = Number(age);
    if (!isFinite(a)) return 1;
    for (const band of D.AGE_FACTORS) {
      if (a <= band.maxAge) return band.factor;
    }
    return 1;
  }
  function familyInfo() {
    const people = state.family.map((p) => ({ ...p, factor: factorForAge(p.age) }));
    const ae = people.reduce((s, p) => s + p.factor, 0) || 1;
    return {
      people,
      count: people.length,
      ae,
      waterPerDay: ae * D.NEEDS.waterGalPerPersonDay,
      foodPerDay: ae * D.NEEDS.foodLbPerPersonDay
    };
  }
  function needFor(days) {
    const f = familyInfo();
    return { water: f.waterPerDay * days, food: f.foodPerDay * days };
  }
  function timeframe(id) {
    return D.TIMEFRAMES.find((t) => t.id === id) || D.TIMEFRAMES[0];
  }

  /* ------------------------------------------------------------- inventory */

  /* "Peas", "peas", "canned peas", "can of peas" all land in the same group. */
  function normKey(name) {
    let s = String(name).toLowerCase().trim().replace(/\s+/g, ' ');
    s = s.replace(/^(canned|can of|jar of|bottle of|bag of|box of|pack of|pouch of)\s+/, '');
    if (/(ches|shes|xes|zes|oes)$/.test(s) && s.length > 4) s = s.slice(0, -2);
    else if (s.endsWith('ies') && s.length > 4) s = s.slice(0, -3) + 'y';
    else if (s.endsWith('s') && !s.endsWith('ss') && s.length > 3) s = s.slice(0, -1);
    return s;
  }

  function groupInventory(items) {
    const map = new Map();
    for (const e of items) {
      const key = normKey(e.name) + '|' + e.kind;
      if (!map.has(key)) map.set(key, { key, name: e.name, kind: e.kind, entries: [] });
      map.get(key).entries.push(e);
    }
    return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
  }

  function summarizeEntries(entries) {
    let weightOz = 0, volumeFloz = 0, count = 0;
    const countUnits = [];
    for (const e of entries) {
      const u = D.UNITS[e.unit];
      if (!u) continue;
      if (u.family === 'weight') weightOz += e.qty * u.factor;
      else if (u.family === 'volume') volumeFloz += e.qty * u.factor;
      else {
        count += e.qty;
        if (countUnits.indexOf(e.unit) === -1 && e.qty > 0) countUnits.push(e.unit);
      }
    }
    return { weightOz, volumeFloz, count, countUnits };
  }

  function fmtWeight(oz) {
    if (!(oz > 0)) return '0 oz';
    if (oz >= 16) {
      const lb = Math.floor(oz / 16 + 1e-9);
      const rem = oz - lb * 16;
      if (rem < 0.05) return lb + ' lb';
      return lb + ' lb ' + fmt(rem, 1) + ' oz';
    }
    return fmt(oz, 2) + ' oz';
  }
  function fmtVolume(floz) {
    if (!(floz > 0)) return '0 fl oz';
    if (floz >= 128) return fmt(floz / 128, 2) + ' gal';
    if (floz >= 32) return fmt(floz / 32, 2) + ' qt';
    if (floz >= 16) return fmt(floz / 16, 2) + ' pt';
    if (floz >= 8) return fmt(floz / 8, 2) + ' cups';
    return fmt(floz, 1) + ' fl oz';
  }
  function fmtCount(c, units) {
    if (!(c > 0)) return '0';
    if (units && units.length === 1) return fmt(c, 2) + ' ' + unitLabel(units[0], c);
    return fmt(c, 2) + ' items';
  }
  function summarizeGroup(entries) {
    const s = summarizeEntries(entries);
    const parts = [];
    if (s.count > 0) parts.push(fmtCount(s.count, s.countUnits));
    if (s.weightOz > 0) parts.push(fmtWeight(s.weightOz));
    if (s.volumeFloz > 0) parts.push(fmtVolume(s.volumeFloz));
    return parts.length ? parts.join(' + ') : '0';
  }

  function entryLabel(e) {
    return fmt(e.qty, 2) + ' ' + unitLabel(e.unit, e.qty);
  }

  /* Family totals on hand. Food in jars/quarts counts 2 lb per quart (about the
     weight of home-canned food in liquid). Food entered by count (cans, boxes)
     is tracked on each item but is not added to the weight total. */
  function totals() {
    let waterFloz = 0, foodWeightOz = 0, foodVolumeFloz = 0, foodCount = 0;
    const foodCountUnits = [];
    for (const e of state.inventory) {
      const u = D.UNITS[e.unit];
      if (!u) continue;
      if (e.kind === 'water') {
        if (u.family === 'volume') waterFloz += e.qty * u.factor;
      } else if (u.family === 'weight') {
        foodWeightOz += e.qty * u.factor;
      } else if (u.family === 'volume') {
        foodVolumeFloz += e.qty * u.factor;
      } else {
        foodCount += e.qty;
        if (foodCountUnits.indexOf(e.unit) === -1 && e.qty > 0) foodCountUnits.push(e.unit);
      }
    }
    return {
      waterGal: waterFloz / 128,
      waterFloz,
      foodLb: foodWeightOz / 16 + foodVolumeFloz / 16,
      foodOz: foodWeightOz + foodVolumeFloz,
      foodCount,
      foodCountUnits
    };
  }

  /* -------------------------------------------------------------- checklists */

  function listProgress(key) {
    const L = D.LISTS[key];
    const st = state.lists[key];
    let total = 0, done = 0;
    for (const g of L.groups) {
      for (const it of g.items) {
        total++;
        const v = st.checks[it.id];
        if (L.kind === 'count') { if ((Number(v) || 0) >= it.need) done++; }
        else if (v) done++;
      }
    }
    for (const c of st.custom) {
      total++;
      if (st.checks[c.id]) done++;
    }
    return { total, done, pct: total ? Math.round((done / total) * 100) : 0 };
  }

  function allowedUnits(kind) {
    if (kind === 'water') return D.WATER_UNITS.slice();
    if (kind === 'drink') return D.DRINK_UNITS.slice();
    const groups = kind === 'other' ? D.OTHER_UNITS : D.FOOD_UNITS;
    const out = [];
    groups.forEach((g) => g.units.forEach((u) => out.push(u)));
    return out;
  }

  /* ------------------------------------------------------------------ views */

  function ring(pct, label, sub) {
    const p = Math.max(0, Math.min(100, pct));
    const r = 42, c = 2 * Math.PI * r;
    const off = c * (1 - p / 100);
    return '<div class="ring">' +
      '<svg viewBox="0 0 104 104" aria-hidden="true">' +
      '<circle cx="52" cy="52" r="' + r + '" class="ring-bg"/>' +
      '<circle cx="52" cy="52" r="' + r + '" class="ring-fg" stroke-dasharray="' + c.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/>' +
      '</svg>' +
      '<div class="ring-label"><b>' + label + '</b><span>' + sub + '</span></div>' +
      '</div>';
  }

  function renderHome() {
    const f = familyInfo();
    const t = totals();
    const waterDays = t.waterGal / f.waterPerDay;
    const foodDays = t.foodLb / f.foodPerDay;
    const readyDays = Math.floor(Math.min(waterDays, foodDays) + 1e-9);
    const target = timeframe(state.homeTarget);
    const need = needFor(target.days);
    const waterShort = Math.max(0, need.water - t.waterGal);
    const foodShort = Math.max(0, need.food - t.foodLb);
    const pctW = Math.min(100, Math.round((t.waterGal / need.water) * 100));
    const pctF = Math.min(100, Math.round((t.foodLb / need.food) * 100));
    const goalPct = Math.min(pctW, pctF);
    const restock = state.inventory.filter((e) => e.qty <= 0);
    const days = target.days;
    const dayWord = days + ' ' + (days === 1 ? 'day' : 'days');

    let html = '';

    /* Hero */
    html += '<section class="hero card">' +
      '<div class="hero-main">' +
        '<div>' +
          '<p class="eyebrow">Your supplies cover</p>' +
          '<p class="hero-num">' + readyDays + '<span>' + (readyDays === 1 ? 'day' : 'days') + '</span></p>' +
          '<p class="hero-sub">for ' + f.count + ' ' + (f.count === 1 ? 'person' : 'people') + ' · ' + fmt(f.ae, 2) + ' adult-size shares</p>' +
        '</div>' +
        ring(goalPct, goalPct + '%', target.label + ' goal') +
      '</div>' +
      '<div class="hero-goal">' +
        '<span class="goal-label">Home goal</span>' +
        '<div class="goal-chips">' +
          D.TIMEFRAMES.map((tf) => '<button type="button" class="chip' + (tf.id === target.id ? ' on' : '') + '" data-action="homeTarget" data-id="' + tf.id + '">' + tf.label + '</button>').join('') +
        '</div>' +
      '</div>' +
      (readyDays === 0 ? '<p class="hint">Add your water and food on the Supplies tab to see how long they will last.</p>' : '') +
    '</section>';

    /* The example sentence the app is built around */
    html += '<section class="callout card">' +
      '<p><b>Example:</b> A family of ' + f.count + ' needs <b>' + fmt(need.water, 2) + ' gal</b> of water to survive ' + dayWord + '. ' +
      'You have <b>' + fmt(t.waterGal, 2) + ' gal</b>, so ' +
      (waterShort > 0 ? 'you need <b>' + fmt(waterShort, 2) + ' gal</b> more.' : 'you have enough water.') + '</p>' +
      '<p class="second">Your family also needs <b>' + fmt(need.food, 2) + ' lb</b> of food for ' + target.label.toLowerCase() + '. ' +
      'You have <b>' + fmt(t.foodLb, 2) + ' lb</b>, so ' +
      (foodShort > 0 ? 'you need <b>' + fmt(foodShort, 2) + ' lb</b> more.' : 'you have enough food.') + '</p>' +
    '</section>';

    /* Water + food cards */
    html += '<div class="stat-grid">' +
      '<article class="card stat">' +
        '<div class="stat-head"><span class="stat-ico water">' + ICON.drop + '</span><h3>Water</h3></div>' +
        '<p class="stat-big">' + fmt(t.waterGal, 2) + '<small> gal</small></p>' +
        '<p class="stat-sub">' + fmt(t.waterFloz, 0) + ' fl oz on hand</p>' +
        '<div class="bar"><span style="width:' + pctW + '%"></span></div>' +
        '<p class="stat-need">' + target.label + ': need ' + fmt(need.water, 2) + ' gal · ' +
          (waterShort > 0 ? 'still need <b>' + fmt(waterShort, 2) + ' gal</b>' : '<b>covered ✓</b>') + '</p>' +
        '<span class="stat-tag ' + (waterShort > 0 ? '' : 'ok') + '">' + (waterShort > 0 ? 'Still needed' : 'Goal met') + '</span>' +
      '</article>' +
      '<article class="card stat">' +
        '<div class="stat-head"><span class="stat-ico food">' + ICON.food + '</span><h3>Food</h3></div>' +
        '<p class="stat-big">' + fmt(t.foodLb, 1) + '<small> lb</small></p>' +
        '<p class="stat-sub">' + fmt(t.foodOz, 0) + ' oz on hand' + (t.foodCount > 0 ? ' · ' + fmt(t.foodCount, 2) + ' counted' : '') + '</p>' +
        '<div class="bar"><span style="width:' + pctF + '%"></span></div>' +
        '<p class="stat-need">' + target.label + ': need ' + fmt(need.food, 2) + ' lb · ' +
          (foodShort > 0 ? 'still need <b>' + fmt(foodShort, 2) + ' lb</b>' : '<b>covered ✓</b>') + '</p>' +
        '<span class="stat-tag ' + (foodShort > 0 ? '' : 'ok') + '">' + (foodShort > 0 ? 'Still needed' : 'Goal met') + '</span>' +
      '</article>' +
    '</div>';

    /* Restock alerts */
    if (restock.length) {
      html += '<section class="card alert">' +
        '<div class="card-head"><h3>Needs to be replenished</h3><span class="badge danger">' + restock.length + '</span></div>' +
        '<p class="muted small">You took these items out. Add them to your shopping list.</p>' +
        '<ul class="restock-list">' +
          restock.map((e) => '<li><span><b>' + esc(e.name) + '</b> <em>0 ' + esc(unitLabel(e.unit, 2)) + ' (had ' + fmt(e.lastQty || 0, 2) + ' ' + esc(unitLabel(e.unit, e.lastQty || 0)) + ')</em></span>' +
            '<button type="button" class="btn tiny" data-action="restock" data-id="' + e.id + '">Restock</button></li>').join('') +
        '</ul>' +
      '</section>';
    }

    /* Quick actions */
    html += '<div class="quick-actions">' +
      '<button type="button" class="btn primary" data-action="openAdd">' + ICON.plus + ' Add supplies</button>' +
      '<button type="button" class="btn ghost" data-action="goLists">Open checklists</button>' +
    '</div>';

    /* Checklist summary */
    html += '<section class="card">' +
      '<div class="card-head"><h3>Checklists</h3><button type="button" class="link" data-action="goLists">Open lists</button></div>' +
      '<ul class="mini-lists">' +
        ['firstaid', 'bugout', 'car', 'work', 'extras'].map((key) => {
          const p = listProgress(key);
          const L = D.LISTS[key];
          return '<li><button type="button" class="mini-list" data-action="goList" data-key="' + key + '">' +
            '<span class="ml-title">' + esc(L.tab) + '</span>' +
            '<span class="bar sm"><span style="width:' + p.pct + '%"></span></span>' +
            '<span class="ml-count">' + p.done + '/' + p.total + '</span></button></li>';
        }).join('') +
      '</ul>' +
    '</section>';

    /* Family */
    html += '<section class="card">' +
      '<div class="card-head"><h3>Family</h3><button type="button" class="link" data-action="editFamily">Edit</button></div>' +
      '<ul class="family-list">' +
        f.people.map((p) => '<li><span class="fam-dot"></span><span class="fam-name">' + esc(p.name) +
          (p.age !== null && p.age !== undefined && p.age !== '' ? '<span class="fam-age">age ' + esc(p.age) + '</span>' : '') +
          '</span><span class="fam-share">' + fmt(p.factor, 2) + '× share</span></li>').join('') +
      '</ul>' +
      '<p class="hint">1 adult-size share = 1 gallon of water and 2 lb of food per day.</p>' +
    '</section>';

    /* Backup: export and import */
    html += '<section class="card">' +
      '<div class="card-head"><h3>Backup</h3></div>' +
      '<p class="muted small">Export saves your family, supplies and checklists to a file. Import loads that file back on this phone or a new phone.</p>' +
      '<div class="quick-actions backup-actions">' +
        '<button type="button" class="btn ghost" data-action="exportData">Export data</button>' +
        '<button type="button" class="btn ghost" data-action="importData">Import data</button>' +
      '</div>' +
      '<input type="file" id="importFile" accept="application/json,.json" hidden>' +
      '<p class="hint">Keep the exported file safe. Import replaces the data on this phone.</p>' +
    '</section>';

    html += '<p class="foot-note">Your data stays on this phone only. BePREPared works offline.</p>';
    return html;
  }

  function renderFood() {
    const t = totals();
    const filter = ui.foodFilter;
    const items = state.inventory.filter((e) => filter === 'all' || e.kind === filter);
    const groups = groupInventory(items);
    const restock = state.inventory.filter((e) => e.qty <= 0);

    let html = '';

    const drinkSum = summarizeEntries(state.inventory.filter((e) => e.kind === 'drink'));
    const otherSum = summarizeEntries(state.inventory.filter((e) => e.kind === 'other'));
    const otherParts = [];
    if (otherSum.weightOz > 0) otherParts.push(fmtWeight(otherSum.weightOz));
    if (otherSum.volumeFloz > 0) otherParts.push(fmtVolume(otherSum.volumeFloz));
    if (otherSum.count > 0) otherParts.push(fmtCount(otherSum.count, otherSum.countUnits));

    html += '<section class="card supply-summary">' +
      '<div><span class="eyebrow">Water on hand</span><b>' + fmt(t.waterGal, 2) + ' gal</b><small>' + fmt(t.waterFloz, 0) + ' fl oz</small></div>' +
      '<div><span class="eyebrow">Drinks on hand</span><b>' + fmt(drinkSum.volumeFloz / 128, 2) + ' gal</b><small>' + fmt(drinkSum.volumeFloz, 0) + ' fl oz</small></div>' +
      '<div><span class="eyebrow">Food on hand</span><b>' + fmt(t.foodLb, 1) + ' lb</b><small>' + fmt(t.foodOz, 0) + ' oz</small></div>' +
      '<div><span class="eyebrow">Other on hand</span><b>' + esc(otherParts[0] || '0') + '</b><small>' + esc(otherParts.length > 1 ? otherParts.slice(1).join(' · ') : (otherParts.length ? 'on hand' : 'none yet')) + '</small></div>' +
    '</section>';

    html += '<div class="toolbar">' +
      '<div class="filter-chips" role="group" aria-label="Filter supplies">' +
        ['all'].concat(KIND_ORDER).map((v) => '<button type="button" class="chip' + (filter === v ? ' on' : '') + '" data-action="foodFilter" data-value="' + v + '">' +
          (v === 'all' ? 'All' : KINDS[v].many) + '</button>').join('') +
      '</div>' +
      '<button type="button" class="btn primary add-btn" data-action="openAdd">' + ICON.plus + ' Add</button>' +
    '</div>';

    if (t.foodCount > 0) {
      html += '<p class="inline-note">' + fmt(t.foodCount, 2) + ' ' + esc(unitLabel(t.foodCountUnits[0] || 'each', t.foodCount)) +
        ' counted by piece are not in the lb total. Enter them in oz or lb to count them.</p>';
    }

    if (restock.length) {
      html += '<section class="card alert compact">' +
        '<div class="card-head"><h3>Needs to be replenished</h3><span class="badge danger">' + restock.length + '</span></div>' +
        '<p class="muted small">Tap Restock when you buy or replace the item again.</p>' +
        '<ul class="restock-list">' +
          restock.map((e) => '<li><span><b>' + esc(e.name) + '</b> <em>0 ' + esc(unitLabel(e.unit, 2)) + ' · had ' + fmt(e.lastQty || 0, 2) + ' ' + esc(unitLabel(e.unit, e.lastQty || 0)) + '</em></span>' +
            '<button type="button" class="btn tiny" data-action="restock" data-id="' + e.id + '">Restock</button></li>').join('') +
        '</ul>' +
      '</section>';
    }

    if (!groups.length) {
      html += '<div class="card empty">' +
        '<p><b>' + (state.inventory.length ? 'No items in this view.' : 'No supplies yet.') + '</b></p>' +
        '<p class="muted small">' + (state.inventory.length
          ? 'Switch the filter to see your other items.'
          : 'Tap Add to enter water, drinks, food and other supplies. Items with the same name are added together automatically.') + '</p>' +
      '</div>';
    } else {
      html += '<p class="inline-note">Tap − when you use one. When an item reaches 0, it is marked to restock. Tap the pencil to change the exact amount.</p>';
      html += groups.map((g) => {
        const hasRestock = g.entries.some((e) => e.qty <= 0);
        return '<article class="card item-group' + (hasRestock ? ' has-restock' : '') + '">' +
          '<header class="ig-head">' +
            '<div>' +
              '<h3>' + esc(g.name) + ' <span class="pill ' + g.kind + '">' + (KINDS[g.kind] || KINDS.food).one + '</span></h3>' +
              '<p class="ig-total">Total: ' + summarizeGroup(g.entries) + '</p>' +
            '</div>' +
            (hasRestock ? '<span class="badge danger">Restock</span>' : '') +
          '</header>' +
          '<ul class="entries">' +
            g.entries.map((e) => '<li class="entry' + (e.qty <= 0 ? ' empty' : '') + '">' +
              '<div class="entry-main">' +
                '<span class="entry-qty">' + entryLabel(e) + '</span>' +
                (e.qty <= 0 ? '<span class="badge danger">Needs replenish</span>' : '') +
              '</div>' +
              '<div class="entry-actions">' +
                '<button type="button" class="mini" data-action="dec" data-id="' + e.id + '" aria-label="Use one" title="Use one">−</button>' +
                '<button type="button" class="mini" data-action="inc" data-id="' + e.id + '" aria-label="Add one" title="Add one">+</button>' +
                '<button type="button" class="mini ghost" data-action="edit" data-id="' + e.id + '" aria-label="Edit item">' + ICON.edit + '</button>' +
                '<button type="button" class="mini ghost danger" data-action="del" data-id="' + e.id + '" aria-label="Delete item">' + ICON.trash + '</button>' +
              '</div>' +
            '</li>').join('') +
          '</ul>' +
          '<button type="button" class="link add-same" data-action="addSame" data-name="' + esc(g.name) + '" data-kind="' + g.kind + '">+ Add more ' + esc(g.name) + '</button>' +
        '</article>';
      }).join('');
    }

    return html;
  }

  function renderPlans() {
    const f = familyInfo();
    const t = totals();
    const target = timeframe(state.planTarget);
    const need = needFor(target.days);
    const waterShort = Math.max(0, need.water - t.waterGal);
    const foodShort = Math.max(0, need.food - t.foodLb);
    const waterMet = waterShort <= 0, foodMet = foodShort <= 0;
    const pctW = Math.min(100, Math.round((t.waterGal / need.water) * 100));
    const pctF = Math.min(100, Math.round((t.foodLb / need.food) * 100));

    let html = '';

    /* How it works */
    html += '<section class="card">' +
      '<div class="card-head"><h3>How needs are calculated</h3><button type="button" class="link" data-action="editFamily">Edit family</button></div>' +
      '<div class="kv"><span>Water per person per day</span><b>1 gallon</b></div>' +
      '<div class="kv"><span>Food per person per day</span><b>2 lb</b></div>' +
      '<div class="kv"><span>Your family</span><b>' + f.count + ' ' + (f.count === 1 ? 'person' : 'people') + ' = ' + fmt(f.ae, 2) + ' shares</b></div>' +
      '<div class="kv"><span>Your family needs per day</span><b>' + fmt(f.waterPerDay, 2) + ' gal · ' + fmt(f.foodPerDay, 2) + ' lb</b></div>' +
      '<p class="hint">' + esc(D.NEEDS.waterNote) + ' ' + esc(D.NEEDS.foodNote) + '</p>' +
      '<p class="hint">Shares by age: under 4 = 0.6×, ages 4–8 = 0.7×, ages 9–13 = 0.85×, age 14 and up = 1.0×. These numbers follow common FEMA Ready.gov and American Red Cross guidance. Check your local guidance for your area.</p>' +
    '</section>';

    /* Timeframe chips */
    html += '<div class="plan-chips" role="group" aria-label="Time frame">' +
      D.TIMEFRAMES.map((tf) => '<button type="button" class="chip' + (tf.id === target.id ? ' on' : '') + '" data-action="planTarget" data-id="' + tf.id + '">' + tf.label + '</button>').join('') +
    '</div>';

    /* Selected timeframe detail */
    html += '<section class="card">' +
      '<div class="card-head"><h3>' + target.label + ' goal</h3><span class="badge ' + (waterMet && foodMet ? 'ok' : 'warn') + '">' + (waterMet && foodMet ? 'Ready' : 'Still needed') + '</span></div>' +
      '<div class="plan-row">' +
        '<div class="plan-row-head"><span class="stat-ico water">' + ICON.drop + '</span><b>Water</b><span class="stat-tag ' + (waterMet ? 'ok' : '') + '">' + (waterMet ? 'Goal met' : 'Still needed') + '</span></div>' +
        '<div class="kv"><span>Need for ' + fmt(f.count, 0) + ' ' + (f.count === 1 ? 'person' : 'people') + ' × ' + target.days + ' days</span><b>' + fmt(need.water, 2) + ' gal</b></div>' +
        '<div class="kv"><span>You have</span><b>' + fmt(t.waterGal, 2) + ' gal</b></div>' +
        '<div class="kv"><span>Still need</span><b class="' + (waterMet ? 'ok-txt' : 'warn-txt') + '">' + (waterMet ? '0 gal · covered ✓' : fmt(waterShort, 2) + ' gal') + '</b></div>' +
        '<div class="bar"><span style="width:' + pctW + '%"></span></div>' +
      '</div>' +
      '<div class="plan-row">' +
        '<div class="plan-row-head"><span class="stat-ico food">' + ICON.food + '</span><b>Food</b><span class="stat-tag ' + (foodMet ? 'ok' : '') + '">' + (foodMet ? 'Goal met' : 'Still needed') + '</span></div>' +
        '<div class="kv"><span>Need for ' + fmt(f.count, 0) + ' ' + (f.count === 1 ? 'person' : 'people') + ' × ' + target.days + ' days</span><b>' + fmt(need.food, 2) + ' lb</b></div>' +
        '<div class="kv"><span>You have</span><b>' + fmt(t.foodLb, 2) + ' lb</b></div>' +
        '<div class="kv"><span>Still need</span><b class="' + (foodMet ? 'ok-txt' : 'warn-txt') + '">' + (foodMet ? '0 lb · covered ✓' : fmt(foodShort, 2) + ' lb') + '</b></div>' +
        '<div class="bar"><span style="width:' + pctF + '%"></span></div>' +
      '</div>' +
    '</section>';

    /* Example sentences */
    const dayWord = target.days + ' ' + (target.days === 1 ? 'day' : 'days');
    html += '<section class="callout card">' +
      '<p><b>Water:</b> A family of ' + f.count + ' needs <b>' + fmt(need.water, 2) + ' gal</b> of water to survive ' + dayWord + '. You have <b>' + fmt(t.waterGal, 2) + ' gal</b>, so ' +
      (waterMet ? 'you have enough.' : 'you need <b>' + fmt(waterShort, 2) + ' gal</b> more.') + '</p>' +
      '<p class="second"><b>Food:</b> Your family needs <b>' + fmt(need.food, 2) + ' lb</b> of food for ' + target.label.toLowerCase() + '. You have <b>' + fmt(t.foodLb, 2) + ' lb</b>, so ' +
      (foodMet ? 'you have enough.' : 'you need <b>' + fmt(foodShort, 2) + ' lb</b> more.') + '</p>' +
    '</section>';

    /* Per-person breakdown */
    html += '<section class="card">' +
      '<div class="card-head"><h3>For each person</h3><span class="group-count">' + target.label + '</span></div>' +
      '<div class="table-wrap"><table>' +
        '<thead><tr><th>Person</th><th>Share</th><th>Water</th><th>Food</th></tr></thead>' +
        '<tbody>' +
          f.people.map((p) => '<tr>' +
            '<td><b>' + esc(p.name) + '</b>' + (p.age !== null && p.age !== undefined && p.age !== '' ? '<small>age ' + esc(p.age) + '</small>' : '') + '</td>' +
            '<td>' + fmt(p.factor, 2) + '×</td>' +
            '<td>' + fmt(p.factor * D.NEEDS.waterGalPerPersonDay * target.days, 2) + ' gal</td>' +
            '<td>' + fmt(p.factor * D.NEEDS.foodLbPerPersonDay * target.days, 2) + ' lb</td>' +
          '</tr>').join('') +
        '</tbody>' +
      '</table></div>' +
      '<p class="hint">Each person uses about ' + fmt(D.NEEDS.waterGalPerPersonDay, 2) + ' gal of water and ' + fmt(D.NEEDS.foodLbPerPersonDay, 2) + ' lb of food per adult-size share each day.</p>' +
    '</section>';

    /* All timeframes */
    html += '<section class="card">' +
      '<div class="card-head"><h3>All time frames</h3></div>' +
      '<div class="table-wrap"><table class="tf-table">' +
        '<thead><tr><th>Time</th><th>Water need</th><th>Food need</th><th>You still need</th></tr></thead>' +
        '<tbody>' +
          D.TIMEFRAMES.map((tf) => {
            const n = needFor(tf.days);
            const ws = Math.max(0, n.water - t.waterGal);
            const fs = Math.max(0, n.food - t.foodLb);
            const ok = ws <= 0 && fs <= 0;
            const short = [];
            if (ws > 0) short.push(fmt(ws, 1) + ' gal');
            if (fs > 0) short.push(fmt(fs, 1) + ' lb');
            return '<tr data-action="planTarget" data-id="' + tf.id + '" class="' + (tf.id === target.id ? 'sel ' : '') + (ok ? 'ok' : '') + '">' +
              '<td><b>' + tf.label + '</b><small>' + tf.days + ' days</small></td>' +
              '<td>' + fmt(n.water, 1) + ' gal</td>' +
              '<td>' + fmt(n.food, 1) + ' lb</td>' +
              '<td>' + (ok ? 'Ready ✓' : short.join(' · ')) + '</td>' +
            '</tr>';
          }).join('') +
        '</tbody>' +
      '</table></div>' +
      '<p class="hint">Tap a row to see the details for that time frame. "You still need" is the shortfall after what you have on hand.</p>' +
    '</section>';

    return html;
  }

  function renderLists() {
    const key = ui.listKey;
    const L = D.LISTS[key];
    const st = state.lists[key];
    const prog = listProgress(key);
    const fold = (s) => esc(s).toLowerCase();

    let html = '';

    /* List switcher */
    html += '<div class="list-chips" role="group" aria-label="Checklists">' +
      Object.keys(D.LISTS).map((k) => {
        const p = listProgress(k);
        return '<button type="button" class="chip' + (k === key ? ' on' : '') + '" data-action="listKey" data-key="' + k + '">' +
          esc(D.LISTS[k].tab) + '<em>' + p.pct + '%</em></button>';
      }).join('') +
    '</div>';

    html += '<section class="card list-head">' +
      '<h2>' + esc(L.title) + '</h2>' +
      '<p class="muted small">' + esc(L.desc) + '</p>' +
      '<div class="bar"><span style="width:' + prog.pct + '%"></span></div>' +
      '<p class="list-prog"><b>' + prog.done + ' of ' + prog.total + '</b> ready · ' + prog.pct + '%' +
        (L.kind === 'count' && prog.done < prog.total ? ' · ' + (prog.total - prog.done) + ' still to top up' : '') + '</p>' +
    '</section>';

    if (L.kind === 'count') {
      html += L.groups.map((g) => {
        const gDone = g.items.filter((it) => (Number(st.checks[it.id]) || 0) >= it.need).length;
        return '<section class="card list-group">' +
          '<div class="card-head"><h3>' + esc(g.name) + '</h3><span class="group-count">' + gDone + '/' + g.items.length + '</span></div>' +
          '<ul class="count-list">' +
            g.items.map((it) => {
              const have = Math.max(0, Math.floor(Number(st.checks[it.id]) || 0));
              const ok = have >= it.need;
              return '<li class="count-row' + (ok ? ' ok' : '') + '">' +
                '<div class="cr-name">' + esc(it.name) + '</div>' +
                '<div class="stepper">' +
                  '<button type="button" class="mini" data-action="faDec" data-key="' + key + '" data-id="' + it.id + '" aria-label="One less">−</button>' +
                  '<input type="number" inputmode="numeric" min="0" max="9999" step="1" value="' + have + '" data-action="faSet" data-key="' + key + '" data-id="' + it.id + '" aria-label="How many of ' + esc(fold(it.name)) + ' you have">' +
                  '<span class="need">/ ' + it.need + '</span>' +
                  '<button type="button" class="mini" data-action="faInc" data-key="' + key + '" data-id="' + it.id + '" aria-label="One more">+</button>' +
                '</div>' +
              '</li>';
            }).join('') +
          '</ul>' +
        '</section>';
      }).join('');
      return html;
    }

    const groups = L.groups.map((g) => ({ name: g.name, items: g.items.map((it) => ({ id: it.id, name: it.name })) }));
    if (st.custom.length) {
      groups.push({ name: 'My additions', items: st.custom.map((c) => ({ id: c.id, name: c.name, custom: true })) });
    }

    html += groups.map((g) => {
      const gDone = g.items.filter((it) => !!st.checks[it.id]).length;
      return '<section class="card list-group">' +
        '<div class="card-head"><h3>' + esc(g.name) + '</h3><span class="group-count">' + gDone + '/' + g.items.length + '</span></div>' +
        '<ul class="check-list">' +
          g.items.map((it) => {
            const done = !!st.checks[it.id];
            return '<li class="check-row' + (done ? ' done' : '') + '">' +
              '<button type="button" class="check-btn" role="checkbox" aria-checked="' + done + '" data-action="toggleCheck" data-key="' + key + '" data-id="' + it.id + '">' +
                '<span class="box">' + (done ? ICON.check : '') + '</span>' +
                '<span class="txt">' + esc(it.name) + '</span>' +
              '</button>' +
              (it.custom ? '<button type="button" class="mini ghost danger" data-action="delCustom" data-key="' + key + '" data-id="' + it.id + '" aria-label="Remove item">' + ICON.trash + '</button>' : '') +
            '</li>';
          }).join('') +
        '</ul>' +
      '</section>';
    }).join('');

    html += '<button type="button" class="btn ghost wide" data-action="openCustom">' + ICON.plus + ' Add your own item</button>';
    return html;
  }

  /* ------------------------------------------------------------------ sheet */

  function openItemSheet(s) {
    const kind = KINDS[s.kind] ? s.kind : 'food';
    let unit = s.unit;
    if (allowedUnits(kind).indexOf(unit) === -1) unit = KINDS[kind].unit;
    ui.sheet = {
      mode: 'item',
      editId: s.editId || null,
      kind,
      name: s.name || '',
      qty: s.qty === '' || s.qty == null ? '1' : String(s.qty),
      unit,
      focusName: !s.editId
    };
    renderSheet();
  }

  function renderSheet() {
    const root = $('#modalRoot');
    const s = ui.sheet;
    if (!s) {
      root.innerHTML = '';
      document.body.classList.remove('modal-open');
      return;
    }
    let body = '';
    if (s.mode === 'item') body = sheetItem(s);
    else if (s.mode === 'custom') body = sheetCustom(s);
    else if (s.mode === 'family') body = sheetFamily(s);
    root.innerHTML = body;
    document.body.classList.add('modal-open');

    if (s.mode === 'item' && s.focusName) {
      const nameInp = root.querySelector('input[name="name"]');
      const qtyInp = root.querySelector('input[name="qty"]');
      const target = nameInp && !nameInp.value.trim() ? nameInp : qtyInp;
      if (target) {
        try { target.focus({ preventScroll: true }); if (target.select) target.select(); } catch (e) { /* ignore */ }
      }
      s.focusName = false;
    } else if (s.mode === 'custom' && s.focusName) {
      const nameInp = root.querySelector('input[name="name"]');
      if (nameInp) { try { nameInp.focus({ preventScroll: true }); } catch (e) { /* ignore */ } }
      s.focusName = false;
    }
  }

  function unitOptionsHTML(kind, selected) {
    const opt = (u) => {
      const unit = D.UNITS[u];
      let label = unit.many;
      if (u === 'floz') label = 'fl oz (fluid ounce)';
      else if (u === 'oz') label = 'oz (ounce)';
      else if (u === 'each') label = 'item';
      return '<option value="' + u + '"' + (u === selected ? ' selected' : '') + '>' + label + '</option>';
    };
    if (kind === 'water' || kind === 'drink') {
      const units = kind === 'drink' ? D.DRINK_UNITS : D.WATER_UNITS;
      return '<optgroup label="Volume">' + units.map(opt).join('') + '</optgroup>';
    }
    const groups = kind === 'other' ? D.OTHER_UNITS : D.FOOD_UNITS;
    return groups.map((g) => '<optgroup label="' + g.label + '">' + g.units.map(opt).join('') + '</optgroup>').join('');
  }

  function sheetItem(s) {
    const isEdit = !!s.editId;
    const kind = KINDS[s.kind] ? s.kind : 'food';
    const presets = presetsFor(kind);
    const base = suggestionsFor(kind);
    const existing = state.inventory.filter((e) => e.kind === kind && e.id !== s.editId).map((e) => e.name);
    const names = Array.from(new Set(existing.concat(base)));
    const hint = kind === 'water'
      ? 'Use fl oz or gallons so it counts toward your water total. 1 gallon = 128 fl oz.'
      : kind === 'drink'
      ? 'Drinks are tracked on their own. They do not count toward your water goal. Use fl oz, cups or gallons.'
      : kind === 'other'
      ? 'Use this for herbs, spices, dry mixes and condiments. Use oz, packets or bottles. These items do not count toward your food total.'
      : 'Use oz, lb or quarts so it counts toward your food total. Count units like cans are tracked on the item but do not add to the lb total.';

    return '<div class="sheet-backdrop" data-action="backdrop">' +
      '<form class="sheet" id="itemForm" novalidate>' +
        '<div class="sheet-grab"></div>' +
        '<h2>' + (isEdit ? 'Edit item' : KINDS[kind].add) + '</h2>' +
        '<div class="seg kinds" role="group" aria-label="Type">' +
          KIND_ORDER.map((k) => '<button type="button" class="' + (kind === k ? 'on' : '') + '" data-action="sheetKind" data-kind="' + k + '">' + KINDS[k].many + '</button>').join('') +
        '</div>' +
        '<label class="field"><span>Name</span>' +
          '<input name="name" type="text" required maxlength="40" autocomplete="off" enterkeyhint="next" placeholder="' + KINDS[kind].placeholder + '" value="' + esc(s.name) + '" list="nameOptions">' +
          '<datalist id="nameOptions">' + names.map((n) => '<option value="' + esc(n) + '"></option>').join('') + '</datalist>' +
        '</label>' +
        '<div class="field-row">' +
          '<label class="field"><span>Amount</span>' +
            '<input name="qty" type="number" required min="0" step="any" inputmode="decimal" enterkeyhint="done" value="' + esc(s.qty) + '">' +
          '</label>' +
          '<label class="field"><span>Unit</span>' +
            '<select name="unit">' + unitOptionsHTML(kind, s.unit) + '</select>' +
          '</label>' +
        '</div>' +
        '<p class="hint">' + hint + '</p>' +
        '<div class="presets">' +
          '<span class="presets-label">Quick fill</span>' +
          '<div class="chips">' + presets.map((p, i) => '<button type="button" class="chip" data-action="preset" data-i="' + i + '">' + esc(p.label) + '</button>').join('') + '</div>' +
        '</div>' +
        '<div class="sheet-actions">' +
          '<button type="button" class="btn ghost" data-action="closeSheet">Cancel</button>' +
          '<button type="submit" class="btn primary">' + (isEdit ? 'Save changes' : 'Add to supplies') + '</button>' +
        '</div>' +
      '</form>' +
    '</div>';
  }

  function sheetCustom(s) {
    return '<div class="sheet-backdrop" data-action="backdrop">' +
      '<form class="sheet" id="customForm" novalidate>' +
        '<div class="sheet-grab"></div>' +
        '<h2>Add your own item</h2>' +
        '<p class="hint">It goes in "My additions" at the bottom of the ' + esc(D.LISTS[s.list].tab) + ' list.</p>' +
        '<label class="field"><span>Item name</span>' +
          '<input name="name" type="text" required maxlength="80" autocomplete="off" enterkeyhint="done" placeholder="e.g. Extra phone battery" value="' + esc(s.name || '') + '">' +
        '</label>' +
        '<div class="sheet-actions">' +
          '<button type="button" class="btn ghost" data-action="closeSheet">Cancel</button>' +
          '<button type="submit" class="btn primary">Add item</button>' +
        '</div>' +
      '</form>' +
    '</div>';
  }

  function sheetFamily(s) {
    const draft = s.draft || [];
    return '<div class="sheet-backdrop" data-action="backdrop">' +
      '<form class="sheet" id="familyForm" novalidate>' +
        '<div class="sheet-grab"></div>' +
        '<h2>Your family</h2>' +
        '<p class="hint">Age sets each person\'s share: under 4 = 0.6, ages 4–8 = 0.7, ages 9–13 = 0.85, age 14 and up = 1.0 of an adult.</p>' +
        '<div class="fam-list">' +
          draft.map((p) => '<div class="fam-row" data-pid="' + esc(p.id) + '">' +
            '<input data-fam="name" type="text" maxlength="24" value="' + esc(p.name) + '" placeholder="Name" aria-label="Name">' +
            '<input data-fam="age" type="number" min="0" max="120" inputmode="numeric" value="' + esc(p.age) + '" placeholder="Age" aria-label="Age">' +
            '<button type="button" class="mini ghost danger" data-action="famRemove" data-pid="' + esc(p.id) + '" aria-label="Remove person">' + ICON.trash + '</button>' +
          '</div>').join('') +
        '</div>' +
        '<button type="button" class="link" data-action="famAdd">+ Add a person</button>' +
        '<div class="sheet-actions">' +
          '<button type="button" class="btn ghost" data-action="closeSheet">Cancel</button>' +
          '<button type="submit" class="btn primary">Save family</button>' +
        '</div>' +
      '</form>' +
    '</div>';
  }

  function closeSheet() {
    ui.sheet = null;
    renderSheet();
  }

  function captureSheetForm() {
    const s = ui.sheet;
    if (!s) return;
    const form = $('#itemForm');
    if (form) {
      const fd = new FormData(form);
      s.name = String(fd.get('name') || '');
      s.qty = String(fd.get('qty') == null ? '' : fd.get('qty'));
      s.unit = String(fd.get('unit') || s.unit);
    }
    const famForm = $('#familyForm');
    if (famForm) {
      s.draft = $$('.fam-row', famForm).map((row) => ({
        id: row.dataset.pid || uid(),
        name: (row.querySelector('[data-fam="name"]') || {}).value || '',
        age: (row.querySelector('[data-fam="age"]') || {}).value || ''
      }));
    }
  }

  /* --------------------------------------------------------------- main render */

  function updateBadge() {
    const dot = $('#foodDot');
    if (!dot) return;
    const n = state.inventory.filter((e) => e.qty <= 0).length;
    dot.hidden = n === 0;
  }

  function render() {
    const view = $('#view');
    let html = '';
    if (ui.tab === 'home') html = renderHome();
    else if (ui.tab === 'food') html = renderFood();
    else if (ui.tab === 'plans') html = renderPlans();
    else html = renderLists();
    view.innerHTML = html;
    $$('.tab').forEach((b) => {
      const on = b.dataset.tab === ui.tab;
      b.classList.toggle('active', on);
      if (on) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current');
    });
    const sub = $('#brandSub');
    if (sub) {
      sub.textContent = ui.tab === 'home' ? 'Food, water and checklists'
        : ui.tab === 'food' ? 'Food and water on hand'
        : ui.tab === 'plans' ? 'What your family needs'
        : 'First aid, bug-out, car and work';
    }
    updateBadge();
  }

  function switchTab(tab) {
    if (ui.tab === tab) { window.scrollTo({ top: 0, behavior: 'smooth' }); return; }
    ui.tab = tab;
    render();
    window.scrollTo(0, 0);
  }

  let toastTimer = null;
  function toast(msg) {
    const el = $('#toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
  }

  /* ----------------------------------------------------------------- submits */

  function submitItemForm(form) {
    const s = ui.sheet;
    if (!s || s.mode !== 'item') return;
    const fd = new FormData(form);
    const name = String(fd.get('name') || '').trim().replace(/\s+/g, ' ');
    const qty = Number(fd.get('qty'));
    const unit = String(fd.get('unit') || '');
    const kind = KINDS[s.kind] ? s.kind : 'food';

    if (!name) {
      toast('Enter a name for the item.');
      const inp = form.querySelector('input[name="name"]');
      if (inp) inp.focus();
      return;
    }
    if (!isFinite(qty) || qty < 0 || s.editId == null && qty <= 0) {
      toast('Enter an amount of 1 or more.');
      const inp = form.querySelector('input[name="qty"]');
      if (inp) inp.focus();
      return;
    }
    if (!D.UNITS[unit]) { toast('Pick a unit.'); return; }
    if (allowedUnits(kind).indexOf(unit) === -1) {
      toast(kind === 'water' ? 'Use a volume unit for water (fl oz or gallons).' : 'Pick a unit from the list.');
      return;
    }

    if (s.editId) {
      const e = state.inventory.find((x) => x.id === s.editId);
      if (e) {
        const wasEmpty = e.qty <= 0;
        e.name = name;
        e.kind = kind;
        e.unit = unit;
        e.qty = round2(qty);
        if (e.qty > 0 && (e.lastQty == null || e.lastQty < e.qty || wasEmpty)) e.lastQty = e.qty;
      }
      toast('Item updated.');
    } else {
      state.inventory.push({ id: uid(), name, kind, qty: round2(qty), unit, lastQty: round2(qty), addedAt: Date.now() });
      toast('Added ' + name + ': ' + fmt(qty, 2) + ' ' + unitLabel(unit, qty) + '.');
    }
    save();
    closeSheet();
    render();
  }

  function submitCustomForm(form) {
    const s = ui.sheet;
    if (!s || s.mode !== 'custom') return;
    const name = String(new FormData(form).get('name') || '').trim().replace(/\s+/g, ' ');
    if (!name) { toast('Enter a name for the item.'); return; }
    const st = state.lists[s.list];
    if (st) st.custom.push({ id: 'c_' + uid(), name });
    save();
    closeSheet();
    render();
    toast('Added "' + name + '".');
  }

  function submitFamilyForm(form) {
    const s = ui.sheet;
    if (!s || s.mode !== 'family') return;
    const rows = $$('.fam-row', form).map((row) => {
      const name = String((row.querySelector('[data-fam="name"]') || {}).value || '').trim();
      const ageRaw = String((row.querySelector('[data-fam="age"]') || {}).value || '').trim();
      let age = ageRaw === '' ? null : Number(ageRaw);
      if (age !== null && (!isFinite(age) || age < 0 || age > 120)) age = null;
      return { id: row.dataset.pid || uid(), name: name || 'Person', age };
    });
    if (!rows.length) { toast('Keep at least one person.'); return; }
    state.family = rows;
    save();
    closeSheet();
    render();
    toast('Family updated.');
  }

  /* ------------------------------------------------------------------ events */

  document.addEventListener('click', (e) => {
    const tabBtn = e.target.closest('.tab');
    if (tabBtn) { switchTab(tabBtn.dataset.tab); return; }

    const el = e.target.closest('[data-action]');
    if (!el) return;
    const a = el.dataset.action;

    switch (a) {
      case 'backdrop':
        if (e.target === el) closeSheet();
        return;
      case 'closeSheet':
        closeSheet();
        return;
      case 'sheetKind': {
        captureSheetForm();
        if (!ui.sheet) return;
        ui.sheet.kind = KINDS[el.dataset.kind] ? el.dataset.kind : 'food';
        if (allowedUnits(ui.sheet.kind).indexOf(ui.sheet.unit) === -1) {
          ui.sheet.unit = KINDS[ui.sheet.kind].unit;
        }
        renderSheet();
        return;
      }
      case 'preset': {
        if (!ui.sheet) return;
        const arr = presetsFor(ui.sheet.kind);
        const p = arr[Number(el.dataset.i)];
        if (!p) return;
        const form = $('#itemForm');
        if (form) {
          form.elements.qty.value = p.qty;
          form.elements.unit.value = p.unit;
        }
        ui.sheet.qty = String(p.qty);
        ui.sheet.unit = p.unit;
        return;
      }
      case 'openAdd': {
        const k = KINDS[ui.foodFilter] ? ui.foodFilter : 'food';
        openItemSheet({ kind: k, name: '', qty: 1, unit: KINDS[k].unit });
        return;
      }
      case 'addSame':
        openItemSheet({
          kind: el.dataset.kind,
          name: el.dataset.name,
          qty: 1,
          unit: el.dataset.kind === 'water' || el.dataset.kind === 'drink' ? 'floz' : 'oz'
        });
        return;
      case 'exportData':
        exportData();
        return;
      case 'importData': {
        const inp = $('#importFile');
        if (inp) { inp.value = ''; inp.click(); }
        return;
      }
      case 'dec': {
        const it = state.inventory.find((x) => x.id === el.dataset.id);
        if (!it) return;
        it.qty = Math.max(0, round2(it.qty - 1));
        save();
        if (it.qty <= 0) toast(it.name + ' is used up. Marked to restock.');
        else toast(it.name + ': ' + fmt(it.qty, 2) + ' ' + unitLabel(it.unit, it.qty) + ' left.');
        render();
        return;
      }
      case 'inc': {
        const it = state.inventory.find((x) => x.id === el.dataset.id);
        if (!it) return;
        it.qty = round2(it.qty + 1);
        if (it.qty > (it.lastQty || 0)) it.lastQty = it.qty;
        save();
        render();
        return;
      }
      case 'restock': {
        const it = state.inventory.find((x) => x.id === el.dataset.id);
        if (!it) return;
        it.qty = it.lastQty > 0 ? it.lastQty : 1;
        save();
        toast(it.name + ' restocked: ' + fmt(it.qty, 2) + ' ' + unitLabel(it.unit, it.qty) + '.');
        render();
        return;
      }
      case 'edit': {
        const it = state.inventory.find((x) => x.id === el.dataset.id);
        if (!it) return;
        openItemSheet({ editId: it.id, kind: it.kind, name: it.name, qty: it.qty, unit: it.unit });
        return;
      }
      case 'del': {
        const it = state.inventory.find((x) => x.id === el.dataset.id);
        if (!it) return;
        if (it.qty > 0 && !window.confirm('Delete "' + it.name + '" (' + entryLabel(it) + ')?')) return;
        state.inventory = state.inventory.filter((x) => x.id !== it.id);
        save();
        toast(it.name + ' removed.');
        render();
        return;
      }
      case 'homeTarget':
        state.homeTarget = el.dataset.id;
        save();
        render();
        return;
      case 'planTarget':
        state.planTarget = el.dataset.id;
        save();
        render();
        return;
      case 'foodFilter':
        ui.foodFilter = el.dataset.value;
        render();
        return;
      case 'goFood':
        switchTab('food');
        return;
      case 'goLists':
        switchTab('lists');
        return;
      case 'goList':
        ui.listKey = el.dataset.key;
        switchTab('lists');
        return;
      case 'listKey':
        ui.listKey = el.dataset.key;
        render();
        window.scrollTo(0, 0);
        return;
      case 'toggleCheck': {
        const st = state.lists[el.dataset.key];
        if (!st) return;
        if (st.checks[el.dataset.id]) delete st.checks[el.dataset.id];
        else st.checks[el.dataset.id] = true;
        save();
        render();
        return;
      }
      case 'faDec':
      case 'faInc': {
        const st = state.lists[el.dataset.key];
        if (!st) return;
        const cur = Math.max(0, Math.floor(Number(st.checks[el.dataset.id]) || 0));
        st.checks[el.dataset.id] = a === 'faInc' ? Math.min(9999, cur + 1) : Math.max(0, cur - 1);
        save();
        render();
        return;
      }
      case 'openCustom':
        ui.sheet = { mode: 'custom', list: ui.listKey, name: '', focusName: true };
        renderSheet();
        return;
      case 'delCustom': {
        const st = state.lists[el.dataset.key];
        if (!st) return;
        st.custom = st.custom.filter((c) => c.id !== el.dataset.id);
        delete st.checks[el.dataset.id];
        save();
        render();
        return;
      }
      case 'editFamily':
        ui.sheet = { mode: 'family', draft: state.family.map((p) => ({ ...p })) };
        renderSheet();
        return;
      case 'famAdd':
        captureSheetForm();
        if (!ui.sheet) return;
        ui.sheet.draft.push({ id: uid(), name: '', age: '' });
        renderSheet();
        return;
      case 'famRemove':
        captureSheetForm();
        if (!ui.sheet) return;
        if (ui.sheet.draft.length <= 1) { toast('Keep at least one person.'); return; }
        ui.sheet.draft = ui.sheet.draft.filter((p) => p.id !== el.dataset.pid);
        renderSheet();
        return;
      default:
        return;
    }
  });

  document.addEventListener('submit', (e) => {
    if (e.target.id === 'itemForm') { e.preventDefault(); submitItemForm(e.target); }
    else if (e.target.id === 'customForm') { e.preventDefault(); submitCustomForm(e.target); }
    else if (e.target.id === 'familyForm') { e.preventDefault(); submitFamilyForm(e.target); }
  });

  document.addEventListener('input', (e) => {
    const t = e.target;
    const s = ui.sheet;
    if (!s) return;
    if (t.closest && t.closest('#itemForm')) {
      if (t.name === 'name') s.name = t.value;
      else if (t.name === 'qty') s.qty = t.value;
      else if (t.name === 'unit') s.unit = t.value;
    } else if (t.closest && t.closest('#customForm') && t.name === 'name') {
      s.name = t.value;
    }
  });

  document.addEventListener('change', (e) => {
    const t = e.target;
    if (t.id === 'importFile') {
      handleImportFile(t.files && t.files[0]);
      t.value = '';
      return;
    }
    if (t.dataset && t.dataset.action === 'faSet') {
      const st = state.lists[t.dataset.key];
      if (!st) return;
      let v = Math.floor(Number(t.value));
      if (!isFinite(v) || v < 0) v = 0;
      st.checks[t.dataset.id] = Math.min(9999, v);
      save();
      render();
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && ui.sheet) closeSheet();
  });

  /* ---------------------------------------------------------- backup / restore */

  function downloadFile(blob, fileName) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = fileName;
    a.rel = 'noopener';
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
  }

  function exportData() {
    const payload = {
      app: 'BePREPared',
      format: 1,
      exportedAt: new Date().toISOString(),
      data: state
    };
    const json = JSON.stringify(payload, null, 2);
    const stamp = new Date().toISOString().slice(0, 10);
    const fileName = 'BePREPared-backup-' + stamp + '.json';
    const blob = new Blob([json], { type: 'application/json' });
    let file = null;
    try { file = new File([blob], fileName, { type: 'application/json' }); } catch (e) { file = null; }
    let canShare = false;
    try { canShare = !!(file && navigator.canShare && navigator.canShare({ files: [file] })); } catch (e) { canShare = false; }
    if (canShare) {
      navigator.share({ files: [file], title: 'BePREPared backup' })
        .then(() => toast('Backup shared.'))
        .catch((err) => {
          if (err && err.name === 'AbortError') return;
          downloadFile(blob, fileName);
          toast('Backup saved: ' + fileName);
        });
      return;
    }
    downloadFile(blob, fileName);
    toast('Backup saved: ' + fileName);
  }

  function countChecklistMarks(s) {
    let n = 0;
    Object.keys(s.lists).forEach((k) => {
      const c = s.lists[k].checks || {};
      Object.keys(c).forEach((id) => { if (c[id]) n++; });
    });
    return n;
  }

  function handleImportFile(file) {
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) { toast('That file is too big to be a BePREPared backup.'); return; }
    const reader = new FileReader();
    reader.onerror = () => toast('Could not read the file.');
    reader.onload = () => {
      let parsed = null;
      try { parsed = JSON.parse(String(reader.result)); } catch (e) { parsed = null; }
      const raw = parsed && typeof parsed === 'object' && parsed.app === 'BePREPared' && parsed.data && typeof parsed.data === 'object'
        ? parsed.data
        : parsed;
      const looksLikeBackup = raw && typeof raw === 'object' && !Array.isArray(raw) &&
        (Array.isArray(raw.inventory) || Array.isArray(raw.family) || (raw.lists && typeof raw.lists === 'object'));
      if (!looksLikeBackup) { toast('That file is not a BePREPared backup.'); return; }
      const res = sanitizeState(raw);
      const s = res.state;
      const msg = 'Import this backup?\n\n' +
        'Family: ' + s.family.length + ' ' + (s.family.length === 1 ? 'person' : 'people') + '\n' +
        'Supplies: ' + s.inventory.length + ' ' + (s.inventory.length === 1 ? 'item' : 'items') + '\n' +
        'Checklist marks: ' + countChecklistMarks(s) + '\n\n' +
        'The data now on this phone will be replaced.' +
        (parsed && parsed.exportedAt ? '\nBackup date: ' + String(parsed.exportedAt).slice(0, 10) : '');
      if (!window.confirm(msg)) { toast('Import cancelled. Nothing changed.'); return; }
      state = s;
      save();
      ui.sheet = null;
      renderSheet();
      render();
      toast('Backup loaded: ' + s.inventory.length + ' ' + (s.inventory.length === 1 ? 'item' : 'items') + ', ' +
        s.family.length + ' ' + (s.family.length === 1 ? 'person' : 'people') + '.' +
        (res.skipped ? ' ' + res.skipped + ' bad entries skipped.' : ''));
    };
    reader.readAsText(file);
  }

  /* -------------------------------------------------------------------- init */

  render();

  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    window.addEventListener('load', () => {
      navigator.serviceWorker.register('./sw.js').catch(() => { /* offline caching not available */ });
    });
  }
})();
