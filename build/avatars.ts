import sharp from 'sharp';
import { download, isFresh, writeCacheFile } from './media-cache.ts';

const AVATAR_SIZE = 64;

// Cached avatars are refetched once they are older than this, in milliseconds.
const AVATAR_MAX_AGE = 7 * 24 * 60 * 60 * 1000;

/** `avatarUrl` is the avatar_url of a repository contributor. */
export function contributorAvatarUrl(avatarUrl: string) {
	const url = new URL(avatarUrl);

	url.searchParams.set('s', String(AVATAR_SIZE));

	return url.href;
}

export function profileAvatarUrl(login: string) {
	const url = new URL(`https://github.com/${login}.png`);

	url.searchParams.set('size', String(AVATAR_SIZE));

	return url.href;
}

/**
 * Caches the avatar of a user as a webp. Avatars change without their url
 * changing, so a cached one is only replaced once it is older than the age
 * limit. Returns the name of the cached file. The key is a lowercase login,
 * since cached file names must not differ only in case.
 */
export async function loadAvatar(key: string, url: string) {
	const name = `avatar-${key}.webp`;

	if (isFresh(name, AVATAR_MAX_AGE)) {
		return name;
	}

	const { source } = await download(url);
	// Default avatars ignore the size parameter.
	const webp = await sharp(source)
		.resize(AVATAR_SIZE, AVATAR_SIZE)
		.webp({ quality: 90 })
		.toBuffer();

	writeCacheFile(name, webp);

	return name;
}
