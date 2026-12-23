#!/bin/sh
# Sürüm numaralarını artırıp yükle: tools/push.sh "mesaj"
cd "$(dirname "$0")/.."
n=$(grep -o 'clips.js?v=[0-9]*' youtube.html | head -1 | grep -o '[0-9]*$'); m=$((n+1))
g=$(grep -o 'glossary.js?v=[0-9]*' youtube.html | head -1 | grep -o '[0-9]*$'); h=$((g+1))
for f in index.html youtube.html add.html kontrol.html; do sed -i "s/clips.js?v=$n/clips.js?v=$m/; s/glossary.js?v=$g/glossary.js?v=$h/" $f; done
git add -A . ':!backend' && git commit -q -m "$1

Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
Claude-Session: https://claude.ai/code/session_0149F6qWNs77XJKzcvKzoCh4" && git -c push.negotiate=true push -q origin main 2>&1 | tail -2; git log --oneline -1
