# Othello game-library upgrade · 13 December 2026

Baseline: `9b93af006c4b57c182a6dc1c7233ca83c302674e`.
First implementation: `cf543f3` (full pin is available in this branch history).

`engine-preservation.json` verifies ten original rule/search helper bodies byte
for byte. `chooseMove` now accepts strength explicitly; existing levels, book,
ordering, evaluator and endgame policy are carried forward. CPU search moves to
a cancellable worker. Cosmetics, accessibility controls and saved-game handling
are new; no engine strength improvement is claimed.

- Native: five rule groups and two palette/contrast groups passed. The rules
  include 64 seeded full games and forced-pass/terminal controls.
- First HTTP browser qualification: 80/80 assertions across four widths.
- Expanded Chess-options qualification: 96/96 across 320, 390, 768 and 1280 CSS
  pixels, with exact board/piece palettes, custom colours and reload checks.
- Initial file-URL attempt: the managed browser blocked `file://` before the app
  loaded. `browser-first/` retains all four unexecuted stops. They are not app
  failures or successful direct-file checks.

The HTTP runner loads only the local app, then disables network access during
play. It separately reenables local HTTP for reload checks. Actual downloaded-file
execution, Safari, physical touch/hardware, broad accessibility certification
and competitive engine strength were not established by these runs.

## Repeat

```sh
node --test tests/*.cjs
node tools/build.mjs --check
python -m pip install playwright==1.62.0
python -m http.server 3000 --bind 127.0.0.1
```

In another terminal with Chromium installed (adjust `--chromium` as needed):

```sh
python tools/browser_check.py --kind othello --source . --output /tmp/othello-qa-new --url http://127.0.0.1:3000/index.html
```

The output directory must be fresh. The runner retains per-viewport assertions,
script errors, unexpected network requests, game exports, negative imports and
unedited screenshots. No application source globals are changed to make a move.
Source and UI checks are distinct from deployment/readback and CI records.

Final source qualification repeated the expanded suite with the same 96/96 assertions. Exact source hashes and full commit are in `source-freeze.json`.

Actual Chromium touch emulation passed 4/4 checks for a legal tap, undo, a hint
and no script errors at 390 CSS pixels. Raw output and screenshot are in
`touch-first/`. This is distinct from physical iPad hardware testing.

## Publication follow-up

The latest replay passed 7 native groups, 96 browser checks and 4 touch checks.
The initial Pages deployment timed out and its retry failed; the public site
still served the earlier HTML at the retained readback. See
[publication follow-up](publication-20261213/SCOPE.md) for logs and exact hashes.
This records a hosting failure separately from application qualification.

### Published successor

The direct-static build is now verified live: 50,264 bytes, matching the
tested source exactly. [Readback and scope](static-publication-20261213/README.md)
retain the successful successor separately from earlier deployment failures.
