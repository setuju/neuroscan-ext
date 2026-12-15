<div align="center">

<img src="icons/icon128.png" alt="NeuroScan Logo" width="84" height="84">

# 🔍 NeuroScan Browser Extension (`v0.6.1`)

**Real-time neuro-accessibility scanner for ADHD, autism, and dyslexia — powered by live computed styles, Web Animations API, and Chrome DevTools Protocol (`CDP 1.3`).**

[![Version](https://img.shields.io/badge/version-v0.6.1-38bdf8)](https://github.com/setuju/neuroscan-ext/releases/tag/v0.6.1)
[![Manifest V3](https://img.shields.io/badge/Manifest-V3-success)](https://developer.mozilla.org/en-US/docs/Mozilla/Add-ons/WebExtensions)
[![WCAG 2.2 AA](https://img.shields.io/badge/WCAG-2.2%20AA%20%2B%20W3C%20COGA-blue)](https://www.w3.org/TR/WCAG22/)
[![License: AGPL v3](https://img.shields.io/badge/License-AGPL%20v3-blue.svg)](LICENSE)
[![Zero Telemetry](https://img.shields.io/badge/Privacy-100%25%20Local%20%7C%20Zero%20Data-brightgreen)](https://neuro.saturumah.net/privacy.php)

[🌐 Web App & API](https://neuro.saturumah.net/) · [🖥️ Core Web & CLI Repo](https://github.com/setuju/neuroscan) · [📦 Download v0.6.1 Releases](https://github.com/setuju/neuroscan-ext/releases/tag/v0.6.1) · [📖 Methodology](https://neuro.saturumah.net/methodology.php)

</div>

---

## 🎯 Why the Browser Extension?

Static server-side crawlers cannot execute client-side JavaScript (React, Next.js, Vue SPAs), inspect pages behind login walls, or bypass anti-bot challenges (`403` / Cloudflare). **NeuroScan Browser Extension** runs directly inside your active tab—evaluating final rendered pixels, running animations, and the browser's native Accessibility Tree with **zero external data collection**.

| Feature | Web Scanner (`neuro.saturumah.net`) | Quick Scan Tab (All Browsers) | 🔬 DevTools Audit (`CDP 1.3`) |
|---|:---:|:---:|:---:|
| **No install / Shareable report link** | ✅ | — | — |
| **Live `getComputedStyle()` & SPA DOM** | — | ✅ | ✅ |
| **Works behind logins & anti-bot walls** | — | ✅ | ✅ |
| **Active `document.getAnimations()` check** | — | ✅ | ✅ |
| **Chromium `FullAXTree` (`Accessibility.getFullAXTree`)** | — | — | ✅ |
| **Live `prefers-reduced-motion: reduce` emulation** | — | — | ✅ |

---

## 🏗️ Dual-Engine Architecture

1. **Quick Scan Tab (`src/content.js` — Firefox, Microsoft Edge, Google Chrome, Brave):**
   - Injects a self-contained audit script on demand into the active tab.
   - Measures real computed CSS (`line-height`, `font-family`, pure `#000`/`#FFF` glare), link density, heading hierarchy, Flesch readability scores, and running Web Animations in milliseconds.
2. **🔬 DevTools Protocol Audit (`src/devtools-audit.js` — Chromium Engine via `chrome.debugger`):**
   - Attaches Chrome DevTools Protocol (`CDP 1.3`) on user click and detaches immediately after completion.
   - Queries **`Accessibility.getFullAXTree`** to verify that every exposed interactive control in Chromium's Accessibility Tree has a valid accessible name (`WCAG 4.1.2`).
   - Triggers **`Emulation.setEmulatedMedia`** (`prefers-reduced-motion: reduce`) in real time to verify vestibular motion safety (`WCAG 2.3.3`).

---

## 📦 Installation Guide

Download the pre-built release package for your browser from **[Releases v0.6.1](https://github.com/setuju/neuroscan-ext/releases/tag/v0.6.1)**:

### 🦊 Mozilla Firefox (`neuroscan-firefox-v0.6.1.zip`)
1. Download **`neuroscan-firefox-v0.6.1.zip`** from [Releases](https://github.com/setuju/neuroscan-ext/releases/tag/v0.6.1) (no extraction needed).
2. Open **`about:debugging#/runtime/this-firefox`** in your Firefox address bar.
3. Click **Load Temporary Add-on...** and select **`neuroscan-firefox-v0.6.1.zip`**.
4. Click the **NeuroScan** icon in your toolbar (or pin it via the Extensions 🧩 menu) and press **Quick Scan Tab**.

### 🌐 Microsoft Edge (`neuroscan-edge-v0.6.1.zip`)
1. Download **`neuroscan-edge-v0.6.1.zip`** from [Releases](https://github.com/setuju/neuroscan-ext/releases/tag/v0.6.1) and extract it to a local folder (e.g., `C:\neuroscan-edge`).
2. Open **`edge://extensions/`** in Microsoft Edge.
3. Enable **Developer mode** in the left sidebar.
4. Click **Load unpacked** and select the extracted folder.
5. Pin **NeuroScan** to your toolbar and run either **Quick Scan Tab** or **🔬 DevTools Audit**.

### 🧩 Google Chrome & Brave (`neuroscan-chrome-v0.6.1.zip`)
1. Download **`neuroscan-chrome-v0.6.1.zip`** from [Releases](https://github.com/setuju/neuroscan-ext/releases/tag/v0.6.1) and extract it to a local folder (e.g., `C:\neuroscan-chrome`).
2. Open **`chrome://extensions/`** (or `brave://extensions/`).
3. Toggle **Developer mode** ON in the top-right corner.
4. Click **Load unpacked** and select the extracted folder.
5. Pin **NeuroScan** to your toolbar and run **Quick Scan Tab** or **🔬 DevTools Audit**.

---

## 📋 8 Audit Categories

1. **WCAG 2.2 AA Basics** (`WCAG 3.1.1`, `2.4.2`, `1.4.4`, `1.1.1`, `1.3.1`, `4.1.2`, `2.4.1`)
2. **Cognitive Load — ADHD** (`W3C COGA` main-area link density & dense text blocks)
3. **Reading Level — Dyslexia** (`W3C COGA` Flesch reading ease & average sentence length)
4. **Motion Safety — Autism/Sensory** (`WCAG 2.3.3` autoplay media & running Web Animations)
5. **Typography & Text Layout** (`WCAG 1.4.12`, `1.4.8` computed `line-height >= 1.5`, sans-serif fonts, no justified text)
6. **Color & Sensory Balance** (`WCAG 1.4.6` extreme black-on-white glare detection)
7. **Predictability & Navigation** (`WCAG 3.2.5`, `4.1.2`, `2.4.4` unwarned new-tab links & icon-only controls)
8. **DevTools Accessibility Engine (CDP 1.3)** (`Accessibility.getFullAXTree` & `Emulation.setEmulatedMedia`)

---

## 🛠️ Build Packages from Source

```bash
git clone [https://github.com/setuju/neuroscan-ext.git](https://github.com/setuju/neuroscan-ext.git)
cd neuroscan-ext
./build.sh

```

This generates clean, store-ready Manifest V3 archives in the parent directory:

* `../neuroscan-firefox-v0.6.1.zip` (0 AMO linter warnings)
* `../neuroscan-edge-v0.6.1.zip` (Edge Partner Center validated)
* `../neuroscan-chrome-v0.6.1.zip` (Chrome / Brave with `debugger` permission)

---

## 🔒 Privacy & License

* **100% Local & Zero Data Collection:** All audits run strictly inside your browser's memory. No browsing history, DOM content, or IP addresses are sent to any server unless you explicitly click **Open Full Web Report (`neuro.saturumah.net`) ↗**.
* **License:** **AGPL-3.0-or-later** — Copyright (c) 2026 **jack** ([SatuRumah.net](https://saturumah.net) · `jack@saturumah.net`). See [`LICENSE`](LICENSE).

## Video Demo

Watch the full NeuroScan walkthrough (Web Scanner, Microsoft Edge & Firefox Extensions, and Chromium DevTools CDP 1.3 AXTree) on YouTube:

[![NeuroScan — Open-Source Neurodivergent Accessibility Scanner Demo](https://img.youtube.com/vi/y8A15q-zzTc/maxresdefault.jpg)](https://www.youtube.com/watch?v=y8A15q-zzTc)

* **YouTube Video Demo:** [https://www.youtube.com/watch?v=y8A15q-zzTc](https://www.youtube.com/watch?v=y8A15q-zzTc)

## Install & Try NeuroScan

* **Web Scanner (Instant & Free):** [https://neuro.saturumah.net/](https://neuro.saturumah.net/)
* **Microsoft Edge Add-ons (Published v0.6.1):** [Install from Microsoft Edge Add-ons](https://microsoftedge.microsoft.com/addons/detail/neuroscan-%E2%80%94-neurodivergen/jngjjggekhoplbcomalofnoogcmjklaa)
* **Firefox Add-ons / AMO (v0.6.1):** [View on Firefox Add-ons](https://addons.mozilla.org/en-US/addon/neuroscan-neurodivergent/)
