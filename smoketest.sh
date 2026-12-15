#!/usr/bin/env bash
set -euo pipefail

ROOT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
OUT_DIR="$(dirname "$ROOT_DIR")"

echo "🧪 Running NeuroScan Extension Smoke Test..."

# 1. Validate source manifest.json
php -r '
  $path = $argv[1] . "/manifest.json";
  if (!is_file($path)) {
    fwrite(STDERR, "❌ manifest.json missing\n");
    exit(1);
  }
  $m = json_decode(file_get_contents($path), true);
  if (!is_array($m)) {
    fwrite(STDERR, "❌ manifest.json invalid JSON\n");
    exit(1);
  }
  foreach (["manifest_version", "name", "version", "description", "action", "icons"] as $key) {
    if (!array_key_exists($key, $m)) {
      fwrite(STDERR, "❌ manifest.json missing required key: {$key}\n");
      exit(1);
    }
  }
  if (($m["manifest_version"] ?? 0) !== 3) {
    fwrite(STDERR, "❌ manifest_version must be 3\n");
    exit(1);
  }
  if (strlen((string)$m["description"]) > 132) {
    fwrite(STDERR, "❌ description exceeds 132 chars (" . strlen((string)$m["description"]) . ")\n");
    exit(1);
  }
  echo "✅ Source manifest.json OK (v" . $m["version"] . ", desc=" . strlen((string)$m["description"]) . " chars)\n";
' "$ROOT_DIR"

# 2. Check required extension files & assets
for req in "popup.html" "popup.css" "src/content.js" "src/popup.js" "src/devtools-audit.js" "icons/icon16.png" "icons/icon48.png" "icons/icon128.png" "LICENSE"; do
  if [ ! -e "$ROOT_DIR/$req" ]; then
    echo "❌ Missing required file: $req" >&2
    exit 1
  fi
done
echo "✅ Required extension files & icons present."

# 3. Validate JS files
if command -v node >/dev/null 2>&1; then
  find "$ROOT_DIR/src" -type f -name "*.js" -exec node --check {} +
  echo "✅ JS syntax check (node --check) passed."
else
  python3 - "$ROOT_DIR/src" << 'PYEOF'
import glob, os, sys
root = sys.argv[1]
for p in glob.glob(os.path.join(root, "**", "*.js"), recursive=True):
    with open(p, "r", encoding="utf-8") as f:
        s = f.read()
    if s.count("{") != s.count("}") or s.count("(") != s.count(")"):
        sys.stderr.write(f"❌ Unbalanced braces/parens in {p}\n")
        sys.exit(1)
print("✅ JS structural sanity check (python3) passed.")
PYEOF
fi

VERSION=$(php -r 'echo json_decode(file_get_contents($argv[1] . "/manifest.json"), true)["version"];' "$ROOT_DIR")

# 4. Validate built zip archives for Firefox, Chrome, and Edge if present
for target in "firefox" "chrome" "edge"; do
  ZIP_PATH="${OUT_DIR}/neuroscan-${target}-v${VERSION}.zip"
  if [ ! -f "$ZIP_PATH" ]; then
    echo "❌ Missing built archive: $ZIP_PATH" >&2
    exit 1
  fi
  if ! unzip -t "$ZIP_PATH" >/dev/null 2>&1; then
    echo "❌ Corrupted zip archive: $ZIP_PATH" >&2
    exit 1
  fi
  php -r '
    [$zipPath, $target] = [$argv[1], $argv[2]];
    $za = new ZipArchive();
    if ($za->open($zipPath) !== true) {
      fwrite(STDERR, "❌ Cannot open zip: {$zipPath}\n");
      exit(1);
    }
    $rawManifest = $za->getFromName("manifest.json");
    $za->close();
    if ($rawManifest === false) {
      fwrite(STDERR, "❌ manifest.json missing inside {$zipPath}\n");
      exit(1);
    }
    $m = json_decode($rawManifest, true);
    if (!is_array($m)) {
      fwrite(STDERR, "❌ Invalid manifest.json inside {$zipPath}\n");
      exit(1);
    }
    if ($target === "firefox") {
      if (empty($m["browser_specific_settings"]["gecko"]["id"])) {
        fwrite(STDERR, "❌ Firefox zip missing browser_specific_settings.gecko.id\n");
        exit(1);
      }
    } else {
      if (isset($m["browser_specific_settings"])) {
        fwrite(STDERR, "❌ {$target} zip should strip browser_specific_settings\n");
        exit(1);
      }
      if (!in_array("debugger", $m["permissions"] ?? [], true)) {
        fwrite(STDERR, "❌ {$target} zip missing debugger permission\n");
        exit(1);
      }
    }
    echo "✅ Archive verified [{$target}]: " . basename($zipPath) . "\n";
  ' "$ZIP_PATH" "$target"
done

echo "🎉 All smoke tests passed for NeuroScan Extension v${VERSION}!"
