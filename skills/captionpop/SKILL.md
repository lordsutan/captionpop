---
name: captionpop
description: Turn a transcript or SRT/VTT file into word-by-word animated captions (pop/karaoke) and export a WebM overlay with the CaptionPop one-file player. Use when the user wants burned-in style captions, karaoke captions, or a caption video for Shorts/Reels/TikTok.
---

# CaptionPop

Make animated word-by-word captions from text. The player is a single
`index.html` (canvas, no build step); the CLI validates caption readability.

## Workflow

1. **Get the words and timing.** If the user gives an SRT/VTT, use it as-is.
   If they give a plain transcript, split it into cues yourself:
   - One idea per cue, max ~42 characters per cue for 9:16.
   - Budget roughly 0.35–0.45s per word; a cue of 6 words ≈ 2.2–2.6s.
   - The first cue is the hook — make it a complete, curious sentence.
   - Never invent timing precision you don't have; say timings are estimated.
2. **Validate.** Save the file as `captions.srt` and run:
   `node tools/srt2json.mjs --check captions.srt`
   Fix every flagged cue (too long, too fast, overlapping) before exporting.
3. **Load and export.** Open `index.html`, paste the captions, choose:
   - Style: `pop` for hooks/shorts, `karaoke` for narration, `minimal` for tutorials.
   - Format: match the target video (9:16 Shorts/Reels/TikTok, 16:9 YouTube).
   - Background: green if the user will chroma-key over footage, dark/paper
     for a standalone caption video.
   Export is real-time at 30 fps — warn the user for long captions.
4. **Deliver.** Hand over the `.webm` plus the `.srt` you used, and one line on
   how to overlay it (chroma key the green, or place it as a full-frame layer).

## Rules

- Captions must be readable on a phone: big type, ≤3 lines, safe from the
  bottom UI of the target platform. The player already positions text at 62%
  of frame height — don't fight it.
- Keep the user's exact words. Fix timing and line breaks, not meaning.
- If a transcriber with word timestamps is available, prefer its timings over
  the length-based estimate and say so.
- Don't claim alpha/transparent export; it isn't supported yet. Green chroma
  is the honest route.
