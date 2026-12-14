#!/usr/bin/env bash
set -euo pipefail

VERSION=$(php -r 'echo json_decode(file_get_contents("manifest.json"), true)["version"];')
OUT_DIR="$(dirname "$PWD")"

echo "📦 Building NeuroScan Extension v${VERSION}..."

# 1. Firefox Add-ons (AMO) clean package
rm -f "${OUT_DIR}/neuroscan-firefox-v${VERSION}.zip"
zip -qr "${OUT_DIR}/neuroscan-firefox-v${VERSION}.zip" manifest.json popup.html popup.css src/ icons/ README.md LICENSE

# 2. Chromium (Chrome / Edge / Brave) package with DevTools CDP debugger permission
TMP_CHROME=$(mktemp -d)
cp -r manifest.json popup.html popup.css src icons README.md LICENSE "$TMP_CHROME/"
php -r '
  $f = $argv[1] . "/manifest.json";
  $m = json_decode(file_get_contents($f), true);
  unset($m["browser_specific_settings"], $m["developer"], $m["optional_permissions"]);
  $m["author"] = "jack";
  $m["permissions"] = ["activeTab", "scripting", "debugger"];
  file_put_contents($f, json_encode($m, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES) . "\n");
' "$TMP_CHROME"

rm -f "${OUT_DIR}/neuroscan-chrome-v${VERSION}.zip"
(cd "$TMP_CHROME" && zip -qr "${OUT_DIR}/neuroscan-chrome-v${VERSION}.zip" .)
rm -rf "$TMP_CHROME"

echo "✅ Built: ${OUT_DIR}/neuroscan-firefox-v${VERSION}.zip"
echo "✅ Built: ${OUT_DIR}/neuroscan-chrome-v${VERSION}.zip"
