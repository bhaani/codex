#!/bin/bash
# Renders in 4 parallel ranges, joins them, adds the soundtrack levelled to about -15 LUFS with a true-peak limiter.
set -e; cd "$(dirname "$0")"; mkdir -p out/parts
[ -n "$CHROME" ] && B="--browser-executable=$CHROME"
npx remotion bundle src/index.ts --out-dir=out/bundle --log=error
i=0; pids=(); for r in 0-817 818-1635 1636-2452 2453-3269; do
  npx remotion render out/bundle Qard out/parts/$i.mp4 --frames=$r --muted --crf=18 --concurrency=2 --log=error $B & pids+=($!); i=$((i+1)); done
for p in "${pids[@]}"; do wait $p; done
printf "file '%s.mp4'\n" 0 1 2 3 > out/parts/list.txt
ffmpeg -y -loglevel error -f concat -safe 0 -i out/parts/list.txt -i public/soundtrack.wav -map 0:v -map 1:a -c:v copy -af volume=3dB,aresample=176400,alimiter=limit=0.6:attack=2:release=60:level=false,aresample=48000 -c:a aac -b:a 320k -movflags +faststart -t 109 out/qard-10-mlayen.mp4
rm -r out/parts out/bundle
