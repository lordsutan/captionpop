// CaptionPop — SRT/VTT parser with estimated word timings.
// Zero dependencies. Word timings inside a cue are estimated from word
// length, which is good enough for pop/karaoke captions. If you have real
// word timings (Whisper etc.), feed the JSON format directly instead.

export function parseTimestamp(value) {
  const m = String(value).trim().match(/(?:(\d+):)?(\d{1,2}):(\d{2})[.,](\d{1,3})/);
  if (!m) return null;
  const [, h = '0', min, sec, ms] = m;
  return Number(h) * 3600 + Number(min) * 60 + Number(sec) + Number(ms.padEnd(3, '0')) / 1000;
}

export function stripTags(text) {
  return text.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
}

export function estimateWords(text, start, end) {
  const words = stripTags(text).split(' ').filter(Boolean);
  const weights = words.map((w) => w.length + 1);
  const total = weights.reduce((a, b) => a + b, 0) || 1;
  let cursor = start;
  return words.map((word, i) => {
    const span = ((end - start) * weights[i]) / total;
    const item = { word, start: round(cursor), end: round(cursor + span) };
    cursor += span;
    return item;
  });
}

function round(n) {
  return Math.round(n * 1000) / 1000;
}

export function parseCaptions(source) {
  const text = String(source).replace(/\r\n?/g, '\n').replace(/^WEBVTT.*\n/, '');
  const blocks = text.split(/\n\s*\n/);
  const cues = [];
  for (const block of blocks) {
    const lines = block.split('\n').map((l) => l.trim()).filter(Boolean);
    const timingIndex = lines.findIndex((l) => l.includes('-->'));
    if (timingIndex === -1) continue;
    const [rawStart, rawEnd] = lines[timingIndex].split('-->');
    const start = parseTimestamp(rawStart);
    const end = parseTimestamp(rawEnd.trim().split(/\s+/)[0]);
    const body = lines.slice(timingIndex + 1).join(' ');
    if (start === null || end === null || end <= start || !stripTags(body)) continue;
    cues.push({ start, end, text: stripTags(body), words: estimateWords(body, start, end) });
  }
  return cues.sort((a, b) => a.start - b.start);
}

export function cueAt(cues, time) {
  return cues.find((c) => time >= c.start && time < c.end) || null;
}

export function validateCues(cues) {
  const problems = [];
  if (!cues.length) problems.push('no cues found');
  cues.forEach((cue, i) => {
    if (cue.end <= cue.start) problems.push(`cue ${i + 1}: end is not after start`);
    if (cue.text.length > 84) problems.push(`cue ${i + 1}: ${cue.text.length} chars — hard to read on a phone, split it`);
    const seconds = cue.end - cue.start;
    if (cue.text.length / seconds > 22) problems.push(`cue ${i + 1}: reading speed above 22 chars/sec`);
    if (i > 0 && cue.start < cues[i - 1].end) problems.push(`cue ${i + 1}: overlaps the previous cue`);
  });
  return problems;
}
