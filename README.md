# Spectral NetHunter (UI concept)

A cyberpunk **simulation** dashboard inspired by Kali NetHunter and the Flipper Zero: a WiFi/CSI "spectral" scanner, a bio-signal monitor, a packet log with AI-assisted packet explanation, and a Flipper-style panel (sub-GHz, NFC, IR remote, BadUSB). Everything is simulated in the browser — no radio hardware is touched.

<!-- Screenshot: add a capture of the running app at docs/screenshot.png and uncomment the line below -->
<!-- ![Screenshot](docs/screenshot.png) -->

## Features

- Animated WiFi / CSI noise scanner with simulated detections
- Bio-monitor charts (Recharts)
- Packet sniffer log; select a packet and Gemini explains it
- Flipper Zero-style panel: 433.92 MHz scan, NFC read, universal remote, GPIO, BadUSB (all simulated)

## Tech stack

React 19 · TypeScript · Vite 6 · Recharts · `@google/genai` (Gemini 2.5 Flash)

## Getting started

**Prerequisites:** Node.js 18+ and a free [Gemini API key](https://aistudio.google.com/app/apikey) for the AI features.

```bash
npm install
cp .env.example .env.local   # or create .env.local
# then put your key in .env.local:
# GEMINI_API_KEY=your_key_here
npm run dev                  # http://localhost:3000 (or the port Vite prints)
```

Production build:

```bash
npm run build && npm run preview
```

> **Security note:** Vite inlines `GEMINI_API_KEY` into the browser bundle, so this setup is for local use and demos. For a public deployment, move the Gemini calls behind a small server/proxy so the key never ships to the browser. Never commit `.env.local`.

## Status

Builds and type-checks cleanly (two JSX syntax errors in `PacketSniffer.tsx` were fixed). This is a front-end concept; data is generated in `constants.ts` / component code.

**Next steps:** optionally connect a real data source (e.g. ESP32 CSI over WebSerial) or clearly brand it as a UI/UX showcase.

## License

MIT — see [LICENSE](LICENSE).
