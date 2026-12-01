import {
	existsSync,
	mkdirSync,
	readdirSync,
	renameSync,
	rmSync,
	statSync,
	writeFileSync,
} from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

// Downloads live inside the vite root, so pages reference them like any other
// static file: served as is in dev, hashed and emitted in build.
const CACHE_DIR = fileURLToPath(
	new URL('../src/static/github/', import.meta.url),
);
const CACHE_URL = '/static/github/';

// Videos are the largest downloads.
const DOWNLOAD_TIMEOUT = 60_000;

export function cachePath(name: string) {
	return join(CACHE_DIR, name);
}

export function cacheUrl(name: string) {
	return CACHE_URL + name;
}

/** Creates the cache directory and lists the files in it. */
export function listCacheFiles() {
	mkdirSync(CACHE_DIR, { recursive: true });

	return readdirSync(CACHE_DIR);
}

/**
 * Whether a cached file exists and was modified less than `maxAge`
 * milliseconds ago.
 */
export function isFresh(name: string, maxAge: number) {
	const path = cachePath(name);

	if (!existsSync(path)) {
		return false;
	}

	return Date.now() - statSync(path).mtimeMs < maxAge;
}

/**
 * Writes under another name first, so an interrupted run leaves no truncated
 * file behind.
 */
export function writeCacheFile(name: string, source: Uint8Array) {
	writeFileSync(temporaryCachePath(name), source);
	commitCacheFile(name);
}

/** The path a file is written to before `commitCacheFile` moves it into place. */
export function temporaryCachePath(name: string) {
	return `${cachePath(name)}.tmp`;
}

export function commitCacheFile(name: string) {
	renameSync(temporaryCachePath(name), cachePath(name));
}

export async function download(url: string) {
	const response = await fetch(url, {
		signal: AbortSignal.timeout(DOWNLOAD_TIMEOUT),
	});

	if (!response.ok) {
		throw new Error(
			`Download of ${url} failed: ${response.status} ${response.statusText}`,
		);
	}

	const contentType = response.headers.get('content-type')?.split(';')[0] ?? '';
	const source = Buffer.from(await response.arrayBuffer());

	return { contentType, source };
}

/**
 * Deletes the listed files that are not in use, so the cache does not keep
 * growing with releases and contributors no longer shown.
 */
export function pruneCache(cachedFiles: string[], usedFiles: Set<string>) {
	for (const file of cachedFiles) {
		if (!usedFiles.has(file)) {
			rmSync(cachePath(file));
		}
	}
}

/**
 * Runs the callback over the items with at most `limit` of them in flight.
 */
export async function forEachWithLimit<T>(
	items: T[],
	limit: number,
	callback: (item: T) => Promise<void>,
) {
	let next = 0;

	async function worker() {
		while (next < items.length) {
			const item = items[next];
			next++;
			await callback(item);
		}
	}

	const workers = [];
	for (let i = 0; i < limit; i++) {
		workers.push(worker());
	}

	await Promise.all(workers);
}
