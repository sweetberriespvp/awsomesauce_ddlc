# Put this folder on GitHub Pages

This site folder is ready to publish. You do not need a server, a database, or
any kind of build step. The only requirement is that the file names and folder
layout stay as they are.

> **What to upload:** the **29 files that sit beside `index.html`** — not the
> zip, and not the parent project folder. Open the folder that has
> `index.html` at its top level. The local backup zip is not a site file and
> cannot be uploaded.

The site is public: anyone who has the link can play. There is no password in
this build. Send the link only to your friend. The site includes a plain
top-level `characters/` folder; on GitHub Pages it is read-only, so the game
reads it but a visitor cannot delete a served file.

## 0. What you need

- A free GitHub account: <https://github.com/signup>
- The `github-pages/` folder from the source project, or `ddlc-github-pages`
  after extracting the local backup zip.
- A **Public** repository. GitHub Pages on the free plan publishes from public
  repositories.
- GitHub Desktop (recommended, free): <https://desktop.github.com/>

The folder is **296.9 MiB in 29 files**. The largest file is **23.46 MiB
(24,602,554 bytes)**. Twelve game parts are each under 24 MiB and below both
GitHub's documented 25 MiB browser limit and a decimal 25,000,000-byte limit.

The 29 files are twelve `game.part-*` files, `parts.json`,
`service-worker.js`, `index.html`, seven runtime files (including
`renpyweb-version.txt`), `README.md`, `UPLOAD.md`, `.nojekyll`, and the four
files in `characters/`.

## 1. Create the repository

1. Sign in at <https://github.com>.
2. Click **+** (top right) → **New repository**.
3. **Repository name:** choose one, for example `ddlc`. This name becomes part
   of the URL: use lowercase letters, numbers and hyphens, with no spaces.
4. **Visibility:** **Public**.
5. Do **not** add a README, .gitignore or license here. The folder already
   contains its own README.
6. Click **Create repository**.

Your site will be at:

```text
https://YOUR-USERNAME.github.io/YOUR-REPOSITORY/
```

For example, username `alex` and repository `ddlc` gives
`https://alex.github.io/ddlc/`. That is the exact link to send your friend.

## 2. Easy path: GitHub Desktop

1. Install and open GitHub Desktop, then sign in.
2. **File → Clone repository**, choose the repository you just created, and
   click **Clone**.
3. Open the cloned folder on your computer.
4. Open the folder that contains `index.html` (the site folder). Select
   **everything inside it** and copy it into the cloned repository folder.
   Copy the **contents**, not the site folder and not the parent project
   folder. The repository root must contain `index.html`, `.nojekyll`,
   `game.part-00`, and so on.
   - If you cannot see `.nojekyll`, in File Explorer open **View → Show →
     Hidden items**. Do not leave it behind.
5. In GitHub Desktop, type the summary `Add DDLC browser build`, then click
   **Commit to main**.
6. Click **Push origin**. 297 MB can take several minutes on a home
   connection.

## 3. Website-upload alternative

This works without installing anything, but GitHub's browser uploader has
limits: GitHub documents **25 MiB (26,214,400 bytes) per file** and **100 files
per batch**. Some upload forms have also enforced a decimal
**25,000,000-byte** cap. The twelve parts are **24,602,554 bytes** each, below
both limits. This folder has 29 files, so it fits in one batch.

1. Open your repository on github.com.
2. Click **Add file → Upload files**.
3. Open the folder that has `index.html` at its top level. Drag its
   **contents** (the 29 files) into the browser. Do not drag the site folder
   itself, the parent project folder, or the local backup zip.
4. Wait until every file is listed, type a commit message, and click
   **Commit changes**.
5. If `.nojekyll` did not upload (some browsers hide files that start with a
   dot), use **Add file → Create new file**, name it `.nojekyll`, leave it
   empty, and commit. This file stops GitHub from running its Jekyll site
   processor.
6. Do not upload the local backup zip.

## 4. Turn on Pages

1. In the repository, click **Settings**.
2. In the left sidebar, click **Pages**.
3. Under **Build and deployment**, set **Source** to **Deploy from a branch**.
4. Set **Branch** to **main** and the folder to **/ (root)**. Click **Save**.
5. Wait a few minutes, then reload the Pages settings page. The banner shows
   the live URL.
6. Open that URL.

If it returns 404, check that the branch is `main`, the folder is `/ (root)`,
and `index.html` is at the repository root — not inside a `github-pages`
subfolder.

## 5. Test it once before sending the link

1. Open the Pages URL in Chrome.
2. The first load downloads the 281.6 MiB archive (295,230,648 bytes). There is
   no added status bar or loading text; the page is black while the archive is
   fetched and extracted. The first engine frame is white, then the Team
   Salvato splash appears, then the main menu. This can take several minutes.
3. Click the menu once to enable audio, then start a new game. No content
   warning or acknowledgement appears.
4. Play until you can save, and save in slot 1 (the game shows it as **1-1**).
5. Close the browser completely, reopen it, and open the URL again. The save
   should still be in **Load**.
6. Turn off Wi-Fi, reload, and check that the game still starts from the
   browser cache.
7. Turn Wi-Fi back on.

## 6. Send it to your friend

Send only the URL. The site is public: anyone with the URL can play, and no one
needs a password. It is not linked from anywhere else. The first load is about
281.6 MiB; after that the game runs from the browser cache, including offline.

## Updating later

Replace the changed files, commit and push. If the game archive changes,
replace all `game.part-*` files, **`parts.json`**, and **`service-worker.js`**
together, because the worker's cache name includes the archive and split
layout. After GitHub publishes, reload the page twice.

### Current build (2026-12-07)

Replace these **17 files** when updating from the previous build:

1. `game.part-00` … `game.part-11` (12 files)
2. `parts.json`
3. `service-worker.js`
4. `index.html`
5. `README.md`
6. `UPLOAD.md`

The characters and the seven runtime files (`index.js`, `index.wasm`, the
`.data` files, `pyapp-data.js`, `pythonhome-data.js`) did not change. This
update removes DDLC's startup content warning and its "I agree"
acknowledgement from `game/splash.rpy`, so the game archive, its parts and
`parts.json` are new. `index.html` and `service-worker.js` carry the new
stamp. Do not leave old parts, an old `parts.json`, or an old
`service-worker.js` next to the new ones.

New archive: **295,230,648 bytes**, SHA-256
`be20c7f2359a223e0451eb75aa026ac594407265d77d495e03f3837f7c38b685`.
New parts: twelve 24,602,554-byte files. The publish folder's build stamp is
`8279b87bce94`.

## What is in the folder

- `index.html` — Ren'Py's own boot page. Opening it starts the game. It
  carries a `ddlc-build` meta tag whose id matches `service-worker.js`'s
  `BUILD`, so the running page can be matched to the folder it came from.
- `index.js`, `index.wasm`, `pyapp-data.js`, `pyapp.data`, `pythonhome-data.js`,
  `pythonhome.data`, `renpyweb-version.txt` — the Ren'Py 7.4.11 web runtime.
- `game.part-00` … `game.part-11` — the game archive, split into 12 parts.
- `parts.json` — each part's byte length in order and the archive SHA-256.
- `service-worker.js` — streams the parts as the single `game.zip` request and
  caches them.
- `characters/` — the four original character files as ordinary files.
- `README.md`, `UPLOAD.md`, `.nojekyll`.

## If something goes wrong

- **Is the live site the folder you uploaded?** Open the browser console: the
  page logs `DDLC build <id>` on every load. That id must equal
  `const BUILD = '<id>'` in the uploaded `service-worker.js`; if the console
  shows nothing, the page predates the stamp, and if the ids differ the browser
  is still on an older shell. `caches.keys()` should list
  `ddlc-pages-shell-<id>` and one `ddlc-pages-parts-<archive>-…` entry for the
  archive in `parts.json`.

- **404 at the Pages URL:** Pages is not enabled yet, the branch/folder is
  wrong, or the files are in a subfolder.
- **Blank page or script error:** wait for the Pages deployment to finish,
  then hard-reload with Ctrl+Shift+R. Check that `index.js`, `index.wasm`, and
  every `game.part-*` file are present.
- **The screen stays black and the game never starts:** the service worker did
  not take control. The site must be on `https://`, and the page may need one
  reload after the first visit.
- **Works online but not offline:** wait for the first archive download to
  finish, then reload once while online. The parts are cached as they download.
- **GitHub says a file is too large:** each part is at most 24,602,554 bytes,
  below both limits. Check that you are uploading a `game.part-*` file and not
  the local backup zip.

## What was tested, and what was not

Tested locally over plain HTTP at the site root:

- the root serves Ren'Py's stock boot page directly;
- the game reaches the Team Salvato splash and the main menu directly, with no
  content warning or acknowledgement;
- the single `game.zip` request is assembled from the twelve parts; the
  reassembled archive hash matches `parts.json`;
- a save writes and is listed/loadable in a fresh browser process with the
  same profile;
- the four baked character poses render at 0.8 and at multiple window sizes;
- all 212 used poses match their source composites in the Python check.

Not tested: the live GitHub Pages URL, an actual Chromebook, the shelf install,
touch input, and audible output on real hardware (audio was measured from the
engine's WebAudio graph, not by listening).
