# Fastest Log Secret Redactor

[![make.fun · u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![rank](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/HifiKun/fastest-log-secret-redactor/rank.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)
[![reward](https://make.fun/badge/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f/HifiKun/fastest-log-secret-redactor/reward.svg)](https://make.fun/bounty/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f?utm_source=github&utm_medium=readme&utm_campaign=u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f)

Masks API keys, email addresses and card numbers in a log file, in that
order, leaving every other byte exactly as it was. Built for the make.fun
bounty "Fastest Log Secret Redactor: Mask PII & Keys"
(https://make.fun/c/u-bryanphan-fastest-log-secret-redactor-mask-pii-keys-6f4a7b4f).

## How it works

`main.ts` (run as `node main.ts`, Node.js 22 standard library only) reads
the single file in `/input` and writes the sanitized log to `/output`.

- The text is handled as latin1 (one char per byte): the input is valid
  UTF-8 and every character the patterns name is ASCII, so non-ASCII bytes
  pass through unchanged and no UTF-8 decode/encode is paid for.
- Keys (`/(?:sk|pk|mfk)_[A-Za-z0-9_-]{12,}/g` → `[KEY]`) and cards
  (`/\b(?:\d{4}[- ]?){3}\d{4}\b/g` → `[CARD]`, with `\d\d\d\d` spelled out
  because the regex engine runs it faster) use the brief's own patterns.
- Emails are hand-rolled instead of using
  `/[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}/g`: that pattern makes
  the regex engine try a match at every word in the log and dominates the
  runtime (~65 ms of ~73 ms on the 1.8 MB practice log). Every email
  contains `@`, so the pass anchors on `@` via `indexOf` and expands over
  the pattern's character classes, reproducing the regex semantics exactly
  (maximal local part, last usable dot in the domain run, maximal letter
  TLD, resume after each match). Equivalence was fuzz-tested against the
  reference regexes on 400,000 random and structured inputs, and all public
  examples match byte for byte.

On the 1.8 MB practice log the three passes take about 10 ms in total,
versus about 73 ms for the three reference regexes on the same text.

## License

MIT — see [LICENSE](LICENSE).
