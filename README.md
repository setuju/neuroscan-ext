# 🔍 NeuroScan Browser Extension (v0.6.1)

Real-time neuro-accessibility scanner for **ADHD, autism, and dyslexia** — powered by live computed styles, Web Animations API, and **Chrome DevTools Protocol (CDP)**.

## Author & Links
- **Developer:** jack
- **Email:** [jack@saturumah.net](mailto:jack@saturumah.net)
- **Website:** [saturumah.net](https://saturumah.net) | [neuro.saturumah.net](https://neuro.saturumah.net)
- **GitHub:** [github.com/setuju](https://github.com/setuju)

## Dual-Engine Architecture
1. **Quick Scan Tab (All Browsers — Chrome, Edge, Brave, Firefox):**
   - Evaluates live rendered DOM, `window.getComputedStyle()`, and `document.getAnimations()`.
   - Works behind authentication walls, SPAs, and anti-bot challenges with zero external data transfer.
2. **🔬 DevTools Protocol Audit (Chromium Engine — `chrome.debugger`):**
   - Inspects Chromium's native **Full Accessibility Tree (`Accessibility.getFullAXTree`)** to detect exposed controls with missing accessible names.
   - Emulates **`prefers-reduced-motion: reduce` (`Emulation.setEmulatedMedia`)** in real time to verify whether infinite animations stop.

## Build Firefox & Chrome Packages
```bash
zip -r ../neuroscan-ext-v0.6.1.zip manifest.json popup.html popup.css src/ icons/ README.md

```

## License

AGPL-3.0-or-later — Copyright (c) 2026 jack ([saturumah.net](https://saturumah.net))
