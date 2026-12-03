#!/bin/sh
# licence.sh REPO_DIR [REPO_DIR...]
# Prints the licence of each cloned repo and fails unless every one is MIT or Apache-2.0.
# Run this BEFORE reading or reusing any code from a clone.
set -u
fail=0
for repo in "$@"; do
  [ -d "$repo" ] || { echo "MISSING  $repo (not a directory)"; fail=1; continue; }
  f=$(find "$repo" -maxdepth 2 -type f \( -iname 'LICENSE*' -o -iname 'LICENCE*' -o -iname 'COPYING*' \) | head -1)
  if [ -z "$f" ]; then
    # fall back to the SPDX id in package.json, if any
    lic=$(grep -m1 '"license"' "$repo/package.json" 2>/dev/null | sed 's/.*"license"[^"]*"\([^"]*\)".*/\1/')
    case "$lic" in
      MIT|Apache-2.0) echo "OK       $repo  $lic (package.json, no LICENSE file)"; continue;;
      *) echo "REJECT   $repo  no LICENSE file, package.json license: ${lic:-none}"; fail=1; continue;;
    esac
  fi
  head -c 4000 "$f" > /tmp/licence-check-$$.txt
  if grep -qi 'Permission is hereby granted, free of charge' /tmp/licence-check-$$.txt; then
    echo "OK       $repo  MIT ($f)"
  elif grep -qi 'Apache License' /tmp/licence-check-$$.txt; then
    echo "OK       $repo  Apache-2.0 ($f)"
  else
    echo "REJECT   $repo  licence is not MIT or Apache-2.0 ($f) - do NOT use this repo"
    fail=1
  fi
  rm -f /tmp/licence-check-$$.txt
done
exit $fail
