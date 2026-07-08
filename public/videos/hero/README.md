# Hero videos

The homepage cinematic hero (`src/components/athletecult/home/HeroCinematic.tsx`)
looks for these files. Until they exist, each slide falls back to its poster
image automatically — no code changes needed when you add them.

| File            | Slide                | Suggested Higgsfield prompt vibe                          |
|-----------------|----------------------|-----------------------------------------------------------|
| `run.mp4`       | "Every street is a start line."   | Slow-mo runner at dawn, Indian city street, golden light |
| `tri.mp4`       | "Swim. Bike. Run."   | Open-water swimmer → cyclist crest → track, moody teal    |
| `community.mp4` | "Find your pace. Find your people." | Group run at night, boombox crew energy, wide shots |

## Specs
- **Format**: H.264 MP4 (widest support), 16:9 landscape
- **Duration**: 5–10 s, seamless loop preferred
- **Resolution**: 1920×1080 is plenty
- **Size**: < 5 MB each (compress after export)
- **No audio track needed** — hero plays muted

## Compress after downloading from Higgsfield

```bash
ffmpeg -i input.mp4 -an -vcodec libx264 -crf 28 -preset slow \
  -vf "scale=1920:-2" -movflags +faststart run.mp4
```

(`-an` strips audio, `faststart` makes streaming start instantly.)
