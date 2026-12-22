<div align="center">
<img src="docs/banner.svg" alt="Spectral NetHunter" width="100%">

<a href="https://jonnyrnr.github.io/Spectralvision/"><img alt="demo live" src="https://img.shields.io/badge/demo-live-16a34a?style=for-the-badge&logo=githubpages&logoColor=fff"></a>
<a href="https://github.com/jonnyrnr/Spectralvision/actions"><img alt="deploy" src="https://img.shields.io/github/actions/workflow/status/jonnyrnr/Spectralvision/pages.yml?style=for-the-badge&label=build"></a>
<a href="LICENSE"><img alt="license MIT" src="https://img.shields.io/badge/license-MIT-22c55e?style=for-the-badge"></a>

<img alt="React" src="https://img.shields.io/badge/React-20232a?style=flat-square&logo=react&logoColor=61DAFB">
<img alt="TypeScript" src="https://img.shields.io/badge/TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=fff">
<img alt="Vite" src="https://img.shields.io/badge/Vite-646CFF?style=flat-square&logo=vite&logoColor=fff">
<img alt="Tailwind" src="https://img.shields.io/badge/Tailwind-06B6D4?style=flat-square&logo=tailwindcss&logoColor=fff">
<img alt="Recharts" src="https://img.shields.io/badge/Recharts-22b5bf?style=flat-square&logo=chartdotjs&logoColor=fff">
<img alt="Gemini" src="https://img.shields.io/badge/Gemini-8E75B2?style=flat-square&logo=googlegemini&logoColor=fff">

### A cinematic NetHunter-style dashboard: WiFi CSI "through-wall" bio-sensing, spectrum scanner, packet intercept and a Kali terminal. 100% simulated.

**[▶ Open the live app](https://jonnyrnr.github.io/Spectralvision/)** · press **Initiate scan**

</div>

<p align="center"><img src="docs/demo.gif" alt="Spectral NetHunter demo" width="820"></p>

> **Simulation only.** No radio, packet capture or network access happens here: every beacon, packet and vital sign is generated in the browser. It is a UI/UX showcase for what an ESP32 CSI sensing rig could look like.

## ✨ Features

- **Spectrum scanner**: simulated beacon frames with channel, BSSID and RSSI
- **CSI bio-sensing**: skeletal pose, heart-rate and respiration derived from simulated sub-carrier amplitude variance
- **Traffic intercept** table; select a packet and **Gemini explains it** in plain English
- **Kali terminal** pane that narrates each step
- Auto-hunt mode, Flipper-style toolkit panel, scan-line CRT styling

## 🧠 How it works

```mermaid
flowchart LR
  SIM[Signal simulator<br/>constants.ts] --> SC[Spectrum scanner]
  SIM --> CSI[CSI bio-sensing<br/>pose · HR · resp]
  SIM --> PK[Traffic intercept]
  PK -- selected packet --> G[Gemini<br/>services/geminiService.ts]
  G --> T[Kali terminal pane]
```

## 🚀 Run it

```bash
git clone https://github.com/jonnyrnr/Spectralvision.git && cd Spectralvision
npm install
npm run dev
```

### 🔑 AI features & your API key

The public site ships **without any API key** and every screen works without one: AI buttons fall back to built-in demo output that is labelled as such. To use real Gemini output, tap **🔑 Add AI key** (bottom-right), paste a free key from [aistudio.google.com/apikey](https://aistudio.google.com/app/apikey) and press **Save & test**: the key is checked against Google's model list, a current model the key can use is picked automatically (e.g. `gemini-3.5-flash-lite`), and calls go straight from your browser to `generativelanguage.googleapis.com`. The key is stored only in this browser's `localStorage`. If Google rejects a call, its error message is shown in the app.

> For a production deployment, move Gemini calls behind a small server proxy so no key ever reaches the browser.


## 🗺️ Roadmap

- [ ] Optional real feed from an ESP32 CSI rig over WebSocket
- [ ] Recorded-session playback
- [ ] Mobile layout

## 📄 License

MIT © Jonathan Wiese ([@jonnyrnr](https://github.com/jonnyrnr)). See [LICENSE](LICENSE).
