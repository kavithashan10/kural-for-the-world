// Build interface translations from i18n/en.json using the app's own /api/translate-batch (Sarvam AI).
// Usage: node tools/build_i18n.mjs <base-url> <out-dir> [lang ...]   e.g. node tools/build_i18n.mjs https://kural-for-the-world.vercel.app i18n ta hi
import { readFileSync, writeFileSync, existsSync } from 'node:fs';
const [base, out = 'i18n', ...langs] = process.argv.slice(2);
const LANGS = langs.length ? langs : ['ta', 'hi', 'te', 'ml', 'kn', 'bn', 'mr', 'gu', 'pa', 'od'];
const en = JSON.parse(readFileSync('i18n/en.json', 'utf8'));
// Keep these exactly as written in every language.
const KEEP = { 'sub.source': null, 'stat.couplets': null };
const keys = Object.keys(en);
const sleep = ms => new Promise(r => setTimeout(r, ms));
for (const lang of LANGS) {
  const file = `${out}/${lang}.json`, prev = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
  const todo = keys.filter(k => !prev[k]);
  const res = { ...prev };
  for (let i = 0; i < todo.length; i += 40) {
    const part = todo.slice(i, i + 40);
    for (let attempt = 0; attempt < 4; attempt++) {
      const r = await fetch(base + '/api/translate-batch', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ texts: part.map(k => en[k]), target: lang + '-IN' }) });
      if (r.status === 429) { await sleep(15000); continue }
      const j = await r.json();
      if (!r.ok) { console.error(lang, 'error', r.status, j.error); await sleep(3000); continue }
      part.forEach((k, n) => { if (j.texts[n]) res[k] = j.texts[n] });
      break;
    }
    process.stdout.write(`${lang} ${Math.min(i + 40, todo.length)}/${todo.length}\r`);
  }
  writeFileSync(file, JSON.stringify(res, null, 0));
  console.log(`\n${lang}: ${Object.keys(res).length}/${keys.length} strings`);
}
