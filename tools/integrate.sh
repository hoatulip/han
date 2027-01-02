#!/usr/bin/env bash
# Merge lanes into main, run every gate, push only when all pass. A red result leaves main on GitHub untouched and takes the local merge back.
# tools/integrate.sh <scratch dir> <lane> [lane ...]
set -u; out=$1; shift; cd "$(dirname "$0")/.."; mkdir -p "$out"
[ -z "$(git status --porcelain)" ] || { echo "uncommitted changes, stopping"; exit 2; }
git fetch -q; start=$(git rev-parse HEAD)
for l in "$@"; do
  n=$(git log --oneline --no-merges HEAD..origin/lane/$l | wc -l); [ "$n" = 0 ] && continue
  git diff --quiet "HEAD...origin/lane/$l" -- "harness/lanes/$l.md" && echo "WARNING: $l brings work but no entry in harness/lanes/$l.md"
  if git merge -q --no-edit "origin/lane/$l" -m "Merge lane/$l" >"$out/merge.log" 2>&1; then echo "$l +$n"; else echo "$l CONFLICT $(git diff --name-only --diff-filter=U | tr '\n' ' ')"; git merge --abort; fi
done
rm -rf "$out/dist"; npx vite build --outDir "$out/dist" >"$out/build.log" 2>&1; b=$?
npm run check >"$out/check.log" 2>&1 & c=$!; node tests/emu/run.mjs --quick --dist "$out/dist" --shots "$out/emu" >"$out/emu.log" 2>&1 & e=$!
wait $c; c=$?; wait $e; e=$?
grep -E '^(ok|FAIL)| FAIL ' "$out/check.log" | cut -c1-160 | sort -u | head -12; grep -E '^(✗|ok:|FAIL)' "$out/emu.log" | cut -c1-200 | head -12
if [ "$b$c$e" = 000 ]; then git push -q origin HEAD:main && echo "pushed $(git rev-parse --short HEAD)"; else git reset -q --hard "$start"; echo "NOT pushed (build $b, check $c, browser $e). Local main is back at $(git rev-parse --short HEAD)"; exit 1; fi
