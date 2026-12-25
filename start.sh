#!/usr/bin/env bash
set -euo pipefail
cd "$(dirname "$0")"
version="$(cat .nvmrc)"
export PATH="$PWD/.node/bin:$PATH"
if [[ "$(node --version 2>/dev/null || true)" != "v$version" ]]; then
  case "$(uname -m)" in
    x86_64) arch=x64 ;;
    aarch64) arch=arm64 ;;
    *) echo "Install Node.js $version or run on Linux x64/arm64."; exit 1 ;;
  esac
  mkdir -p .node
  file="node-v$version-linux-$arch.tar.xz"
  url="https://nodejs.org/dist/v$version"
  (
    cd .node
    curl -fSL --retry 3 "$url/$file" -o "$file"
    curl -fsSL --retry 3 "$url/SHASUMS256.txt" | grep -F "  $file" | sha256sum -c -
    tar -xJf "$file" --strip-components=1
  )
fi
if [[ ! -x node_modules/.bin/vite || ! -f node_modules/.installed || package-lock.json -nt node_modules/.installed ]]; then
  npm ci --include=dev --no-fund --no-audit
  touch node_modules/.installed
fi
if [[ ! -f dist/ssr/render.js || ! -f dist/client/index.html || node_modules/.installed -nt dist/ssr/render.js || -n "$(find src public index.html vite.config.js -newer dist/ssr/render.js -print -quit)" ]]; then
  npm run build
fi
exec node server/index.js
