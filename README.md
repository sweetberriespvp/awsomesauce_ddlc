# Doki Doki Literature Club! — browser build

**Doki Doki Literature Club! is by Team Salvato.** All story, art, music, characters and other game content belong to Team Salvato. This is a personal, non-commercial browser build; no payment or donation is requested. Please support the original game at <https://teamsalvato.com/>.

This README ships with the static GitHub Pages build of the Ren'Py 7.4.11.2266 web runtime. `index.html` is Ren'Py's own boot page: opening the site starts the game. The Team Salvato splash is followed directly by the main menu; this personal build omits the startup content warning and its "I agree" acknowledgement. This build adds no landing page, status line, or install/explanation text; Ren'Py's stock status bar and top-left web context menu are hidden; the page adds no loading display of its own: it is black while the archive is fetched and extracted, then the first engine frame is white and the authored splash follows.

## Contents

- `index.html`, `index.js`, `index.wasm`, `pyapp-data.js`, `pyapp.data`, `pythonhome-data.js`, `pythonhome.data`, `renpyweb-version.txt` — Ren'Py's stock web runtime.
- `game.part-00` … `game.part-11` — the 295,230,648-byte game archive, split into twelve **24,602,554-byte** parts (each 23.46 MiB). All are under 24 MiB and below both GitHub's documented 25 MiB browser limit and a decimal 25,000,000-byte limit.
- `parts.json` — each part's byte length in order, plus the SHA-256 of the full archive.
- `service-worker.js` — answers the single `game.zip` request by streaming the parts in order, supports HTTP Range/206 mapped onto part offsets, and caches every part for offline play.
- `characters/monika.chr`, `characters/sayori.chr`, `characters/natsuki.chr`, `characters/yuri.chr` — the four original character files as ordinary files. The game reads them at boot; deleting one from a local extracted copy is real. They are not inside `game.zip`. On GitHub Pages they are read-only.
- `README.md`, `UPLOAD.md` — this credit and the owner's upload guide.

There is no analytics, no external request, and no server-side code. Every game file is served from this folder.

## Build

- Engine: Ren'Py 7.4.11.2266 web export.
- Archive: **295,230,648 bytes** (281.6 MiB), SHA-256 `be20c7f2359a223e0451eb75aa026ac594407265d77d495e03f3837f7c38b685` (also in `parts.json`).
- Parts: 12 — twelve 24,602,554-byte parts (each 23.46 MiB).
- Files: 29. Largest file in the folder: 24,602,554 bytes (23.46 MiB). Total folder: 296.9 MiB.
- Build stamp: `8279b87bce94`.

Character poses are baked into single 960x960 PNGs at asset-build time, rather than drawn as three separately filtered layers; this removes the one-pixel horizontal seam at the normal 0.8 sprite placement. All script-level image names are unchanged.

## Local test

Any static file server works, for example:

```sh
python3 -m http.server 8000
```

Then open <http://localhost:8000/>. Service workers require `http://localhost` or HTTPS; opening `index.html` directly with `file://` will not work, and the server must serve the top-level `characters/` folder. Deleting a file there and reloading is a real deletion. On GitHub Pages the folder is read-only; the game reads it but a visitor cannot delete a served file.

## License and credits

The game is by Team Salvato. This build contains the game's original assets and is shared only as a personal copy for a friend. If Team Salvato requests that it be taken down, remove the site.
