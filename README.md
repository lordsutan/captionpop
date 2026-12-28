# CaptionPop

**Word-by-word animated captions from SRT/VTT — one HTML file, no build step, no upload.**

Paste captions, pick a style, export a WebM you can overlay on any video.
Everything runs locally in your browser. There is also an agent skill, so
Claude Code / Codex / Cursor can turn a transcript into a caption video for you.

**▶ [Try the live demo](https://lordsutan.github.io/captionpop/)** — no install, demo captions preloaded.

## Quick start

Open `index.html` in a browser. That's it — the demo captions are already loaded.

Or serve it:

```bash
python3 -m http.server 8000
# open http://localhost:8000
```

1. Paste your `.srt` or `.vtt` captions.
2. Pick a style (**Pop**, **Karaoke fill**, **Minimal**), a format (9:16, 16:9, 1:1),
   and a background (dark, paper, or green for chroma keying).
3. **Export WebM** — recording runs in real time at 30 fps.
4. Overlay the WebM on your video in CapCut, Premiere, DaVinci, ffmpeg, etc.
   With the green background, chroma-key it out.

## Why

Burned-in, word-by-word captions are the default look of short-form video,
but making them usually means a subscription editor or a heavy render pipeline.
CaptionPop is deliberately small:

- **One file.** `index.html` is the whole app. No npm install, no account.
- **Local only.** Your captions never leave your machine.
- **Deterministic.** The same time always renders the same frame, so scrubbing
  and exporting agree.
- **Agent-ready.** Ships a `SKILL.md` (see below) and a zero-dependency CLI.

## CLI

Convert and check caption files from the terminal (Node 18+, no dependencies):

```bash
node tools/srt2json.mjs examples/demo.srt demo.json   # SRT/VTT → word-timed JSON
node tools/srt2json.mjs --check examples/demo.srt     # readability check
npm test                                              # parser tests
```

`--check` flags cues that are too long for a phone screen, read too fast
(above 22 chars/sec), or overlap the previous cue.

## Use it with a coding agent

`skills/captionpop/SKILL.md` teaches an agent the workflow: write readable
cues, validate them with the CLI, load them into the player, and export.
Copy the skill folder into your agent's skills directory, or point the agent
at this repo and ask:

> Make a 9:16 pop-caption WebM from this transcript: …

## How word timing works

SRT/VTT only carry cue-level timing, so word timings inside a cue are
estimated from word length. That looks right for pop/karaoke captions in most
cases. If you need exact sync, use a transcriber that emits word timestamps
(e.g. Whisper) and map them into the JSON format from `tools/srt2json.mjs`.

## Limitations

- Export is real-time (a 60-second caption takes 60 seconds) and WebM-only.
- No transparent-alpha export yet — use the green background and chroma key.
- One caption track, no speaker colors yet.

## Roadmap

- [ ] Alpha WebM export where the browser supports it
- [ ] Import Whisper word-timestamp JSON directly in the player
- [ ] Speaker colors and per-word emphasis markup (`*word*`)
- [ ] More presets, contributed as small JSON themes

## License

MIT — see [LICENSE](LICENSE).
