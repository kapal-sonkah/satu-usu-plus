# SATU USU Plus

An open-source, local-first Chrome Extension built with **Rust + WebAssembly (WASM)** and a **Material 3 OLED Black** interface for Universitas Sumatera Utara students.

> **Disclaimer:** SATU USU Plus is an independent, non-profit open-source project by **Kapal Sonkah** and is not officially affiliated with Universitas Sumatera Utara.

## Features

- **Local-First KHS Tracking:** Passively captures KHS, academic period, schedule, and exam payloads on `satu.usu.ac.id` with regression protection and grade-release notifications.
- **Rust/WASM GPA Simulator:** Real-time IPS and cumulative IPK simulation compiled to WebAssembly.
- **Survey Autofill:** One-click uniform (1–4) or randomized (3–4) lecturer evaluation autofill compatible with React / Ant Design forms, plus automatic feedback fallback.
- **Academic Calendar & `.ics` Export:** Tracks official USU academic calendar windows, detects deadline extensions, and exports standard `.ics` files via Rust.
- **Privacy Mode:** Instantly blurs grades and GPA figures in the popup and masks grade letters in system notifications.
- **Material 3 OLED Black UI:** Pure `#000000` canvas with tonal elevation, high-contrast emerald accents, and zero tracking.

## Tech Stack

- **Core Engine:** Rust (`wasm32-unknown-unknown`, `wasm-bindgen`, `serde`)
- **Extension Platform:** Chrome Extension Manifest V3 (`wasm-unsafe-eval` CSP, zero remote code)
- **UI:** Material 3 OLED Black (vanilla HTML/CSS + ES modules)

## Building from Source

### Prerequisites
- [Rust](https://rustup.rs/) with `wasm32-unknown-unknown` target (`rustup target add wasm32-unknown-unknown`)
- [`wasm-pack`](https://rustwasm.github.io/wasm-pack/)

### Build
```powershell
.\build.ps1
```

### Load in Chrome
1. Open `chrome://extensions`
2. Enable **Developer mode**
3. Click **Load unpacked** and select the `extension/` directory

## Privacy

All academic data is processed and stored **exclusively on your device** using `chrome.storage.local`. SATU USU Plus never transmits student credentials, grades, or personal data to any external server.

## License

MIT License — © 2026 [Kapal Sonkah](https://github.com/kapal-sonkah)
