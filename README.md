# Fineprint

AI-powered labour-rights assistant for migrant workers — voice-first, multilingual, runs real Claude calls.

## Quick start

```bash
# 1. Copy and fill in your API key
cp .env.example .env
# Edit .env → ANTHROPIC_API_KEY=sk-ant-...

# 2. Install all dependencies
npm run install:all

# 3. Start both server and client
npm run dev
```

- **Client**: http://localhost:5173
- **Server**: http://localhost:3001

## Stack

- **Frontend**: Vite + React + Tailwind CSS, mobile-first inside a phone frame on desktop
- **Backend**: Node.js + Express — holds the Anthropic API key, never exposed to the browser
- **AI models**:
  - `claude-haiku-4-5-20251001` — contract extraction, intake NLP, translation
  - `claude-sonnet-4-6` — jurisdiction reasoning, eligibility interpretation
- **Voice**: Browser Web Speech API (SpeechRecognition + speechSynthesis)
  - _Production path: Whisper-large-v3 server-side STT; browser API is the MVP stand-in_

## Demo flow

1. Click **"Use sample contract"** — loads a pre-built Gulf-state employment + termination letter
2. AI reads the contract and extracts key fields (vision)
3. AI infers jurisdiction from currency, license type, governing-law clause
4. Answer 3 spoken questions (or type) about your recruitment fee, wage channel, and exit
5. AI cross-checks the letter's exit reason against your account and flags conflicts
6. Result cards show severance math, job-loss insurance eligibility, dispute route
7. Switch language to हिंदी — Claude translates all explanations and TTS reads aloud

## Environment variables

| Variable | Description |
|---|---|
| `ANTHROPIC_API_KEY` | Your Anthropic API key (required) |
| `PORT` | Server port (default: 3001) |

## Project structure

```
fineprint/
├── server/
│   ├── routes/       # One Express route per AI pipeline step
│   ├── corpus/       # gulf_state.json — rules corpus (rename for any country)
│   ├── cache.js      # SHA-256 keyed in-memory response cache
│   └── index.js
└── client/
    ├── src/
    │   ├── components/   # UI steps + shared components
    │   ├── hooks/        # useSpeech (STT + TTS)
    │   └── services/     # api.js — typed fetch wrappers
    └── public/
        └── sample_contract.svg   # Demo contract + termination letter
```
