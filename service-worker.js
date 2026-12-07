/* GitHub Pages build: serve the one game.zip request from static parts.
 *
 * The repository has no game.zip. Ren'Py's stock boot page asks for it once;
 * this worker streams game.part-00 ... game.part-08 in order, with the exact
 * byte length of the original archive. Each 23.2 MiB part is cached as it
 * arrives, so a later launch (including one with the network off) reassembles
 * the archive from Cache Storage without downloading it again.
 *
 * Silent by design: no UI, no precaching of the archive, and the first
 * game.zip byte is fetched on demand. The small shell is cached in the
 * background after the page asks for it; that never gates the game's first
 * frame.
 */
'use strict';

const BUILD = '8279b87bce94';
const GAME_VERSION = 'be20c7f2359a';
const TOTAL_BYTES = 295230648;
const PARTS = [{"name":"game.part-00","bytes":24602554},{"name":"game.part-01","bytes":24602554},{"name":"game.part-02","bytes":24602554},{"name":"game.part-03","bytes":24602554},{"name":"game.part-04","bytes":24602554},{"name":"game.part-05","bytes":24602554},{"name":"game.part-06","bytes":24602554},{"name":"game.part-07","bytes":24602554},{"name":"game.part-08","bytes":24602554},{"name":"game.part-09","bytes":24602554},{"name":"game.part-10","bytes":24602554},{"name":"game.part-11","bytes":24602554}];

const CACHE_PREFIX = 'ddlc-pages-';
const CACHE_SHELL = CACHE_PREFIX + 'shell-' + BUILD;
// Include the split layout so a changed part size cannot reuse the previous
// build's part cache. readPart() also heals a mismatched entry, but this makes
// an upgrade start with a clean parts cache instead of reading stale parts.
const CACHE_PARTS = CACHE_PREFIX + 'parts-' + GAME_VERSION + '-' + PARTS.length + '-' + PARTS[0].bytes + '-' + PARTS[PARTS.length - 1].bytes;

// Small files the page needs. The engine runtime (index.js, index.wasm, the
// .data files and the two data scripts) is deliberately not precached: the
// worker controls the page before Ren'Py starts, so shellFirst() caches each of
// those files as the engine requests it, exactly once.
const CORE = [
  './index.html',
  './renpyweb-version.txt'
];

let shellWarm = null;

self.addEventListener('install', function (event) {
  // Do not precache the archive or the shell here: activation must be quick so
  // the boot page can load Ren'Py immediately.
  event.waitUntil(self.skipWaiting());
});

self.addEventListener('activate', function (event) {
  event.waitUntil((async function () {
    const keys = await caches.keys();
    await Promise.all(keys.map(function (key) {
      // GitHub Pages shares one origin across every project of the account.
      // Delete only this project's old caches, never another site's data.
      if (key.indexOf(CACHE_PREFIX) !== 0) return undefined;
      if (key === CACHE_SHELL || key === CACHE_PARTS) return undefined;
      return caches.delete(key);
    }));
    await self.clients.claim();
  })());
});

self.addEventListener('message', function (event) {
  if (!event.data || event.data.type !== 'CACHE_SHELL') return;
  event.waitUntil(warmShell());
});

// The page sends this once the worker controls it, again on load, and a couple
// of times afterwards. Existing entries are kept, so retries are cheap.
function warmShell() {
  if (!shellWarm) {
    shellWarm = cacheShell().catch(function (error) {
      console.warn('Could not finish the offline shell cache:', error);
    }).then(function () {
      shellWarm = null;
    });
  }
  return shellWarm;
}

async function cacheShell() {
  const cache = await caches.open(CACHE_SHELL);
  await Promise.all(CORE.map(async function (url) {
    if (await cache.match(url, { ignoreSearch: true })) return;
    try {
      const response = await fetch(url, { cache: 'reload', credentials: 'same-origin' });
      if (!response.ok) return;
      await cache.put(url, clean(response));
    } catch (error) {
      // The next page load retries the missing file.
    }
  }));
}

// The Cache API stores the decoded body. Keeping the origin's
// Content-Encoding on that stored response makes the browser try to decode an
// already-decoded file when the worker serves it, which fails. Strip the
// encoding and its now-wrong length; leave other headers alone.
function clean(response) {
  const headers = new Headers(response.headers);
  if (headers.has('content-encoding')) {
    headers.delete('content-encoding');
    headers.delete('content-length');
  }
  headers.delete('transfer-encoding');
  return new Response(response.body, {
    status: response.status,
    statusText: response.statusText,
    headers: headers
  });
}

async function navigation(request) {
  const cache = await caches.open(CACHE_SHELL);
  const hit = await cache.match('./index.html', { ignoreSearch: true });
  if (hit) return hit;
  try {
    const response = await fetch(request);
    if (response.ok) {
      await cache.put('./index.html', clean(response.clone()));
    }
    return response;
  } catch (error) {
    const fallback = await cache.match('./', { ignoreSearch: true });
    if (fallback) return fallback;
    throw error;
  }
}

async function shellFirst(request) {
  const cache = await caches.open(CACHE_SHELL);
  const hit = await cache.match(request, { ignoreSearch: true });
  if (hit) return hit;
  const response = await fetch(request);
  if (response.ok) {
    await cache.put(request, clean(response.clone()));
  }
  return response;
}

function archiveHeaders(length) {
  return {
    'Content-Type': 'application/zip',
    'Content-Length': String(length),
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'no-store'
  };
}

// One part at a time, pulled by the consumer, so the whole 208 MiB archive is
// never queued in the worker's memory.
function fullArchive() {
  let index = 0;
  const stream = new ReadableStream({
    async pull(controller) {
      if (index >= PARTS.length) {
        controller.close();
        return;
      }
      const part = PARTS[index];
      index += 1;
      try {
        controller.enqueue(await readPart(part, 0, part.bytes - 1));
      } catch (error) {
        controller.error(error);
      }
    }
  });
  return new Response(stream, {
    status: 200,
    headers: archiveHeaders(TOTAL_BYTES)
  });
}

// Read part of one part, using Cache Storage when possible. A cached part with
// the wrong byte length is dropped and fetched again instead of failing every
// future launch. A Range request is mapped onto the part that contains each
// byte, not onto the archive as a whole. Any uncached part is fetched whole and
// stored, even for a small synthesized Range, so every launch can become
// offline-capable rather than caching only the bytes a seek happened to use.
async function readPart(part, from, to) {
  const cache = await caches.open(CACHE_PARTS);
  const hit = await cache.match(part.name);
  if (hit) {
    const bytes = new Uint8Array(await hit.arrayBuffer());
    if (bytes.byteLength === part.bytes) {
      return bytes.subarray(from, to + 1);
    }
    await cache.delete(part.name);
  }

  // Fetching the whole part (no Range) is deliberate: an uncached part is
  // always cached, even when the game asks the worker for only a byte range.
  const response = await fetch(part.name, { cache: 'no-store', credentials: 'same-origin' });
  if (response.status !== 200) {
    throw new Error('could not fetch ' + part.name + ' (HTTP ' + response.status + ')');
  }

  const copy = response.clone();
  const bytes = new Uint8Array(await response.arrayBuffer());
  if (bytes.byteLength !== part.bytes) {
    throw new Error('downloaded part has the wrong size: ' + part.name);
  }
  try {
    await cache.put(part.name, clean(copy));
  } catch (error) {
    // The game still gets the bytes; the next launch retries the cache write.
  }
  return bytes.subarray(from, to + 1);
}

function rangeNotSatisfiable() {
  return new Response(null, {
    status: 416,
    headers: {
      'Content-Range': 'bytes */' + TOTAL_BYTES,
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'no-store'
    }
  });
}

async function rangeArchive(request) {
  const header = (request.headers.get('range') || '').trim();
  const match = /^bytes=(\d*)-(\d*)$/.exec(header);
  if (!match || (match[1] === '' && match[2] === '')) {
    return rangeNotSatisfiable();
  }

  let start;
  let end;
  if (match[1] === '') {
    const suffix = parseInt(match[2], 10);
    if (!isFinite(suffix) || suffix <= 0) return rangeNotSatisfiable();
    start = Math.max(0, TOTAL_BYTES - suffix);
    end = TOTAL_BYTES - 1;
  } else {
    start = parseInt(match[1], 10);
    end = match[2] === '' ? TOTAL_BYTES - 1 : parseInt(match[2], 10);
    if (!isFinite(start) || !isFinite(end)) return rangeNotSatisfiable();
    if (end >= TOTAL_BYTES) end = TOTAL_BYTES - 1;
  }
  if (start >= TOTAL_BYTES || start > end) {
    return rangeNotSatisfiable();
  }

  const length = end - start + 1;
  let partIndex = 0;
  let partOffset = 0;
  let cursor = start;
  const stream = new ReadableStream({
    async pull(controller) {
      if (cursor > end) {
        controller.close();
        return;
      }
      while (partIndex < PARTS.length && partOffset + PARTS[partIndex].bytes <= cursor) {
        partOffset += PARTS[partIndex].bytes;
        partIndex += 1;
      }
      if (partIndex >= PARTS.length) {
        controller.error(new Error('range extends past the archive'));
        return;
      }
      const part = PARTS[partIndex];
      const from = cursor - partOffset;
      const take = Math.min(end - cursor + 1, part.bytes - from);
      try {
        controller.enqueue(await readPart(part, from, from + take - 1));
        cursor += take;
      } catch (error) {
        controller.error(error);
      }
    }
  });

  return new Response(stream, {
    status: 206,
    headers: {
      'Content-Type': 'application/zip',
      'Content-Length': String(length),
      'Content-Range': 'bytes ' + start + '-' + end + '/' + TOTAL_BYTES,
      'Accept-Ranges': 'bytes',
      'Cache-Control': 'no-store'
    }
  });
}

self.addEventListener('fetch', function (event) {
  const request = event.request;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (url.pathname.slice(-9) === '/game.zip') {
    if (request.method === 'HEAD') {
      event.respondWith(new Response(null, {
        status: 200,
        headers: archiveHeaders(TOTAL_BYTES)
      }));
      return;
    }
    if (request.method === 'GET') {
      event.respondWith(request.headers.has('range')
        ? rangeArchive(request)
        : fullArchive());
    }
    return;
  }

  // characters/*.chr are live game state. Never cache or answer them from the
  // worker: a file the player deletes must really 404, and a restored file must
  // really be read again.
  if (url.pathname.indexOf('/characters/') !== -1) return;

  if (request.method !== 'GET') return;

  if (request.mode === 'navigate') {
    event.respondWith(navigation(request));
    return;
  }
  event.respondWith(shellFirst(request));
});
