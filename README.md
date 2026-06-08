# ✈️ Pre-Flight AI Briefer

An AI-powered pre-flight weather briefing tool. Enter a departure airport ICAO code and get a plain-English briefing powered by live FAA weather data and Claude AI.

**Live demo:** [preflight.sushinbandha.com](https://preflight.sushinbandha.com)

---

## What it does

1. Fetches live METAR, TAF, SIGMET, and AIRMET data from [aviationweather.gov](https://aviationweather.gov)
2. Passes structured weather context to Claude with a well-engineered CFI-style prompt
3. Streams back a structured briefing: conditions, en-route hazards, go/no-go assessment

## Stack

- **Next.js 15** (App Router, streaming API routes)
- **TypeScript**
- **Anthropic Claude API** (claude-sonnet-4-5 with streaming)
- **Tailwind CSS**
- FAA Aviation Weather API (free, no auth required)

## Getting started

```bash
npm install
cp .env.example .env.local
# Add your ANTHROPIC_API_KEY to .env.local
npm run dev
```

## Disclaimer

This tool is for **situational awareness only** and does not replace an official FAA weather briefing. Always obtain a complete briefing via [1800wxbrief.com](https://www.1800wxbrief.com) or Leidos Flight Service before any flight. The pilot-in-command is always responsible for the go/no-go decision.

---

Built by [Sushin Bandha](https://sushinbandha.com) · Part of a series of domain-specific AI tools.
