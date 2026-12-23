import {animated,mountMotion} from './motion.js';
const hasMotion=x=>animated(x.id)||Object.hasOwn(MEDIA,x.id);
// The exercise library: search, filters, muscle map, and the demonstration, technique and muscles of one exercise.
// app.js hands over what it owns (data, helpers); the workout log itself is only changed through ctx.add.
const FAV = 'easysport-favourites', RECENT = 'easysport-recent-exercises', STATE = 'easysport-library'; // on this device only, outside data and backups
const MEDIA_CACHE = 'easysport-media-v1', KEEP_MAX = 60e6; // demonstrations kept for offline: at most 60 MB
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
// the muscle groups of your own exercises, as regions of the map
const GROUP = { shins:['shins'], serratus:['serratus'], obliques:['obliques'], abductors:['abductors'], adductors:['adductors'], chest: ['chest'], back: ['lats', 'upper-back'], shoulders: ['delts-front', 'delts-side', 'delts-rear'], biceps: ['biceps'], triceps: ['triceps'], forearms: ['forearms'], quads: ['quads'],
  hamstrings: ['hamstrings'], glutes: ['glutes'], calves: ['calves'], abs: ['abs'], 'lower back': ['erectors'] };
const names = L => { const n = L.map((m, i) => i ? BODY[m][0].toLowerCase() : BODY[m][0]); return n.length > 1 ? `${n.slice(0, -1).join(', ')} and ${n.at(-1)}` : n[0] ?? ''; };

export function setupLibrary(ctx) {
  const { $, esc, icon, data, cap, plural, exTag, myName, logged, ownList, toast, save, render, show, go } = ctx;
  const S = Object.assign({ q: '', area: '', muscle: '', eq: '', motion:false, fav: false, gym: false, list: false, y: 0 }, (() => { try { return JSON.parse(sessionStorage.getItem(STATE)); } catch { return null; } })());
  let pick = null, xtab = 'tech', shown = null; // pick: {label, fn} while an exercise is being chosen for something
  const keep = () => sessionStorage.setItem(STATE, JSON.stringify(S));

  // ---------- one exercise: the catalogue entry under your own name for it, or one of your own
  const catalogOf = k => CAT_ID.get(data.exInfo?.[k]?.id) ?? catOf(k);
  function entry(k) {
    const c = catalogOf(k), t = exTag(k);
    if (c) return { ...c, k, eq: t.eq ?? c.eq, kind: t.kind, m: t.m ?? c.m, cue: t.cue ?? c.cue, cat: true };
    return { id: 'own:' + k, k, name: k, also: [], primary: GROUP[t.m] ?? [], supporting: [], eq: t.eq, kind: t.kind, m: t.m, cue: t.cue, alt: [], cat: false };
  }
  const gym = () => data.gym ?? null; // null: not set, everything counts as available
  const needs = x => [x.eq === 'bodyweight' || x.eq === 'other' ? null : x.eq, NEEDS[x.id]].filter(Boolean);
  const have = x => !gym() || needs(x).every(n => gym().includes(n));
  const eqText = x => x.eq === 'bodyweight' ? NEEDS[x.id] ? GEAR[NEEDS[x.id]] : 'No equipment' : x.eq ? cap(x.eq) : 'Equipment not set';
  const areaOf = x => Object.keys(AREAS).find(a => AREAS[a].includes(x.primary[0]));
  const words = x => fold([x.name, ...x.also, x.eq === 'bodyweight' ? 'bodyweight no equipment' : x.eq ?? '', eqText(x), x.m ?? '', ...x.primary.flatMap(m => [BODY[m][0], BODY[m][2]])].join(' '));
  function all() {
    const L = [], seen = new Set();
    for (const c of CATALOG) { const n = myName(c.name), k = n.toLowerCase(); if (!seen.has(k)) { seen.add(k); L.push({ ...entry(k), name: n }); } }
    for (const o of ownList()) if (!seen.has(o.k)) { seen.add(o.k); L.push({ ...entry(o.k), name: o.name }); }
    return L;
  }
  const favs = () => read(FAV, []), isFav = x => favs().includes(x.id);
  function toggleFav(x) { const L = favs(); localStorage.setItem(FAV, JSON.stringify(L.includes(x.id) ? L.filter(i => i !== x.id) : [x.id, ...L])); }

  // ---------- the body map
  // the stripes for supporting muscles are one pattern in index.html
  // roles: {muscle: 1 main | 2 supporting}; box: part of the picture to show
  const body = (side, roles, { box = `0 0 ${ANATOMY.w} ${ANATOMY.h}`, label, tap } = {}) => `<svg viewBox="${box}" data-side="${side}" ${label ? `role="img" aria-label="${esc(label)}"` : 'aria-hidden="true"'} preserveAspectRatio="xMidYMid ${tap || label ? 'meet' : 'slice'}">
    <image href="media/isaac-${side}.webp" width="${ANATOMY.w}" height="${ANATOMY.h}"/>${Object.entries(ANATOMY[side].parts).map(([m, d]) => roles[m] || tap ? `<path d="${d}" data-m="${m}" class="m${roles[m] ?? 0}"/>` : '').join('')}</svg>`;
  const rolesOf = x => Object.fromEntries([...x.supporting.map(m => [m, 2]), ...x.primary.map(m => [m, 1])]);
  const sideOf = x => x.primary.length && !BODY[x.primary[0]][1].startsWith('front') ? 'back' : 'front';
  const both = x => { const r = rolesOf(x), say = `Main: ${names(x.primary)}.${x.supporting.length ? ` Supporting: ${names(x.supporting)}.` : ''}`; return `<div class="bodies"><figure>${body('front', r, { label: `Front of the body. ${say}` })}</figure><figure>${body('back', r, { label: `Back of the body. ${say}` })}</figure></div>`; };
  const thumb = x => {
    const v = MEDIA[x.id]?.views[0];
    if (v) return `<span class="thumb"><img src="media/${v.poster}" alt="" loading="lazy" decoding="async" width="60" height="60"></span>`;
    if (!x.primary.length) return `<span class="thumb" style="display:grid;place-items:center;color:#A4ADBA">${icon('dumbbell')}</span>`;
    const m = x.primary[0], y = AREAS.legs.includes(m) ? (['calves', 'shins'].includes(m) ? 464 : 290) : ['abs', 'obliques', 'erectors', 'serratus'].includes(m) ? 145 : 70;
    return `<span class="thumb">${body(sideOf(x), rolesOf(x), { box: `58 ${y} 264 264` })}</span>`;
  };
  // the muscle under a finger, or the nearest one within about 22 px: narrow muscles are hard to hit
  function muscleAt(svg, e) {
    const pt = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse()), per = ANATOMY.h / svg.getBoundingClientRect().height, P = [...svg.querySelectorAll('[data-m]')];
    const at = (x, y) => P.find(p => p.isPointInFill(Object.assign(svg.createSVGPoint(), { x, y })))?.dataset.m;
    for (let r = 0; r <= 22 * per; r += 6) for (let i = 0; i < (r ? 16 : 1); i++) { const a = i / 16 * 2 * Math.PI, m = at(pt.x + r * Math.cos(a), pt.y + r * Math.sin(a)); if (m) return m; }
    return null;
  }

  // ---------- the list screen
  const EQ = [['none', 'No equipment'], ['dumbbell', 'Dumbbell'], ['barbell', 'Barbell'], ['cable', 'Cable'], ['machine', 'Machine']];
  const passes = (x, but = {}) => {
    const f = { ...S, ...but };
    if (f.q && !fold(f.q).split(' ').every(w => x.words.includes(w))) return false;
    if (f.area && !x.primary.some(m => AREAS[f.area].includes(m))) return false;
    if (f.muscle && !x.primary.includes(f.muscle) && !x.supporting.includes(f.muscle)) return false;
    if (f.eq === 'none' ? needs(x).length || x.eq !== 'bodyweight' : f.eq && x.eq !== f.eq) return false;
    return (!f.motion || hasMotion(x)) && (!f.fav || isFav(x)) && (!f.gym || have(x));
  };
  const primaryCounts = Object.fromEntries(Object.keys(BODY).map(m => [m, CATALOG.filter(x=>x.primary.includes(m)).length]));
  const filtered = () => !!(S.q || S.area || S.muscle || S.eq || S.motion || S.fav || S.gym);
  const row = x => `<div class="card exrow" style="padding-left:0"><button type="button" data-open="${esc(x.k)}">${thumb(x)}<span style="min-width:0"><b>${esc(x.name)}</b><span class="sub">${esc([eqText(x), x.primary.length ? names(x.primary) : x.m && cap(x.m)].filter(Boolean).join(' · '))}</span></span></button>
    <button type="button" class="iconbtn plain" data-fav="${esc(x.k)}" aria-pressed="${isFav(x)}" aria-label="Favourite: ${esc(x.name)}">${icon('bookmark', 22)}</button></div>`;
  const chip = (f, v, on, t) => `<button type="button" class="chip" data-f="${f}" data-v="${v}" aria-pressed="${on}">${t}</button>`;
  function list() {
    const L = all().map(x => ({ ...x, words: words(x) })), hit = L.filter(x => passes(x));
    $('libCount').textContent = `${CATALOG.length} exercises${L.length > CATALOG.length ? ` and ${L.length - CATALOG.length} of your own` : ''}`;
    if ($('lbOut').closest('[data-tab]').hidden) return;
    const left = [$('lbArea').scrollLeft, $('lbEq').scrollLeft];
    if (document.activeElement !== $('lbQ')) $('lbQ').value = S.q;
    $('lbArea').innerHTML = chip('area', '', !S.area, 'All') + ['legs', 'chest', 'back', 'shoulders', 'arms', 'core'].map(a => chip('area', a, S.area === a, cap(a))).join('');
    $('lbEq').innerHTML = chip('motion',1,!!S.motion,`Animated · ${CATALOG.filter(hasMotion).length}`) + chip('fav', 1, S.fav, 'Favourites') + chip('gym', 1, S.gym, 'At my gym') + EQ.map(([v, t]) => chip('eq', v, S.eq === v, t)).join('');
    [$('lbArea').scrollLeft, $('lbEq').scrollLeft] = left;
    const roles = S.muscle ? { [S.muscle]: 1 } : S.area ? Object.fromEntries(AREAS[S.area].map(m => [m, 1])) : {};
    if (!$('lbBody').firstChild) $('lbBody').innerHTML = ['front', 'back'].map(s => `<figure>${body(s, {}, { tap: true })}<figcaption>${cap(s)}</figcaption></figure>`).join('');
    for (const p of $('lbBody').querySelectorAll('[data-m]')) p.setAttribute('class', `m${roles[p.dataset.m] ?? 0}`);
    $('lbMap').classList.toggle('off', !!S.q);
    $('lbHint').textContent = S.muscle ? `${BODY[S.muscle][0]} selected. Tap again to clear.` : S.list ? 'Counts show primary exercises in the full library.' : 'Tap a muscle to see its exercises.';
    $('lbNames').hidden = !S.list; $('lbList').setAttribute('aria-expanded', S.list); $('lbList').textContent = S.list ? 'Hide list' : 'As a list';
    $('lbNames').innerHTML = Object.entries(BODY).map(([m, b]) => chip('muscle', m, S.muscle === m, b[0] + ' · ' + primaryCounts[m])).join('');
    $('lbCount').textContent = `${plural(hit.length, 'exercise')}${filtered() ? '' : ' in total'}`; $('lbClear').hidden = !filtered();
    $('pickBar').hidden = !pick; if (pick) $('pickText').textContent = pick.label;
    let html;
    if (!hit.length) {
      // which single filter is in the way
      const tries = [['motion','Animated',S.motion], ['gym', 'At my gym', S.gym], ['fav', 'Favourites', S.fav], ['eq', S.eq && EQ.find(e => e[0] === S.eq)[1], S.eq], ['muscle', S.muscle && BODY[S.muscle][0], S.muscle], ['area', cap(S.area || ' '), S.area]]
        .filter(([f, , on]) => on && L.some(x => passes(x, { [f]: f === 'gym' || f === 'fav' ? false : '' })));
      html = `<section><h2>No match</h2><p class="sub">${S.fav && !favs().length ? 'Tap the bookmark beside an exercise to keep it here.' : S.q ? `Nothing matches “${esc(S.q)}” with these filters.` : 'No exercise fits all of these filters together.'}</p>
        <div class="chips" style="margin-top:12px">${tries.map(([f, t]) => `<button type="button" class="chip" data-drop="${f}">Without “${esc(t)}”</button>`).join('')}<button type="button" class="chip" data-drop="all">Clear filters</button></div></section>`;
    } else if (S.muscle) {
      const [a, b] = [hit.filter(x => x.primary.includes(S.muscle)), hit.filter(x => !x.primary.includes(S.muscle))], n = BODY[S.muscle][0];
      html = (a.length ? `<h2 class="grp">Main target: ${n.toLowerCase()}</h2>${a.map(row).join('')}` : '') + (b.length ? `<h2 class="grp">${n} help${/s$/.test(n) ? '' : 's'}</h2>${b.map(row).join('')}` : '');
    } else {
      const rec = filtered() ? [] : read(RECENT, []).map(i => L.find(x => x.id === i)).filter(Boolean).slice(0, 4), own = hit.filter(x => !x.cat), vid = hit.filter(x => MEDIA[x.id]), rest = hit.filter(x => x.cat && !MEDIA[x.id]);
      html = (rec.length ? `<h2 class="grp">Recently opened</h2>${rec.map(row).join('')}<h2 class="grp">All exercises</h2>` : '') + [...vid, ...rest].map(row).join('') + (own.length ? `<h2 class="grp">Your own exercises</h2>${own.map(row).join('')}` : '');
    }
    $('lbOut').innerHTML = html;
  }
  const change = (f, v) => { S[f] = v; keep(); list(); };
  const clear = () => { Object.assign(S, { q: '', area: '', muscle: '', eq: '', motion:false, fav: false, gym: false }); $('lbQ').value = ''; keep(); list(); };
  function setFilter(f, v) {
    if (f === 'gym' && !S.gym && !gym()) return gymSheet(() => change('gym', true));
    if (f === 'motion' || f === 'fav' || f === 'gym') change(f, !S[f]);
    else if (f === 'area') { S.muscle = ''; change('area', S.area === v ? '' : v); }
    else if (f === 'muscle') { S.area = ''; change('muscle', S.muscle === v ? '' : v); }
    else change(f, S[f] === v ? '' : v);
  }
  for (const id of ['lbArea', 'lbEq', 'lbNames']) $(id).onclick = e => {
    const b = e.target.closest('[data-f]'); if (!b) return;
    const { f, v } = b.dataset; setFilter(f, v); $(id).querySelector(`[data-f="${f}"][data-v="${v}"]`)?.focus({ preventScroll: true });
  };
  $('lbBody').onclick = e => { const svg = e.target.closest('svg'), m = svg && muscleAt(svg, e); if (m) setFilter('muscle', m); };
  $('lbQ').oninput = e => change('q', e.target.value.trim());
  $('lbClear').onclick = () => { clear(); $('lbCount').scrollIntoView({ block: 'nearest' }); };
  $('lbList').onclick = () => change('list', !S.list);
  $('pickEnd').onclick = () => { const p = pick; pick = null; p?.back(); };
  $('lbOut').onclick = e => {
    const d = e.target.closest('[data-drop]')?.dataset.drop, f = e.target.closest('[data-fav]'), o = e.target.closest('[data-open]');
    if (d === 'all') clear(); else if (d) change(d, d === 'gym' || d === 'fav' ? false : '');
    if (f) { const x = entry(f.dataset.fav); toggleFav(x); if (S.fav) list(); else for (const b of $('lbOut').querySelectorAll('[data-fav]')) if (b.dataset.fav === x.k) b.setAttribute('aria-pressed', isFav(x)); }
    if (o) { S.y = scrollY; keep(); go(o.dataset.open); }
  };

  // ---------- what the gym has
  function gymSheet(then) {
    const on = new Set(gym() ?? Object.keys(GEAR));
    ctx.openSheet(`${ctx.sheetHead('What can you use?')}<p class="sub">The library and swaps then put what you have first. Exercises without equipment always count.</p>
      <div style="margin:12px 0">${Object.entries(GEAR).map(([k, t]) => `<label class="check"><input type="checkbox" value="${k}"${on.has(k) ? ' checked' : ''}>${t}</label>`).join('')}</div><button type="button" class="btn-block" data-s="ok">Save</button>`, {
      ok: () => { data.gym = [...$('sheetBody').querySelectorAll('input:checked')].map(i => i.value); ctx.closeSheet(); save(); render(); then?.(); } });
  }

  // ---------- demonstration player. Nothing is fetched before Play or the slider is used.
  const url = f => new URL(`media/${f}`, location.href).href;
  const kept = async v => !!(await caches?.open(MEDIA_CACHE).then(c => c.match(url(v.video))).catch(() => null));
  const keptSize = async () => { let n = 0, b = 0; try { const c = await caches.open(MEDIA_CACHE); for (const q of await c.keys()) { const r = await c.match(q); n++; b += (await r.blob()).size; } } catch {} return { n, b }; };
  async function keepOffline(ids) { // resolves to an error text, or ''
    const V = [...new Set(ids)].flatMap(i => MEDIA[i]?.views ?? []);
    try {
      const c = await caches.open(MEDIA_CACHE), todo = []; for (const v of V) if (!await c.match(url(v.video))) todo.push(v);
      const size = todo.reduce((a, v) => a + v.bytes, 0), { b } = await keptSize(), e = await navigator.storage?.estimate?.().catch(() => null);
      if (b + size > KEEP_MAX) return 'That would go over the 60 MB limit. Remove the kept ones in Settings first.';
      if (e?.quota && e.quota - e.usage < size * 3) return 'Not enough space on this device.';
      for (const v of todo) { const r = await fetch(url(v.video), { cache: 'no-cache' }); if (!r.ok) throw 0; const buf = await r.arrayBuffer(); if (buf.byteLength !== v.bytes) throw 0; await c.put(url(v.video), new Response(buf, { headers: { 'content-type': 'video/mp4' } })); }
      return '';
    } catch { return 'Could not download it. Check your connection and try again.'; }
  }
  let dispose, vid = null, seen = null, raf = 0;
  const clock = s => `0:${String(Math.floor(s)).padStart(2, '0')}`;
  function stop() { dispose?.(); dispose=null; cancelAnimationFrame(raf); seen?.disconnect(); if (vid) { vid.pause(); vid.removeAttribute('src'); vid.load(); vid = null; } }
  function viewer(x) {
    stop();
    const V = MEDIA[x.id]?.views;
    if (animated(x.id)) { dispose=mountMotion($('exView'),x); return; }
    if (!V) {
      $('exView').innerHTML = x.primary.length ? `<div class="stage map">${both(x)}</div>` : `<div class="stage map"><p class="sub" style="padding:0 40px;text-align:center">${esc(x.name)} is your own exercise. Set its muscle group under History, Your labels, to see it on the map.</p></div>`;
      return;
    }
    let v = V[0], rate = 1, frac = 0, wantPlay = false, failed = false;
    $('exView').innerHTML = `<div class="stage"><img id="vPoster" alt=""><video id="vVid" muted playsinline preload="none" hidden></video><p id="vMsg" class="vmsg" role="status" hidden></p></div>
      <div class="vctl"><div class="row"><input id="vSeek" type="range" min="0" max="1000" value="0" aria-label="Position in the movement"><span id="vTime" class="time"></span></div>
      <div class="row"><button id="vPlay" type="button" class="play" aria-label="Play">${icon('play', 22)}</button><button id="vAgain" type="button" class="iconbtn" aria-label="Start again">${icon('replay')}</button>
        ${V.length > 1 ? `<div id="vCam" class="seg" role="group" aria-label="Camera">${V.map((c, i) => `<button type="button" data-c="${i}">${c.label}</button>`).join('')}</div>` : '<span style="flex:1"></span>'}
        <button id="vRate" type="button" class="ghost round"></button></div></div>`;
    const el = $('vVid'); vid = el; el.muted = true; el.loop = !calm();
    const len = () => el.duration || v.seconds;
    const paint = () => {
      const t = el.hidden ? frac * len() : el.currentTime; $('vSeek').value = t / len() * 1000; $('vSeek').setAttribute('aria-valuetext', `${t.toFixed(1)} of ${len().toFixed(1)} seconds`); $('vTime').textContent = `${clock(t)} / ${clock(len())}`;
      const on = !el.paused && !el.ended; if (on !== (el.dataset.on === '1') || !$('vPlay').dataset.set) { el.dataset.on = on ? 1 : 0; $('vPlay').dataset.set = 1; $('vPlay').innerHTML = icon(on ? 'pause' : 'play', 22); $('vPlay').setAttribute('aria-label', on ? 'Pause' : 'Play'); }
    };
    const tick = () => { if (vid !== el) return; paint(); if (!el.paused) raf = requestAnimationFrame(tick); };
    const camera = () => {
      $('vPoster').src = `media/${v.poster}`; $('vPoster').alt = `${x.name}, ${v.label.toLowerCase()} view. Main muscles: ${names(x.primary).toLowerCase()}.`;
      for (const b of $('vCam')?.children ?? []) b.setAttribute('aria-pressed', V[b.dataset.c] === v);
    };
    const load = () => { // resolves once the clip can be shown
      if (el.src && !failed) return Promise.resolve();
      failed = false; $('vMsg').hidden = true; el.preload = 'auto'; el.src = `media/${v.video}`; el.load();
      return new Promise((ok, no) => {
        el.onloadeddata = () => { el.playbackRate = rate; if (frac) el.currentTime = frac * el.duration; el.hidden = false; ok(); };
        el.onerror = () => { if (vid !== el || !el.getAttribute('src')) return; failed = true; el.hidden = true; $('vMsg').innerHTML = `${navigator.onLine === false ? 'You are offline and this clip isn\'t kept on the device.' : 'The clip could not be loaded.'} The picture and steps still work. <button type="button" id="vRetry">Try again</button>`; $('vMsg').hidden = false; $('vRetry').onclick = play; paint(); no(); };
      });
    };
    const play = () => { wantPlay = true; load().then(() => wantPlay && el.play()).catch(() => {}); };
    $('vPlay').onclick = () => { if (el.src && !el.paused) { wantPlay = false; el.pause(); } else { if (el.ended) el.currentTime = 0; play(); } };
    $('vAgain').onclick = () => { frac = 0; if (el.src && !failed) el.currentTime = 0; play(); };
    $('vSeek').oninput = e => { wantPlay = false; el.pause(); frac = e.target.value / 1000; load().then(() => { el.currentTime = Math.min(frac * el.duration, el.duration - .02); }).catch(() => {}); };
    const setRate = r => { rate = r; el.playbackRate = r; $('vRate').textContent = `${r === 1 ? 1 : '0.5'}×`; $('vRate').setAttribute('aria-label', `Speed ${r === 1 ? 'normal' : 'half'}. Tap to change`); };
    $('vRate').onclick = () => setRate(rate === 1 ? .5 : 1);
    if ($('vCam')) $('vCam').onclick = e => { const b = e.target.closest('[data-c]'); if (!b || V[b.dataset.c] === v) return; const on = !!el.src && !el.paused; frac = el.src && !failed ? el.currentTime / len() : frac; v = V[b.dataset.c]; el.pause(); el.hidden = true; el.removeAttribute('src'); camera(); if (on) play(); else if (frac) load().catch(() => {}); };
    el.onplay = () => { cancelAnimationFrame(raf); tick(); }; el.onpause = el.onended = el.onseeked = paint;
    setRate(1); camera(); paint();
    seen = new IntersectionObserver(([e]) => { if (!e.isIntersecting) el.pause(); }, { threshold: .15 }); seen.observe(el.parentElement);
  }
  document.addEventListener('visibilitychange', () => { if (document.hidden) vid?.pause(); });

  // ---------- the exercise screen
  // what to do instead: the listed alternatives, then others with the same target; what you have comes first
  function instead(x) {
    const L = all().filter(y => y.k !== x.k && y.kind && (x.alt.includes(y.id) || y.cat && x.primary[0] && y.primary[0] === x.primary[0] && y.pattern === x.pattern));
    return L.sort((a, b) => have(b) - have(a) || x.alt.includes(b.id) - x.alt.includes(a.id) || (x.alt.indexOf(a.id) - x.alt.indexOf(b.id))).slice(0, 4);
  }
  // your own exercise that is called like one in the catalogue
  const twin = x => x.cat ? null : CATALOG.find(c => [c.name, ...c.also].some(n => fold(n).replace(/s\b/g, '') === fold(x.k).replace(/s\b/g, '')));
  const relatedRow = y => `<div class="exrow"><button type="button" data-x="open" data-v="${esc(y.k)}" style="padding:4px 0">${thumb(y)}<span style="min-width:0"><b>${esc(y.name)}</b><span class="sub">${esc(eqText(y))}${gym() && !have(y) ? ', not on your list' : ''}</span></span></button></div>`;
  function detail(k, name, done) {
    const x = { ...entry(k), name }, fresh = shown !== k; // done: sessions logged
    if ($('exView').closest('[data-tab]').hidden) return;
    $('exMeta').textContent = [x.m && cap(x.m), eqText(x), x.level && LEVELS[x.level]].filter(Boolean).join(' · ');
    $('exFav').innerHTML = icon('bookmark', 26); $('exFav').setAttribute('aria-pressed', isFav(x)); $('exFav').setAttribute('aria-label', `Favourite: ${name}`);
    $('exFav').onclick = () => { toggleFav(x); $('exFav').setAttribute('aria-pressed', isFav(x)); };
    if (fresh) {
      shown = k; viewer(x);
      localStorage.setItem(RECENT, JSON.stringify([x.id, ...read(RECENT, []).filter(i => i !== x.id)].slice(0, 12)));
    }
    $('exLegend').innerHTML = (x.primary.length ? `<span><i class="dotm"></i><span><b>Main:</b> ${esc(names(x.primary))}</span></span>` : '') + (x.supporting.length ? `<span><i class="dotm s"></i><span><b>Supporting:</b> ${esc(names(x.supporting))}</span></span>` : '');
    tabs();
    const T = twin(x), alt = instead(x), V = MEDIA[x.id]?.views, src = x.cat ? x.refs.map(r => SOURCES[r]) : [];
    const more = x.cat ? all().filter(y=>y.cat && y.id!==x.id && y.primary.includes(x.primary[0]) && !alt.some(a=>a.id===y.id))
      .sort((a,b)=>have(b)-have(a) || Number(b.pattern===x.pattern)-Number(a.pattern===x.pattern)) : [];
    if (fresh || !$('xp-tech').contains(document.activeElement)) {
      $('xp-tech').innerHTML = `${T ? `<section class="tip" style="margin:0 0 12px">Is this the same as ${esc(T.name)}? Linking adds its technique and muscles. Your history and name stay.<div class="row"><button type="button" class="btn-sm" data-x="link" data-v="${T.id}">Yes, link it</button></div></section>` : ''}
        <section>${x.cue ? `<p class="cue">${esc(x.cue)}</p>` : '<p class="sub">No technique notes for your own exercises.</p>'}${x.setup ? `<h2 class="grp">Set up</h2><p>${esc(x.setup)}</p><h2 class="grp" style="margin-bottom:0">Steps</h2><ol class="nums">${x.steps.map(s => `<li><span>${esc(s)}</span></li>`).join('')}</ol>` : ''}</section>
        ${x.mistakes ? `<section><h2 style="font-size:17px;margin-bottom:4px">Common mistakes</h2><ul class="dash">${x.mistakes.map(s => `<li>${icon('x', 16)}<span>${esc(s)}</span></li>`).join('')}</ul></section>` : ''}
        ${alt.length ? `<section><h2 style="font-size:17px">Do this instead</h2>${alt.map(relatedRow).join('')}</section>` : ''}
        ${more.length ? `<section><details id="moreMoves"><summary style="cursor:pointer;padding:12px 0">More for ${esc(BODY[x.primary[0]][0].toLowerCase())} · ${more.length}</summary>${more.map(relatedRow).join('')}</details></section>` : ''}
        ${V ? `<section><p id="keepText" class="sub">The demonstration plays when you tap Play (${(V.reduce((a, v) => a + v.bytes, 0) / 1e6).toFixed(1)} MB).</p><button type="button" class="ghost btn-block" data-x="keep" style="margin-top:8px">Keep for offline</button></section>` : ''}
        ${x.cat ? `<section><details class="src"><summary class="sub" style="min-height:44px;padding:11px 0;cursor:pointer">About this guide</summary><p class="sub">Written from common coaching knowledge. A qualified coach has not reviewed it yet. Stop if something hurts.</p>${src.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`).join('<br>')}</details></section>` : ''}`;
      if (V) Promise.all(V.map(kept)).then(a => { const b = $('xp-tech').querySelector('[data-x=keep]'); if (b && a.every(Boolean)) { b.textContent = 'Kept for offline. Remove'; b.dataset.x = 'drop'; } });
      $('xp-mus').innerHTML = `<section>${x.primary.length ? `${hasMotion(x) ? both(x) : ''}<ul style="margin-top:${hasMotion(x) ? 16 : 0}px">${[...x.primary.map(m => [m, 1]), ...x.supporting.map(m => [m, 2])].map(([m, r]) => `<li><span class="row"><i class="dotm${r === 2 ? ' s' : ''}"></i><b>${BODY[m][0]}</b></span><span class="sub">${r === 1 ? 'Main' : 'Supporting'}</span></li>`).join('')}</ul>
        <p class="sub" style="margin-top:12px">What usually works in this exercise. It isn't a measurement of you.${x.m ? ` In your weekly sets it counts once, as ${esc(x.m)}.` : ''}</p>` : '<p class="sub">Set a muscle group under History, Your labels.</p>'}</section>`;
    }
    const busy = pick ? `Use for ${pick.short}` : ctx.inToday(k) ? 'Open in workout' : 'Add to workout';
    $('exAdd').textContent = busy; $('exAdd').onclick = () => { if (pick) { const p = pick; pick = null; p.fn(name); } else ctx.add(k, name); };
    $('exRecentCard').hidden = !done;
  }
  const tabs = () => { for (const b of $('exTabs').children) { const on = b.dataset.xt === xtab; b.setAttribute('aria-selected', on); b.tabIndex = on ? 0 : -1; $('xp-' + b.dataset.xt).hidden = !on; } };
  $('exTabs').onclick = e => { const b = e.target.closest('[data-xt]'); if (b) { xtab = b.dataset.xt; tabs(); } };
  $('exTabs').onkeydown = e => { const L = ['tech', 'mus', 'hist'], i = L.indexOf(xtab), n = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: 2 }[e.key]; if (n === undefined) return; e.preventDefault(); xtab = L[(n + 3) % 3]; tabs(); $('xt-' + xtab).focus(); };
  $('xp-tech').onclick = async e => {
    const b = e.target.closest('[data-x]'); if (!b) return;
    const { x: act, v } = b.dataset;
    if (act === 'open') go(v);
    if (act === 'link') { ((data.exInfo ??= {})[shown] ??= {}).id = v; shown = null; save(); render(); toast('Linked'); }
    if (act === 'keep' || act === 'drop') {
      const id = entry(shown).id; b.disabled = true;
      if (act === 'drop') { const c = await caches.open(MEDIA_CACHE); for (const q of MEDIA[id].views) await c.delete(url(q.video)); b.textContent = 'Keep for offline'; b.dataset.x = 'keep'; }
      else { b.textContent = 'Downloading…'; const err = await keepOffline([id]); b.textContent = err ? 'Keep for offline' : 'Kept for offline. Remove'; if (err) toast(err); else b.dataset.x = 'drop'; }
      b.disabled = false;
    }
  };

  // ---------- Settings: kept demonstrations
  async function storage() {
    const { n, b } = await keptSize(), ids = data.templates.flatMap(p => p.ex).map(e => catalogOf(e.name.toLowerCase())?.id).filter(i => MEDIA[i]);
    $('medInfo').textContent = `${n ? `${plural(n, 'clip')} kept for offline, ${(b / 1e6).toFixed(1)} MB of 60 MB.` : 'No clips kept for offline.'} Pictures and technique always work offline.`;
    $('medClear').hidden = !n; $('medKeep').hidden = !ids.length; $('medGym').textContent = gym() ? `Equipment: ${Object.keys(GEAR).filter(k => gym().includes(k)).map(k => GEAR[k]).join(', ') || 'none'}` : 'Choose your equipment';
    $('medKeep').onclick = async () => { $('medKeep').disabled = true; const err = await keepOffline(ids); $('medKeep').disabled = false; toast(err || 'Kept for offline'); storage(); };
  }
  $('medClear').onclick = async () => { await caches.delete(MEDIA_CACHE); storage(); };
  $('medGym').onclick = () => gymSheet();

  return {
    list, detail, stop: () => { shown = null; stop(); }, storage, gymSheet, entry, have, names, thumb, eqText, all, words, instead, catalogOf,
    tab: t => { xtab = t; },
    open(p = null) { pick = p; show('library'); list(); if (p) scrollTo(0, 0); },
    back() { show('library'); list(); scrollTo(0, S.y); },
    get picking() { return !!pick; }, endPick() { pick = null; },
  };
}
