#!/bin/bash
# Reconstruit ../index.html (et src/bulle.canvas.tsx) a partir de src/.
# Prerequis : python3, node + npx, et react/react-dom/esbuild installes dans src/ :
#   cd src && npm install
set -e
cd "$(dirname "$0")"
python3 build.py
npx esbuild main.tsx --bundle --minify --jsx=automatic --alias:grok/canvas=./shim.ts --define:process.env.NODE_ENV='"production"' --outfile=bundle.js --loader:.tsx=tsx --log-level=warning
python3 mkhtml.py
