import { readFileSync, writeFileSync, readdirSync } from 'node:fs';

// Fastest log secret redactor: mask API keys, emails and card numbers,
// in the brief's order, leaving every other byte untouched.
//
// The input is valid UTF-8 and every character the three patterns name is
// ASCII, so the text is handled as latin1 (one char per byte): non-ASCII
// bytes pass through unchanged and no UTF-8 decode/encode is paid for.
//
// Pass 1 (keys) and pass 3 (cards) are the brief's own regular expressions.
// Pass 2 (emails) is hand-rolled: the email pattern makes the regex engine
// try a match at every word in the log, which dominates the runtime, while
// every email must contain '@'. Anchoring on '@' with indexOf and expanding
// over the pattern's character classes reproduces the regex exactly:
//  - the local part is the maximal run of [A-Za-z0-9._%+-] before the '@'
//    (a shorter local part would leave a class character where '@' must be,
//    and the domain verdict does not depend on the local part's length);
//  - the domain is the maximal run of [A-Za-z0-9.-] after the '@', and the
//    greedy domain plus backtracking picks the last '.' in that run that has
//    at least one domain character before it and two letters after it, the
//    match then ending after the maximal run of letters (the TLD);
//  - scanning resumes right after each match, and a failed '@' is skipped,
//    exactly as the global regex advances.

const name = readdirSync('/input')[0];
let s = readFileSync('/input/' + name, 'latin1');

s = s.replace(/(?:sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g, '[KEY]');

// Character-class tables for the email pass (latin1 codes, so 0-255).
const localT = new Uint8Array(256);
const domT = new Uint8Array(256);
const letT = new Uint8Array(256);
for (let c = 0; c < 256; c++) {
  const alpha = (c >= 65 && c <= 90) || (c >= 97 && c <= 122);
  const digit = c >= 48 && c <= 57;
  if (alpha || digit || c === 46 || c === 95 || c === 37 || c === 43 || c === 45) localT[c] = 1;
  if (alpha || digit || c === 46 || c === 45) domT[c] = 1;
  if (alpha) letT[c] = 1;
}

const n = s.length;
let parts = null;
let last = 0;
let pos = 0;
for (;;) {
  const at = s.indexOf('@', pos);
  if (at < 0) break;
  let ls = at;
  while (ls > last && localT[s.charCodeAt(ls - 1)]) ls--;
  if (ls === at) {
    pos = at + 1;
    continue;
  }
  let de = at + 1;
  while (de < n && domT[s.charCodeAt(de)]) de++;
  let end = -1;
  for (let p = de - 1; p > at + 1; p--) {
    if (
      s.charCodeAt(p) === 46 &&
      p + 2 < de &&
      letT[s.charCodeAt(p + 1)] &&
      letT[s.charCodeAt(p + 2)]
    ) {
      end = p + 3;
      while (end < n && letT[s.charCodeAt(end)]) end++;
      break;
    }
  }
  if (end < 0) {
    pos = at + 1;
    continue;
  }
  if (!parts) parts = [];
  parts.push(s.slice(last, ls), '[EMAIL]');
  last = end;
  pos = end;
}
if (parts) {
  parts.push(s.slice(last));
  s = parts.join('');
}

// \d\d\d\d spelled out: same pattern as (?:\d{4}[- ]?){3}\d{4}, but the
// regex engine runs it measurably faster than the {4} counted form.
s = s.replace(/\b\d\d\d\d[- ]?\d\d\d\d[- ]?\d\d\d\d[- ]?\d\d\d\d\b/g, '[CARD]');

writeFileSync('/output/' + name.replace(/\.in$/, '.out'), s, 'latin1');
