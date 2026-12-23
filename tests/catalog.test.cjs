// The catalogue, the body map and the media list fit together. Run: node --test tests/catalog.test.cjs
const test = require('node:test'), assert = require('node:assert'), vm = require('vm'), fs = require('fs'), path = require('path');
const ROOT = path.join(__dirname, '..'), c = vm.createContext({}), $ = s => vm.runInContext(s, c);
for (const f of ['lib.js', 'exercises.js', 'anatomy.js', 'media.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, f), 'utf8'), c);
const files = fs.readdirSync(path.join(ROOT, 'media')), plain = x => JSON.parse(JSON.stringify(x));
test('ids, aliases, alternatives, muscles and media are all valid', () => { c.files = files; assert.deepEqual(plain($('checkCatalog(MEDIA, files)')), []); });
test('each mapped group has at least five distinct primary exercises', () => {
  for (const muscle of Object.keys(plain($('BODY')))) {
    const choices = plain($('CATALOG')).filter(x=>x.primary.includes(muscle));
    assert.ok(new Set(choices.map(x=>x.id)).size >= 5, muscle);
    assert.ok(choices.every(x=>x.alt.length && x.steps.length===3), muscle);
  }
});
test('the check finds what it should', () => {
  $(`CATALOG[0].alt.push('nope'); CATALOG[1].primary.push('gills'); CATALOG.push({ ...CATALOG[3] }); CATALOG[4].also.push('rdl')`);
  const bad = plain($(`checkCatalog({ ghost: { views: [{ video: 'x.mp4', poster: 'x.webp' }] } }, [])`)).join('\n');
  for (const w of ['broken alternative nope', 'unknown muscle gills', 'used twice', '"rdl" names both', 'unknown exercise ghost', 'missing file x.mp4']) assert.ok(bad.includes(w), w);
});
test('every muscle can be tapped on the map', () => { for (const [m, b] of Object.entries(plain($('BODY')))) for (const s of b[1].split(' ')) assert.ok($(`ANATOMY.${s}.parts['${m}']`), `${m} ${s}`); });
test('names already in people\'s logs find their entry, without guessing', () => {
  const id = n => $(`catOf(${JSON.stringify(n)})?.id`);
  assert.equal(id('Tricep pushdown'), 'triceps-pushdown'); assert.equal(id('squat'), 'barbell-back-squat'); assert.equal(id('Calf raise'), 'machine-standing-calf-raise');
  assert.equal(id('Leg Extension'), 'machine-leg-extension'); assert.equal(id('Bodyweight squat'), 'bodyweight-squat'); assert.equal(id('Mystery lift'), undefined);
});
test('ids never change: this list only grows', () => { const want = JSON.parse(fs.readFileSync(path.join(__dirname, 'ids.json'))); for (const [id, name] of Object.entries(want)) assert.equal($(`CAT_ID.get(${JSON.stringify(id)})?.name`), name); });
test('weekly sets still count one muscle group per exercise', () => { const G = ['chest', 'back', 'shoulders', 'biceps', 'triceps', 'forearms', 'quads', 'hamstrings', 'glutes', 'calves', 'abs', 'lower back', 'shins', 'serratus', 'abductors', 'adductors', 'obliques']; for (const x of plain($('LIB'))) assert.ok(G.includes(x.m), x.name); });
test('the media list matches the files on disk', () => {
  const man = JSON.parse(fs.readFileSync(path.join(ROOT, 'media/manifest.json'))), { createHash } = require('crypto');
  for (const L of Object.values(man.exercises)) for (const v of L) { const b = fs.readFileSync(path.join(ROOT, 'media', v.video)); assert.equal(b.length, v.bytes); assert.equal(createHash('sha256').update(b).digest('hex'), v.sha256); }
});
