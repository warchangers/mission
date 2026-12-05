#!/bin/sh
# Rebuild after editing src/: bundles src/*.js + Three.js into one classic script (works from file://), then the standalone HTML.
# Needs Node (npx downloads esbuild once). Run from the project root: sh tools/build.sh
set -e
npx --yes esbuild@0.24.0 src/business.js --bundle --format=iife --minify --target=es2020 --legal-comments=none --outfile=assets/js/business.bundle.js
python3 tools/build-standalone.py
