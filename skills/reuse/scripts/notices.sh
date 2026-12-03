#!/bin/sh
# notices.sh OUTPUT_FILE REPO_DIR [REPO_DIR...]
# Generates THIRD_PARTY_NOTICES.md from each clone's LICENSE file and pinned commit hash.
set -u
out=${1:?usage: notices.sh OUTPUT_FILE REPO_DIR [...]}; shift
{
  echo "# Third-party notices"
  echo
  echo "This project uses open-source projects from GitHub, listed below. Each entry names the licence and the exact commit its blocks were extracted from."
  echo
  for repo in "$@"; do
    name=$(basename "$repo")
    url=$(git -C "$repo" remote get-url origin 2>/dev/null || echo unknown)
    commit=$(git -C "$repo" rev-parse HEAD 2>/dev/null || echo unknown)
    f=$(find "$repo" -maxdepth 2 -type f \( -iname 'LICENSE*' -o -iname 'LICENCE*' -o -iname 'COPYING*' \) | head -1)
    echo "## $name"
    echo
    echo "- Source: $url"
    echo "- Commit: $commit"
    echo
    if [ -n "$f" ]; then
      echo '```'
      cat "$f"
      echo '```'
    else
      echo "(no LICENSE file found; licence recorded as: $(grep -m1 '\"license\"' "$repo/package.json" 2>/dev/null | sed 's/.*: *//;s/[",]//g' || echo unknown))"
    fi
    echo
  done
} > "$out"
echo "wrote $out"
