// POST /api/translate-batch {texts:[...], target:"ta-IN"} → {texts:[...]} translated from English by Sarvam AI.
// Used to build the interface translations in i18n/*.json, and to translate several short texts at once.
import { body, send, limited, translate, translateLLM } from './_lib.js';

const CODES = new Set(['ta-IN', 'hi-IN', 'te-IN', 'ml-IN', 'kn-IN', 'bn-IN', 'mr-IN', 'gu-IN', 'pa-IN', 'od-IN']);

async function pool(items, n, fn) {
  const out = new Array(items.length); let i = 0;
  await Promise.all(Array.from({ length: Math.min(n, items.length) }, async () => { while (i < items.length) { const k = i++; out[k] = await fn(items[k], k) } }));
  return out;
}

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  if (limited(req, 'tbatch', 40)) return send(res, 429, { error: 'Too many requests. Please wait a moment.' });
  const b = await body(req);
  const texts = Array.isArray(b.texts) ? b.texts.slice(0, 80).map(t => String(t || '').slice(0, 900)) : [];
  if (!texts.length || !CODES.has(b.target)) return send(res, 400, { error: 'Need texts and a supported target language.' });
  // Pack short texts into newline-joined chunks (fewer calls); if a chunk comes back with a different line count, translate its items one by one.
  const chunks = []; let cur = [];
  texts.forEach((t, i) => { const len = cur.reduce((a, j) => a + texts[j].length + 1, 0); if (cur.length && len + t.length > 850) { chunks.push(cur); cur = [] } cur.push(i) });
  if (cur.length) chunks.push(cur);
  const out = new Array(texts.length).fill(null);
  let sarvamDown = false;
  try {
    await pool(chunks, 4, async idx => {
      if (idx.length > 1) {
        try {
          const lines = (await translate(idx.map(i => texts[i].replace(/\n/g, ' ')).join('\n'), b.target)).split('\n').map(s => s.trim()).filter(Boolean);
          if (lines.length === idx.length) { idx.forEach((i, k) => out[i] = lines[k]); return }
        } catch (e) { console.error('[tbatch chunk]', e.message); if (e.status === 402 || e.status === 403 || e.status === 429) sarvamDown = true }
        if (sarvamDown) return;
      }
      if (sarvamDown) return;
      await pool(idx, 3, async i => { if (sarvamDown) return; try { out[i] = await translate(texts[i], b.target) } catch (e) { out[i] = null; if (e.status === 402 || e.status === 403 || e.status === 429) sarvamDown = true } });
    });
    // Whatever Sarvam could not translate (for example when it is out of credits) goes to the language model.
    const miss = out.map((v, i) => v ? -1 : i).filter(i => i >= 0);
    for (let i = 0; i < miss.length; i += 40) {
      const part = miss.slice(i, i + 40);
      try { const tr = await translateLLM(part.map(k => texts[k]), b.target); part.forEach((k, j) => out[k] = tr[j] || null) } catch (e) { console.error('[tbatch llm]', e.message) }
    }
    return send(res, 200, { texts: out });
  } catch (e) {
    console.error('[tbatch]', e.message);
    return send(res, 502, { error: 'Translation is not available right now.' });
  }
}
