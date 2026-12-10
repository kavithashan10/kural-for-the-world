# Kural for the World · உலகுக்கு ஒரு குறள்

**LEADATHON 2026 · Track 04 Tamil Culture & Heritage · TCH-05 "Take Tamil to the World"**

A non-Tamil speaker describes a real situation or decision (typed or spoken, in any Indian language or English). The app finds the Thirukkural couplet that fits, shows it on a palm-leaf manuscript in the original Tamil with transliteration, English translation and meaning, reads it aloud in Tamil, and explains the value it teaches and how it applies to their decision.

**Authenticity rule:** the AI only *chooses* Kural numbers and writes the clearly labelled "how it applies to you" note. Every Kural is shown exactly as written, from the dataset, and the server rejects any number outside 1–1330.

## Features
- **Ask Valluvar**: situation → best Kural + 2 related ones, the value, how it applies to you, advice and a reflection question
- **🎤 Speak**: speech to text (Sarvam AI), so people who can't type easily can speak
- **🔊 Listen**: the Kural in a Tamil voice, then the meaning in the chosen language (Sarvam AI)
- **11 languages** for the answer: English, Tamil, Hindi, Telugu, Malayalam, Kannada, Bengali, Marathi, Gujarati, Punjabi, Odia
- **Browse** all 3 books and 133 chapters, a **quiz**, **saved leaves**, **copy to share**, a link for each Kural (`/#kural-1050`)
- **Installable app** (Add to Home Screen) that works offline for browsing, the quiz and keyword search
- **Never goes blank on stage:** Groq → Gemini backup → offline keyword search

## How it works
```
Browser (index.html)  ──►  /api/ask        ──► Groq (falls back to Gemini)   picks chapters → picks Kural + writes guidance
                      ──►  /api/tts        ──► Sarvam text-to-speech         Tamil voice
                      ──►  /api/stt        ──► Sarvam speech-to-text         spoken question → text
                      ──►  /api/translate  ──► Sarvam translate              meaning in other Indian languages
                      ──►  /api/health                                       which keys are set; ?check=1 tests them
kurals.json: 1,330 Kurals, 133 chapters (built by build_data.py)
```
API keys live only in Vercel's environment variables, on the server. They are never in the code or the browser.

## Deploy on Vercel (about 5 minutes)
1. Go to **vercel.com → Add New… → Project** and **import** this GitHub repository.
2. Framework preset: **Other**. Leave the build and output settings empty.
3. Open **Environment Variables** and add:

   | Name | Value |
   |---|---|
   | `GROQ_API_KEY` | your Groq key (console.groq.com) |
   | `GEMINI_API_KEY` | your Gemini key (aistudio.google.com) |
   | `SARVAM_API_KEY` | your Sarvam key (dashboard.sarvam.ai) |
4. Click **Deploy**.
5. Check it: open `https://YOUR-APP.vercel.app/api/health?check=1`. You should see `"ai": "working"`, `"voice": "working"` and `"translate": "working"`.

If you add or change a key later, use **Deployments → ⋯ → Redeploy** so it takes effect.

### Optional settings (only if a provider renames a model)
| Name | Default | What it is |
|---|---|---|
| `GROQ_MODEL` | `openai/gpt-oss-120b,llama-3.3-70b-versatile,openai/gpt-oss-20b` | tried in order |
| `GEMINI_MODEL` | `gemini-flash-latest,gemini-2.5-flash,gemini-flash-lite-latest` | tried in order |
| `SARVAM_TTS_MODEL` | `bulbul:v3` | Sarvam voice model |
| `SARVAM_SPEAKER` | (Sarvam's default) | voice name for that model |
| `SARVAM_STT_MODEL` | (Sarvam's default) | speech-to-text model |
| `SARVAM_TRANSLATE_MODEL` | (Sarvam's default) | translation model |

If `/api/health?check=1` shows an error, the message names the provider and the reason (for example a wrong key or an unknown model). The function logs in Vercel show the same.

## Run locally
```bash
npm run mock        # no keys needed: fake AI answers, for testing the UI
GROQ_API_KEY=… GEMINI_API_KEY=… SARVAM_API_KEY=… npm run dev
```
Then open http://localhost:3000. No `npm install` is needed, because there are no dependencies (Node 20+).

## Data and credits
- The Thirukkural by Thiruvalluvar, with text, transliteration, English and the Tamil commentary of Mu. Varadarasanar from the open [tk120404/thirukkural](https://github.com/tk120404/thirukkural) dataset (via the MIT-licensed `@crrajaguru/thirukkural` npm package). The English verse is G. U. Pope's 1886 translation.
- Rebuild `kurals.json`: `python3 build_data.py <path-to-package>/lib/es6/thirukkural/data kurals.json`
