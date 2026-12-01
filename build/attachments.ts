import { execFile } from 'node:child_process';
import { closeSync, existsSync, fstatSync, openSync, readSync } from 'node:fs';
import { extname, parse } from 'node:path';
import { promisify } from 'node:util';
import ffmpegPath from 'ffmpeg-static';
import mediaInfoFactory, { type MediaInfo } from 'mediainfo.js';
import sharp from 'sharp';
import {
	cachePath,
	commitCacheFile,
	download,
	temporaryCachePath,
	writeCacheFile,
} from './media-cache.ts';

const UUID = '([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})';

// Release notes link their attachments through urls signed for five minutes,
// the attachment uuid is the only stable part.
const ATTACHMENT_URL = new RegExp(
	String.raw`^https://(?:private-user-images\.githubusercontent\.com/\d+/\d+-|github\.com/user-attachments/assets/)${UUID}`,
);

// Older attachments are linked through the repository, and only that url
// downloads them.
const REPOSITORY_ATTACHMENT_URL = new RegExp(
	String.raw`^https://github\.com/[\w.-]+/[\w.-]+/assets/\d+/${UUID}$`,
);

const EXTENSIONS = new Map([
	['image/png', 'png'],
	['image/jpeg', 'jpg'],
	['image/webp', 'webp'],
	['image/gif', 'gif'],
	['video/mp4', 'mp4'],
	['video/quicktime', 'mov'],
	['video/webm', 'webm'],
]);

const VIDEO_EXTENSIONS = new Set(['mp4', 'mov', 'webm']);

// Video posters are cached next to their video, named after its uuid. The
// suffix does not start with a dot, so posters never match an attachment lookup.
const POSTER_SUFFIX = '-poster.webp';

// The poster is taken this far into the video, past the intro where views are
// still loading and before the clip ends.
const POSTER_POSITION = 0.3;

const execFileAsync = promisify(execFile);

/**
 * Cached files of an attachment, by name in the cache directory. Videos also
 * have a poster.
 */
export interface Attachment {
	file: string;
	width: number;
	height: number;
	posterFile?: string;
}

/**
 * The uuid of an attachment linked from the release notes, and the url it
 * downloads from. Returns undefined for any other url.
 */
export function parseAttachmentUrl(url: string | null) {
	if (!url) {
		return undefined;
	}

	const repositoryMatch = url.match(REPOSITORY_ATTACHMENT_URL);

	if (repositoryMatch) {
		return { uuid: repositoryMatch[1], downloadUrl: url };
	}

	const match = url.match(ATTACHMENT_URL);

	if (match) {
		const uuid = match[1];

		return {
			uuid,
			downloadUrl: `https://github.com/user-attachments/assets/${uuid}`,
		};
	}

	return undefined;
}

/**
 * Re-encodes png and jpeg as webp, unless that comes out larger.
 */
async function compressImage(source: Buffer, extension: string) {
	if (extension !== 'png' && extension !== 'jpg') {
		return { source, extension };
	}

	const webp = await sharp(source).webp({ quality: 90 }).toBuffer();

	if (webp.length >= source.length) {
		return { source, extension };
	}

	return { source: webp, extension: 'webp' };
}

let mediainfo: MediaInfo<'object'> | undefined;

// An instance analyzes one file at a time, so reads wait for the previous one.
let lastVideoRead: Promise<unknown> = Promise.resolve();

async function analyzeVideo(path: string) {
	mediainfo ??= await mediaInfoFactory({ format: 'object' });

	const file = openSync(path, 'r');

	try {
		// Only the ranges mediainfo asks for are read from the file.
		const result = await mediainfo.analyzeData(
			fstatSync(file).size,
			(size, offset) => {
				const chunk = Buffer.alloc(size);
				const bytesRead = readSync(file, chunk, 0, size, offset);

				return chunk.subarray(0, bytesRead);
			},
		);
		const track = result.media?.track.find((t) => t['@type'] === 'Video');

		if (!track) {
			throw new Error(`Video ${path} has no video track`);
		}

		return {
			width: Number(track.Width),
			height: Number(track.Height),
			duration: Number(track.Duration),
		};
	} finally {
		closeSync(file);
	}
}

/**
 * Reads the size and duration in seconds of the first video track of a video
 * file.
 */
function readVideoSize(path: string) {
	const read = lastVideoRead.then(() => analyzeVideo(path));

	// A failed read must not fail the reads queued behind it.
	lastVideoRead = read.catch(() => {});

	return read;
}

/**
 * Writes a full resolution webp of one frame of a video, unless it exists.
 * Returns the name of the cached file.
 */
async function createPoster(videoName: string, duration: number) {
	const name = parse(videoName).name + POSTER_SUFFIX;
	const path = cachePath(name);

	if (existsSync(path)) {
		return name;
	}

	if (!ffmpegPath) {
		throw new Error('ffmpeg-static has no binary for this platform');
	}

	// Written under a temporary name first, so an interrupted run leaves no
	// truncated poster behind.
	const args = [
		'-hide_banner',
		'-loglevel',
		'error',
		'-y',
		'-ss',
		String(duration * POSTER_POSITION),
		'-i',
		cachePath(videoName),
		'-frames:v',
		'1',
		'-c:v',
		'libwebp',
		'-quality',
		'90',
		'-f',
		'webp',
		temporaryCachePath(name),
	];

	try {
		await execFileAsync(ffmpegPath, args);
	} catch (error) {
		throw new Error(`ffmpeg failed to create a poster for ${videoName}`, {
			cause: error,
		});
	}

	commitCacheFile(name);

	return name;
}

async function readImageSize(path: string) {
	const metadata = await sharp(path).metadata();
	const width = metadata.width;
	const height = metadata.pageHeight ?? metadata.height;

	if (!width || !height) {
		throw new Error(`Image ${path} has no size`);
	}

	return { width, height };
}

/**
 * Downloads a release attachment once and keeps it in the cache directory.
 * Returns the name of the cached file.
 */
async function downloadAttachment(
	uuid: string,
	url: string,
	cachedFiles: string[],
) {
	const cached = cachedFiles.find((file) => file.startsWith(`${uuid}.`));

	if (cached) {
		return cached;
	}

	const { contentType, source } = await download(url);
	const extension = EXTENSIONS.get(contentType);

	if (!extension) {
		throw new Error(
			`Attachment ${uuid} has unsupported content type ${contentType}`,
		);
	}

	const compressed = await compressImage(source, extension);
	const name = `${uuid}.${compressed.extension}`;

	writeCacheFile(name, compressed.source);

	return name;
}

/**
 * Caches a release attachment and reads its size. Videos also get a poster.
 */
export async function loadAttachment(
	uuid: string,
	url: string,
	cachedFiles: string[],
): Promise<Attachment> {
	const file = await downloadAttachment(uuid, url, cachedFiles);
	const path = cachePath(file);

	if (VIDEO_EXTENSIONS.has(extname(file).substring(1))) {
		const { width, height, duration } = await readVideoSize(path);
		const posterFile = await createPoster(file, duration);

		return { file, width, height, posterFile };
	}

	const size = await readImageSize(path);

	return { file, ...size };
}
