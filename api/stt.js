// POST /api/stt {audio: base64 WAV} → {text, language}, transcribed by Sarvam AI.
import { body, send, limited, transcribe } from './_lib.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return send(res, 405, { error: 'POST only' });
  if (limited(req, 'stt', 12)) return send(res, 429, { error: 'Too many recordings. Please wait a moment.' });
  const b = await body(req);
  const audio = Buffer.from(String(b.audio || ''), 'base64');
  if (audio.length < 1000) return send(res, 400, { error: 'Recording was empty.' });
  if (audio.length > 3_000_000) return send(res, 413, { error: 'Recording is too long. Please keep it under 30 seconds.' });
  try { return send(res, 200, await transcribe(audio)) }
  catch (e) { console.error('[stt]', e.message); return send(res, 502, { error: 'Could not understand the recording right now.' }) }
}
