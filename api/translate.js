// POST /api/translate {text, target} → {text} translated from English by Sarvam AI.
import { body, send, limited, translate, translateLLM } from './_lib.js';

const CODES = new Set(['ta-IN', 'hi-IN', 'te-IN', 'ml-IN', 'kn-IN', 'bn-IN', 'mr-IN', 'gu-IN', 'pa-IN', 'od-IN']);

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  if (limited(req, 'translate', 30)) return send(res, 429, { error: 'Too many requests. Please wait a moment.' });
  const b = await body(req);
  const text = String(b.text || '').trim();
  if (!text || !CODES.has(b.target)) return send(res, 400, { error: 'Need text and a supported target language.' });
  try { return send(res, 200, { text: await translate(text, b.target) }) }
  catch (e) {
    console.error('[translate]', e.message);
    try { return send(res, 200, { text: (await translateLLM([text], b.target))[0] }) }
    catch (e2) { console.error('[translate llm]', e2.message); return send(res, 502, { error: 'Translation is not available right now.' }) }
  }
}
