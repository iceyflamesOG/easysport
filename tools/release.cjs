// Writes the list of shell files, their hashes and the release number into sw.js.
// Run before every commit that changes a file of the app: node tools/release.cjs   (--check only compares, used by the tests)
const fs = require('fs'), path = require('path'), { createHash } = require('crypto');
const root = path.join(__dirname, '..'), sha = b => createHash('sha256').update(b).digest('hex').slice(0, 16);
const media = fs.existsSync(path.join(root, 'media')) ? fs.readdirSync(path.join(root, 'media')).filter(f => /\.(webp|jpg|json|png)$/.test(f)).map(f => 'media/' + f) : []; // posters, not videos
const files = [...fs.readdirSync(root).filter(f => /\.(html|css|js)$/.test(f) && f !== 'sw.js'), 'manifest.json', 'icon.png', ...media].sort();
const list = Object.fromEntries(files.map(f => [f, sha(fs.readFileSync(path.join(root, f)))]));
const old = fs.readFileSync(path.join(root, 'sw.js'), 'utf8'), body = old.replace(/\/\/ BEGIN RELEASE[\s\S]*?\/\/ END RELEASE\n/, '');
const block = `// BEGIN RELEASE\nconst VERSION = '${sha(JSON.stringify(list) + body)}';\nconst FILES = ${JSON.stringify(list, null, 2)};\n// END RELEASE\n`;
const next = old.replace(/\/\/ BEGIN RELEASE[\s\S]*?\/\/ END RELEASE\n/, () => block);
if (process.argv.includes('--check')) { if (next !== old) { console.log('sw.js is out of date: run node tools/release.cjs'); process.exit(1); } console.log('sw.js matches the files'); }
else { fs.writeFileSync(path.join(root, 'sw.js'), next); console.log(`${files.length} files, release ${sha(JSON.stringify(list) + body)}`); }
