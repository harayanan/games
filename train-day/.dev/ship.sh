#!/bin/bash
# usage: ship.sh "commit message" file1 file2 ...   (paths relative to train-day/)
# Copies the named files from the working tree onto a clean copy of HEAD, builds, tests, commits, pushes, deploys.
set -e
MSG="$1"; shift
REPO=/home/claude/claudecode/for-shakti/games
WT=/tmp/claude-0/s/296458626550/scratchpad/ship-wt
SITE=/home/claude/claudecode/for-shakti/shakti-website
cd $REPO
git worktree remove --force $WT 2>/dev/null || true
git worktree add --detach $WT HEAD -q
for f in "$@"; do mkdir -p "$(dirname "$WT/train-day/$f")"; cp "${SRC:-$REPO/train-day}/$f" "$WT/train-day/$f"; node --check "$WT/train-day/$f" 2>/dev/null || { [[ $f == *.js ]] && echo "SYNTAX FAIL $f" && exit 1; }; done
cd $WT/train-day
node build.mjs | tail -1
python3 -m http.server 9134 >/dev/null 2>&1 &
SRV=$!
sleep 1
OUT=$(TD_BASE=http://localhost:9134/ NODE_PATH=$(npm root -g) timeout 1500 node .dev/test-all.js /tmp/claude-0/s/296458626550/scratchpad/ship-shots 2>&1 | grep -v -i "^  .*\(warn\|mentions\)" | tail -12)
kill $SRV
echo "$OUT"
echo "$OUT" | grep -q "ALL PASSED" || { echo "TESTS FAILED, not shipping"; exit 1; }
git add -A .
git commit -q -m "$MSG

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_01SfdfykQ31gSqr9wNCht64v"
NEW=$(git rev-parse HEAD)
git push -q origin HEAD:main
cd $REPO && git reset -q $NEW && git log --oneline -1
cd $SITE && node scripts/sync-games.mjs >/dev/null && rm -rf public/games/train-day && rsync -a --exclude '.dev' --exclude node_modules $WT/train-day/ public/games/train-day/
npx astro build >/dev/null 2>&1
CLOUDFLARE_API_TOKEN=$(cat /root/.cf-workers-token) npx wrangler deploy 2>&1 | grep -E "Version ID|rror"
cd $REPO && git worktree remove --force $WT
sleep 40; curl -s https://shaktinarayanan.com/games/train-day/files.js | grep VERSION
