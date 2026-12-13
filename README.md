<p align="center"><img src="logo.svg" width="96" alt="AI Othello logo"></p>

# AI Othello

**[Play Othello in your browser](https://mitchell-d00.github.io/AI-Othello/)**

**Publication check · 13 December 2026:** the public site still served the earlier
build after the new Pages deployment timed out and its retry failed. The
modernized game below is merged and tested; [download its single HTML file](https://raw.githubusercontent.com/mitchell-d00/AI-Othello/e6913d3e194d9035d00f17c8a06b11b859e40cbe/index.html)
to use that build while publication is unresolved.
[Deployment and test record](validation/publication-20261213/SCOPE.md).

A complete Othello table in one small, offline-capable HTML file. Play a friend
or the local computer, choose your own tokens and colours, and keep a game library.
No account, purchase, API key or model server.

## At your table

- Sculpted discs, a framed board, clear scores and a last-move ring.
- **Quick, Solid and Sharp:** the original evaluator, opening book, four-/six-ply
  search and endgame policy, now in a background worker when supported.
- Pass and play, or either seat against the computer. Black starts.
- Undo a whole human/computer turn, including cancellation during thinking.
- Legal-move dots, a quick explained hint, coordinates and board flip.
- All **ten Chess board palettes**, plus Club green and custom square colours.
- All **seven Chess piece palettes**, custom disc colours and contrasting outlines.
- Light/dark/device appearance, reduced-motion support and optional sound.
- OpenAI, Grok, Copilot, Meta, Gemini and Claude tokens, plain discs, or your own
  images. These are decorations, not connections to AI services.
- Autosave/resume, twenty named local games, move history, JSON export and import.
  Imports replay every move before changing the active position.
- Keyboard arrows explore the board; Enter/Space plays a legal square.

Palette values and outline contrast follow
[Mitchell D Chess](https://github.com/mitchell-d00/Mitchell-D-Chess-/blob/facbdb1ab17ef9751fc2abbffc645955db6ddade/src/app/settings.js)
under MIT. Other rooms in the library:
[Chess](https://mitchell-d00.github.io/Mitchell-D-Chess-/),
[Vegas Baby](https://mitchell-d00.github.io/Vegas-Baby/),
[Puzzle Parlour](https://mitchell-d00.github.io/Puzzle-Parlour/),
and [Checkers, Tic-tac-toe and Chinese checkers](https://mitchell-d00.github.io/Mitchell-D-Checkers/).

## Play and keep a copy

Open the browser link or save `index.html` and open it in a browser. Styles,
game code and worker source are embedded; `logo.svg` is only the page icon.
The `.nojekyll` marker requests direct static publication from `main` at `/`.
A hosted first load needs internet. Gameplay after loading needs no network.
A browser that forbids workers uses Quick for that turn and says so. Some
managed browsers block local files altogether.

Mode and seat changes apply when **New game** is pressed. Other comfort options
apply immediately. Use **Game library & move record** to save or export before
replacing a game. Browser storage is local to this device/origin and can be
cleared by the browser; export keeps a portable copy.

Custom PNG/JPEG/WebP/GIF images under 5 MB stay in the current tab. They are
neither uploaded nor included in saved/exported games.

## Rules and limits

Trap an unbroken opposing line against your own disc. All trapped lines flip.
A player without a move passes automatically; the game ends when neither side
can move. Most discs wins. Token names and colours are cosmetic: the first
seat is always logical Black, even with custom colours.

Levels remain unrated. The hint is a quick heuristic, not a proof of the best
move. This upgrade does not claim the chess engine's strength or every chess
analysis feature. Product/company names remain their owners' trademarks; no
endorsement or affiliation is implied.

## Rebuild and check

Node.js 20+; no npm dependencies:

```sh
node tools/build.mjs
node tools/build.mjs --check
node --test tests/*.cjs
```

`src/` contains editable rules, UI, palette settings and markup. `index.html` is
the generated single-file release. [Validation](validation/README.md) retains
first outputs, actual scope and browser replay commands.

## License

MIT. See [LICENSE](LICENSE).
