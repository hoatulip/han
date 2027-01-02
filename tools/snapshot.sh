#!/bin/bash
# Saves every lane's unfinished work to wip/<lane> on the remote without touching the lane's own branch, index or files.
# Usage: tools/snapshot.sh [minutes between rounds] [rounds]. Needs no AI, so it keeps working when a usage limit stops the lanes.
every=${1:-0}; rounds=${2:-1}; lanes=${LANES_DIR:-/home/user/lanes}
for ((n = 1; n <= rounds; n++)); do
  for dir in "$lanes"/*/; do
    l=$(basename "$dir"); cd "$dir" || continue
    idx=$(mktemp); cp "$(git rev-parse --git-dir)/index" "$idx"
    tree=$(GIT_INDEX_FILE=$idx git add -A 2>/dev/null; GIT_INDEX_FILE=$idx git write-tree 2>/dev/null); rm -f "$idx"
    [ -z "$tree" ] && { echo "$l: busy, next round"; continue; }
    if [ "$tree" = "$(git rev-parse 'HEAD^{tree}')" ]; then c=$(git rev-parse HEAD); else c=$(git commit-tree "$tree" -p HEAD -m "Snapshot of unfinished work in lane $l

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01ARDH1VGwgMUsfsTrx5beaz"); fi
    [ "$(git rev-parse "$c^{tree}")" = "$(git rev-parse -q --verify "refs/snap/$l^{tree}")" ] && continue
    if git push -q -f origin "$c:refs/heads/wip/$l" 2>/tmp/snap.err; then git update-ref "refs/snap/$l" "$c"; echo "$(date -u +%H:%M) $l saved"; else echo "$l push failed: $(tail -1 /tmp/snap.err)"; fi
    sleep 1
  done
  if ((n < rounds)); then sleep $((every * 60)); fi
done
