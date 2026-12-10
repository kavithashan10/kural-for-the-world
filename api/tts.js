// POST /api/tts {text, lang} → {audio: base64 WAV} spoken by Sarvam AI.
import { body, send, limited, speak } from './_lib.js';

const CODES = new Set(['ta-IN', 'en-IN', 'hi-IN', 'te-IN', 'ml-IN', 'kn-IN', 'bn-IN', 'mr-IN', 'gu-IN', 'pa-IN', 'od-IN']);

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  if (limited(req, 'tts', 30)) return send(res, 429, { error: 'Too many requests. Please wait a moment.' });
  const b = await body(req);
  const text = String(b.text || '').trim();
  const lang = CODES.has(b.lang) ? b.lang : 'ta-IN';
  if (!text) return send(res, 400, { error: 'No text' });
  try { return send(res, 200, { audio: await speak(text, lang) }) }
  catch (e) { console.error('[tts]', e.message); return send(res, 502, { error: 'Voice is not available right now.' }) }
}
