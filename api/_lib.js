// Shared helpers for the Kural for the World API (Vercel Node functions).
// API keys are read from environment variables set in Vercel. They are never sent to the browser.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

let DATA;
export function data() {
  if (!DATA) DATA = JSON.parse(readFileSync(join(process.cwd(), 'kurals.json'), 'utf8'));
  return DATA;
}

const env = (k, d = '') => (process.env[k] || d).trim();
const list = (k, d) => env(k, d).split(',').map(s => s.trim()).filter(Boolean);
export const keys = () => ({ groq: !!env('GROQ_API_KEY'), gemini: !!env('GEMINI_API_KEY'), sarvam: !!env('SARVAM_API_KEY') });

// ---------- small helpers ----------
export async function body(req) {
  if (req.body && typeof req.body === 'object') return req.body;
  if (typeof req.body === 'string') { try { return JSON.parse(req.body) } catch { return {} } }
  let raw = ''; for await (const c of req) raw += c;
  try { return JSON.parse(raw || '{}') } catch { return {} }
}
export function send(res, status, obj) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store');
  res.end(JSON.stringify(obj));
}
const hits = new Map();
export function limited(req, name, perMinute) {
  const ip = String(req.headers['x-forwarded-for'] || req.socket?.remoteAddress || 'x').split(',')[0].trim();
  const k = name + ':' + ip, now = Date.now(), arr = (hits.get(k) || []).filter(t => now - t < 60000);
  arr.push(now); hits.set(k, arr);
  return arr.length > perMinute;
}
async function timed(url, opts, ms) {
  const ac = new AbortController(), t = setTimeout(() => ac.abort(), ms);
  try { return await fetch(url, { ...opts, signal: ac.signal }) } finally { clearTimeout(t) }
}
export function parseJSON(text) {
  const s = String(text || '').replace(/```(?:json)?/gi, '');
  const a = s.indexOf('{'), b = s.lastIndexOf('}');
  if (a < 0 || b <= a) throw new Error('no JSON in reply');
  return JSON.parse(s.slice(a, b + 1));
}

// ---------- language models: Groq first, Gemini as backup ----------
async function groq(prompt) {
  const key = env('GROQ_API_KEY'); if (!key) throw new Error('GROQ_API_KEY not set');
  let last;
  for (const model of list('GROQ_MODEL', 'openai/gpt-oss-120b,llama-3.3-70b-versatile,openai/gpt-oss-20b')) {
    const r = await timed('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST', headers: { Authorization: 'Bearer ' + key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model, temperature: 0.4, response_format: { type: 'json_object' },
        messages: [{ role: 'system', content: 'You reply with one JSON object only.' }, { role: 'user', content: prompt }] }),
    }, 12000);
    if (r.ok) { const j = await r.json(); return { json: parseJSON(j.choices?.[0]?.message?.content), provider: 'Groq', model } }
    last = new Error(`Groq ${model}: HTTP ${r.status} ${(await r.text()).slice(0, 200)}`);
    if (r.status === 401 || r.status === 403) break; // bad key: no point trying other models
  }
  throw last;
}
async function gemini(prompt) {
  const key = env('GEMINI_API_KEY'); if (!key) throw new Error('GEMINI_API_KEY not set');
  let last;
  for (const model of list('GEMINI_MODEL', 'gemini-flash-latest,gemini-2.5-flash,gemini-flash-lite-latest')) {
    const r = await timed(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
      method: 'POST', headers: { 'x-goog-api-key': key, 'Content-Type': 'application/json' },
      body: JSON.stringify({ contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: { temperature: 0.4, responseMimeType: 'application/json' } }),
    }, 15000);
    if (r.ok) { const j = await r.json(); return { json: parseJSON(j.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('')), provider: 'Gemini', model } }
    last = new Error(`Gemini ${model}: HTTP ${r.status} ${(await r.text()).slice(0, 200)}`);
    if (r.status === 401 || r.status === 403) break;
  }
  throw last;
}
export async function llm(prompt) {
  if (env('MOCK_AI')) return mockLLM(prompt);
  const errors = [];
  for (const fn of [groq, gemini]) {
    try { return await fn(prompt) } catch (e) { errors.push(e.message); console.error('[llm]', e.message) }
  }
  throw new Error('All AI providers failed: ' + errors.join(' | '));
}

// ---------- Sarvam AI: voice and translation ----------
const SARVAM = 'https://api.sarvam.ai';
async function sarvamPost(path, payload, ms = 20000) {
  const key = env('SARVAM_API_KEY'); if (!key) throw new Error('SARVAM_API_KEY not set');
  const isForm = payload instanceof FormData;
  const r = await timed(SARVAM + path, { method: 'POST', headers: { 'api-subscription-key': key, ...(isForm ? {} : { 'Content-Type': 'application/json' }) }, body: isForm ? payload : JSON.stringify(payload) }, ms);
  const text = await r.text();
  if (!r.ok) { const e = new Error(`Sarvam ${path}: HTTP ${r.status} ${text.slice(0, 300)}`); e.status = r.status; throw e }
  return JSON.parse(text);
}
export async function speak(text, lang) {
  if (env('MOCK_AI')) return 'UklGRiQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQAAAAA='; // silent wav
  const base = { text: text.slice(0, 2400), model: env('SARVAM_TTS_MODEL', 'bulbul:v3') };
  if (env('SARVAM_SPEAKER')) base.speaker = env('SARVAM_SPEAKER');
  let j;
  try { j = await sarvamPost('/text-to-speech', { ...base, target_language_code: lang }) }
  catch (e) { if (e.status !== 422 && e.status !== 400) throw e; j = await sarvamPost('/text-to-speech', { ...base, language_code: lang }) }
  const audio = j.audios?.[0] || j.audio;
  if (!audio) throw new Error('Sarvam returned no audio');
  return audio;
}
export async function transcribe(wavBuffer) {
  if (env('MOCK_AI')) return { text: 'My friend borrowed money and does not return it. What should I do?', language: 'en-IN' };
  const fd = new FormData();
  fd.append('file', new Blob([wavBuffer], { type: 'audio/wav' }), 'speech.wav');
  if (env('SARVAM_STT_MODEL')) fd.append('model', env('SARVAM_STT_MODEL'));
  const j = await sarvamPost('/speech-to-text', fd, 30000);
  return { text: j.transcript || '', language: j.language_code || '' };
}
export async function translate(text, target) {
  if (env('MOCK_AI')) return '[' + target + '] ' + text;
  const base = { input: text.slice(0, 1000), source_language_code: 'en-IN', target_language_code: target };
  if (env('SARVAM_TRANSLATE_MODEL')) base.model = env('SARVAM_TRANSLATE_MODEL');
  const j = await sarvamPost('/translate', base);
  return j.translated_text || '';
}

// ---------- translation fallback: the language model, when Sarvam is unavailable (e.g. out of credits) ----------
const LNAMES = { 'ta-IN': 'Tamil', 'hi-IN': 'Hindi', 'te-IN': 'Telugu', 'ml-IN': 'Malayalam', 'kn-IN': 'Kannada', 'bn-IN': 'Bengali', 'mr-IN': 'Marathi', 'gu-IN': 'Gujarati', 'pa-IN': 'Punjabi', 'od-IN': 'Odia' };
export async function translateLLM(texts, target) {
  const lang = LNAMES[target]; if (!lang) throw new Error('unsupported language');
  if (env('MOCK_AI')) return texts.map(x => '[' + target + '*] ' + x);
  const r = await llm(`Translate each English string in this JSON array into natural, simple ${lang} (in ${lang} script) for a mobile app about the Thirukkural.
Rules: keep placeholders like {n} {b} {p} {a} exactly; keep numbers; write the names Thiruvalluvar, Valluvar, Thirukkural and Kural in ${lang} script; the word "leaf" always means a palm-leaf manuscript page, so use the ${lang} word for a palm-leaf manuscript, never the word for a tree leaf; use only ${lang} script, never mix in another Indian script; keep emoji; do not add explanations.
Strings: ${JSON.stringify(texts)}
Reply with JSON only: {"t":[...same number of strings, same order...]}`);
  const out = r.json.t;
  if (!Array.isArray(out) || out.length !== texts.length) throw new Error('translation count mismatch');
  return out.map(x => String(x || ''));
}

// ---------- mock mode for local testing (MOCK_AI=1) ----------
function mockLLM(prompt) {
  const fail = env('MOCK_FAIL');
  if (fail === 'all') throw new Error('mock: all providers down');
  const provider = fail === 'groq' ? 'Gemini' : 'Groq';
  if (prompt.includes('"chapters"')) return { json: { chapters: [31, 16, 99], safety: false }, provider, model: 'mock' };
  if (fail === 'badnum') return { json: { primary: 4000, related: [2, 3] }, provider, model: 'mock' };
  return { json: { primary: 314, related: [301, 152, 9999], value: 'Restraint of anger (வெகுளாமை)', application: 'Mock interpretation: answering hurt with kindness ends the quarrel and leaves the other person ashamed of their act.', advice: 'Wait a day, then speak to them calmly and privately.', reflect: 'What would you gain from winning this argument?' }, provider, model: 'mock' };
}
