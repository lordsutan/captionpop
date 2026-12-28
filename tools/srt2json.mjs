#!/usr/bin/env node
// Usage: node tools/srt2json.mjs input.srt [output.json]
//        node tools/srt2json.mjs --check input.srt
import { readFileSync, writeFileSync } from 'node:fs';
import { parseCaptions, validateCues } from './captions.mjs';

const args = process.argv.slice(2);
const check = args.includes('--check');
const [input, output] = args.filter((a) => a !== '--check');

if (!input) {
  console.error('Usage: node tools/srt2json.mjs [--check] input.srt|input.vtt [output.json]');
  process.exit(2);
}

const cues = parseCaptions(readFileSync(input, 'utf8'));
const problems = validateCues(cues);

if (check) {
  if (problems.length) {
    problems.forEach((p) => console.error('✗', p));
    process.exit(1);
  }
  console.log(`✓ ${cues.length} cues, all readable`);
  process.exit(0);
}

const json = JSON.stringify({ version: 1, cues }, null, 2);
if (output) {
  writeFileSync(output, json + '\n');
  console.log(`Wrote ${cues.length} cues to ${output}`);
} else {
  console.log(json);
}
if (problems.length) problems.forEach((p) => console.error('warning:', p));
