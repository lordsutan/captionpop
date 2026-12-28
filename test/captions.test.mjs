import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseCaptions, parseTimestamp, cueAt, validateCues } from '../tools/captions.mjs';

const SRT = `1
00:00:00,000 --> 00:00:02,000
Stop scrolling. Watch this.

2
00:00:02,000 --> 00:00:04,500
Every word <b>pops</b> on time.
`;

test('parses SRT cues and strips tags', () => {
  const cues = parseCaptions(SRT);
  assert.equal(cues.length, 2);
  assert.equal(cues[1].text, 'Every word pops on time.');
  assert.equal(cues[0].start, 0);
  assert.equal(cues[1].end, 4.5);
});

test('parses VTT timestamps', () => {
  assert.equal(parseTimestamp('01:02.500'), 62.5);
  assert.equal(parseTimestamp('00:01:02,500'), 62.5);
  const cues = parseCaptions('WEBVTT\n\n00:00.000 --> 00:01.000\nHello world\n');
  assert.equal(cues.length, 1);
});

test('word timings stay inside the cue and move forward', () => {
  const [cue] = parseCaptions(SRT);
  assert.equal(cue.words[0].start, cue.start);
  assert.ok(Math.abs(cue.words.at(-1).end - cue.end) < 0.01);
  for (let i = 1; i < cue.words.length; i++) {
    assert.ok(cue.words[i].start >= cue.words[i - 1].start);
  }
});

test('cueAt finds the active cue only', () => {
  const cues = parseCaptions(SRT);
  assert.equal(cueAt(cues, 1).text, 'Stop scrolling. Watch this.');
  assert.equal(cueAt(cues, 99), null);
});

test('validate flags unreadable cues', () => {
  const cues = parseCaptions('1\n00:00:00,000 --> 00:00:01,000\n' + 'x'.repeat(90) + '\n');
  assert.ok(validateCues(cues).length >= 2);
  assert.deepEqual(validateCues(parseCaptions(SRT)), []);
});
