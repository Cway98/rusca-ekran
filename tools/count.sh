#!/bin/sh
# Seviye başına sahne sayısı
cd "$(dirname "$0")/.." && node -e 'global.window={};eval(require("fs").readFileSync("clips.js","utf8"));const C=window.CLIPS,V=window.VIDEOS,L=c=>c.lvl||V[c.v].lvl;console.log(C.length,["A1","A2","B1","B2","C1"].map(k=>k+":"+C.filter(c=>L(c)===k).length).join(" "))'
