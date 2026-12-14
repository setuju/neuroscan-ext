#!/usr/bin/env bash
set -euo pipefail

VERSION=$(php -r 'echo json_decode(file_get_contents("manifest.json"), true)["version"];')
OUT_DIR="$(dirname "$PWD")"

echo "📦 Building NeuroScan Extension v${VERSION}..."

# 1. Firefox Add-ons (AMO) clean package
rm -f "${OUT_DIR}/neuroscan-firefox-v${VERSION}.zip"
zip -qr "${OUT_DIR}/neuroscan-firefox-v${VERSION}.zip" manifest.json popup.html popup.css src/ icons/ README.md LICENSE

# 2. Chromium base template (Chrome & Edge)
build_chromium_zip() {
  local TARGET_NAME="$1"
  local TMP_DIR
  TMP_DIR=$(mktemp -d)
  cp -r manifest.json popup.html popup.css src icons README.md LICENSE "$TMP_DIR/"

  php -r '
    $f = $argv[1] . "/manifest.json";
    $m = json_decode(file_get_contents($f), true);
    unset($m["browser_specific_settings"], $m["developer"], $m["optional_permissions"]);
    $m["author"] = "jack";
    $m["permissions"] = ["activeTab", "scripting", "debugger"];
    if (strlen($m["description"]) > 132) {
      fwrite(STDERR, "ERROR: description exceeds 132 chars!\n");
      exit(1);
    }
    file_put_contents($f, json_encode($m, JSON_PRETTY_PRINT | JSON_UNESCAPED_SLASHES) . "\n");
  ' "$TMP_DIR"

  rm -f "${OUT_DIR}/${TARGET_NAME}"
  (cd "$TMP_DIR" && zip -qr "${OUT_DIR}/${TARGET_NAME}" .)
  rm -rf "$TMP_DIR"
  echo "✅ Built: ${OUT_DIR}/${TARGET_NAME}"
}

build_chromium_zip "neuroscan-chrome-v${VERSION}.zip"
build_chromium_zip "neuroscan-edge-v${VERSION}.zip"

echo "✅ Built: ${OUT_DIR}/neuroscan-firefox-v${VERSION}.zip"
