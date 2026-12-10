// GET /api/health → which keys are set (true/false only).
// GET /api/health?check=1 → also makes one tiny call to each provider and reports whether it worked (for demo-day checks).
import { send, keys, llm, speak, translate } from './_lib.js';

export default async function handler(req, res) {
  const k = keys(), out = { ok: true, keys: k, mock: !!process.env.MOCK_AI };
  if (String(req.url || '').includes('check=1')) {
    const test = async fn => { try { await fn(); return 'working' } catch (e) { return 'error: ' + String(e.message).slice(0, 240) } };
    out.checks = {
      ai: await test(async () => { const r = await llm('Reply with JSON only: {"hello":"world"}'); out.aiProvider = r.provider + ' (' + r.model + ')' }),
      voice: k.sarvam ? await test(() => speak('வணக்கம்', 'ta-IN')) : 'no key',
      translate: k.sarvam ? await test(() => translate('Hello', 'ta-IN')) : 'no key',
    };
  }
  send(res, 200, out);
}
