#!/bin/sh
# study.sh REPO_DIR
# One script that studies a cloned repo: layout, manifest, routes/endpoints, key file heads, tests.
# Read this output before writing any code.
set -u
repo=${1:?usage: study.sh REPO_DIR}
echo "===== STUDY $repo ====="
echo "--- layout (depth 2, no .git/node_modules) ---"
find "$repo" -maxdepth 2 -not -path '*/.git*' -not -path '*/node_modules*' | sort | head -60
echo "--- package.json (name, scripts, deps) ---"
if [ -f "$repo/package.json" ]; then
  grep -E '"(name|version|description|main|license)"' "$repo/package.json" | head -8
  sed -n '/"scripts"/,/}/p' "$repo/package.json" | head -15
  sed -n '/"dependencies"/,/}/p' "$repo/package.json" | head -20
else
  echo "(no package.json)"
fi
echo "--- routes / endpoints ---"
grep -rnE '\.(get|post|put|patch|delete)\(|addRoute|router\.' "$repo" \
  --include='*.js' --include='*.ts' --include='*.mjs' \
  -l 2>/dev/null | grep -v node_modules | grep -v '.git' | head -10 | while read -r rf; do
  echo ">> $rf"
  grep -nE '\.(get|post|put|patch|delete)\(|addRoute' "$rf" | head -8
done
echo "--- key file heads (entry + largest sources) ---"
for kf in "$repo/index.js" "$repo/server.js" "$repo/app.js" "$repo/src/index.js" "$repo/main.js"; do
  [ -f "$kf" ] && { echo ">> $kf"; head -40 "$kf"; }
done
echo "--- tests present? ---"
find "$repo" -maxdepth 3 -not -path '*/.git*' -not -path '*/node_modules*' \
  \( -iname '*test*' -o -iname '*spec*' \) -type f | head -10
echo "===== END STUDY ====="
