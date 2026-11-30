#!/usr/bin/env bash
# Screenshot a page with headless Chrome and print console errors.
# Usage: _build/shot.sh <page.html relative to site root> <out.png> [query] [width] [dark]
ROOT="$(cd "$(dirname "$0")/.." && pwd -W 2>/dev/null || pwd)"
URL="file:///${ROOT}/$1${3:+?$3}"
OUT="$2"; W="${4:-1440}"
PROFILE="$(mktemp -d)"
"/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu --hide-scrollbars --user-data-dir="$PROFILE" \
  --window-size="$W,900" --virtual-time-budget=4000 --enable-logging=stderr --v=0 \
  --screenshot="$OUT" "$URL" 2>&1 | grep -iE "CONSOLE|Uncaught|Error" | grep -v "gpu\|GPU\|dbus\|sandbox" | head -20
rm -rf "$PROFILE"
